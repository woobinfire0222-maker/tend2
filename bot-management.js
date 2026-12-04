(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  let ctx, sb, user, notify, escapeHtml, discordIds, serverId = "", serverPlan = "none", managementBusy = false, managementActive = false;
  const commandGroups = [
    ["관리 및 기능",[
      ["/관리시작","관리 시작","선택한 서버의 관리 기능을 시작하도록 요청합니다.","management_start"],
      ["/관리종료","관리 종료","선택한 서버의 관리 기능을 중지하도록 요청합니다.","management_stop"],
      ["/기능설정","기능 설정","서버 기능별 사용 여부와 세부 설정을 관리합니다.","feature_config"],
      ["/허니팟설정","허니팟 설정","허니팟 채널과 영구 차단 알림 설정을 관리합니다.","honeypot_config"],
      ["/자동화설정","자동화 설정","자동화 규칙과 실행 조건을 설정합니다.","automation_config"]
    ]],
    ["금칙어 및 조정",[
      ["/금칙어추가","금칙어 추가","새로운 금칙어와 적용 방식을 등록합니다.","forbidden_word_add"],
      ["/금칙어활성","금칙어 활성","등록된 금칙어 규칙을 활성화합니다.","forbidden_word_enable"],
      ["/금칙어삭제","금칙어 삭제","등록된 금칙어 규칙을 삭제합니다.","forbidden_word_delete"],
      ["/금칙어목록","금칙어 목록","현재 서버의 금칙어 목록을 확인합니다.","forbidden_word_list"],
      ["/경고","경고 부여","사용자에게 사유를 남기고 경고를 부여합니다.","warning_add"],
      ["/경고목록","경고 목록","사용자별 경고 내역을 확인합니다.","warning_list"],
      ["/경고취소","경고 취소","잘못 부여된 경고를 취소합니다.","warning_cancel"]
    ]],
    ["공지",[
      ["/공지발송","공지 발송","선택한 채널에 공지를 발송합니다.","announcement_send"],
      ["/공지예약","공지 예약","지정한 시간에 공지가 발송되도록 예약합니다.","announcement_schedule"],
      ["/공지수정","공지 수정","예약되었거나 저장된 공지 내용을 수정합니다.","announcement_edit"],
      ["/공지삭제","공지 삭제","등록된 공지 또는 예약을 삭제합니다.","announcement_delete"],
      ["/공지채널추가","공지 채널 추가","공지 발송에 사용할 채널을 등록합니다.","announcement_channel_add"],
      ["/공지채널삭제","공지 채널 삭제","등록된 공지 채널을 목록에서 제거합니다.","announcement_channel_delete"]
    ]],
    ["티켓",[
      ["/티켓설정","티켓 설정","티켓 시스템의 기본 설정을 관리합니다.","ticket_config"],
      ["/티켓유형설정","티켓 유형 설정","문의 유형과 유형별 처리 방식을 설정합니다.","ticket_type_config"],
      ["/티켓패널","티켓 패널","서버에 티켓 생성 패널을 게시합니다.","ticket_panel"],
      ["/티켓열기","티켓 열기","닫힌 티켓을 열거나 새 티켓을 생성합니다.","ticket_open"],
      ["/티켓닫기","티켓 닫기","현재 티켓을 종료 상태로 변경합니다.","ticket_close"],
      ["/티켓재개","티켓 재개","종료된 티켓을 다시 진행 상태로 변경합니다.","ticket_reopen"],
      ["/티켓담당","티켓 담당","티켓 담당자를 지정하거나 변경합니다.","ticket_assign"],
      ["/티켓기록","티켓 기록","티켓의 처리 내역과 기록을 확인합니다.","ticket_history"],
      ["/티켓메모","티켓 메모","티켓에 내부 처리 메모를 추가합니다.","ticket_note"],
      ["/티켓삭제","티켓 삭제","선택한 티켓의 삭제 작업을 요청합니다.","ticket_delete"]
    ]],
    ["역할 메뉴",[
      ["/역할패널","역할 패널","역할 선택 패널을 게시합니다.","role_panel"],
      ["/역할메뉴","역할 메뉴","선택 메뉴에 표시할 역할과 설명을 설정합니다.","role_menu"],
      ["/역할패널삭제","역할 패널 삭제","게시된 역할 패널을 제거합니다.","role_panel_delete"]
    ]],
    ["투표",[
      ["/투표생성","투표 생성","질문과 선택지를 입력해 새 투표를 만듭니다.","poll_create"],
      ["/투표","투표","진행 중인 투표에 참여하거나 투표 정보를 확인합니다.","poll"],
      ["/투표취소","투표 취소","진행 중인 투표를 취소합니다.","poll_cancel"],
      ["/투표종료","투표 종료","투표를 마감하고 결과를 확정합니다.","poll_close"]
    ]],
    ["차단 및 백업",[
      ["/차단목록추가","차단 목록 추가","차단할 사용자 또는 대상을 등록합니다.","blocklist_add"],
      ["/차단닉네임추가","차단 닉네임 추가","차단 대상의 닉네임 패턴을 등록합니다.","block_nickname_add"],
      ["/서버블랙리스트추가","서버 블랙리스트 추가","차단할 Discord 서버를 등록합니다.","server_blacklist_add"],
      ["/서버백업","서버 백업","지원되는 서버 설정의 백업 작업을 요청합니다.","server_backup"],
      ["/백업미리보기","백업 미리보기","백업에 포함될 항목을 미리 확인하도록 요청합니다.","backup_preview"]
    ]]
  ];
  const features = [
    ["moderation","자동검열","금지어·반복 메시지·초대 링크 등 서버 채팅 자동 검사"],
    ["tickets","티켓 시스템","운영이 중단된 기능입니다."],
    ["polls","투표","복수 선택, 익명 여부, 마감 시간 및 결과"],
    ["welcome","환영 메시지","입장 안내, 채널, 임베드 및 이미지"],
    ["goodbye","퇴장 메시지","퇴장 알림 채널과 메시지 템플릿"],
    ["auto_roles","자동 역할","신규 가입자 역할 자동 지급"],
    ["reaction_roles","역할 선택 메뉴","버튼 또는 선택 메뉴로 역할 지급"],
    ["auto_responses","문의 자동 응답","키워드별 답변과 채널 지정"],
    ["link_filter","링크 필터","허용 도메인, 초대 링크 및 위반 조치"],
    ["anti_spam","도배 방지","반복 메시지와 연속 전송 제한"],
    ["account_security","계정 보안","신규 계정 기준과 제한 정책"],
    ["warnings","경고 시스템","경고 사유, 누적 기준 및 자동 제재"],
    ["temporary_voice","임시 음성 채널","자동 생성, 인원 제한 및 자동 삭제"],
    ["server_backup","서버 백업","지원되는 역할·채널 구조 설정 내보내기"],
    ["honeypot","허니팟","지정된 함정 채널에 메시지를 작성한 계정을 영구 차단하고 기록"]
  ];
  const sid = () => serverId || ($("#managed-server-select") && $("#managed-server-select").value) || "";
  const failed = (e, message) => { if (!e) return false; console.error(e); notify(message); return true; };
  const isMissingJobsTable = e => !!e && (e.code === "PGRST205" || e.code === "42P01" || /public\.bot_jobs|bot_jobs.*schema cache|relation .*bot_jobs.*does not exist/i.test(e.message || ""));
  async function enqueueJob(jobType, payload = {}) {
    const id = sid();
    const primary = await sb.from("bot_jobs").insert({server_id:id,job_type:jobType,payload,status:"pending"});
    if (!primary.error) return {error:null,queue:"bot_jobs"};
    if (!isMissingJobsTable(primary.error)) return {error:primary.error,queue:null};
    const fallback = await sb.from("bot_commands").insert({user_id:user.id,server_id:id,command_type:jobType,payload,status:"queued"});
    return {error:fallback.error,queue:fallback.error?null:"bot_commands"};
  }
  async function ensureServer() {
    const id = sid();
    if (!id) { notify("관리할 서버를 선택해 주세요."); return false; }
    const [paid,free] = await Promise.all([
      sb.from("purchase_requests").select("server_id").eq("user_id",user.id).eq("server_id",id).eq("status","approved").gt("expires_at",new Date().toISOString()).limit(1).maybeSingle(),
      sb.from("free_entitlements").select("server_id").eq("user_id",user.id).eq("server_id",id).eq("status","active").maybeSingle()
    ]);
    if (paid.error || free.error) { console.error("server entitlement query failed:",paid.error||free.error); notify("서버 권한을 확인하지 못했어요. 잠시 후 다시 시도해 주세요."); return false; }
    if (!paid.data && !free.data) { notify("이 서버의 이용 권한이 없어요. 무료 이용 시작에서 서버를 연결해 주세요."); return false; }
    serverPlan = paid.data ? "paid" : "free";
    serverId = id;
    applyPlanRestrictions();
    return true;
  }
  async function init(options) {
    ctx=options; sb=ctx.sb; user=ctx.user; notify=ctx.notify; escapeHtml=ctx.escapeHtml; discordIds=ctx.discordIds; ctx.shell("bot","봇 관리","서버별 검열·공지·자동화 설정을 관리하세요.");
    $$("[data-bot-tab]").forEach(b=>b.addEventListener("click",()=>{const key=b.dataset.botTab;$$("[data-bot-tab]").forEach(x=>x.classList.toggle("active",x===b));$$("[data-bot-panel]").forEach(p=>p.classList.toggle("active",p.dataset.botPanel===key));}));
    $("#moderation-action").addEventListener("change",()=>$("#timeout-field").classList.toggle("hidden",$("#moderation-action").value!=="timeout"));
    $("#announcement-mention").addEventListener("change",()=>$("#announcement-role-field").classList.toggle("hidden",$("#announcement-mention").value!=="role"));
    $("#managed-server-select").addEventListener("change",async()=>{serverId=$("#managed-server-select").value;if(serverId)await loadServerData();});
    $("#reload-bot-data").addEventListener("click",loadServers);
    $("#reconnect-discord").addEventListener("click",async()=>{
      const button=$("#reconnect-discord");
      button.disabled=true;
      button.textContent="Discord 연결 중…";
      try{
        localStorage.setItem("tend-auth-next","https://tend.tendsite.shop/bot.html");
        const {data,error}=await sb.auth.signInWithOAuth({
          provider:"discord",
          options:{
            redirectTo:"https://tend.tendsite.shop/login.html",
            scopes:"identify email guilds"
          }
        });
        if(error)throw error;
        if(data?.url)location.assign(data.url);
        else throw new Error("Discord 인증 주소를 받지 못했어요.");
      }catch(error){
        try{localStorage.removeItem("tend-auth-next")}catch{}
        console.error("Discord guild reauthorization failed:",error);
        button.disabled=false;
        button.textContent="Discord 다시 연결";
        notify("Discord 서버 목록을 다시 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
      }
    });
    $("#open-discord-inventory").addEventListener("click",openDiscordInventory);
    $("#start-management").addEventListener("click",()=>management(true));
    $("#stop-management").addEventListener("click",()=>management(false));
    $("#refresh-jobs").addEventListener("click",loadJobs);
    $("#moderation-form").addEventListener("submit",saveRule);
    $("#announcement-channel-form").addEventListener("submit",saveChannel);
    $("#announcement-form").addEventListener("submit",saveAnnouncement);
    $("#blacklist-server-form").addEventListener("submit",saveBlacklistServer);
    $("#blacklist-user-form").addEventListener("submit",saveBlacklistUser);
    await loadServers();
    subscribeDiscordInventory();
  }
  function subscribeDiscordInventory() {
    if (!sb || !user) return;
    sb.channel("tend-bot-live-" + user.id)
      .on("postgres_changes", { event: "*", schema: "public", table: "discord_guilds" }, () => {
        loadServers().catch(e => console.error("Live guild refresh failed:", e));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "discord_roles" }, () => { loadDiscordInventory().catch(e => console.error("Live role refresh failed:", e)); })
      .on("postgres_changes", { event: "*", schema: "public", table: "discord_channels" }, payload => {
        if (!payload?.new?.server_id || String(payload.new.server_id) === String(sid())) {
          loadChannels().catch(e => console.error("Live channel refresh failed:", e));
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "server_feature_settings", filter: "server_id=eq." + sid() }, () => {
        loadFeatures().catch(e => console.error("Live feature settings refresh failed:", e));
      })
      .subscribe(status => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") console.warn("TEND live Discord sync subscription:", status);
      });
  }
  async function loadServers() {
    const select=$("#managed-server-select");
    const timeout=(promise,ms=20000)=>Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(new Error("서버 목록 조회 시간이 초과됐어요.")),ms))]);
    let liveGuilds=null;
    try {
      const {data:{session}}=await sb.auth.getSession();
      if(session?.provider_token){
        const response=await timeout(fetch("https://discord.com/api/v10/users/@me/guilds",{headers:{Authorization:"Bearer "+session.provider_token}}),15000);
        if(!response.ok)throw new Error("Discord 서버 목록 조회 실패 ("+response.status+")");
        const payload=await response.json();
        if(!Array.isArray(payload))throw new Error("Discord 서버 목록 응답 형식이 올바르지 않아요.");
        liveGuilds=payload;
        const {error}=await sb.functions.invoke("discord-action",{body:{action:"cache_guilds",provider_token:session.provider_token}});
        if(error)console.warn("Discord guild cache refresh failed; using live Discord response:",error);
      }
    } catch(error) { console.warn("Live Discord guild list unavailable; using saved server permissions:",error); }
    select.innerHTML='<option value="">서버 목록 불러오는 중…</option>';
    let paid,free,guildAccess;
    const cutoff=new Date(Date.now()-30*24*60*60*1000).toISOString();
    try {
      [paid,free,guildAccess]=await timeout(Promise.all([
        sb.from("purchase_requests").select("server_id,server_name,status,created_at,expires_at,plan").eq("user_id",user.id).eq("status","approved").not("server_id","is",null).order("created_at",{ascending:false}),
        sb.from("free_entitlements").select("server_id,server_name,status,created_at").eq("user_id",user.id).eq("status","active").order("created_at",{ascending:false}),
        sb.from("discord_user_guilds").select("guild_id,guild_name,is_owner,permissions,can_manage,synced_at").eq("user_id",user.id).gte("synced_at",cutoff).order("guild_name",{ascending:true})
      ]));
    } catch(e) {
      console.error("managed server list request failed:",e);
      select.innerHTML='<option value="">서버 목록을 불러오지 못했어요</option>';
      $("#managed-server-info").textContent=e.message||"서버 목록을 불러오지 못했어요. 새로고침을 눌러 다시 시도해 주세요.";
      notify("서버 목록을 불러오지 못했어요. 다시 시도해 주세요.");
      return;
    }
    if(paid.error&&free.error) {
      console.error("server entitlement queries failed:",paid.error,free.error);
      select.innerHTML='<option value="">서버 이용 권한을 확인하지 못했어요</option>';
      $("#managed-server-info").textContent=(paid.error.message||"")+(free.error.message?" · "+free.error.message:"");
      notify("서버 이용 권한을 불러오지 못했어요. 로그인 상태를 확인해 주세요.");
      return;
    }
    if(paid.error)console.warn("paid server list unavailable; continuing with FREE servers:",paid.error);
    if(free.error)console.warn("FREE server list unavailable; continuing with approved servers:",free.error);
    if(guildAccess.error)console.warn("Discord manageable guild cache unavailable:",guildAccess.error);
    const map=new Map();
    (free.data||[]).forEach(r=>{
      if(r.server_id)map.set(String(r.server_id),{...r,server_id:String(r.server_id),plan:"FREE",entitled:true,expired:false});
    });
    (paid.data||[]).forEach(r=>{
      if(!r.server_id)return;
      const id=String(r.server_id),expired=!r.expires_at||new Date(r.expires_at).getTime()<=Date.now();
      const existing=map.get(id);
      if(existing?.entitled&&!existing.expired)return;
      map.set(id,{...r,server_id:id,plan:r.plan||"유료",entitled:!expired,expired});
    });
    const guildRows=liveGuilds||guildAccess.data||[];
    guildRows.forEach(g=>{
      const rawId=g.guild_id??g.id;
      if(!rawId)return;
      const id=String(rawId);
      const permissions=String(g.permissions||"0");
      let canManage=g.owner===true||g.is_owner===true;
      try{canManage=canManage||(BigInt(permissions)&(8n|32n))!==0n}catch{}
      const name=g.guild_name||g.name||"Discord 서버";
      const existing=map.get(id);
      if(existing){
        existing.server_name=name;
        existing.requiresPermission=!canManage;
      }else{
        map.set(id,{server_id:id,server_name:name,plan:"none",entitled:false,expired:false,requiresActivation:true,requiresPermission:!canManage});
      }
    });
    let rows=[...map.values()].sort((a,b)=>String(a.server_name||"").localeCompare(String(b.server_name||""),"ko"));
    if(!rows.length){
      select.innerHTML='<option value="">표시할 Discord 서버가 없습니다.</option>';
      serverId="";serverPlan="none";applyPlanRestrictions();
      $("#managed-server-info").textContent="이용 권한이 연결된 서버가 없어요.";
      return;
    }
    let inventory={data:[],error:null};
    try {
      inventory=await timeout(sb.from("discord_guilds").select("server_id,server_name,icon_url,bot_present,synced_at").in("server_id",rows.map(r=>String(r.server_id))),12000);
    } catch(e) {
      console.warn("Discord guild inventory lookup timed out; showing saved server names:",e);
      inventory={data:[],error:e};
    }
    if(inventory.error){
      console.error("Cannot verify whether TEND bot is in each server:",inventory.error);
      select.innerHTML='<option value="">봇 연결 상태를 확인하지 못했어요</option>';
      serverId="";serverPlan="none";applyPlanRestrictions();
      $("#managed-server-info").textContent="Discord 봇 연결 상태를 확인하지 못해 서버 목록을 표시하지 않았어요. 잠시 후 새로고침해 주세요.";
      notify("봇이 초대된 서버인지 확인하지 못했어요. 다시 시도해 주세요.");
      return;
    }
    const guildMap=new Map((inventory.data||[]).map(g=>[String(g.server_id),g]));
    rows.forEach(r=>{
      const g=guildMap.get(String(r.server_id));
      r.botGuild=g||null;
      if(g?.server_name)r.server_name=g.server_name;
    });
    if(!rows.length){
      select.innerHTML='<option value="">표시할 Discord 서버가 없습니다.</option>';
      serverId="";serverPlan="none";applyPlanRestrictions();
      $("#managed-server-info").textContent="Discord 관리자 권한이 확인된 서버가 없습니다.";
      return;
    }
    const expiredRows=rows.filter(r=>r.expired);
    if(expiredRows.length){
      const names=expiredRows.slice(0,3).map(r=>r.server_name||"Discord 서버").join(", ");
      const suffix=expiredRows.length>3?" 외 "+(expiredRows.length-3)+"개":"";
      notify("이용 기간이 만료된 서버가 있어요: "+names+suffix);
    }
    const optionLabel=r=>{
      const plan=r.plan==="FREE"?"FREE":r.plan==="none"?"":r.plan;
      const state=r.requiresPermission?"관리 권한 필요":r.expired?"기간 만료":r.requiresActivation?"이용 연결 필요":plan==="FREE"?"FREE":"유료";
      const botState=r.botGuild?.bot_present===true?"봇 연결됨":"봇 초대 필요";
      return escapeHtml(r.server_name||"Discord 서버")+" · "+state+" · "+botState;
    };
    select.innerHTML='<option value="">관리할 서버 선택</option>'+rows.map(r=>{
      const disabled=!r.entitled||r.expired||r.requiresPermission||r.botGuild?.bot_present!==true;
      return '<option value="'+escapeHtml(r.server_id)+'" data-plan="'+(r.plan==="FREE"?"free":r.entitled?"paid":"none")+'" '+(disabled?'disabled':'')+'>'+optionLabel(r)+'</option>';
    }).join("");
    const selectable=rows.filter(r=>r.entitled&&!r.expired&&!r.requiresPermission&&r.botGuild?.bot_present===true);
    const previous=selectable.find(r=>String(r.server_id)===String(serverId));
    const chosen=previous||selectable[0];
    if(chosen){
      serverId=String(chosen.server_id);
      select.value=serverId;
      serverPlan=chosen.plan==="FREE"?"free":"paid";
      applyPlanRestrictions();
      await loadServerData();
    }else{
      serverId="";serverPlan="none";select.value="";
      applyPlanRestrictions();
      $("#managed-server-info").textContent="참여 중인 Discord 서버를 표시해요. 관리 권한 필요, 봇 초대 필요, 이용 연결 필요 또는 기간 만료로 표시된 서버는 해당 상태를 먼저 해결해 주세요.";
    }
  }
  function applyPlanRestrictions() {
    const free=serverPlan==="free";
    ["blacklist","discord-verification","features","moderation","announcements","jobs"].forEach(key=>{
      const tab=$('[data-bot-tab="'+key+'"]'),panel=$('[data-bot-panel="'+key+'"]');
      if(tab)tab.classList.remove("hidden");
      if(panel)panel.classList.remove("hidden");
    });
    ["start-management","stop-management"].forEach(id=>{const el=$("#"+id);if(el)el.classList.toggle("hidden",serverPlan==="none");});
    ["announcement-image-file","announcement-image","announcement-mention"].forEach(id=>{
      const el=$("#"+id);if(el)el.closest(".field")?.classList.remove("hidden");
    });
    const limit=$("#moderation-count");
    if(limit)limit.textContent=limit.textContent.replace(/\s*\/\s*5개?$/, "개");
    const notice=$("#plan-access-notice");
    if(notice){
      notice.textContent=serverPlan==="none"?"서버를 선택하면 모든 봇 관리 기능을 이용할 수 있어요.":"현재 "+(free?"FREE":"유료 이용권")+" 서버예요. TEND의 모든 봇 관리 기능을 이용할 수 있어요.";
      notice.classList.remove("hidden");
    }
  }
  function renderManagementControls(stateText) {
    const start=$("#start-management"),stop=$("#stop-management"),badge=$("#bot-status");
    if(start){start.disabled=managementBusy||managementActive;start.textContent=managementBusy&&managementTarget?"관리 시작 중…":"관리 시작";}
    if(stop){stop.disabled=managementBusy||!managementActive;stop.textContent=managementBusy&&!managementTarget?"관리 종료 중…":"관리 종료";}
    if(badge){badge.textContent=stateText||(managementActive?"관리 중":"관리 종료");badge.className="badge "+(managementActive?"green":"amber");}
  }
  let managementTarget=false;
  async function management(active) {
    if(managementBusy){notify("이미 관리 상태를 변경하고 있어요.");return;}
    if(active===managementActive){notify(active?"이미 관리 중인 서버예요.":"이미 관리가 종료된 서버예요.");return;}
    if(!await ensureServer())return;
    managementBusy=true;managementTarget=active;renderManagementControls(active?"관리 시작 중…":"관리 종료 중…");
    const result=await sb.functions.invoke("discord-action",{body:{action:"set_management",server_id:sid(),active}});
    managementBusy=false;
    if(result.error||result.data?.error){
      console.error("management action failed:",result.error,result.data);
      const detail=result.data?.error||result.error?.message||"백엔드 연결을 확인해 주세요.";
      notify(active?"관리를 시작하지 못했어요: "+detail:"관리를 종료하지 못했어요: "+detail);
      await loadServerData();
      return;
    }
    managementActive=result.data?.active===true;
    notify(managementActive?"관리를 시작했어요.":"관리를 종료했어요.");
    await loadServerData();
  }
  async function loadServerData() {
    const id=sid();
    const [paid,free,q] = await Promise.all([
      sb.from("purchase_requests").select("server_id").eq("user_id",user.id).eq("server_id",id).eq("status","approved").gt("expires_at",new Date().toISOString()).limit(1).maybeSingle(),
      sb.from("free_entitlements").select("server_id").eq("user_id",user.id).eq("server_id",id).eq("status","active").maybeSingle(),
      sb.from("managed_servers").select("*").eq("server_id",id).maybeSingle()
    ]);
    if(paid.error||free.error||q.error){notify("서버 권한 또는 상태를 불러오지 못했어요.");return;}
    if(!paid.data&&!free.data){notify("서버 이용 권한이 만료되었거나 해제되었어요.");return;}
    serverPlan=paid.data?"paid":"free";
    applyPlanRestrictions();
    const s=q.data||{};
    managementActive=s.is_active===true;
    renderManagementControls();
    $("#bot-health").textContent=s.bot_connected?"온라인":"응답 대기";
    $("#bot-health").className="badge "+(s.bot_connected?"green":"amber");
    $("#bot-last-seen").textContent=s.last_seen_at?new Date(s.last_seen_at).toLocaleString("ko-KR"):"—";
    $("#managed-server-info").textContent=($("#managed-server-select").selectedOptions[0]?.textContent||id)+" · "+(serverPlan==="free"?"FREE · 무제한":"유료 이용권")+" · "+(managementActive?"관리 중":"관리 종료");
    await Promise.all([loadRules(),loadChannels(),loadAnnouncements(),loadBlacklists(),loadFeatures(),loadJobs(),loadDiscordInventory()]);
  }
  function openDiscordInventory() {
    if(!sid()){notify("먼저 관리 대상 서버를 선택해 주세요.");return;}
    $("#discord-inventory-window")?.remove();
    const overlay=document.createElement("div");
    overlay.id="discord-inventory-window";
    overlay.className="feature-editor-backdrop";
    overlay.innerHTML='<section class="feature-editor" role="dialog" aria-modal="true" aria-labelledby="discord-inventory-title"><header><div><h2 id="discord-inventory-title">Discord 서버 정보</h2><p>서버 기본 정보, 전체 채널, 공지 채널과 역할을 확인합니다.</p></div><button type="button" class="btn btn-light" data-discord-info-close>닫기</button></header><div style="display:flex;justify-content:flex-end;margin:12px 0"><button class="btn btn-blue" id="refresh-discord-inventory" type="button">Discord 정보 새로고침</button></div><div id="discord-inventory-content"><div class="empty">서버 정보를 불러오는 중…</div></div></section>';
    document.body.append(overlay);
    overlay.querySelector("[data-discord-info-close]").addEventListener("click",()=>overlay.remove());
    overlay.addEventListener("click",e=>{if(e.target===overlay)overlay.remove();});
    overlay.querySelector("#refresh-discord-inventory").addEventListener("click",refreshDiscordInventory);
    loadDiscordInventory();
  }
  async function refreshDiscordInventory() {
    const button=$("#refresh-discord-inventory");
    if(!await ensureServer())return;
    if(button){button.disabled=true;button.textContent="Discord에서 불러오는 중…";}
    try {
      const result=await sb.functions.invoke("discord-action",{body:{action:"refresh_discord_server",server_id:sid()}});
      if(result.error||result.data?.error)throw new Error(result.data?.error||result.error?.message||"서버 정보 새로고침을 요청하지 못했어요.");
      await loadServers();
      await loadDiscordInventory();
      if(result.data?.already_running){
        notify("이미 서버 정보 새로고침을 진행하고 있어요.");
      }else{
        notify("서버 정보 새로고침을 요청했어요. 봇이 동기화를 마치면 화면을 다시 열어 확인해 주세요.");
      }
    } catch(error) {
      console.error("Discord inventory refresh failed:",error);
      notify("봇 정보를 새로고침하지 못했어요: "+(error.message||"잠시 후 다시 시도해 주세요."));
    } finally {
      if(button){button.disabled=false;button.textContent="Discord 정보 새로고침";}
    }
  }
  async function loadDiscordInventory() {
    const root=$("#discord-inventory-content");
    if(!root||!sid())return;
    const [g,c,r]=await Promise.all([
      sb.from("discord_guilds").select("server_name,description,owner_id,approximate_member_count,approximate_presence_count,channel_count,role_count,emoji_count,sticker_count,verification_level,preferred_locale,premium_tier,premium_subscription_count,synced_at").eq("server_id",sid()).maybeSingle(),
      sb.from("discord_channels").select("channel_id,channel_name,channel_type,position,parent_id,can_send").eq("server_id",sid()).order("position",{ascending:true}),
      sb.from("discord_roles").select("role_id,role_name,color,position,managed,mentionable").eq("server_id",sid()).order("position",{ascending:false})
    ]);
    if(g.error||c.error||r.error){
      console.error("Discord inventory read failed:",g.error,c.error,r.error);
      root.innerHTML='<div class="empty">전체 서버 정보 테이블을 읽지 못했어요. Supabase 마이그레이션을 실행했는지 확인해 주세요.</div>';
      return;
    }
    const guild=g.data,channels=c.data||[],roles=r.data||[];
    if(!guild){root.innerHTML='<div class="empty">아직 동기화된 정보가 없어요. 위의 Discord 정보 새로고침을 눌러 주세요.</div>';return;}
    const types={"0":"텍스트","text":"텍스트","2":"음성","voice":"음성","4":"카테고리","category":"카테고리","5":"공지 채널","news":"공지 채널","13":"스테이지","stage":"스테이지","15":"포럼","forum":"포럼","16":"미디어","media":"미디어","thread":"스레드"};
    const stats=[
      ["멤버",Number(guild.approximate_member_count||0).toLocaleString("ko-KR")],
      ["온라인",Number(guild.approximate_presence_count||0).toLocaleString("ko-KR")],
      ["전체 채널",channels.length],["공지 채널",channels.filter(x=>String(x.channel_type)==="5").length],["텍스트 채널",channels.filter(x=>String(x.channel_type)==="0").length],
      ["역할",roles.length],
      ["이모지",guild.emoji_count||0],
      ["스티커",guild.sticker_count||0]
    ];
    root.innerHTML='<div class="grid two-col">'+stats.map(x=>'<div class="setting-row"><div><strong>'+x[0]+'</strong></div><strong>'+x[1]+'</strong></div>').join("")+'</div>'+
      '<div class="setting-row"><div><strong>'+escapeHtml(guild.server_name)+'</strong><small>서버 ID: '+escapeHtml(sid())+' · 소유자 ID: '+escapeHtml(guild.owner_id||"확인 불가")+'</small></div><span class="card-note">부스트 '+(guild.premium_subscription_count||0)+'개 · Tier '+(guild.premium_tier||0)+'</span></div>'+
      (guild.description?'<p class="page-subtitle">'+escapeHtml(guild.description)+'</p>':'')+
      '<p class="card-note">마지막 동기화: '+(guild.synced_at?new Date(guild.synced_at).toLocaleString("ko-KR"):"—")+' · 언어: '+escapeHtml(guild.preferred_locale||"—")+'</p>'+
      '<div class="grid two-col" style="margin-top:14px"><div><strong>채널 목록 ('+channels.length+')</strong><div class="stack-list" style="margin-top:8px">'+(channels.length?channels.map(x=>'<div class="stack-row"><div><strong>'+escapeHtml(x.channel_name)+'</strong><small>'+escapeHtml(types[String(x.channel_type)]||"기타")+' · '+escapeHtml(x.channel_id)+(x.parent_id?' · 상위 카테고리 ID '+escapeHtml(x.parent_id):"")+'</small></div><span class="card-note">'+(x.can_send?"전송 가능":"읽기 전용")+'</span></div>').join(""):'<div class="empty">채널이 없습니다.</div>')+'</div></div>'+
      '<div><strong>역할 목록 ('+roles.length+')</strong><div class="stack-list" style="margin-top:8px">'+(roles.length?roles.map(x=>'<div class="stack-row"><div><strong>'+escapeHtml(x.role_name)+'</strong><small>'+escapeHtml(x.role_id)+(x.managed?" · 연동 역할":"")+(x.mentionable?" · 멘션 가능":"")+'</small></div><span class="card-note">위치 '+x.position+'</span></div>').join(""):'<div class="empty">역할이 없습니다.</div>')+'</div></div></div>';
  }
  async function saveRule(e) {
    e.preventDefault();if(!await ensureServer())return;
    const word=$("#moderation-word").value.trim(), match=$("#moderation-match").value, action=$("#moderation-action").value;
    const seconds=action==="timeout"?Number($("#moderation-timeout").value):null;
    if(!word){notify("금지 단어를 입력해 주세요.");return;}
    
    if(action==="timeout"&&(!Number.isInteger(seconds)||seconds<1||seconds>2419200)){notify("타임아웃은 1~2419200초로 입력해 주세요.");return;}
    const q=await sb.from("moderation_rules").insert({server_id:sid(),word,match_type:match,action_type:action,timeout_seconds:seconds,enabled:true,created_by:user.id});
    if(failed(q.error,"금지 단어를 저장하지 못했어요."))return;
    $("#moderation-word").value="";notify("금지 단어 규칙을 저장했어요.");await loadRules();
  }
  async function loadRules() {
    const t=$("#moderation-rules-list"), id=sid();
    const q=await sb.from("moderation_rules").select("id,word,match_type,action_type,timeout_seconds,enabled,created_at").eq("server_id",id).order("created_at",{ascending:false});
    if(q.error){t.innerHTML='<tr><td colspan="6" class="empty">규칙을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</td></tr>';return;}
    const labels={exact:"완전 일치",contains:"단어 포함",delete:"메시지 삭제",timeout:"타임아웃",ban:"영구 차단"};
    $("#moderation-count").textContent=(q.data||[]).length+(serverPlan==="free"?" / 5개":"개");
    t.innerHTML=q.data?.length?q.data.map(r=>'<tr><td>'+escapeHtml(r.word)+'</td><td>'+labels[r.match_type]+'</td><td>'+labels[r.action_type]+'</td><td>'+(r.timeout_seconds?r.timeout_seconds+"초":"—")+'</td><td><button class="btn btn-light" data-rule-toggle="'+r.id+'" data-enabled="'+r.enabled+'">'+(r.enabled?"사용 중":"중지됨")+'</button></td><td><button class="btn btn-danger" data-rule-delete="'+r.id+'">삭제</button></td></tr>').join(""):'<tr><td colspan="6" class="empty">등록된 금지 단어가 없습니다.</td></tr>';
    $$("[data-rule-delete]").forEach(b=>b.addEventListener("click",async()=>{if(!confirm("이 금지 단어를 삭제할까요?"))return;const r=await sb.from("moderation_rules").delete().eq("id",b.dataset.ruleDelete).eq("server_id",id);if(failed(r.error,"삭제하지 못했어요."))return;notify("금지 단어를 삭제했어요.");await loadRules();}));
    $$("[data-rule-toggle]").forEach(b=>b.addEventListener("click",async()=>{const r=await sb.from("moderation_rules").update({enabled:b.dataset.enabled!=="true",updated_at:new Date().toISOString()}).eq("id",b.dataset.ruleToggle).eq("server_id",id);if(failed(r.error,"상태를 변경하지 못했어요."))return;await loadRules();}));
  }
  async function saveChannel(e) {
    e.preventDefault();if(!await ensureServer())return;
    const id=$("#announcement-channel-id").value.trim(),name=$("#announcement-channel-name").value.trim(),def=$("#announcement-channel-default").checked;
    if(!/^\d{5,30}$/.test(id)){notify("채널 ID는 숫자 5~30자리로 입력해 주세요.");return;}
    if(def){const reset=await sb.from("announcement_channels").update({is_default:false}).eq("server_id",sid());if(failed(reset.error,"기본 채널을 변경하지 못했어요."))return;}
    const q=await sb.from("announcement_channels").upsert({server_id:sid(),channel_id:id,channel_name:name||id,is_default:def,enabled:true},{onConflict:"server_id,channel_id"});
    if(failed(q.error,"공지 채널을 저장하지 못했어요."))return;
    e.target.reset();notify("공지 채널을 저장했어요.");await loadChannels();
  }
  async function loadChannels() {
    const list=$("#announcement-channels-list"),select=$("#announcement-channel"),id=sid();
    const results=await Promise.all([
      sb.from("announcement_channels").select("id,channel_id,channel_name,is_default,enabled").eq("server_id",id).order("created_at",{ascending:true}),
      sb.from("discord_channels").select("channel_id,channel_name,channel_type,can_send,synced_at").eq("server_id",id).order("channel_name",{ascending:true})
    ]);
    const saved=results[0],discovered=results[1];
    if(saved.error){list.innerHTML='<div class="empty">저장한 채널 목록을 불러오지 못했어요.</div>';return;}
    const rows=saved.data||[], discoveredRows=discovered.error?[]:(discovered.data||[]), options=new Map();
    discoveredRows.forEach(r=>{if(r.can_send!==false)options.set(String(r.channel_id),{id:String(r.channel_id),name:r.channel_name||r.channel_id,auto:true});});
    rows.filter(r=>r.enabled).forEach(r=>options.set(String(r.channel_id),{id:String(r.channel_id),name:r.channel_name||r.channel_id,auto:false,is_default:r.is_default}));
    select.innerHTML='<option value="">기본 채널 / 자동 선택</option>'+[...options.values()].map(r=>'<option value="'+escapeHtml(r.id)+'">'+escapeHtml(r.name)+(r.auto?' · 봇 인식':'')+(r.is_default?' · 기본':'')+'</option>').join("");
    if(discovered.error){
      list.innerHTML='<div class="notice warning">자동 채널 인식 테이블을 사용할 수 없어요. Supabase 설정과 봇 동기화를 확인해 주세요.</div>'+(rows.length?rows.map(r=>'<div class="stack-row"><div><strong>'+escapeHtml(r.channel_name||r.channel_id)+'</strong><small>'+escapeHtml(r.channel_id)+(r.is_default?" · 기본 채널":"")+'</small></div><div class="stack-actions">'+(!r.is_default?'<button class="btn btn-light" data-channel-default="'+r.id+'">기본 지정</button>':"")+'<button class="btn btn-danger" data-channel-delete="'+r.id+'">삭제</button></div></div>').join(""):'<div class="empty">등록된 채널이 없습니다.</div>');
    } else {
      list.innerHTML='<div class="card-note" style="margin-bottom:8px">봇 인식 채널 '+discoveredRows.length+'개 · 전송 가능 '+discoveredRows.filter(r=>r.can_send!==false).length+'개</div>'+(discoveredRows.length?discoveredRows.map(r=>'<div class="stack-row"><div><strong>'+escapeHtml(r.channel_name||r.channel_id)+'</strong><small>'+escapeHtml(r.channel_id)+' · '+escapeHtml(r.channel_type||"채널")+(r.can_send===false?' · 전송 권한 없음':' · 자동 인식')+'</small></div></div>').join(""):'<div class="empty">봇이 인식한 채널이 없습니다. 기존 봇에서 서버·채널 정보를 Supabase로 동기화해야 해요.</div>')+(rows.length?'<div class="section-intro" style="margin-top:12px"><strong>저장된 공지 채널</strong></div>'+rows.map(r=>'<div class="stack-row"><div><strong>'+escapeHtml(r.channel_name||r.channel_id)+'</strong><small>'+escapeHtml(r.channel_id)+(r.is_default?" · 기본 채널":"")+'</small></div><div class="stack-actions">'+(!r.is_default?'<button class="btn btn-light" data-channel-default="'+r.id+'">기본 지정</button>':"")+'<button class="btn btn-danger" data-channel-delete="'+r.id+'">삭제</button></div></div>').join(""):'');
    }
    $$("[data-channel-default]").forEach(b=>b.addEventListener("click",async()=>{const reset=await sb.from("announcement_channels").update({is_default:false}).eq("server_id",sid());if(failed(reset.error,"기본 채널을 변경하지 못했어요."))return;const r=await sb.from("announcement_channels").update({is_default:true}).eq("id",b.dataset.channelDefault).eq("server_id",sid());if(failed(r.error,"기본 채널을 변경하지 못했어요."))return;await loadChannels();}));
    $$("[data-channel-delete]").forEach(b=>b.addEventListener("click",async()=>{if(!confirm("이 공지 채널을 삭제할까요?"))return;const r=await sb.from("announcement_channels").delete().eq("id",b.dataset.channelDelete).eq("server_id",sid());if(failed(r.error,"채널을 삭제하지 못했어요."))return;await loadChannels();}));
  }
  async function saveAnnouncement(e) {
    e.preventDefault();
    const form=e.currentTarget;
    if(!form){notify("공지 작성 화면을 확인할 수 없어요. 새로고침해 주세요.");return;}
    if(!await ensureServer())return;
    const submit=form.querySelector('button[type="submit"]');
    const title=$("#announcement-title").value.trim(),content=$("#announcement-content").value.trim(),channel=$("#announcement-channel").value||null,mention=$("#announcement-mention").value;
    let image=$("#announcement-image").value.trim()||null;
    const file=$("#announcement-image-file").files[0]||null;
    if(!content){notify("공지 내용을 입력해 주세요.");return;}
    if(image&&!/^https?:\/\//i.test(image)){notify("이미지 주소는 http 또는 https URL이어야 해요.");return;}
    if(file){
      if(!file.type.startsWith("image/")||file.size>8*1024*1024){notify("이미지는 8MB 이하의 이미지 파일만 첨부할 수 있어요.");return;}
      const path=sid()+"/"+Date.now()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
      const upload=await sb.storage.from("announcement-images").upload(path,file,{upsert:false,contentType:file.type});
      if(upload.error){console.error(upload.error);notify("이미지를 업로드하지 못했어요: "+(upload.error.message||"저장소 설정을 확인해 주세요."));return;}
      image=sb.storage.from("announcement-images").getPublicUrl(path).data.publicUrl;
    }
    let roles=[];
    if(mention==="role"){
      roles=$("#announcement-role-ids").value.split(",").map(x=>x.trim()).filter(Boolean);
      if(!roles.length||roles.some(x=>!/^[0-9]{5,30}$/.test(x))){notify("역할 ID를 숫자로 입력해 주세요. 여러 개는 쉼표로 구분합니다.");return;}
    }
    if(submit){submit.disabled=true;submit.textContent="전송 중…";}
    try {
      const result=await sb.functions.invoke("discord-action",{body:{action:"send_announcement",server_id:sid(),channel_id:channel,title,content,image_url:image,mention,role_ids:roles}});
      if(result.error||result.data?.error)throw new Error(result.data?.error||result.error?.message||"백엔드 연결을 확인해 주세요.");
      form.reset();$("#announcement-role-field")?.classList.add("hidden");
      notify("공지를 Discord에 전송하고 내역에 저장했어요.");
      await loadAnnouncements();
    } catch(err) {
      console.error("announcement send failed:",err);
      notify("공지를 등록하지 못했어요: "+(err.message||"잠시 후 다시 시도해 주세요."));
    } finally {if(submit){submit.disabled=false;submit.textContent="공지 바로 보내기";}}
  }
  async function loadAnnouncements() {
    const t=$("#announcements-list");
    if(!t||!sid())return;
    const [announcementResult,commandResult]=await Promise.all([
      sb.from("announcements").select("id,title,status,channel_id,created_at,dashboard_command_id").eq("server_id",sid()).order("created_at",{ascending:false}).limit(50),
      sb.from("bot_commands").select("id,command_type,status,payload,result,created_at").eq("server_id",sid()).eq("user_id",user.id).eq("command_type","post_announcement").order("created_at",{ascending:false}).limit(50)
    ]);
    if(announcementResult.error&&commandResult.error){
      console.error("announcement history query failed:",announcementResult.error,commandResult.error);
      t.innerHTML='<tr><td colspan="5" class="empty">공지 내역을 불러오지 못했어요. 데이터베이스 설정을 확인해 주세요.</td></tr>';
      return;
    }
    const commands=commandResult.data||[];
    const commandById=new Map(commands.map(r=>[String(r.id),r]));
    const linked=new Set();
    const rows=(announcementResult.data||[]).map(r=>{
      const commandId=r.dashboard_command_id?String(r.dashboard_command_id):"";
      const command=commandId?commandById.get(commandId):null;
      if(command)linked.add(commandId);
      const commandStatus=command?.status;
      const status=commandStatus==="completed"?"sent":commandStatus==="failed"?"failed":commandStatus==="processing"?"processing":commandStatus==="queued"||commandStatus==="pending"?"queued":r.status;
      return {id:r.id,command_id:commandId,title:r.title,channel_id:r.channel_id,created_at:r.created_at,status,error_message:command?.result||"",pendingCommand:false};
    });
    commands.forEach(r=>{
      if(linked.has(String(r.id)))return;
      const payload=r.payload||{};
      rows.push({
        id:null,command_id:r.id,title:payload.title||"공지",channel_id:payload.channel_id||"",
        created_at:r.created_at,status:r.status==="completed"?"sent":r.status==="failed"?"failed":r.status==="processing"?"processing":"queued",
        error_message:r.result||"",pendingCommand:true
      });
    });
    rows.sort((x,y)=>new Date(y.created_at)-new Date(x.created_at));
    const states={queued:["발송 대기","amber"],pending:["발송 대기","amber"],processing:["전송 중","blue"],sent:["발송 완료","green"],completed:["발송 완료","green"],failed:["실패","red"],deleted:["삭제됨",""]};
    t.innerHTML=rows.length?rows.map(r=>{
      const st=states[r.status]||[r.status||"확인 필요",""];
      const detail=r.error_message?'<small class="reason-text">'+escapeHtml(r.error_message)+'</small>':"";
      const action=r.pendingCommand?"—":r.status!=="deleted"?'<button class="btn btn-danger" data-announcement-delete="'+escapeHtml(r.id)+'">삭제</button>':"—";
      return '<tr><td>'+new Date(r.created_at).toLocaleString("ko-KR")+'</td><td>'+escapeHtml(r.title||"(제목 없음)")+detail+'</td><td><span class="badge '+st[1]+'">'+st[0]+'</span></td><td>'+escapeHtml(r.channel_id||"기본 채널")+'</td><td>'+action+'</td></tr>';
    }).join(""):'<tr><td colspan="5" class="empty">등록된 공지가 없습니다.</td></tr>';
    $$("[data-announcement-delete]").forEach(b=>b.addEventListener("click",async()=>{
      if(!confirm("사이트의 공지 내역에서 삭제할까요?"))return;
      const id=b.dataset.announcementDelete;
      const update=await sb.from("announcements").update({status:"deleted",updated_at:new Date().toISOString()}).eq("id",id).eq("server_id",sid());
      if(failed(update.error,"공지 내역을 삭제하지 못했어요."))return;
      notify("공지 내역을 삭제했어요.");await loadAnnouncements();
    }));
  }
  async function saveBlacklistServer(e) {
    e.preventDefault();if(!await ensureServer())return;
    const id=$("#blacklist-server-id").value.trim(),invite=$("#blacklist-server-invite").value.trim()||null,reason=$("#blacklist-server-reason").value.trim();
    if(!/^\d{5,30}$/.test(id)){notify("차단 대상 서버 ID는 숫자로 입력해 주세요.");return;}
    if(invite&&!/discord\.gg\/|discord\.com\/invite\//i.test(invite)){notify("Discord 초대 링크를 입력해 주세요.");return;}
    const q=await sb.from("server_blacklists").upsert({managed_server_id:sid(),blocked_server_id:id,invite_url:invite,reason,enabled:true},{onConflict:"managed_server_id,blocked_server_id"});
    if(failed(q.error,"블랙리스트 서버를 저장하지 못했어요."))return;e.target.reset();notify("블랙리스트 서버를 저장했어요.");await loadBlacklists();
  }
  async function saveBlacklistUser(e) {
    e.preventDefault();if(!await ensureServer())return;
    const id=$("#blacklist-user-id").value.trim(),name=$("#blacklist-user-name").value.trim(),reason=$("#blacklist-user-reason").value.trim();
    if(!id&&!name){notify("사용자 ID 또는 닉네임을 입력해 주세요.");return;}
    if(id&&!/^\d{5,30}$/.test(id)){notify("사용자 ID는 숫자로 입력해 주세요.");return;}
    const q=await sb.from("user_blacklists").insert({server_id:sid(),discord_user_id:id||null,username:name||null,reason,enabled:true});
    if(failed(q.error,"사용자 차단 목록을 저장하지 못했어요."))return;e.target.reset();notify("사용자 차단 목록에 추가했어요.");await loadBlacklists();
  }
  async function loadBlacklists() {
    const servers=$("#blacklist-servers-list"),users=$("#blacklist-users-list");
    const results=await Promise.all([sb.from("server_blacklists").select("id,blocked_server_id,invite_url,reason,enabled").eq("managed_server_id",sid()).order("created_at",{ascending:false}),sb.from("user_blacklists").select("id,discord_user_id,username,reason,enabled").eq("server_id",sid()).order("created_at",{ascending:false})]);
    const a=results[0],b=results[1];
    servers.innerHTML=a.error?'<div class="empty">목록을 불러오지 못했어요.</div>':a.data?.length?a.data.map(r=>'<div class="stack-row"><div><strong>'+escapeHtml(r.blocked_server_id)+'</strong><small>'+escapeHtml(r.reason)+' · '+(r.enabled?"활성":"중지")+'</small></div><button class="btn btn-danger" data-blacklist-server-delete="'+r.id+'">삭제</button></div>').join(""):'<div class="empty">등록된 서버가 없습니다.</div>';
    users.innerHTML=b.error?'<div class="empty">목록을 불러오지 못했어요.</div>':b.data?.length?b.data.map(r=>'<div class="stack-row"><div><strong>'+escapeHtml(r.username||r.discord_user_id||"사용자")+'</strong><small>'+(r.discord_user_id?"ID: "+escapeHtml(r.discord_user_id)+" · ":"")+escapeHtml(r.reason)+'</small></div><button class="btn btn-danger" data-blacklist-user-delete="'+r.id+'">삭제</button></div>').join(""):'<div class="empty">등록된 사용자가 없습니다.</div>';
    $$("[data-blacklist-server-delete]").forEach(btn=>btn.addEventListener("click",async()=>{const q=await sb.from("server_blacklists").delete().eq("id",btn.dataset.blacklistServerDelete).eq("managed_server_id",sid());if(failed(q.error,"삭제하지 못했어요."))return;await loadBlacklists();}));
    $$("[data-blacklist-user-delete]").forEach(btn=>btn.addEventListener("click",async()=>{const q=await sb.from("user_blacklists").delete().eq("id",btn.dataset.blacklistUserDelete).eq("server_id",sid());if(failed(q.error,"삭제하지 못했어요."))return;await loadBlacklists();}));
  }
  const featureFields = {
    moderation:[],
    tickets:[["panel_channel_id","패널 게시 채널","channel:text"],["support_role_ids","담당 역할 ID (쉼표 구분)","list"],["category_id","티켓 카테고리","category"],["welcome_message","티켓 생성 안내","textarea"],["close_message","종료 안내","textarea"]],
    polls:[["default_duration_minutes","기본 진행 시간(분)","number"],["allow_multiple","복수 선택 허용","boolean"],["anonymous","익명 투표","boolean"],["results_channel_id","결과 채널","channel:text"]],
    welcome:[["channel_id","환영 채널","channel:text"],["message","환영 메시지 ({user}, {server} 사용 가능)","textarea"],["embed_color","임베드 색상 (HEX)","text"],["image_url","이미지 URL","text"]],
    goodbye:[["channel_id","퇴장 알림 채널","channel:text"],["message","퇴장 메시지 ({user}, {server} 사용 가능)","textarea"]],
    auto_roles:[["role_ids","자동 지급 역할 ID (쉼표 구분)","list"],["delay_seconds","지급 대기 시간(초)","number"]],
    reaction_roles:[["channel_id","역할 패널 채널","channel:text"],["message_id","역할 패널 메시지 ID","text"],["roles","역할 목록 (이모지:역할ID, 쉼표 구분)","textarea"],["mode","선택 방식 (button/select)","select:button,select"]],
    auto_responses:[["channel_ids","적용 채널 (여러 개 선택, 비우면 전체)","channels:text"],["responses","자동 응답 규칙 (키워드=답변, 한 줄에 하나)","textarea"],["ignore_bots","봇 메시지 무시","boolean"]],
    link_filter:[["allowed_domains","허용 도메인 (쉼표 구분)","list"],["block_invites","Discord 초대 링크 차단","boolean"],["action","위반 조치","select:delete,warn,timeout"],["timeout_seconds","타임아웃 시간(초)","number"]],
    anti_spam:[["max_messages","허용 메시지 수","number"],["interval_seconds","측정 시간(초)","number"],["duplicate_limit","동일 메시지 반복 허용 횟수","number"],["action","위반 조치","select:delete,warn,timeout"],["timeout_seconds","타임아웃 시간(초)","number"]],
    account_security:[["minimum_account_age_days","최소 계정 생성 기간(일)","number"],["new_member_action","신규 계정 조치","select:flag,timeout,kick"],["timeout_seconds","타임아웃 시간(초)","number"],["alert_channel_id","보안 알림 채널","channel:text"]],
    server_logs:[["channel_id","로그 채널","channel:text"],["message_events","메시지 변경/삭제 기록","boolean"],["member_events","입퇴장 기록","boolean"],["role_events","역할 변경 기록","boolean"],["voice_events","음성 채널 이동 기록","boolean"]],
    warnings:[["max_warnings","누적 경고 기준","number"],["action","기준 도달 시 조치","select:none,timeout,kick,ban"],["timeout_seconds","타임아웃 시간(초)","number"],["notify_user","대상자에게 안내","boolean"]],
    temporary_voice:[["lobby_channel_id","임시 채널 생성용 대기 음성 채널","channel:voice"],["category_id","임시 채널 카테고리","category"],["default_user_limit","기본 인원 제한","number"],["delete_empty_after_seconds","빈 채널 삭제 대기(초)","number"]],
    server_backup:[["backup_channel_id","백업 알림 채널","channel:text"],["include_roles","역할 구조 포함","boolean"],["include_channels","채널 구조 포함","boolean"],["include_permissions","권한 설정 포함","boolean"],["schedule_hours","자동 백업 주기(시간, 0=끔)","number"]],
    honeypot:[["alert_channel_id","차단 알림 채널 ID (선택)","text"],["exempt_role_ids","차단 제외 역할 ID (쉼표 구분)","list"],["ban_reason","영구 차단 사유","textarea"],["delete_message","감지 메시지 삭제","boolean"]]
  };
  function channelKind(value) {
    const raw=String(value??"").toLowerCase();
    const map={"0":"text","2":"voice","4":"category","5":"news","13":"stage","15":"forum","16":"media"};
    return map[raw]||raw;
  }
  function ensureChannelTreeStyles() {
    if(document.getElementById("tend-channel-tree-styles"))return;
    const style=document.createElement("style");
    style.id="tend-channel-tree-styles";
    style.textContent=".channel-tree{border:1px solid #dfe3eb;border-radius:11px;background:#fff;overflow:hidden;max-height:310px;overflow-y:auto}.channel-tree-group+.channel-tree-group{border-top:1px solid #edf0f4}.channel-tree-category{display:flex;align-items:center;gap:8px;width:100%;padding:10px 11px;background:#f8f9fb;color:#343a46;text-align:left;font-size:12px;font-weight:750}.channel-tree-category:hover,.channel-tree-item:hover{background:#f2f5fb}.channel-tree-category .tree-chevron{width:14px;color:#858d9a;transition:transform .15s}.channel-tree-category[aria-expanded=true] .tree-chevron{transform:rotate(90deg)}.channel-tree-category .tree-count{margin-left:auto;color:#9299a5;font-size:10px;font-weight:600}.channel-tree-children{padding:3px 7px 7px 24px}.channel-tree-children[hidden]{display:none}.channel-tree-item{display:flex;align-items:center;gap:9px;width:100%;padding:8px 9px;border:0;border-radius:7px;background:transparent;color:#505866;text-align:left;font-size:12px}.channel-tree-item[aria-selected=true]{background:#edf3ff;color:#245fdc;font-weight:750}.channel-tree-item:disabled{opacity:.55;cursor:default}.channel-tree-item .tree-check{width:15px;height:15px;border:1px solid #cbd2de;border-radius:4px;display:grid;place-items:center;font-size:10px;flex:none}.channel-tree-item[aria-selected=true] .tree-check{background:#356df3;border-color:#356df3;color:#fff}.channel-tree-empty{padding:14px;color:#8a919e;font-size:11px}.channel-tree-help{display:block;margin-top:6px;color:#9096a1;font-size:11px;line-height:1.6}html.theme-dark .channel-tree{background:#111821;border-color:#354255}html.theme-dark .channel-tree-category{background:#202b3a;color:#edf1f7}html.theme-dark .channel-tree-item{color:#c5ceda}html.theme-dark .channel-tree-item[aria-selected=true]{background:#20395f;color:#9fc0ff}html.theme-dark .channel-tree-item .tree-check{border-color:#536176}@media(max-width:560px){.channel-tree{max-height:260px}}";
    document.head.append(style);
  }
  function featureFieldHtml(featureKey, field, settings, inventory) {
    const [key,label,type]=field, value=settings[key];
    const id="feature-field-"+featureKey+"-"+key;
    if(type==="boolean") return '<label class="feature-editor-check"><input type="checkbox" id="'+id+'" data-setting-key="'+key+'" '+(value===true?"checked":"")+'><span>'+escapeHtml(label)+'</span></label>';
    if(type==="textarea") return '<label class="field"><span>'+escapeHtml(label)+'</span><textarea id="'+id+'" data-setting-key="'+key+'" rows="3">'+escapeHtml(Array.isArray(value)?value.join("\\n"):value??"")+'</textarea></label>';
    if(type==="list") return '<label class="field"><span>'+escapeHtml(label)+'</span><input id="'+id+'" data-setting-key="'+key+'" value="'+escapeHtml(Array.isArray(value)?value.join(", "):value??"")+'" placeholder="쉼표로 구분"></label>';
    if(type==="category"){
      const categories=inventory.channels.filter(x=>channelKind(x.channel_type)==="category").sort((a,b)=>(a.position??0)-(b.position??0));
      const selected=value==null?"":String(value);
      const options=categories.map(x=>'<option value="'+escapeHtml(String(x.channel_id))+'" '+(selected===String(x.channel_id)?"selected":"")+'>'+escapeHtml(x.channel_name||"이름 없는 카테고리")+'</option>').join("");
      const stale=selected&&!categories.some(x=>String(x.channel_id)===selected)?'<option value="'+escapeHtml(selected)+'" selected>기존 저장 항목 · '+escapeHtml(selected)+'</option>':"";
      return '<label class="field"><span>'+escapeHtml(label)+'</span><select id="'+id+'" data-setting-key="'+key+'"><option value="">카테고리를 선택하세요</option>'+options+stale+'</select></label>';
    }
    if(type==="channels:text"||type==="channel:text"||type==="channel:voice"){
      const multi=type==="channels:text";
      const selected=(multi?(Array.isArray(value)?value.map(String):typeof value==="string"?value.split(",").map(x=>x.trim()).filter(Boolean):[]):value?[String(value)]:[]);
      const allowed=type==="channel:voice"?new Set(["voice"]):new Set(["text","news","forum","media"]);
      const rows=inventory.channels.filter(x=>allowed.has(channelKind(x.channel_type)));
      const categories=inventory.channels.filter(x=>channelKind(x.channel_type)==="category").sort((a,b)=>(a.position??0)-(b.position??0));
      const byParent=new Map();
      rows.forEach(x=>{const parent=String(x.parent_id||"");if(!byParent.has(parent))byParent.set(parent,[]);byParent.get(parent).push(x);});
      const renderItem=x=>{
        const channelId=String(x.channel_id),kind=channelKind(x.channel_type);
        const icon=kind==="voice"?"◖":kind==="forum"?"▤":kind==="news"?"▣":kind==="media"?"▧":"#";
        const labelText=(x.channel_name||"이름 없는 채널")+(x.can_send===false?" · 봇 권한 확인 필요":"");
        return '<button type="button" class="channel-tree-item" data-tree-option="'+escapeHtml(channelId)+'" aria-selected="'+(selected.includes(channelId)?"true":"false")+'"><span class="tree-check">'+(selected.includes(channelId)?"✓":"")+'</span><span>'+icon+'</span><span>'+escapeHtml(labelText)+'</span></button>';
      };
      const renderGroup=(category,items,index)=>{
        const groupId=id+"-group-"+index;
        return '<section class="channel-tree-group"><button type="button" class="channel-tree-category" data-tree-toggle="'+groupId+'" aria-expanded="true"><span class="tree-chevron">›</span><span>▰</span><span>'+escapeHtml(category.channel_name||"이름 없는 카테고리")+'</span><span class="tree-count">'+items.length+'</span></button><div class="channel-tree-children" id="'+groupId+'">'+(items.length?items.map(renderItem).join(""):'<div class="channel-tree-empty">표시할 항목이 없습니다.</div>')+'</div></section>';
      };
      let tree="";
      categories.forEach((cat,index)=>{const items=(byParent.get(String(cat.channel_id))||[]).sort((a,b)=>(a.position??0)-(b.position??0));tree+=renderGroup(cat,items,index);});
      const uncategorized=(byParent.get("")||[]).sort((a,b)=>(a.position??0)-(b.position??0));
      if(uncategorized.length)tree+='<section class="channel-tree-group"><button type="button" class="channel-tree-category" data-tree-toggle="'+id+'-uncategorized" aria-expanded="true"><span class="tree-chevron">›</span><span>▰</span><span>미분류 채널</span><span class="tree-count">'+uncategorized.length+'</span></button><div class="channel-tree-children" id="'+id+'-uncategorized">'+uncategorized.map(renderItem).join("")+'</div></section>';
      const known=new Set(inventory.channels.map(x=>String(x.channel_id)));
      const stale=selected.filter(x=>!known.has(x));
      if(stale.length)tree+='<section class="channel-tree-group"><div class="channel-tree-category"><span>저장된 항목</span></div><div class="channel-tree-children">'+stale.map(x=>'<button type="button" class="channel-tree-item" data-tree-option="'+escapeHtml(x)+'" aria-selected="true"><span class="tree-check">✓</span><span>?</span><span>기존 저장 ID · '+escapeHtml(x)+'</span></button>').join("")+'</div></section>';
      const placeholder=type==="channel:voice"?"음성 채널을 선택하세요":"채널을 선택하세요";
      const selectedNames=selected.map(x=>{const found=inventory.channels.find(c=>String(c.channel_id)===x);return found?.channel_name||x;});
      return '<label class="field"><span>'+escapeHtml(label)+'</span><input type="hidden" id="'+id+'" data-setting-key="'+key+'" data-channel-tree="'+(multi?"multiple":"single")+'" value="'+escapeHtml(selected.join(","))+'"><div class="channel-tree" data-channel-tree-ui="'+id+'">'+(tree||'<div class="channel-tree-empty">표시할 항목이 없어요. Discord 정보 새로고침 후 다시 시도해 주세요.</div>')+'</div><small class="channel-tree-help">'+(selected.length?"선택됨: "+escapeHtml(selectedNames.join(", "))+". ":"")+placeholder+(multi?" · 여러 항목 선택 가능":"")+'</small></label>';
    }
    if(type.startsWith("select:")) return '<label class="field"><span>'+escapeHtml(label)+'</span><select id="'+id+'" data-setting-key="'+key+'">'+type.slice(7).split(",").map(v=>'<option value="'+v+'" '+(String(value??"")===v?"selected":"")+'>'+v+'</option>').join("")+'</select></label>';
    return '<label class="field"><span>'+escapeHtml(label)+'</span><input id="'+id+'" data-setting-key="'+key+'" type="'+(type==="number"?"number":"text")+'" value="'+escapeHtml(value??"")+'"></label>';
  }
  async function openFeatureEditor(featureKey, feature, settings, enabled) {
    if(featureKey==="tickets"){notify("티켓 시스템은 현재 운영이 중단되어 있어요.");return;}
    document.querySelector("#feature-editor-backdrop")?.remove();
    const fields=featureFields[featureKey]||[];
    const needsInventory=fields.some(f=>["channel:text","channel:voice","channels:text","category"].includes(f[2]));
    let inventory={channels:[]};
    if(needsInventory){
      const result=await sb.from("discord_channels").select("channel_id,channel_name,channel_type,parent_id,can_send").eq("server_id",sid()).order("position",{ascending:true});
      if(result.error){console.error("Discord channel inventory failed:",result.error);notify("채널 목록을 불러오지 못했어요. Discord 정보 새로고침 후 다시 시도해 주세요.");}
      else inventory.channels=result.data||[];
    }
    const backdrop=document.createElement("div");
    backdrop.id="feature-editor-backdrop";
    backdrop.className="feature-editor-backdrop";
    const honeypotTop=featureKey==="honeypot"?'<section class="card" style="margin-bottom:16px"><div class="card-head"><div><div class="card-title">허니팟 채널 생성</div><p class="page-subtitle">봇이 선택한 서버에 전용 텍스트 채널을 만들어요.</p></div></div><label class="field"><span>새 채널 이름</span><input id="honeypot-channel-name" maxlength="91" value="honeypot" placeholder="honeypot"></label><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn btn-blue" id="honeypot-create-channel">Discord 채널 생성</button><button type="button" class="btn btn-light" id="honeypot-refresh-channel">상태 새로고침</button></div><div id="honeypot-channel-state" class="notice" style="margin-top:10px">'+(settings.channel_id?'현재 연결된 채널: '+escapeHtml(settings.channel_name||"허니팟 채널")+' · '+escapeHtml(settings.channel_id):'아직 생성된 허니팟 채널이 없어요.')+'</div></section>':"";
    backdrop.innerHTML='<section class="feature-editor" role="dialog" aria-modal="true" aria-labelledby="feature-editor-title"><header><div><h2 id="feature-editor-title">'+escapeHtml(feature[1])+'</h2><p>'+escapeHtml(feature[2])+'</p></div><button type="button" class="btn btn-light" data-editor-close>닫기</button></header><form id="feature-editor-form">'+honeypotTop+'<div class="feature-editor-fields">'+fields.map(f=>featureFieldHtml(featureKey,f,settings,inventory)).join("")+'</div>'+(needsInventory&&!inventory.channels.length?'<p class="card-note">채널 목록이 비어 있다면 먼저 봇 관리 상단의 Discord 정보 새로고침을 실행해 주세요.</p>':'')+'<label class="feature-editor-check feature-editor-enabled"><input type="checkbox" id="feature-editor-enabled" '+(enabled?"checked":"")+'><span>이 기능 사용</span></label><footer><button type="button" class="btn btn-light" data-editor-close>취소</button><button class="btn btn-blue" type="submit">설정 저장 및 적용</button></footer></form></section>';
    document.body.append(backdrop);
    if(needsInventory){
      ensureChannelTreeStyles();
      backdrop.querySelectorAll("[data-channel-tree-ui]").forEach(tree=>{
        const input=backdrop.querySelector("#"+CSS.escape(tree.dataset.channelTreeUi));
        const multi=input?.dataset.channelTree==="multiple";
        const help=tree.parentElement.querySelector(".channel-tree-help");
        tree.addEventListener("click",event=>{
          const toggle=event.target.closest("[data-tree-toggle]");
          if(toggle){
            const panel=tree.querySelector("#"+CSS.escape(toggle.dataset.treeToggle));
            if(panel){panel.hidden=!panel.hidden;toggle.setAttribute("aria-expanded",String(!panel.hidden));}
            return;
          }
          const option=event.target.closest("[data-tree-option]");
          if(!option||option.disabled||!input)return;
          const value=option.dataset.treeOption;
          let values=(input.value||"").split(",").map(x=>x.trim()).filter(Boolean);
          if(multi)values=values.includes(value)?values.filter(x=>x!==value):[...values,value];
          else values=values.includes(value)?[]:[value];
          input.value=values.join(",");
          tree.querySelectorAll("[data-tree-option]").forEach(item=>{
            const active=values.includes(item.dataset.treeOption);
            item.setAttribute("aria-selected",String(active));
            const check=item.querySelector(".tree-check");
            if(check)check.textContent=active?"✓":"";
          });
          if(help){
            const names=values.map(id=>{const item=inventory.channels.find(x=>String(x.channel_id)===id);return item?.channel_name||id;});
            help.textContent=(names.length?"선택됨: "+names.join(", ")+". ":"")+(multi?"여러 채널을 선택할 수 있어요.":"항목을 선택하세요.");
          }
        });
      });
    }
    if(featureKey==="honeypot"){
      const state=backdrop.querySelector("#honeypot-channel-state");
      const refresh=async()=>{
        const current=await sb.from("server_feature_settings").select("settings,enabled").eq("server_id",sid()).eq("feature_key","honeypot").maybeSingle();
        if(current.error){state.textContent="설정을 확인하지 못했어요: "+current.error.message;return;}
        const value=current.data?.settings||{};
        settings=value;
        state.textContent=value.channel_id?"현재 연결된 채널: #"+(value.channel_name||"honeypot")+" · "+value.channel_id:"아직 생성된 허니팟 채널이 없어요.";
      };
      backdrop.querySelector("#honeypot-refresh-channel").addEventListener("click",refresh);
      backdrop.querySelector("#honeypot-create-channel").addEventListener("click",async()=>{
        const button=backdrop.querySelector("#honeypot-create-channel");
        const channelName=backdrop.querySelector("#honeypot-channel-name").value.trim().toLowerCase();
        if(!/^[a-z0-9][a-z0-9_-]{0,90}$/.test(channelName)){notify("채널 이름은 영문 소문자, 숫자, - 또는 _로 1~91자 입력해 주세요.");return;}
        if(settings.channel_id&&!confirm("이미 허니팟 채널이 연결되어 있어요. 새 채널을 추가로 만들까요?"))return;
        if(!await ensureServer())return;
        button.disabled=true;button.textContent="생성 요청 중…";
        const queued=await sb.from("bot_jobs").insert({server_id:sid(),job_type:"honeypot.create_channel",payload:{channel_name:channelName},status:"pending"});
        if(queued.error){console.error("honeypot channel job enqueue failed:",queued.error);notify("채널 생성 요청을 등록하지 못했어요: "+queued.error.message);button.disabled=false;button.textContent="Discord 채널 생성";return;}
        state.textContent="생성 요청을 접수했어요. 봇이 채널을 만들면 '상태 새로고침'을 눌러 확인해 주세요.";
        notify("허니팟 채널 생성 요청을 보냈어요.");
        button.disabled=false;button.textContent="다시 채널 생성 요청";
      });
    }
    backdrop.querySelectorAll("[data-editor-close]").forEach(b=>b.addEventListener("click",()=>backdrop.remove()));
    backdrop.addEventListener("click",e=>{if(e.target===backdrop)backdrop.remove();});
    backdrop.querySelector("#feature-editor-form").addEventListener("submit",async e=>{
      e.preventDefault();
      const button=e.submitter;button.disabled=true;button.textContent="저장 중…";
      const next={...settings};
      backdrop.querySelectorAll("[data-setting-key]").forEach(el=>{
        const key=el.dataset.settingKey,fieldType=featureFields[featureKey].find(f=>f[0]===key)?.[2];
        if(el.type==="checkbox") next[key]=el.checked;
        else if(el.type==="number") next[key]=el.value===""?null:Number(el.value);
        else if(el.dataset.channelTree==="multiple") next[key]=el.value.split(",").map(v=>v.trim()).filter(Boolean);
        else if(el.dataset.channelTree==="single") next[key]=el.value.split(",").filter(Boolean)[0]||null;
        else if(el.tagName==="SELECT"&&el.multiple) next[key]=[...el.selectedOptions].map(o=>o.value);
        else if(el.tagName==="SELECT") next[key]=el.value||null;
        else if(fieldType==="list") next[key]=el.value.split(",").map(v=>v.trim()).filter(Boolean);
        else next[key]=el.value;
      });
      const nextEnabled=backdrop.querySelector("#feature-editor-enabled").checked;
      const saved=await sb.from("server_feature_settings").upsert({server_id:sid(),feature_key:featureKey,settings:next,enabled:nextEnabled,updated_at:new Date().toISOString()},{onConflict:"server_id,feature_key"});
      if(failed(saved.error,"기능 설정을 저장하지 못했어요.")){button.disabled=false;button.textContent="설정 저장 및 적용";return;}
      backdrop.remove();notify(nextEnabled?"설정을 저장했어요. 봇이 이 기능을 지원하면 바로 적용돼요.":"설정을 저장했어요.");await loadFeatures();
    });
  }
  async function loadFeatures() {
    const box=$("#feature-settings-list");
    if(!box)return;
    const q=await sb.from("server_feature_settings").select("feature_key,settings,enabled").eq("server_id",sid());
    if(q.error){box.innerHTML='<div class="empty">기능 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</div>';return;}
    const rows=new Map((q.data||[]).map(r=>[r.feature_key,r]));
    const ticketRow=rows.get("tickets");
    if(ticketRow?.enabled){
      const stopped=await sb.from("server_feature_settings").upsert({server_id:sid(),feature_key:"tickets",settings:ticketRow.settings||{},enabled:false,updated_at:new Date().toISOString()},{onConflict:"server_id,feature_key"});
      if(stopped.error){console.error("Ticket system stop failed:",stopped.error);box.innerHTML='<div class="empty">티켓 시스템 중단 상태를 저장하지 못했어요. 다시 불러와 주세요.</div>';return;}
      rows.set("tickets",{...ticketRow,enabled:false});
    }
    box.innerHTML=features.map(f=>{
      const isTicket=f[0]==="tickets",r=rows.get(f[0]),enabled=isTicket?false:!!r?.enabled;
      return '<article class="feature-setting-card"><div class="feature-setting-head"><div><strong>'+escapeHtml(f[1])+'</strong><small>'+escapeHtml(f[2])+'</small></div><span class="badge '+(isTicket?"amber":enabled?"green":"")+'" data-feature-state="'+f[0]+'">'+(isTicket?"중단":enabled?"사용 중":"중지")+'</span></div><div class="feature-setting-actions"><label class="feature-toggle" aria-label="'+escapeHtml(f[1])+' 사용 여부"><input type="checkbox" data-feature-toggle="'+f[0]+'" '+(enabled?"checked":"")+(isTicket?" disabled":"")+'><span class="feature-toggle-track"></span></label><button type="button" class="btn btn-light" data-feature-edit="'+f[0]+'" '+(isTicket?"disabled":"")+'>'+(isTicket?"운영 중단":"세부 설정 <span>→</span>")+'</button></div></article>';
    }).join("");
    $$("[data-feature-edit]").forEach(btn=>btn.addEventListener("click",()=>{
      const key=btn.dataset.featureEdit,feature=features.find(f=>f[0]===key),r=rows.get(key);
      void openFeatureEditor(key,feature,r?.settings||{},!!r?.enabled);
    }));
    $$("[data-feature-toggle]").forEach(toggle=>toggle.addEventListener("change",async()=>{
      const key=toggle.dataset.featureToggle,feature=features.find(f=>f[0]===key),row=rows.get(key),nextEnabled=toggle.checked;
      toggle.disabled=true;
      const card=toggle.closest(".feature-setting-card");
      const badge=card?.querySelector("[data-feature-state]");
      if(badge){badge.textContent="적용 중…";badge.className="badge amber";}
      const saved=await sb.from("server_feature_settings").upsert({
        server_id:sid(),feature_key:key,settings:row?.settings||{},enabled:nextEnabled,updated_at:new Date().toISOString()
      },{onConflict:"server_id,feature_key"});
      if(saved.error){
        console.error("Feature toggle update failed:",saved.error);
        toggle.checked=!nextEnabled;
        if(badge){badge.textContent=row?.enabled?"사용 중":"중지";badge.className="badge "+(row?.enabled?"green":"");}
        notify("기능 상태를 변경하지 못했어요: "+(saved.error.message||"잠시 후 다시 시도해 주세요."));
        toggle.disabled=false;
        return;
      }
      if(badge){badge.textContent=nextEnabled?"사용 중":"중지";badge.className="badge "+(nextEnabled?"green":"");}
      toggle.disabled=false;
      notify(feature[1]+" 기능을 "+(nextEnabled?"켰어요.":"껐어요."));
      await loadFeatures();
    }));
  }
  async function loadJobs() {
    const t=$("#bot-jobs-list");if(!t||!sid())return;
    const [jobResult,commandResult]=await Promise.all([
      sb.from("bot_jobs").select("id,job_type,status,error_message,created_at").eq("server_id",sid()).order("created_at",{ascending:false}).limit(50),
      sb.from("bot_commands").select("id,command_type,status,result,created_at").eq("server_id",sid()).eq("user_id",user.id).order("created_at",{ascending:false}).limit(50)
    ]);
    if(jobResult.error&&commandResult.error){
      console.error("bot job history query failed:",jobResult.error,commandResult.error);
      t.innerHTML='<tr><td colspan="4" class="empty">작업 기록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</td></tr>';
      return;
    }
    const rows=[
      ...(jobResult.data||[]),
      ...(commandResult.data||[]).map(r=>({
        id:r.id,job_type:r.command_type,status:r.status==="queued"?"pending":r.status,
        error_message:r.result,created_at:r.created_at
      }))
    ].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,50);
    $("#jobs-pending").textContent=rows.filter(r=>r.status==="pending"||r.status==="queued"||r.status==="processing").length;
    $("#jobs-failed").textContent=rows.filter(r=>r.status==="failed").length;
    const names={start_management:"관리 시작",stop_management:"관리 종료",management_start:"관리 시작",management_stop:"관리 종료",post_announcement:"공지 발송",delete_announcement:"공지 삭제",sync:"서버 정보 동기화",refresh_roles:"역할 정보 갱신",feature_config:"기능 설정",automation_config:"자동화 설정",forbidden_word_add:"금칙어 추가",forbidden_word_enable:"금칙어 활성",forbidden_word_delete:"금칙어 삭제",forbidden_word_list:"금칙어 목록",warning_add:"경고 부여",warning_list:"경고 목록",warning_cancel:"경고 취소",announcement_send:"공지 발송",announcement_schedule:"공지 예약",announcement_edit:"공지 수정",announcement_delete:"공지 삭제",announcement_channel_add:"공지 채널 추가",announcement_channel_delete:"공지 채널 삭제",ticket_config:"티켓 설정",ticket_type_config:"티켓 유형 설정",ticket_panel:"티켓 패널",ticket_open:"티켓 열기",ticket_close:"티켓 닫기",ticket_reopen:"티켓 재개",ticket_assign:"티켓 담당",ticket_history:"티켓 기록",ticket_note:"티켓 메모",ticket_delete:"티켓 삭제",role_panel:"역할 패널",role_menu:"역할 메뉴",role_panel_delete:"역할 패널 삭제",poll_create:"투표 생성",poll:"투표",poll_cancel:"투표 취소",poll_close:"투표 종료",blocklist_add:"차단 목록 추가",block_nickname_add:"차단 닉네임 추가",server_blacklist_add:"서버 블랙리스트 추가",server_backup:"서버 백업",backup_preview:"백업 미리보기"};
    const states={pending:["대기 중","amber"],queued:["대기 중","amber"],processing:["처리 중","blue"],completed:["완료","green"],failed:["실패","red"],sent:["완료","green"]};
    t.innerHTML=rows.length?rows.map(r=>{
      const st=states[r.status]||[r.status||"확인 필요",""];
      return '<tr><td>'+new Date(r.created_at).toLocaleString("ko-KR")+'</td><td>'+escapeHtml(names[r.job_type]||r.job_type)+'</td><td><span class="badge '+st[1]+'">'+st[0]+'</span></td><td>'+escapeHtml(r.error_message||"—")+'</td></tr>';
    }).join(""):'<tr><td colspan="4" class="empty">등록된 작업이 없습니다.</td></tr>';
  }
  window.TEND_BOT_MANAGEMENT={init};
})();