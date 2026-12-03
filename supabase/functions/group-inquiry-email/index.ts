import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.8";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char] as string);

async function sendEmail(to: string, subject: string, html: string, text: string) {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("TEND_GROUP_EMAIL_FROM");
  if (!apiKey || !from) throw new Error("이메일 발송 설정이 완료되지 않았습니다.");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, html, text }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error("Resend send failed:", response.status, result);
    throw new Error("이메일 발송 서비스에서 전송을 거절했습니다.");
  }
  return result;
}

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "허용되지 않은 요청입니다." }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !serviceKey || !anonKey) {
    return json({ error: "서버 연결 설정이 누락되었습니다." }, 500);
  }

  let body: { action?: string; inquiry_id?: string; reply?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "요청 형식이 올바르지 않습니다." }, 400);
  }

  const inquiryId = String(body.inquiry_id || "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(inquiryId)) {
    return json({ error: "문의 번호가 올바르지 않습니다." }, 400);
  }

  const adminDb = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  if (body.action === "receipt") {
    const { data: inquiry, error: readError } = await adminDb
      .from("group_inquiries")
      .select("id,sender_name,sender_email,subject,receipt_email_status")
      .eq("id", inquiryId)
      .maybeSingle();
    if (readError || !inquiry) return json({ error: "접수된 문의를 찾지 못했습니다." }, 404);
    if (inquiry.receipt_email_status === "sent") return json({ success: true, already_sent: true });
    if (inquiry.receipt_email_status === "sending") return json({ error: "확인 이메일을 이미 발송하고 있습니다." }, 409);

    const { data: claimed, error: claimError } = await adminDb
      .from("group_inquiries")
      .update({ receipt_email_status: "sending" })
      .eq("id", inquiryId)
      .in("receipt_email_status", ["pending", "failed"])
      .select("id")
      .maybeSingle();
    if (claimError || !claimed) return json({ error: "확인 이메일 발송 상태를 처리하지 못했습니다." }, 409);

    const subject = `[TEND GROUP] 문의가 접수되었습니다 - ${inquiry.subject}`;
    const html = `<div style="font-family:Arial,'Apple SD Gothic Neo',sans-serif;max-width:600px;margin:auto;color:#182033;line-height:1.7"><h2 style="font-size:22px">문의가 정상적으로 접수되었습니다.</h2><p>${escapeHtml(inquiry.sender_name)}님, TEND GROUP에 문의해 주셔서 감사합니다.</p><p>보내주신 문의를 확인한 뒤 입력하신 이메일로 답변드리겠습니다.</p><div style="padding:18px;background:#f4f6fa;border-radius:12px;margin:22px 0"><strong>${escapeHtml(inquiry.subject)}</strong></div><p style="color:#68738a;font-size:13px">본 메일은 TEND GROUP 문의 접수에 따라 자동 발송되었습니다.</p><strong>TEND GROUP</strong></div>`;
    const text = `${inquiry.sender_name}님, TEND GROUP 문의가 정상적으로 접수되었습니다. 보내주신 문의를 확인한 뒤 답변드리겠습니다.\n\n제목: ${inquiry.subject}\n\nTEND GROUP`;
    try {
      await sendEmail(inquiry.sender_email, subject, html, text);
      await adminDb.from("group_inquiries").update({
        receipt_email_status: "sent",
        receipt_sent_at: new Date().toISOString(),
      }).eq("id", inquiryId);
      return json({ success: true });
    } catch (error) {
      console.error("Inquiry receipt email failed:", error);
      await adminDb.from("group_inquiries").update({
        receipt_email_status: "failed",
      }).eq("id", inquiryId);
      return json({ error: error instanceof Error ? error.message : "확인 이메일 발송에 실패했습니다." }, 502);
    }
  }

  if (body.action === "reply") {
    const authorization = req.headers.get("Authorization") || "";
    if (!authorization.startsWith("Bearer ")) return json({ error: "관리자 로그인이 필요합니다." }, 401);
    const userDb = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: authorization } },
    });
    const { data: userData, error: userError } = await userDb.auth.getUser();
    if (userError || !userData.user) return json({ error: "관리자 로그인이 만료되었습니다." }, 401);
    const { data: allowed, error: permissionError } = await userDb.rpc("tend_is_support_admin");
    if (permissionError || allowed !== true) return json({ error: "문의 답변 권한이 없습니다." }, 403);

    const reply = String(body.reply || "").trim();
    if (reply.length < 2 || reply.length > 10000) {
      return json({ error: "답변은 2자 이상 10,000자 이하로 입력해 주세요." }, 400);
    }

    const { data: inquiry, error: readError } = await adminDb
      .from("group_inquiries")
      .select("id,sender_name,sender_email,subject")
      .eq("id", inquiryId)
      .maybeSingle();
    if (readError || !inquiry) return json({ error: "문의 내용을 찾지 못했습니다." }, 404);

    const { error: saveError } = await adminDb.from("group_inquiries").update({
      reply_content: reply,
      reply_email_status: "sending",
      reply_email_error: null,
    }).eq("id", inquiryId);
    if (saveError) return json({ error: "답변 내용을 저장하지 못했습니다." }, 500);

    const subject = `[TEND GROUP 답변] ${inquiry.subject}`;
    const html = `<div style="font-family:Arial,'Apple SD Gothic Neo',sans-serif;max-width:600px;margin:auto;color:#182033;line-height:1.7"><h2 style="font-size:22px">문의하신 내용에 답변드립니다.</h2><p>${escapeHtml(inquiry.sender_name)}님, 안녕하세요. TEND GROUP입니다.</p><div style="padding:18px;background:#f4f6fa;border-radius:12px;margin:22px 0;white-space:pre-wrap;overflow-wrap:anywhere">${escapeHtml(reply)}</div><p style="color:#68738a;font-size:13px">이 메일은 TEND GROUP 문의에 대한 답변입니다.</p><strong>TEND GROUP</strong></div>`;
    const text = `${inquiry.sender_name}님, 안녕하세요. TEND GROUP입니다.\n\n문의하신 내용에 답변드립니다.\n\n${reply}\n\nTEND GROUP`;
    try {
      await sendEmail(inquiry.sender_email, subject, html, text);
      await adminDb.from("group_inquiries").update({
        reply_email_status: "sent",
        replied_at: new Date().toISOString(),
        reply_email_error: null,
      }).eq("id", inquiryId);
      return json({ success: true });
    } catch (error) {
      console.error("Inquiry reply email failed:", error);
      await adminDb.from("group_inquiries").update({
        reply_email_status: "failed",
        reply_email_error: error instanceof Error ? error.message : "발송 실패",
      }).eq("id", inquiryId);
      return json({ error: error instanceof Error ? error.message : "답변 이메일 발송에 실패했습니다." }, 502);
    }
  }

  return json({ error: "지원하지 않는 작업입니다." }, 400);
});
