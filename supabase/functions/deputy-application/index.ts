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

const clean = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);
const validUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

async function hashToken(token: string) {
  const bytes = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(v => v.toString(16).padStart(2, "0")).join("");
}

function makeToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = "";
  bytes.forEach(value => binary += String.fromCharCode(value));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function isOwner(req: Request, adminDb: ReturnType<typeof createClient>, anonKey: string) {
  const authorization = req.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) return false;
  const userDb = createClient(Deno.env.get("SUPABASE_URL")!, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data, error } = await userDb.auth.getUser();
  if (error || !data.user) return false;
  const { data: full, error: fullError } = await adminDb.auth.admin.getUserById(data.user.id);
  if (fullError || !full.user) return false;
  if (full.user.app_metadata?.role === "admin") return true;
  const identity = full.user.identities?.find(item => item.provider === "discord");
  const identityData = (identity?.identity_data ?? {}) as Record<string, unknown>;
  const discordId = String(identity?.provider_id ?? identityData.sub ?? identityData.provider_id ?? "");
  return discordId === "1318120987480424498";
}

function validatePayload(raw: Record<string, unknown>) {
  const payload = {
    nickname: clean(raw.nickname, 40),
    discord_username: clean(raw.discord_username, 60),
    motivation: clean(raw.motivation, 2000),
    experience: clean(raw.experience, 2000),
    availability: clean(raw.availability, 500),
    scenario: clean(raw.scenario, 1500),
    improvements: clean(raw.improvements, 1500),
    commitment: raw.commitment === true,
  };
  if (payload.nickname.length < 2 || payload.discord_username.length < 2 ||
      payload.motivation.length < 20 || payload.availability.length < 10 ||
      payload.scenario.length < 20 || payload.improvements.length < 10 ||
      raw.commitment !== true) return null;
  return payload;
}

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "허용되지 않은 요청입니다." }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !serviceKey || !anonKey) return json({ error: "서버 설정이 누락되었습니다." }, 500);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "요청 형식이 올바르지 않습니다." }, 400); }

  const adminDb = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const action = String(body.action || "");

  if (action === "get" || action === "submit") {
    const token = clean(body.token, 100);
    if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return json({ error: "지원 링크가 올바르지 않습니다." }, 404);
    const tokenHash = await hashToken(token);

    if (action === "get") {
      const { data, error } = await adminDb.from("deputy_application_forms")
        .select("id,status,created_at").eq("token_hash", tokenHash).eq("status", "active").maybeSingle();
      if (error) return json({ error: "지원 링크를 확인하지 못했습니다." }, 500);
      if (!data) return json({ error: "이미 종료되었거나 제출이 완료된 지원 링크입니다." }, 410);
      return json({ open: true });
    }

    const payload = validatePayload((body.payload || {}) as Record<string, unknown>);
    if (!payload) return json({ error: "필수 항목을 확인해 주세요. 답변 길이와 동의 항목을 확인해 주세요." }, 400);
    const { data, error } = await adminDb.rpc("submit_deputy_application", {
      p_token_hash: tokenHash,
      p_payload: payload,
    });
    if (error) {
      if (String(error.message || "").includes("INVALID_OR_USED_LINK")) {
        return json({ error: "이미 제출되었거나 종료된 지원 링크입니다." }, 410);
      }
      console.error("Deputy application submission failed:", error);
      return json({ error: "지원서를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요." }, 500);
    }
    return json({ success: true, application_id: data });
  }

  if (!await isOwner(req, adminDb, anonKey)) return json({ error: "최고관리자 권한이 필요합니다." }, 403);

  if (action === "create") {
    const token = makeToken();
    const tokenHash = await hashToken(token);
    await adminDb.from("deputy_application_forms")
      .update({ status: "closed", closed_at: new Date().toISOString(), token_hash: null })
      .eq("status", "active");
    const { data, error } = await adminDb.from("deputy_application_forms")
      .insert({ token_hash: tokenHash, status: "active" })
      .select("id,created_at").single();
    if (error) {
      console.error("Deputy application link creation failed:", error);
      return json({ error: "지원 링크를 생성하지 못했습니다." }, 500);
    }
    return json({
      success: true,
      form: data,
      url: `https://tend.tendsite.shop/deputy-apply.html?token=${encodeURIComponent(token)}`,
    });
  }

  if (action === "close") {
    const id = clean(body.form_id, 50);
    if (!validUuid(id)) return json({ error: "지원 설문 번호가 올바르지 않습니다." }, 400);
    const { data, error } = await adminDb.from("deputy_application_forms")
      .update({ status: "closed", closed_at: new Date().toISOString(), token_hash: null })
      .eq("id", id).eq("status", "active").select("id").maybeSingle();
    if (error) return json({ error: "지원 링크를 종료하지 못했습니다." }, 500);
    if (!data) return json({ error: "이미 종료되었거나 제출이 완료된 설문입니다." }, 409);
    return json({ success: true });
  }

  if (action === "list") {
    const { data: forms, error: formsError } = await adminDb.from("deputy_application_forms")
      .select("id,status,created_at,used_at,closed_at").order("created_at", { ascending: false }).limit(30);
    if (formsError) return json({ error: "지원 설문 목록을 불러오지 못했습니다." }, 500);
    const ids = (forms || []).map(form => form.id);
    const { data: applications, error: applicationsError } = ids.length
      ? await adminDb.from("deputy_applications").select("*").in("form_id", ids).order("submitted_at", { ascending: false })
      : { data: [], error: null };
    if (applicationsError) return json({ error: "지원서를 불러오지 못했습니다." }, 500);
    const applicationByForm = new Map((applications || []).map(app => [app.form_id, app]));
    return json({ forms: (forms || []).map(form => ({ ...form, application: applicationByForm.get(form.id) || null })) });
  }

  return json({ error: "지원하지 않는 작업입니다." }, 400);
});
