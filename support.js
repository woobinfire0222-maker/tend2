(() => {
  const $ = s => document.querySelector(s);
  let ctx = null, selectedId = null, tickets = [], channel = null, poll = null, busy = false;
  const esc = s => ctx.escapeHtml(String(s ?? ""));
  const isAdmin = () => !!ctx?.isAdmin;
  const statusText = s => s === "closed" ? "종료" : "진행 중";
  function toast(message){ctx?.notify?.(message)}
  function showError(label,error){console.error(label,error);toast(label)}
  function setHidden(selector,hidden){$(selector)?.classList.toggle("hidden",hidden)}
  function renderTickets(){
    const box=$("#support-ticket-list");if(!box)return;
    $("#support-ticket-count").textContent=tickets.length+"건";
    if(!tickets.length){box.innerHTML='<div class="empty">아직 문의가 없어요.</div>';return}
    box.innerHTML=tickets.map(t=>'<button type="button" class="support-ticket-item '+(selectedId===t.id?'active':'')+'" data-ticket-id="'+esc(t.id)+'"><span class="support-ticket-item-top"><strong>'+esc(t.subject)+'</strong><span class="badge '+(t.status==="closed"?"":"blue")+'">'+statusText(t.status)+'</span></span><small>'+(isAdmin()?'사용자 '+esc(t.user_id)+' · ':'')+esc(t.updated_at?new Date(t.updated_at).toLocaleString("ko-KR"):"")+'</small></button>').join("");
    box.querySelectorAll("[data-ticket-id]").forEach(b=>b.addEventListener("click",()=>openTicket(b.dataset.ticketId)));
  }
  async function loadTickets(keep=true){
    const box=$("#support-ticket-list");
    if(box&&!tickets.length)box.innerHTML='<div class="empty">문의를 불러오는 중…</div>';
    let q=ctx.sb.from("support_tickets").select("id,user_id,subject,status,created_at,updated_at").order("updated_at",{ascending:false}).limit(100);
    if(!isAdmin())q=q.eq("user_id",ctx.user.id);
    const {data,error}=await q;
    if(error){if(box)box.innerHTML='<div class="empty">문의 목록을 불러오지 못했어요. 데이터베이스 설정과 권한을 확인해 주세요.</div>';showError("문의 목록을 불러오지 못했어요.",error);return}
    tickets=data||[];renderTickets();
    if(keep&&selectedId&&tickets.some(t=>t.id===selectedId))void openTicket(selectedId,false);
    else if(!selectedId&&tickets.length&&!isAdmin())void openTicket(tickets[0].id,false);
    else if(selectedId&&!tickets.some(t=>t.id===selectedId)){selectedId=null;showEmpty()}
  }
  function showEmpty(){setHidden("#support-chat-empty",false);setHidden("#support-chat-view",true)}
  let messageCache = [];
  function renderMessages(messages){
    messageCache=messages||[];
    const box=$("#support-message-list");if(!box)return;
    if(!messageCache.length){box.innerHTML='<div class="empty">아직 대화가 없어요. 첫 메시지를 남겨 보세요.</div>';return}
    box.innerHTML=messageCache.map(m=>{
      const mine=m.sender_id===ctx.user.id;
      const admin=m.sender_role==="admin";
      return '<article class="support-message '+(mine?'mine':'')+'"><div class="support-message-avatar '+(admin?'admin':'')+'">'+(admin?'T':esc((m.sender_name||"사용자").slice(0,1)))+'</div><div class="support-message-body"><div class="support-message-meta"><strong>'+esc(admin?"TEND 지원팀":(m.sender_name||"사용자"))+'</strong><small>'+esc(new Date(m.created_at).toLocaleString("ko-KR"))+'</small></div><p>'+esc(m.content).replace(/\n/g,"<br>")+'</p></div></article>';
    }).join("");
    box.scrollTop=box.scrollHeight;
  }
  async function refreshMessages(id,showLoading=false){
    if(!id)return;
    const box=$("#support-message-list");
    if(showLoading&&box)box.innerHTML='<div class="empty">대화 내용을 불러오는 중…</div>';
    const {data,error}=await ctx.sb.from("support_messages").select("id,ticket_id,sender_id,sender_role,sender_name,content,created_at").eq("ticket_id",id).order("created_at",{ascending:true}).limit(500);
    if(error){console.error("support messages refresh failed",error);return}
    if(selectedId===id)renderMessages(data||[]);
  }
  async function openTicket(id,refreshList=true){
    selectedId=id;const ticket=tickets.find(t=>t.id===id);
    if(!ticket)return;
    if(refreshList)renderTickets();
    setHidden("#support-chat-empty",true);setHidden("#support-chat-view",false);
    $("#support-chat-subject").textContent=ticket.subject;
    $("#support-chat-meta").textContent=(isAdmin()?"문의자 ID: "+ticket.user_id+" · ":"접수: ")+new Date(ticket.created_at).toLocaleString("ko-KR");
    const badge=$("#support-chat-status");badge.textContent=statusText(ticket.status);badge.className="badge "+(ticket.status==="closed"?"":"blue");
    setHidden("#support-ticket-toggle",!ctx?.isSuperAdmin);
    const toggle=$("#support-ticket-toggle");if(toggle){toggle.textContent=ticket.status==="closed"?"문의 다시 열기":"문의 종료";toggle.dataset.next=ticket.status==="closed"?"open":"closed"}
    const closed=ticket.status==="closed"&&!isAdmin();
    setHidden("#support-reply-form",closed);setHidden("#support-closed-note",!closed);
    await refreshMessages(id,true);
  }
  async function createTicket(event){
    event.preventDefault();if(busy)return;
    const subject=$("#support-subject").value.trim(),content=$("#support-first-message").value.trim();
    if(!subject||!content){toast("제목과 문의 내용을 입력해 주세요.");return}
    busy=true;const button=$("#support-create-submit");button.disabled=true;button.textContent="접수 중…";
    const {data,error}=await ctx.sb.from("support_tickets").insert({user_id:ctx.user.id,subject,status:"open"}).select("id").single();
    if(error){console.error("support ticket create failed",error);toast("문의를 접수하지 못했어요. 데이터베이스 설정을 확인해 주세요.");busy=false;button.disabled=false;button.textContent="문의 접수하기";return}
    const {error:messageError}=await ctx.sb.from("support_messages").insert({ticket_id:data.id,sender_id:ctx.user.id,sender_role:"user",sender_name:ctx.profileName,content});
    if(messageError){console.error("support first message failed",messageError);toast("문의는 생성됐지만 첫 메시지를 저장하지 못했어요. 문의를 열어 다시 보내 주세요.");}
    $("#support-new-form").reset();setHidden("#support-new-box",true);busy=false;button.disabled=false;button.textContent="문의 접수하기";
    selectedId=data.id;await loadTickets(false);await openTicket(data.id,false);toast("문의가 접수됐어요.");
  }
  async function sendReply(event){
    event.preventDefault();if(busy||!selectedId)return;
    const content=$("#support-reply-input").value.trim();if(!content)return;
    const ticket=tickets.find(t=>t.id===selectedId);if(!ticket)return;
    busy=true;const button=$("#support-send");button.disabled=true;
    const ticketId=selectedId;
    const optimistic={id:"pending-"+Date.now(),ticket_id:ticketId,sender_id:ctx.user.id,sender_role:isAdmin()?"admin":"user",sender_name:isAdmin()?"TEND 지원팀":ctx.profileName,content,created_at:new Date().toISOString()};
    renderMessages([...messageCache,optimistic]);
    $("#support-reply-input").value="";
    const {error}=await ctx.sb.from("support_messages").insert({ticket_id:ticketId,sender_id:ctx.user.id,sender_role:optimistic.sender_role,sender_name:optimistic.sender_name,content});
    busy=false;button.disabled=false;
    if(error){messageCache=messageCache.filter(m=>m.id!==optimistic.id);renderMessages(messageCache);$("#support-reply-input").value=content;console.error("support reply failed",error);toast("메시지를 보내지 못했어요. 권한과 데이터베이스 설정을 확인해 주세요.");return}
    await Promise.all([refreshMessages(ticketId,false),loadTickets(false)]);
  }
  async function toggleTicket(){
    if(!ctx?.isSuperAdmin||!selectedId)return;
    const ticket=tickets.find(t=>t.id===selectedId);if(!ticket)return;
    const next=ticket.status==="closed"?"open":"closed";
    const {error}=await ctx.sb.from("support_tickets").update({status:next,updated_at:new Date().toISOString()}).eq("id",selectedId);
    if(error){console.error("support ticket status update failed",error);toast("문의 상태를 변경하지 못했어요.");return}
    await loadTickets(false);await openTicket(selectedId,false);toast(next==="closed"?"문의를 종료했어요.":"문의를 다시 열었어요.");
  }
  function subscribe(){
    if(channel)ctx.sb.removeChannel(channel);
    channel=ctx.sb.channel("tend-support-"+ctx.user.id+(isAdmin()?"-admin":""))
      .on("postgres_changes",{event:"*",schema:"public",table:"support_messages"},payload=>{
        const changedTicket=payload.new?.ticket_id||payload.old?.ticket_id;
        if(changedTicket===selectedId)refreshMessages(selectedId,false);
        loadTickets(false);
      })
      .on("postgres_changes",{event:"*",schema:"public",table:"support_tickets"},()=>loadTickets(true))
      .subscribe();
    if(poll)clearInterval(poll);
    poll=setInterval(()=>{if(!document.hidden){loadTickets(true)}},10000);
  }

  const inquiryCategory = value => ({general:"일반 문의",service:"서비스 문의",partnership:"제휴 및 협업",other:"기타"}[value]||"기타");
  const inquiryStatus = value => ({new:"신규",reviewing:"확인 중",resolved:"처리 완료"}[value]||value);
  const emailStatus = value => ({pending:"발송 대기",sending:"발송 중",sent:"발송 완료",failed:"발송 실패",not_sent:"미발송"}[value]||value);
  async function sendGroupInquiryReply(id, button){
    const input=document.querySelector('[data-group-inquiry-reply-input="'+id+'"]');
    const reply=String(input?.value||"").trim();
    if(reply.length<2){toast("답변 내용을 2자 이상 입력해 주세요.");return}
    button.disabled=true;button.textContent="전송 중…";
    try{
      const {data,error}=await ctx.sb.functions.invoke("group-inquiry-email",{body:{action:"reply",inquiry_id:id,reply}});
      if(error||data?.error)throw new Error(data?.error||error?.message||"이메일 전송에 실패했어요.");
      toast("답변을 이메일로 전송했어요.");
      await loadGroupInquiries();
    }catch(error){
      console.error("TEND GROUP reply email failed:",error);
      toast(error.message||"답변 이메일 전송에 실패했어요.");
      button.disabled=false;button.textContent="이메일로 답변 보내기";
      await loadGroupInquiries();
    }
  }
  async function loadGroupInquiries(){
    const rows=$("#group-inquiry-rows");
    if(!rows||!isAdmin())return;
    const drafts=new Map([...rows.querySelectorAll("[data-group-inquiry-reply-input]")].map(input=>[input.dataset.groupInquiryReplyInput,input.value]));
    const hasLoaded=rows.dataset.loaded==="true";
    if(!hasLoaded)rows.innerHTML='<tr><td colspan="5" class="empty">문의 목록을 불러오는 중…</td></tr>';
    const {data,error}=await ctx.sb.from("group_inquiries")
      .select("id,sender_name,sender_email,category,subject,message,status,created_at,receipt_email_status,receipt_sent_at,reply_content,reply_email_status,replied_at")
      .order("created_at",{ascending:false}).limit(100);
    if(error){
      console.error("TEND GROUP inquiries load failed:",error);
      if(!hasLoaded)rows.innerHTML='<tr><td colspan="5" class="empty">문의 목록을 불러오지 못했어요. 권한과 데이터베이스 설정을 확인해 주세요.</td></tr>';
      $("#group-inquiry-count").textContent="조회 실패";
      return;
    }
    const items=data||[];
    $("#group-inquiry-count").textContent=items.length+"건";
    if(!items.length){rows.innerHTML='<tr><td colspan="5" class="empty">아직 접수된 문의가 없어요.</td></tr>';return}
    rows.innerHTML=items.map(item=>'<tr>'+
      '<td>'+esc(new Date(item.created_at).toLocaleString("ko-KR"))+'</td>'+
      '<td><strong>'+esc(item.sender_name)+'</strong><small><a href="mailto:'+esc(item.sender_email)+'">'+esc(item.sender_email)+'</a></small><small>접수 메일: '+esc(emailStatus(item.receipt_email_status))+'</small></td>'+
      '<td>'+esc(inquiryCategory(item.category))+'</td>'+
      '<td><strong>'+esc(item.subject)+'</strong><details style="margin-top:7px"><summary style="cursor:pointer;color:var(--muted);font-size:11px">문의 내용 보기</summary><p style="white-space:pre-wrap;overflow-wrap:anywhere;max-width:420px;line-height:1.7">'+esc(item.message)+'</p></details>'+
      (item.reply_content?'<details style="margin-top:8px"><summary style="cursor:pointer;color:var(--muted);font-size:11px">최근 답변 · '+esc(emailStatus(item.reply_email_status))+'</summary><p style="white-space:pre-wrap;overflow-wrap:anywhere;max-width:420px;line-height:1.7">'+esc(item.reply_content)+'</p></details>':'')+
      '</td>'+
      '<td><select class="control" data-group-inquiry-status="'+esc(item.id)+'" aria-label="문의 처리 상태">'+
      '<option value="new" '+(item.status==="new"?"selected":"")+' >신규</option>'+
      '<option value="reviewing" '+(item.status==="reviewing"?"selected":"")+' >확인 중</option>'+
      '<option value="resolved" '+(item.status==="resolved"?"selected":"")+' >처리 완료</option>'+
      '</select>'+
      '<details style="margin-top:9px"><summary style="cursor:pointer;font-size:11px;color:var(--muted)">답변 작성 / 재전송</summary><textarea class="control" data-group-inquiry-reply-input="'+esc(item.id)+'" rows="4" maxlength="10000" placeholder="문의자에게 보낼 답변을 입력해 주세요." style="width:100%;min-width:190px;margin-top:8px;resize:vertical">'+esc(drafts.has(item.id)?drafts.get(item.id):(item.reply_content||""))+'</textarea><button type="button" class="btn btn-blue" data-group-inquiry-reply="'+esc(item.id)+'" style="margin-top:7px">이메일로 답변 보내기</button></details></td></tr>').join("");
    rows.dataset.loaded="true";
    rows.querySelectorAll("[data-group-inquiry-status]").forEach(select=>select.addEventListener("change",async()=>{
      const next=select.value,id=select.dataset.groupInquiryStatus;
      select.disabled=true;
      const {error:updateError}=await ctx.sb.from("group_inquiries").update({status:next}).eq("id",id);
      select.disabled=false;
      if(updateError){console.error("TEND GROUP inquiry status update failed:",updateError);toast("문의 상태를 변경하지 못했어요.");await loadGroupInquiries();return}
      toast("문의 상태를 '"+inquiryStatus(next)+"'(으)로 변경했어요.");
    }));
    rows.querySelectorAll("[data-group-inquiry-reply]").forEach(button=>button.addEventListener("click",()=>sendGroupInquiryReply(button.dataset.groupInquiryReply,button)));
  }

  const deputyLinkKey = id => "tend-deputy-application-link-" + id;
  const deputyStatus = status => ({active:"모집 중",used:"제출 완료",closed:"종료"}[status]||status);
  const deputyDate = value => value ? new Date(value).toLocaleString("ko-KR") : "—";
  async function deputyAction(body){
    const {data,error}=await ctx.sb.functions.invoke("deputy-application",{body});
    if(error||data?.error)throw new Error(data?.error||error?.message||"요청을 처리하지 못했어요.");
    return data;
  }
  function renderDeputyForms(forms){
    const active=forms.find(form=>form.status==="active");
    const activeBox=$("#deputy-active-link");
    const createButton=$("#deputy-create-link");
    if(createButton){createButton.disabled=!!active;createButton.textContent=active?"진행 중인 설문이 있어요":"지원 설문 링크 생성"}
    if(activeBox){
      if(!active) activeBox.innerHTML='<div class="empty" style="border:1px dashed var(--line);border-radius:12px;padding:16px">현재 진행 중인 지원 설문이 없습니다.</div>';
      else {
        let saved="";
        try{saved=localStorage.getItem(deputyLinkKey(active.id))||""}catch{}
        activeBox.innerHTML='<div class="card" style="padding:16px;background:var(--surface,var(--white));border:1px solid var(--line);border-radius:13px"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap"><strong>현재 모집 중인 지원 링크</strong><span class="badge green">모집 중</span></div><small style="display:block;color:var(--muted);margin:7px 0 10px">생성일 · '+esc(deputyDate(active.created_at))+'</small>'+
          (saved?'<div style="display:flex;gap:8px;flex-wrap:wrap"><input class="control" id="deputy-active-url" readonly value="'+esc(saved)+'" style="flex:1;min-width:220px"><button class="btn btn-light" id="deputy-copy-link" type="button">링크 복사</button></div>':'<p class="page-subtitle">이 링크는 다른 브라우저에서 생성되어 주소를 가져올 수 없습니다. 종료한 뒤 새 링크를 생성해 주세요.</p>')+
          '<button class="btn btn-light" id="deputy-close-link" data-form-id="'+esc(active.id)+'" type="button" style="margin-top:10px;color:#d94848">모집 종료 및 링크 무효화</button></div>';
        $("#deputy-copy-link")?.addEventListener("click",async()=>{
          const value=$("#deputy-active-url")?.value||"";
          if(!value)return;
          try{await navigator.clipboard.writeText(value);toast("지원 링크를 복사했어요.")}catch{window.prompt("아래 링크를 복사해 주세요.",value)}
        });
        $("#deputy-close-link")?.addEventListener("click",async()=>{
          if(!confirm("지금 지원을 종료할까요? 기존 링크는 즉시 무효화됩니다."))return;
          const button=$("#deputy-close-link");button.disabled=true;
          try{
            await deputyAction({action:"close",form_id:active.id});
            try{localStorage.removeItem(deputyLinkKey(active.id))}catch{}
            toast("모집을 종료하고 링크를 무효화했어요.");
            await loadDeputyApplications();
          }catch(error){console.error("Deputy application close failed:",error);toast(error.message||"모집을 종료하지 못했어요.");button.disabled=false}
        });
      }
    }
    const host=$("#deputy-application-list");
    if(!host)return;
    if(!forms.length){host.innerHTML='<div class="empty">아직 생성된 지원 설문이 없습니다.</div>';return}
    host.innerHTML=forms.map(form=>{
      const app=form.application;
      const answers=app?[
        ["Discord 닉네임",app.nickname],
        ["Discord 사용자명",app.discord_username],
        ["지원 동기",app.motivation],
        ["관련 경험",app.experience||"작성하지 않음"],
        ["활동 가능 시간",app.availability],
        ["상황 대처 답변",app.scenario],
        ["개선 제안",app.improvements],
        ["업무 책임 동의",app.commitment?"동의함":"동의하지 않음"]
      ]:[];
      return '<article class="experiment-member-row" style="display:block"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap"><div class="experiment-member-info"><strong>지원 설문 · '+esc(deputyDate(form.created_at))+'</strong><small>상태 · '+esc(deputyStatus(form.status))+(form.used_at?' · 제출 '+esc(deputyDate(form.used_at)):'')+(form.closed_at?' · 종료 '+esc(deputyDate(form.closed_at)):'')+'</small></div><span class="badge '+(form.status==="active"?"green":form.status==="used"?"blue":"")+'">'+esc(deputyStatus(form.status))+'</span></div>'+
        (app?'<details style="margin-top:12px"><summary style="cursor:pointer;font-size:12px;font-weight:750">지원서 답변 확인</summary><div style="display:grid;gap:10px;margin-top:12px">'+answers.map(([label,value])=>'<div><small style="display:block;color:var(--muted);font-size:10px;margin-bottom:3px">'+esc(label)+'</small><div style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;line-height:1.7">'+esc(value)+'</div></div>').join("")+'</div></details>':'<p class="page-subtitle" style="margin:10px 0 0">'+(form.status==="active"?"아직 지원서가 제출되지 않았습니다.":"접수된 지원서가 없습니다.")+'</p>')+
        '</article>';
    }).join("");
  }
  async function loadDeputyApplications(){
    const panel=$("#deputy-application-admin");
    if(!panel||!ctx?.isSuperAdmin)return;
    panel.classList.remove("hidden");
    const host=$("#deputy-application-list");
    if(host&&!host.dataset.loaded)host.innerHTML='<div class="empty">지원 내역을 불러오는 중…</div>';
    try{
      const data=await deputyAction({action:"list"});
      const forms=data.forms||[];
      const submissions=forms.filter(form=>!!form.application).length;
      $("#deputy-application-count").textContent=forms.length+"개 설문 · "+submissions+"건 접수";
      renderDeputyForms(forms);
      if(host)host.dataset.loaded="true";
    }catch(error){
      console.error("Deputy applications load failed:",error);
      if(host)host.innerHTML='<div class="empty">지원 내역을 불러오지 못했어요. 잠시 후 새로고침해 주세요.</div>';
      $("#deputy-application-count").textContent="조회 실패";
    }
  }
  async function createDeputyApplicationLink(){
    const button=$("#deputy-create-link");if(!button)return;
    if(!confirm("새 부대표 지원 설문 링크를 생성할까요? 기존 모집 링크가 있다면 자동으로 종료됩니다."))return;
    button.disabled=true;button.textContent="생성 중…";
    try{
      const data=await deputyAction({action:"create"});
      try{localStorage.setItem(deputyLinkKey(data.form.id),data.url)}catch{}
      toast("부대표 지원 링크를 생성했어요.");
      await loadDeputyApplications();
    }catch(error){
      console.error("Deputy application link creation failed:",error);
      toast(error.message||"지원 링크를 생성하지 못했어요.");
      button.disabled=false;button.textContent="지원 설문 링크 생성";
    }
  }
  async function init(options){
    ctx=options;
    $("#support-list-title").textContent=isAdmin()?"전체 문의":"내 문의";
    $("#support-new-ticket")?.addEventListener("click",()=>setHidden("#support-new-box",false));
    $("#support-cancel-new")?.addEventListener("click",()=>setHidden("#support-new-box",true));
    $("#support-new-form")?.addEventListener("submit",createTicket);
    $("#support-reply-form")?.addEventListener("submit",sendReply);
    $("#support-ticket-toggle")?.addEventListener("click",toggleTicket);
    $("#support-refresh")?.addEventListener("click",()=>loadTickets(true));
    await loadTickets(false);
    if(isAdmin()&&$("#group-inquiries-panel")){await loadGroupInquiries();$("#group-inquiry-refresh")?.addEventListener("click",loadGroupInquiries)}
    if(ctx?.isSuperAdmin&&$("#deputy-application-admin")){await loadDeputyApplications();$("#deputy-application-refresh")?.addEventListener("click",loadDeputyApplications);$("#deputy-create-link")?.addEventListener("click",createDeputyApplicationLink)}
    subscribe();
  }
  window.TEND_SUPPORT={init};
  window.addEventListener("beforeunload",()=>{if(channel&&ctx?.sb)ctx.sb.removeChannel(channel);if(poll)clearInterval(poll)});
})();