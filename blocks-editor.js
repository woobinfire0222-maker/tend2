(() => {
 const $=s=>document.querySelector(s),sb=window.BLOCKS.sb;
 const params=new URLSearchParams(location.search),projectId=params.get("id"),tutorialMode=params.get("tutorial")==="1";
 const nameInput=$("#blocks-project-name"),saveButton=$("#blocks-save"),enableButton=$("#blocks-enable");
 const definitions=[
  {type:"event_message_create",group:"이벤트",kind:"event",label:"새 메시지가 올라오면",fields:[{key:"channel_filter",label:"채널 제한",placeholder:"전체 채널",kind:"channel"}]},
  {type:"event_member_join",group:"이벤트",kind:"event",label:"새 멤버가 들어오면",fields:[]},
  {type:"event_member_leave",group:"이벤트",kind:"event",label:"멤버가 나가면",fields:[]},
  {type:"condition_contains",group:"조건",kind:"condition",label:"메시지에 단어가 포함되면",fields:[{key:"keyword",label:"찾을 단어",placeholder:"예: 안녕하세요",kind:"value",full:true}]},
  {type:"condition_has_role",group:"조건",kind:"condition",label:"사용자가 역할을 가지고 있으면",fields:[{key:"role_id",label:"역할",placeholder:"역할 선택",kind:"role",full:true}]},
  {type:"action_send_message",group:"동작",kind:"action",label:"메시지 보내기",fields:[{key:"channel_id",label:"보낼 채널",placeholder:"채널 선택",kind:"channel"},{key:"content",label:"메시지 내용",placeholder:"메시지 조립 블록을 연결해 주세요.",kind:"value",full:true},{key:"mention_mode",label:"멘션 방식",kind:"select",options:[["멘션 없음","none"],["@everyone","everyone"],["@here","here"],["특정 사용자","user"],["특정 역할","role"]]},{key:"mention_id",label:"멘션 대상 ID",placeholder:"사용자 또는 역할 ID",kind:"text"},{key:"delete_after_seconds",label:"자동 삭제 (초)",placeholder:"사용 안 함",kind:"number"},{key:"thread_mode",label:"스레드",kind:"select",options:[["사용 안 함","none"],["새 스레드","create"],["기존 스레드","reply"]] }]},
  {type:"action_send_embed",group:"동작",kind:"action",label:"임베드 메시지 보내기",fields:[{key:"channel_id",label:"보낼 채널",placeholder:"채널 선택",kind:"channel"},{key:"embed_title",label:"제목",placeholder:"임베드 제목",kind:"value"},{key:"author",label:"작성자 표시",placeholder:"선택 입력",kind:"value"},{key:"description",label:"설명",placeholder:"임베드 본문 블록 연결",kind:"value",full:true},{key:"color",label:"색상 HEX",placeholder:"#356DF3",kind:"text"},{key:"footer",label:"하단 문구",placeholder:"선택 입력",kind:"text"},{key:"title_url",label:"제목 링크",placeholder:"https://",kind:"text"},{key:"thumbnail_url",label:"썸네일 URL",placeholder:"https://",kind:"text"},{key:"image_url",label:"큰 이미지 URL",placeholder:"https://",kind:"text"},{key:"timestamp",label:"시간 표시",kind:"select",options:[["표시 안 함","false"],["현재 시간 표시","true"]]}]},
  {type:"action_reply",group:"동작",kind:"action",label:"메시지에 답장하기",fields:[{key:"content",label:"답장 내용",placeholder:"메시지 조립 블록을 연결해 주세요.",kind:"value",full:true},{key:"reply_target",label:"답장 대상",kind:"select",options:[["현재 이벤트 메시지","event_message"],["가장 최근 메시지","latest_message"],["직접 지정한 메시지 ID","message_id"]]},{key:"target_message_id",label:"메시지 ID",placeholder:"직접 지정할 때 입력",kind:"text"},{key:"fallback",label:"대상 메시지가 없을 때",kind:"select",options:[["새 메시지로 전송","send_new"],["동작 건너뛰기","skip"]]},{key:"mention_author",label:"작성자 멘션",kind:"select",options:[["멘션하지 않음","false"],["작성자 멘션","true"]]}]},
  {type:"action_webhook_send",group:"동작",kind:"action",label:"웹훅으로 메시지 보내기",fields:[{key:"channel_id",label:"보낼 채널",placeholder:"채널 선택",kind:"channel",full:true},{key:"webhook_name",label:"웹훅 이름",placeholder:"TEND 알림",kind:"text"},{key:"username",label:"표시 이름",placeholder:"TEND 알림",kind:"text"},{key:"avatar_url",label:"프로필 이미지 URL (선택)",placeholder:"https://",kind:"text",full:true},{key:"content",label:"메시지 내용",placeholder:"메시지 조립 블록을 연결해 주세요.",kind:"value",full:true},{key:"embed_title",label:"임베드 제목 (선택)",placeholder:"제목",kind:"text"},{key:"embed_description",label:"임베드 설명 (선택)",placeholder:"설명 블록 연결",kind:"value",full:true},{key:"embed_color",label:"임베드 색상 HEX",placeholder:"#356DF3",kind:"text"}]},
  {type:"action_add_role",group:"동작",kind:"action",label:"역할 지급하기",fields:[{key:"role_id",label:"지급할 역할",placeholder:"역할 선택",kind:"role",full:true}]},
  {type:"action_remove_role",group:"동작",kind:"action",label:"역할 회수하기",fields:[{key:"role_id",label:"회수할 역할",placeholder:"역할 선택",kind:"role",full:true}]},
  {type:"action_warn",group:"동작",kind:"action",label:"사용자에게 경고하기",fields:[{key:"reason",label:"경고 사유",placeholder:"경고 사유",kind:"textarea",full:true}]},
  {type:"control_wait",group:"제어",kind:"control",label:"잠시 기다리기",fields:[{key:"seconds",label:"대기 시간 (초, 최대 10)",placeholder:"1",kind:"number"}]},
  {type:"data_set_variable",group:"변수",kind:"data",label:"변수에 값 저장하기",fields:[{key:"variable",label:"변수",kind:"variable"},{key:"value",label:"저장할 값",placeholder:"값 블록 연결",kind:"value"}]},
  {type:"data_change_variable",group:"변수",kind:"data",label:"변수 값 변경하기",fields:[{key:"variable",label:"변수",kind:"variable"},{key:"amount",label:"변경할 값",placeholder:"1",kind:"number"}]}
,
{type:"event_message_edit",group:"이벤트",kind:"event",label:"메시지가 수정되면",fields:[]},
  {type:"event_message_delete",group:"이벤트",kind:"event",label:"메시지가 삭제되면",fields:[]},
  {type:"event_reaction_add",group:"이벤트",kind:"event",label:"메시지에 반응이 추가되면",fields:[{key:"emoji",label:"이모지 필터 (선택)",placeholder:"예: 👍",kind:"text"}]},
  {type:"condition_starts_with",group:"조건",kind:"condition",label:"메시지가 특정 글자로 시작하면",fields:[{key:"text",label:"시작 문자열",placeholder:"!",kind:"value",full:true}]},
  {type:"condition_ends_with",group:"조건",kind:"condition",label:"메시지가 특정 글자로 끝나면",fields:[{key:"text",label:"끝 문자열",placeholder:"?",kind:"value",full:true}]},
  {type:"condition_equals",group:"조건",kind:"condition",label:"메시지가 입력한 문장과 같으면",fields:[{key:"text",label:"비교할 메시지",placeholder:"텍스트 값 블록을 연결하세요.",kind:"value",full:true}]},
  {type:"condition_channel_is",group:"조건",kind:"condition",label:"특정 채널에서 실행 중이면",fields:[{key:"channel_id",label:"채널",placeholder:"채널 선택",kind:"channel",full:true}]},
  {type:"condition_has_attachment",group:"조건",kind:"condition",label:"첨부파일이 있으면",fields:[{key:"expected",label:"첨부파일 조건",kind:"select",options:[["첨부파일 있음","true"],["첨부파일 없음","false"]]}]},
  {type:"condition_is_bot",group:"조건",kind:"condition",label:"작성자가 봇 계정이면",fields:[{key:"expected",label:"작성자 유형",kind:"select",options:[["봇 계정","true"],["일반 사용자","false"]]}]},
  {type:"condition_message_length",group:"조건",kind:"condition",label:"메시지 글자 수를 비교하면",fields:[{key:"operator",label:"비교 방식",kind:"select",options:[["이상","gte"],["이하","lte"],["같음","eq"]]},{key:"length",label:"글자 수",placeholder:"10",kind:"number"}]},
  {type:"condition_username_contains",group:"조건",kind:"condition",label:"사용자 이름에 단어가 포함되면",fields:[{key:"text",label:"찾을 단어",placeholder:"이름 일부",kind:"value",full:true}]},
  {type:"action_delete_message",group:"동작",kind:"action",label:"현재 메시지 삭제하기",fields:[{key:"reason",label:"내부 사유 (선택)",placeholder:"자동화 규칙",kind:"text"}]},
  {type:"action_add_reaction",group:"동작",kind:"action",label:"현재 메시지에 반응 추가",fields:[{key:"emoji",label:"이모지",placeholder:"👍",kind:"text"}]},
  {type:"action_send_dm",group:"동작",kind:"action",label:"작성자에게 DM 보내기",fields:[{key:"content",label:"DM 내용",placeholder:"메시지 블록 연결",kind:"value",full:true}]},
  {type:"action_set_nickname",group:"동작",kind:"action",label:"사용자 닉네임 변경",fields:[{key:"nickname",label:"새 닉네임",placeholder:"{{username}} 님",kind:"value",full:true}]},
  {type:"action_create_thread",group:"동작",kind:"action",label:"현재 메시지에 스레드 만들기",fields:[{key:"name",label:"스레드 이름",placeholder:"새 토론",kind:"value"},{key:"auto_archive_minutes",label:"자동 보관",kind:"select",options:[["1시간","60"],["1일","1440"],["3일","4320"],["7일","10080"]]}]},
  {type:"action_pin_message",group:"동작",kind:"action",label:"현재 메시지 고정하기",fields:[{key:"pin",label:"고정 상태",kind:"select",options:[["고정","true"],["고정 해제","false"]]}]},
  {type:"action_set_slowmode",group:"동작",kind:"action",label:"채널 슬로우모드 설정",fields:[{key:"channel_id",label:"채널",placeholder:"채널 선택",kind:"channel"},{key:"seconds",label:"간격 (초)",placeholder:"5",kind:"number"}]},
  {type:"action_log",group:"동작",kind:"action",label:"실행 기록에 메모 남기기",fields:[{key:"message",label:"기록 내용",placeholder:"자동화 단계 완료",kind:"value",full:true}]},
  {type:"control_stop",group:"제어",kind:"control",label:"현재 자동화 즉시 중단",fields:[]},
  {type:"control_cooldown",group:"제어",kind:"control",label:"사용자별 쿨다운 적용",fields:[{key:"seconds",label:"쿨다운 (초)",placeholder:"30",kind:"number"}]},
  {type:"control_random",group:"제어",kind:"control",label:"확률 조건으로 분기",fields:[{key:"chance",label:"성공 확률 (%)",placeholder:"50",kind:"number"}]},
  {type:"data_append_variable",group:"변수",kind:"data",label:"변수 뒤에 텍스트 이어붙이기",fields:[{key:"variable",label:"변수",kind:"variable"},{key:"text",label:"추가할 텍스트",placeholder:"내용",kind:"value"}]},
  {type:"data_math_variable",group:"변수",kind:"data",label:"숫자 변수 계산하기",fields:[{key:"variable",label:"변수",kind:"variable"},{key:"operator",label:"계산",kind:"select",options:[["더하기","add"],["빼기","subtract"],["곱하기","multiply"],["나누기","divide"]]},{key:"amount",label:"숫자",placeholder:"1",kind:"number"}]},
  {type:"value_text",group:"값",kind:"value",label:"텍스트 값",fields:[{key:"value",label:"텍스트",placeholder:"텍스트 입력",kind:"text"}]},
  {type:"value_number",group:"값",kind:"value",label:"숫자 값",fields:[{key:"value",label:"숫자",placeholder:"0",kind:"number"}]},
  {type:"value_variable",group:"값",kind:"value",label:"변수 값",fields:[{key:"variable",label:"변수",kind:"variable"}]},
  {type:"event_signal",group:"신호",kind:"event",label:"신호를 받으면",fields:[{key:"signal_id",label:"신호",kind:"signal"}]},
  {type:"data_broadcast_signal",group:"신호",kind:"data",label:"신호 보내기",fields:[{key:"signal_id",label:"신호",kind:"signal"}]},
  {type:"value_math",group:"계산",kind:"value",label:"계산",fields:[]},
  {type:"value_join",group:"값",kind:"value",label:"문장 이어 붙이기",fields:[]},
  {type:"value_date",group:"값",kind:"value",label:"현재 날짜",fields:[]},
  {type:"value_user_name",group:"값",kind:"value",label:"이벤트 사용자 이름",fields:[]},
  {type:"value_user_message",group:"값",kind:"value",label:"사용자의 메시지",fields:[]},
  {type:"value_server_name",group:"값",kind:"value",label:"현재 서버 이름",fields:[]},
  {type:"value_channel_name",group:"값",kind:"value",label:"현재 채널 이름",fields:[]},
  {type:"value_current_time",group:"값",kind:"value",label:"현재 시간",fields:[]}];
 const byType=Object.fromEntries(definitions.map(d=>[d.type,d]));
 let user,project,server,resources={channels:[],roles:[]},variables=[],dirty=false,workspace=null,isRestoring=false,changeRevision=0,savePromise=null,saveTimer=null,legacyDropdownValuesFound=false,autoSaveEnabled=localStorage.getItem("tend-blocks-auto-save")!=="false",blockAudioContext=null;
 const groups=["이벤트","조건","동작","제어","변수","신호","계산","값"];
 let signals=[];
 const categoryFor=d=>d.group;
 const statementTypes=definitions.filter(d=>!["value"].includes(d.kind)).map(d=>d.type);
 function blockDef(d){
  Blockly.Blocks[d.type]={init(){
   this.setColour(({event:45,condition:275,action:145,control:25,data:210,value:195})[d.kind]||210);
   this.setTooltip(d.label);this.setHelpUrl("");
   this.appendDummyInput("HEAD").appendField(d.label);
   (d.fields||[]).forEach(f=>{
    if(f.kind==="value"||f.kind==="number"){
     const input=this.appendValueInput(f.key.toUpperCase()).appendField(f.label);
     input.setCheck(f.kind==="number"?"Number":null);
     input.connection.setShadowState(f.kind==="number"?{type:"value_number",fields:{NUMBER:0}}:{type:"value_text",fields:{TEXT:""}});
    }else if(["variable","signal"].includes(f.kind)){
     this.appendDummyInput("FIELD_"+f.key).appendField(f.label).appendField(new Blockly.FieldDropdown(()=>managedOptions(f.kind)),f.key.toUpperCase());
    }else if(f.kind==="select"){
     this.appendDummyInput("FIELD_"+f.key).appendField(f.label).appendField(new Blockly.FieldDropdown(f.options),f.key.toUpperCase());
    }else{
     this.appendDummyInput("FIELD_"+f.key).appendField(f.label).appendField(f.kind==="channel"||f.kind==="role"?new Blockly.FieldDropdown(()=>resourceOptions(f.kind,f.key)):new Blockly.FieldTextInput(""),f.key.toUpperCase());
    }
   });
   if(d.kind==="event"){this.setNextStatement(true);this.setDeletable(true);}
   else if(d.kind==="condition"){this.setOutput(true,"Boolean");}
   else if(d.kind==="value"){this.setOutput(true,d.type==="value_number"?"Number":"String");}
   else{this.setPreviousStatement(true);this.setNextStatement(true);}
   this.setInputsInline(false);
  }};
 }
 function registerSpecialBlocks(){
  Blockly.Blocks.control_if={init(){this.setColour(25);this.appendValueInput("CONDITION").setCheck("Boolean").appendField("만약");this.appendDummyInput().appendField("이라면");this.appendStatementInput("DO").appendField("실행");this.setPreviousStatement(true);this.setNextStatement(true);this.setInputsInline(true);this.setTooltip("조건이 참이면 안쪽 블록을 실행합니다.");}};
  Blockly.Blocks.control_if_else={init(){this.setColour(25);this.appendValueInput("CONDITION").setCheck("Boolean").appendField("만약");this.appendDummyInput().appendField("이라면");this.appendStatementInput("DO").appendField("실행");this.appendDummyInput().appendField("아니면");this.appendStatementInput("ELSE").appendField("실행");this.setPreviousStatement(true);this.setNextStatement(true);this.setInputsInline(true);}};
  Blockly.Blocks.control_repeat_count={init(){this.setColour(25);this.appendDummyInput().appendField("반복하기").appendField(new Blockly.FieldNumber(3,1,20,1),"TIMES").appendField("번");this.appendStatementInput("DO").appendField("실행");this.setPreviousStatement(true);this.setNextStatement(true);}};
  Blockly.Blocks.value_text={init(){this.setColour(195);this.appendDummyInput().appendField("텍스트").appendField(new Blockly.FieldTextInput("텍스트"),"TEXT");this.setOutput(true,"String");}};
  Blockly.Blocks.value_number={init(){this.setColour(195);this.appendDummyInput().appendField("숫자").appendField(new Blockly.FieldNumber(0),"NUMBER");this.setOutput(true,"Number");}};
  Blockly.Blocks.value_variable={init(){this.setColour(195);this.appendDummyInput().appendField("변수").appendField(new Blockly.FieldDropdown(()=>managedOptions("variable")),"VARIABLE");this.setOutput(true);}};
  Blockly.Blocks.event_signal={init(){this.setColour(45);this.appendDummyInput().appendField("신호를 받으면").appendField(new Blockly.FieldDropdown(()=>managedOptions("signal")),"SIGNAL_ID");this.setNextStatement(true);}};
  Blockly.Blocks.data_broadcast_signal={init(){this.setColour(210);this.appendDummyInput().appendField("신호 보내기").appendField(new Blockly.FieldDropdown(()=>managedOptions("signal")),"SIGNAL_ID");this.setPreviousStatement(true);this.setNextStatement(true);}};
  Blockly.Blocks.value_date={init(){this.setColour(195);this.appendDummyInput().appendField("현재 날짜");this.setOutput(true,"String");}};
  Blockly.Blocks.value_join={init(){this.setColour(195);this.appendValueInput("A").setCheck(null).appendField("문장 이어 붙이기");this.appendValueInput("B").setCheck(null).appendField("+");this.setOutput(true,"String");}};
  Blockly.Blocks.value_math={init(){this.setColour(195);this.appendValueInput("A").setCheck("Number");this.appendDummyInput().appendField(new Blockly.FieldDropdown([["+","+"],["−","-"],["×","*"],["÷","/"],["나머지","%"]]),"OP");this.appendValueInput("B").setCheck("Number");this.setOutput(true,"Number");}};
  Blockly.Blocks.value_user_name={init(){this.setColour(195);this.appendDummyInput().appendField("사용자 이름");this.setOutput(true,"String");}};
  Blockly.Blocks.value_user_message={init(){this.setColour(195);this.appendDummyInput().appendField("사용자의 메시지");this.setOutput(true,"String");this.setTooltip("메시지 이벤트에서 사용자가 입력한 메시지 내용을 가져와요.");}};
  Blockly.Blocks.value_server_name={init(){this.setColour(195);this.appendDummyInput().appendField("서버 이름");this.setOutput(true,"String");}};
  Blockly.Blocks.value_channel_name={init(){this.setColour(195);this.appendDummyInput().appendField("채널 이름");this.setOutput(true,"String");}};
  Blockly.Blocks.value_current_time={init(){this.setColour(195);this.appendDummyInput().appendField("현재 시간");this.setOutput(true,"String");}};
 }
 function buildToolbox(){
  const contents=groups.map(group=>({kind:"category",name:group,colour:({이벤트:"#e6a23c",조건:"#9a76dc",동작:"#38a879",제어:"#e28c48",변수:"#4b8fe8",신호:"#d45c88",계산:"#2999b9",값:"#2999b9"})[group],contents:definitions.filter(d=>d.group===group).map(d=>({kind:"block",type:d.type}))}));
  contents.splice(3,0,{kind:"category",name:"조건문",colour:"#e28c48",contents:[{kind:"block",type:"control_if"},{kind:"block",type:"control_if_else"},{kind:"block",type:"control_repeat_count"}]});
  return {kind:"categoryToolbox",contents};
 }
 function managedOptions(kind){
  if(kind==="variable")return variables.length?variables.map(v=>[typeof v==="string"?v:v.name,String(typeof v==="string"?v:v.id)]):[["변수를 먼저 만들어 주세요",""]];
  if(kind==="signal")return signals.length?signals.map(v=>[v.name,String(v.id)]):[["신호를 먼저 만들어 주세요",""]];
  return [["선택할 항목 없음",""]];
 }
 function resourceOptions(kind,key){
  const list=kind==="channel"?resources.channels:resources.roles;
  const options=list.slice(0,250).map(item=>[kind==="channel"?"#"+item.name+" · "+String(item.id).slice(-4):"@"+item.name,String(item.id)]);
  const empty=kind==="channel"?(key==="channel_filter"?"전체 채널":"채널 선택"):"역할 선택";
  return [[empty,""],...options];
 }
 async function loadServerResources(){
  const state=$("#blocks-resource-state");if(state)state.textContent="채널과 역할을 불러오는 중…";
  try{
   const {data,error}=await sb.rpc("blocks_list_server_resources",{target_server_id:project.server_id});
   if(error)throw error;
   resources={channels:Array.isArray(data?.channels)?data.channels:[],roles:Array.isArray(data?.roles)?data.roles:[]};
   if(state)state.textContent=`채널 ${resources.channels.length}개 · 역할 ${resources.roles.length}개 연결됨`;
   return true;
  }catch(error){
   console.error("BLOCKS server resources failed",error);resources={channels:[],roles:[]};
   if(state)state.textContent="목록을 불러오지 못했어요. 다시 시도해 주세요.";
   return false;
  }
 }
 function refreshVariableDropdowns(){
  if(!workspace)return;
  workspace.getAllBlocks(false).forEach(b=>["VARIABLE","SIGNAL_ID"].forEach(key=>{const field=b.getField(key);if(field)try{field.menuGenerator_=()=>managedOptions(key==="VARIABLE"?"variable":"signal");}catch{}}));
 }
 function initBlockly(){
  Object.assign(Blockly.Msg,{
   DUPLICATE_BLOCK:"블록 복제",ADD_COMMENT:"주석 추가",REMOVE_COMMENT:"주석 삭제",DUPLICATE_COMMENT:"주석 복제",
   INLINE_INPUTS:"입력값 가로로 정렬",EXTERNAL_INPUTS:"입력값 세로로 정렬",
   COLLAPSE_BLOCK:"블록 접기",EXPAND_BLOCK:"블록 펼치기",DISABLE_BLOCK:"블록 비활성화",ENABLE_BLOCK:"블록 활성화",
   DELETE_BLOCK:"블록 삭제",DELETE_X_BLOCKS:"블록 %1개 삭제",HELP:"도움말",
   UNDO:"실행 취소",REDO:"다시 실행",CLEAN_UP:"블록 정렬",DELETE_ALL_BLOCKS:"모든 블록 삭제",
   PASTE_BLOCK:"블록 붙여넣기",CUT:"잘라내기",COPY:"복사",PASTE:"붙여넣기",
   COPY_TO_CLIPBOARD:"클립보드에 복사",DUPLICATE:"복제",COMMENT:"주석"
  });
  definitions.forEach(blockDef);registerSpecialBlocks();
  workspace=Blockly.inject("blocklyDiv",{toolbox:buildToolbox(),renderer:"zelos",theme:Blockly.Theme.defineTheme("tendBlocks",{base:Blockly.Themes.Classic,componentStyles:{workspaceBackgroundColour:document.documentElement.classList.contains("theme-dark")?"#101a27":"#f6f8fc",toolboxBackgroundColour:document.documentElement.classList.contains("theme-dark")?"#172333":"#ffffff",toolboxForegroundColour:document.documentElement.classList.contains("theme-dark")?"#edf3fb":"#172033",flyoutBackgroundColour:document.documentElement.classList.contains("theme-dark")?"#1b293a":"#ffffff",flyoutForegroundColour:document.documentElement.classList.contains("theme-dark")?"#edf3fb":"#172033",flyoutOpacity:1,scrollbarColour:"#8b9bb3",insertionMarkerColour:"#3978f6",insertionMarkerOpacity:.35,markerColour:"#3978f6",cursorColour:"#3978f6"}}),grid:{spacing:20,length:2,colour:document.documentElement.classList.contains("theme-dark")?"#344153":"#dce3ed",snap:true},zoom:{controls:true,wheel:true,startScale:.84,maxScale:1.55,minScale:.5,scaleSpeed:1.1},move:{scrollbars:true,drag:true,wheel:true},trashcan:true,renderer:"zelos",sounds:false,oneBasedIndex:false});
  const toolbox=workspace.getToolbox?.();
  const toolboxElement=toolbox?.HtmlDiv||toolbox?.htmlDiv_||workspace.getInjectionDiv?.()?.querySelector?.(".blocklyToolboxDiv")||document.querySelector(".blocklyToolboxDiv");
  let valueItem=toolbox?.getToolboxItems?.()?.find(item=>item.getName?.()==="값");
  let valueDiv=valueItem?.getDiv?.()||null;
  if(!valueDiv&&toolboxElement){
   const labels=Array.from(toolboxElement.querySelectorAll(".blocklyToolboxCategoryLabel,.blocklyTreeLabel"));
   const valueLabel=labels.find(label=>label.textContent.trim()==="값");
   valueDiv=valueLabel?.closest(".blocklyToolboxCategory")||valueLabel?.closest(".blocklyTreeRow")?.parentElement||null;
  }
  if(toolboxElement&&valueDiv?.parentElement){
   const sourceRow=valueDiv.querySelector(".blocklyToolboxCategoryContainer,.blocklyTreeRow")||valueDiv.firstElementChild||valueDiv;
   const managerRow=sourceRow.cloneNode(true);
   managerRow.classList.add("bl-toolbox-manager-row");
   managerRow.removeAttribute("id");
   managerRow.removeAttribute("data-id");
   managerRow.querySelectorAll("[id],[data-id]").forEach(element=>{element.removeAttribute("id");element.removeAttribute("data-id");});
   const label=managerRow.querySelector(".blocklyToolboxCategoryLabel,.blocklyTreeLabel,[class*='Label']");
   if(label)label.textContent="프로젝트 요소 관리";
   else managerRow.textContent="프로젝트 요소 관리";
   managerRow.setAttribute("role","button");
   managerRow.setAttribute("tabindex","0");
   managerRow.setAttribute("aria-label","프로젝트 요소 관리");
   const openManager=()=>{const overlay=document.querySelector(".bl-manager-overlay");if(overlay)overlay.dispatchEvent(new Event("blocks-open-manager"));else console.error("BLOCKS project manager dialog is not ready.");};
   managerRow.addEventListener("click",openManager);
   managerRow.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();openManager();}});
   valueDiv.insertAdjacentElement("afterend",managerRow);
   requestAnimationFrame(()=>{Blockly.svgResize(workspace);workspace.resizeContents?.();});
  }else{
   console.error("BLOCKS project manager insertion failed",{
    toolboxFound:!!toolboxElement,
    toolboxApiFound:!!toolbox,
    categoryItems:toolbox?.getToolboxItems?.()?.map(item=>item.getName?.())||[],
    valuesCategoryFound:!!valueDiv
   });
  }
  const lockFlyoutScale=()=>{const flyout=workspace.getFlyout?.();if(!flyout)return;const flyoutWorkspace=flyout.getWorkspace?.();if(typeof flyout.setScale==="function"&&!flyout.__tendScaleLocked){const originalFlyoutSetScale=flyout.setScale.bind(flyout);flyout.setScale=()=>originalFlyoutSetScale(1);flyout.__tendScaleLocked=true;}if(flyoutWorkspace&&typeof flyoutWorkspace.setScale==="function"&&!flyoutWorkspace.__tendScaleLocked){const originalWorkspaceSetScale=flyoutWorkspace.setScale.bind(flyoutWorkspace);flyoutWorkspace.setScale=()=>originalWorkspaceSetScale(1);flyoutWorkspace.__tendScaleLocked=true;}flyoutWorkspace?.setScale?.(1);};
  lockFlyoutScale();
  workspace.addChangeListener(e=>{if(e.type==="viewport_change")lockFlyoutScale();if(e.type===Blockly.Events.BLOCK_DRAG){if(e.isStart)playBlockSound("grab");else playBlockSound("drop");}if(e.isUiEvent||e.type==="ui")return;$("#blocks-count").textContent=workspace.getAllBlocks(false).length+" / 50";if(tutorialMode){checkTutorialProgress();return;}if(isRestoring)return;markDirty();});
  requestAnimationFrame(lockFlyoutScale);
  $("#blocks-undo").addEventListener("click",()=>workspace.undo(false));
  $("#blocks-redo").addEventListener("click",()=>workspace.undo(true));
  $("#blocks-cleanup").addEventListener("click",()=>workspace.cleanUp());
 }
 function scheduleAutoSave(delay=1200){if(tutorialMode||!project?.id||!autoSaveEnabled)return;if(saveTimer)clearTimeout(saveTimer);saveTimer=setTimeout(()=>{saveTimer=null;if(dirty)save({automatic:true});},delay);}
 function markDirty(){dirty=true;changeRevision++;$("#blocks-save-state").textContent=autoSaveEnabled?"변경 사항 있음 · 자동 저장 대기":"변경 사항 있음 · 저장 필요";saveButton.disabled=false;if(autoSaveEnabled)scheduleAutoSave();}
 function playBlockSound(kind){try{const AudioCtor=window.AudioContext||window.webkitAudioContext;if(!AudioCtor)return;blockAudioContext=blockAudioContext||new AudioCtor();if(blockAudioContext.state==="suspended")blockAudioContext.resume();const now=blockAudioContext.currentTime;const osc=blockAudioContext.createOscillator(),gain=blockAudioContext.createGain();osc.type="sine";osc.frequency.setValueAtTime(kind==="grab"?620:880,now);osc.frequency.exponentialRampToValueAtTime(kind==="grab"?430:560,now+.045);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.055,now+.006);gain.gain.exponentialRampToValueAtTime(.0001,now+.065);osc.connect(gain);gain.connect(blockAudioContext.destination);osc.start(now);osc.stop(now+.07);}catch{}}
 function nodeFromBlock(block,includeNext=true){
  if(!block)return null;
  const node={id:block.id,type:block.type,fields:{},values:{}};
  block.inputList.forEach(input=>{
   if(input.type===1){const child=block.getInputTargetBlock(input.name);if(child)node.values[input.name]=nodeFromBlock(child,true);}
  });
  block.inputList.forEach(input=>input.fieldRow.forEach(field=>{if(field.name)node.fields[field.name]=field.getValue();}));
  if(block.type==="control_if"||block.type==="control_if_else"||block.type==="control_repeat_count"){
   node.children=chainToArray(block.getInputTargetBlock("DO"));
   if(block.type==="control_if_else")node.else_children=chainToArray(block.getInputTargetBlock("ELSE"));
  }
  if(includeNext){const next=block.getNextBlock();if(next)node.next=nodeFromBlock(next,true);}
  return node;
 }
 function chainToArray(block){const out=[];let current=block,guard=0;while(current&&guard++<50){out.push(nodeFromBlock(current,false));current=current.getNextBlock();}return out;}
 function nodeFromTopBlock(block){
  const node=nodeFromBlock(block,true);
  const position=block.getRelativeToSurfaceXY?.();
  if(position&&Number.isFinite(position.x)&&Number.isFinite(position.y)){
   node.x=position.x;
   node.y=position.y;
  }
  return node;
 }
 function projectJSON(){
  const topBlocks=workspace.getTopBlocks(true);
  const roots=topBlocks.filter(b=>byType[b.type]?.kind==="event"||b.type.startsWith("event_")).map(nodeFromTopBlock);
  const loose_blocks=topBlocks.filter(b=>!(byType[b.type]?.kind==="event"||b.type.startsWith("event_"))).map(nodeFromTopBlock);
  return {schema_version:2,variables,signals,roots,loose_blocks};
 }
 function createBlock(type,fields={},parent=null,connection="next"){
  if(!Blockly.Blocks[type])return null;
  const b=workspace.newBlock(type);b.initSvg();b.render();
  Object.entries(fields||{}).forEach(([key,value])=>{const f=b.getField(key.toUpperCase());if(f&&value!==null&&value!==undefined)try{let raw=String(value);if(b.type==="value_text"&&key.toUpperCase()==="TEXT"&&raw==="메시지 블록 연결"){raw="";legacyDropdownValuesFound=true;}const options=f.getOptions?.(false);const match=Array.isArray(options)?options.find(option=>String(option[0])===raw||String(option[1])===raw):null;if(match){if(String(match[0])===raw&&String(match[1])!==raw)legacyDropdownValuesFound=true;f.setValue(String(match[1]));}else f.setValue(raw);}catch{}});
  if(parent&&parent.nextConnection&&b.previousConnection)parent.nextConnection.connect(b.previousConnection);
  return b;
 }
 function restoreProject(data){
  isRestoring=true;legacyDropdownValuesFound=false;
  try{
   workspace.clear();
   const pendingTopPositions=[];
   if(data?.schema_version===2&&Array.isArray(data.roots)){
    const loadNode=(node,parentConn)=>{
     if(!node||!Blockly.Blocks[node.type])return null;
     const b=createBlock(node.type,node.fields);
     if(parentConn&&b.previousConnection)try{parentConn.connect(b.previousConnection);}catch{}
     Object.entries(node.values||{}).forEach(([key,value])=>{const input=b.getInput(key);if(input?.connection){const child=loadNode(value,null);if(child?.outputConnection)try{input.connection.connect(child.outputConnection);}catch{}}});
     if(["control_if","control_if_else","control_repeat_count"].includes(node.type)){
      const addChain=(arr,inputName)=>{let prior=null;(arr||[]).forEach(child=>{const item=loadNode(child,prior?prior.nextConnection:b.getInput(inputName)?.connection);if(item)prior=item;});};
      addChain(node.children,"DO");if(node.type==="control_if_else")addChain(node.else_children,"ELSE");
     }
     if(node.next)loadNode(node.next,b.nextConnection);
     return b;
    };
    const restoreTopBlock=node=>{
     const block=loadNode(node,null);
     if(block&&Number.isFinite(node?.x)&&Number.isFinite(node?.y))pendingTopPositions.push({block,x:node.x,y:node.y});
     return block;
    };
    data.roots.forEach(restoreTopBlock);(data.loose_blocks||[]).forEach(restoreTopBlock);
   }else if(Array.isArray(data?.blocks)){
    let currentEvent=null,currentTail=null;
    data.blocks.forEach(old=>{
     if(old.type.startsWith("event_")){currentEvent=createBlock(old.type,old.fields);currentTail=currentEvent;return;}
     if(old.type.startsWith("condition_")){
      const cond=createBlock(old.type,old.fields);const wrap=createBlock("control_if");if(cond?.outputConnection)try{wrap.getInput("CONDITION").connection.connect(cond.outputConnection);}catch{}
      if(currentTail?.nextConnection)try{currentTail.nextConnection.connect(wrap.previousConnection);}catch{}currentTail=wrap;return;
     }
     const next=createBlock(old.type,old.fields);if(currentTail?.nextConnection&&next?.previousConnection)try{currentTail.nextConnection.connect(next.previousConnection);}catch{}if(next)currentTail=next;
    });
   }
   workspace.getAllBlocks(false).forEach(b=>{try{b.render();}catch{}});
   pendingTopPositions.forEach(({block,x,y})=>{
    try{
     const current=block.getRelativeToSurfaceXY();
     if(current&&Number.isFinite(current.x)&&Number.isFinite(current.y))block.moveBy(x-current.x,y-current.y);
    }catch(error){console.warn("BLOCKS block position restore failed",error);}
   });
   $("#blocks-count").textContent=workspace.getAllBlocks(false).length+" / 50";
   dirty=false;
  }finally{isRestoring=false;}
  if(legacyDropdownValuesFound&&!tutorialMode){dirty=true;changeRevision++;$("#blocks-save-state").textContent="기존 선택값을 새 형식으로 변환 중…";scheduleAutoSave(500);}
 }
 function collectSerializedIds(data){
  const ids=new Set();
  const visit=node=>{
   if(!node||typeof node!=="object")return;
   if(node.id)ids.add(String(node.id));
   Object.values(node.values||{}).forEach(visit);
   (node.children||[]).forEach(visit);
   (node.else_children||[]).forEach(visit);
   if(node.next)visit(node.next);
  };
  (data.roots||[]).forEach(visit);(data.loose_blocks||[]).forEach(visit);
  return ids;
 }
 function stableJSON(value){
  if(Array.isArray(value))return "["+value.map(stableJSON).join(",")+"]";
  if(value&&typeof value==="object")return "{"+Object.keys(value).sort().map(key=>JSON.stringify(key)+":"+stableJSON(value[key])).join(",")+"}";
  return JSON.stringify(value);
 }
 async function save(options={}){
  if(savePromise)return savePromise;
  if(saveTimer){clearTimeout(saveTimer);saveTimer=null;}
  const all=workspace.getAllBlocks(false);
  if(all.length>50){window.BLOCKS.notify("프로젝트에는 최대 50개 블록까지 사용할 수 있어요.");return false;}
  const data=projectJSON();
  const serializedIds=collectSerializedIds(data);
  const missing=all.filter(block=>!serializedIds.has(String(block.id)));
  if(missing.length){
   window.BLOCKS.notify("연결되지 않았거나 저장할 수 없는 블록 "+missing.length+"개가 있어요. 이벤트 블록에 연결했는지 확인해 주세요.");
   $("#blocks-save-state").textContent="저장 중단 · 연결되지 않은 블록 확인";
   return false;
  }
  
  if(new TextEncoder().encode(JSON.stringify(data)).length>190000){window.BLOCKS.notify("프로젝트 데이터가 너무 커요. 블록이나 긴 텍스트를 줄여 주세요.");return false;}
  const revisionAtStart=changeRevision;
  const baseVersion=Number(project.version||1);
  saveButton.disabled=true;
  $("#blocks-save-state").textContent=options.automatic?"자동 저장 중…":"저장 중…";
  const operation=(async()=>{
   try{
    const {data:updated,error}=await sb.from("blocks_projects").update({
     name:nameInput.value.trim().slice(0,60)||"새 프로젝트",
     project_data:data,
     version:baseVersion+1,
     updated_at:new Date().toISOString()
    }).eq("id",project.id).eq("owner_id",user.id).eq("version",baseVersion)
     .select("id,owner_id,server_id,name,project_data,is_enabled,version,updated_at").maybeSingle();
    if(error)throw error;
    if(!updated)throw new Error("다른 창이나 기기에서 프로젝트가 먼저 저장됐어요. 최신 내용을 다시 불러온 뒤 저장해 주세요.");
    if(stableJSON(updated.project_data)!==stableJSON(data))throw new Error("서버에 저장된 내용이 요청한 내용과 달라요. 다시 저장해 주세요.");
    project=updated;
    dirty=changeRevision!==revisionAtStart;
    $("#blocks-save-state").textContent=dirty?"새 변경 사항이 있어 추가 저장할게요.":(options.automatic?"자동 저장 완료":"저장 완료");
    return true;
   }catch(error){
    console.error("BLOCKS project save failed",{
     projectId:project?.id,serverId:project?.server_id,baseVersion,
     workspaceBlockCount:all.length,serializedBlockCount:serializedIds.size,
     error
    });
    const reason=error?.message||error?.details||error?.hint||"저장하지 못했어요.";
    window.BLOCKS.notify("저장 실패: "+reason);
    $("#blocks-save-state").textContent="저장 실패 · 다시 시도해 주세요";
    return false;
   }
  })();
  savePromise=operation;
  try{return await operation;}
  finally{
   if(savePromise===operation)savePromise=null;
   saveButton.disabled=!dirty;
   if(dirty&&$("#blocks-save-state").textContent!=="저장 실패 · 다시 시도해 주세요")scheduleAutoSave(350);
  }
 }
 async function toggleEnabled(){
  if(dirty&&!await save())return;
  if(!server?.bot_connected){window.BLOCKS.notify("TEND 봇을 먼저 서버에 초대해 주세요.");return;}
  if(!workspace.getTopBlocks(true).some(b=>b.type.startsWith("event_"))){window.BLOCKS.notify("실행하려면 이벤트 블록을 하나 이상 추가해 주세요.");return;}
  enableButton.disabled=true;
  try{const next=!project.is_enabled;const {data,error}=await sb.from("blocks_projects").update({is_enabled:next,updated_at:new Date().toISOString()}).eq("id",project.id).eq("owner_id",user.id).select("is_enabled").single();if(error)throw error;project.is_enabled=data.is_enabled;enableButton.textContent=next?"실행 중지":"실행 활성화";window.BLOCKS.notify(next?"프로젝트 실행을 활성화했어요.":"프로젝트 실행을 중지했어요.");}
  catch(error){console.error(error);window.BLOCKS.notify(error.message||"실행 상태를 변경하지 못했어요.");}finally{enableButton.disabled=false;}
 }
 async function loadLogs(){
  const host=$("#blocks-run-logs"),{data,error}=await sb.from("blocks_execution_logs").select("event_type,status,message,created_at").eq("project_id",project.id).order("created_at",{ascending:false}).limit(20);host.replaceChildren();
  if(error||!data?.length){const empty=document.createElement("div");empty.className="bl-empty";empty.textContent=error?"실행 기록을 불러오지 못했어요.":"아직 실행 기록이 없어요.";host.append(empty);return;}
  data.forEach(row=>{const item=document.createElement("div");item.className="bl-log";const title=document.createElement("b");title.textContent=row.status+" · "+row.event_type;const message=document.createElement("div");message.textContent=row.message||"실행 기록";const time=document.createElement("small");time.textContent=new Date(row.created_at).toLocaleString("ko-KR");item.append(title,message,time);host.append(item);});
 }
 async function init(){
  try{
   if(tutorialMode){
    project={id:"tutorial-local-only",server_id:null,name:"튜토리얼 실습",project_data:{},version:1,is_enabled:false};
    variables=[];signals=[];resources={channels:[],roles:[]};
    nameInput.value="튜토리얼 실습";nameInput.readOnly=true;saveButton.hidden=true;enableButton.hidden=true;
    $("#blocks-save-state").textContent="실습 모드 · 저장되지 않음";$("#blocks-editor-server").textContent="가상 서버 · 실제 서버와 연결되지 않음";$("#blocks-resource-state").textContent="가상 실습 환경";$("#blocks-refresh-resources").hidden=true;$("#blocks-run-logs").innerHTML='<div class="bl-empty">실습 모드에서는 실행 기록이 생성되지 않아요.</div>';
    initBlockly();restoreProject({});refreshVariableDropdowns();setupManagers();setupTutorialGuide();return;
   }
   user=await window.BLOCKS.requireTester("./blocks-editor.html?id="+encodeURIComponent(projectId||""));if(!user)return;
   if(!projectId)throw new Error("프로젝트 정보가 없어요. 대시보드에서 프로젝트를 열어 주세요.");
   const {data,error}=await sb.from("blocks_projects").select("*").eq("id",projectId).eq("owner_id",user.id).single();if(error)throw error;project=data;
   nameInput.value=project.name;variables=Array.isArray(project.project_data?.variables)?project.project_data.variables.map(v=>typeof v==="string"?{id:"legacy_"+Math.random().toString(36).slice(2),name:v,initial_value:0}:v):[];signals=Array.isArray(project.project_data?.signals)?project.project_data.signals:[];
   const {data:servers,error:serverError}=await sb.rpc("blocks_list_servers");if(serverError)throw serverError;server=(servers||[]).find(x=>x.server_id===project.server_id)||null;
   $("#blocks-editor-server").textContent=(server?.server_name||"선택한 서버")+" · "+(server?.bot_connected?"TEND 봇 연결됨":"TEND 봇 초대 필요");
   await loadServerResources();
   initBlockly();restoreProject(project.project_data||{});refreshVariableDropdowns();enableButton.textContent=project.is_enabled?"실행 중지":"실행 활성화";
   saveButton.disabled=!dirty;saveButton.addEventListener("click",()=>save({automatic:false}));enableButton.addEventListener("click",toggleEnabled);
   setupEditorSettings();
   $("#blocks-refresh-resources").addEventListener("click",loadServerResources);
    setupManagers();
   nameInput.addEventListener("input",markDirty);
   await loadLogs();
   window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue="";}});
  }catch(error){console.error("BLOCKS editor init failed",error);$("#blocklyDiv").innerHTML='<div class="bl-empty">'+window.BLOCKS.escape(error.message||"편집기를 불러오지 못했어요.")+'</div>';}
 }
 let tutorialStage=0,tutorialZoomStage=-1;
 const tutorialPlan=[
  {title:"가상 코딩 실습",body:"실제 TEND BLOCKS 편집기와 같은 작업 공간이에요. 여기서 만든 블록은 저장되지 않고 실제 서버에도 적용되지 않아요.",start:true},
  {title:"이벤트 카테고리 열기",body:"왼쪽 카테고리에서 <b>이벤트</b>를 눌러 주세요. 자동화가 언제 시작될지 정하는 블록이 들어 있어요.",category:"이벤트"},
  {title:"시작 블록 배치하기",body:"왼쪽 목록의 <b>새 메시지가 올라오면</b> 블록을 잡고, 오른쪽의 <b>넓은 작업 공간</b> 안 빈 곳으로 끌어다 놓으세요. 파란 점선이 놓을 위치예요.",block:"event_message_create",drop:"workspace"},
  {title:"조건문 카테고리 열기",body:"이제 <b>조건문</b> 카테고리를 눌러 주세요. 특정 조건을 만족할 때만 동작하게 만들 거예요.",category:"조건문"},
  {title:"만약 블록 배치하기",body:"왼쪽의 <b>만약</b> 블록을 오른쪽으로 끌어와, 이미 놓은 <b>새 메시지가 올라오면</b> 블록 바로 아래 연결 부분에 붙여 주세요. 파란 점선이 표시된 <b>연결 홈 바로 아래</b>에 붙여 주세요. 블록의 위쪽 연결 홈과 점선을 정확히 맞추면 돼요.",block:"control_if",connected:"next",drop:"event"},
  {title:"조건 카테고리 열기",body:"<b>조건</b> 카테고리를 눌러 메시지 내용을 확인하는 블록을 찾아볼게요.",category:"조건"},
  {title:"조건 블록 연결하기",body:"왼쪽의 <b>메시지에 단어가 포함되면</b> 블록을 끌어와 오른쪽 <b>만약 블록의 조건 입력칸</b>에 연결해 주세요. 만약 블록 왼쪽 위에 표시된 <b>조건 연결 홈</b>에 정확히 맞춰 주세요.",block:"condition_contains",connected:"condition",drop:"condition"},
  {title:"동작 카테고리 열기",body:"마지막으로 <b>동작</b> 카테고리를 눌러 봇이 할 일을 정해 볼게요.",category:"동작"},
  {title:"메시지 보내기 배치하기",body:"왼쪽의 <b>메시지 보내기</b> 블록을 끌어와 오른쪽 <b>만약 블록 안쪽의 실행 영역</b>에 연결해 주세요. 파란 점선이 표시된 <b>실행 연결 홈</b>에 정확히 맞춰 주세요. 블록 안쪽 실행 영역의 시작점이에요.",block:"action_send_message",connected:"do",drop:"do"},
  {title:"실습 완료!",body:"잘했어요. 이벤트 → 조건 → 동작으로 이어지는 자동화 흐름을 직접 만들었어요. 이 실습은 저장되지 않으니 편하게 다시 해볼 수 있어요.",done:true}
 ];
 function setupTutorialGuide(){
  const style=document.createElement("style");
  style.id="blocks-tutorial-guide-style";
  style.textContent=`
   .bl-guide-ring{position:fixed;z-index:1201;border:3px solid #3978f6;border-radius:8px;box-shadow:0 0 0 9999px rgba(8,16,31,.58),0 0 0 3px rgba(57,120,246,.22),0 0 20px rgba(57,120,246,.8);pointer-events:none;transition:left .2s ease,top .2s ease,width .2s ease,height .2s ease}
   .bl-guide-drop-ring{position:fixed;z-index:1202;border:2px dashed #16a5ff;border-radius:12px;background:rgba(57,120,246,.06);box-shadow:0 0 0 3px rgba(57,120,246,.12);pointer-events:none;transition:left .2s ease,top .2s ease,width .2s ease,height .2s ease}
   .bl-guide-card{position:fixed;z-index:1203;width:min(360px,calc(100vw - 28px));padding:14px 16px;background:#fff;color:#172033;border:1px solid #dce5f3;border-radius:15px;box-shadow:0 16px 48px #07152d55;transition:left .45s ease,top .45s ease,opacity .2s;pointer-events:none}
   .bl-guide-card:after{content:"";position:absolute;left:var(--arrow-left,50%);top:-8px;width:14px;height:14px;background:#fff;border-left:1px solid #dce5f3;border-top:1px solid #dce5f3;transform:translateX(-50%) rotate(45deg)}
   .bl-guide-card:not(.bl-guide-card-below):after{top:auto;bottom:-8px;border:0;border-right:1px solid #dce5f3;border-bottom:1px solid #dce5f3}
   .bl-guide-card small{font-size:9px;font-weight:850;letter-spacing:.08em;color:#3978f6}
   .bl-guide-card h3{font-size:15px;margin:6px 0}.bl-guide-card p{font-size:12px;line-height:1.65;color:#5c687a;margin:0}
   .bl-guide-actions{display:flex;justify-content:flex-end;gap:7px;margin-top:10px}
   .bl-guide-actions{pointer-events:auto}
   .bl-guide-actions button{border:1px solid #dce3ed;border-radius:8px;padding:8px 12px;background:#f7f9fc;color:#26344b;font-size:11px;font-weight:750;cursor:pointer}
   .bl-guide-actions button.primary{background:#356df3;color:#fff;border-color:#356df3}
   .bl-guide-status{margin-top:7px;font-size:10px;color:#8792a4}
   body.tutorial-mode #blocks-save,body.tutorial-mode #blocks-enable{display:none!important}
  `;
  document.head.append(style);document.body.classList.add("tutorial-mode");
  const ring=document.createElement("div");ring.className="bl-guide-ring";ring.hidden=true;
  const dropRing=document.createElement("div");dropRing.className="bl-guide-drop-ring";dropRing.hidden=true;
  const card=document.createElement("section");card.className="bl-guide-card";
  card.innerHTML='<small>TEND BLOCKS · INTERACTIVE TUTORIAL</small><h3></h3><p></p><div class="bl-guide-status"></div><div class="bl-guide-actions"><button type="button" data-guide-exit>나가기</button><button type="button" class="primary" data-guide-next>실습 시작</button></div>';
  document.body.append(ring,dropRing,card);
  const nextButton=card.querySelector("[data-guide-next]");
  nextButton.onclick=(event)=>{
   event.preventDefault();event.stopPropagation();
   if(tutorialPlan[tutorialStage]?.done){workspace.clear();tutorialStage=0;tutorialZoomStage=-1;renderTutorialGuide();return;}
   if(tutorialStage===0){tutorialStage=1;tutorialZoomStage=-1;renderTutorialGuide();return;}
  };
  card.querySelector("[data-guide-exit]").addEventListener("click",()=>{location.href="./blocks.html";});
  const toolbox=workspace.getToolbox?.();
  const toolboxRoot=toolbox?.HtmlDiv||toolbox?.htmlDiv_||document.querySelector(".blocklyToolboxDiv");
  toolboxRoot?.addEventListener("click",e=>{
   const step=tutorialPlan[tutorialStage];if(!step?.category)return;
   const row=e.target.closest('[role="treeitem"],.blocklyTreeRow,.blocklyToolboxCategory');
   if(!row)return;
   const rowName=String(row.textContent||"").replace(/\\s+/g," ").trim();
   const clickedCategory=rowName===step.category||rowName.startsWith(step.category+" ");
   if(clickedCategory){
    tutorialStage++;tutorialZoomStage=-1;renderTutorialGuide();
   }
  },true);
  window.addEventListener("resize",positionTutorialRing);renderTutorialGuide();
 }
 function renderTutorialGuide(){
  const step=tutorialPlan[tutorialStage],card=document.querySelector(".bl-guide-card");if(!step||!card)return;
  card.querySelector("h3").textContent=step.title;card.querySelector("p").innerHTML=step.body;
  card.querySelector(".bl-guide-status").textContent=step.done?"완료 · 저장되지 않는 가상 실습":"STEP "+tutorialStage+" / 8 · 파란색 표시를 따라 조작해 보세요";
  const next=card.querySelector("[data-guide-next]");next.hidden=!(step.start||step.done);next.textContent=step.done?"처음부터 다시":"실습 시작";
  positionTutorialRing();if(step.block){setTimeout(positionTutorialRing,180);setTimeout(positionTutorialRing,600);}
 }
 function positionTutorialRing(){
  const step=tutorialPlan[tutorialStage];let target=null;
  if(step?.category){
   const toolbox=workspace.getToolbox?.();
   const root=toolbox?.HtmlDiv||toolbox?.htmlDiv_||document.querySelector(".blocklyToolboxDiv");
   const item=(toolbox?.getToolboxItems?.()||[]).find(x=>String(x.getName?.()||"").trim()===step.category);
   const itemDiv=item?.getDiv?.()||null;
   if(itemDiv){
    target=itemDiv.matches?.('[role="treeitem"],.blocklyTreeRow,.blocklyToolboxCategory')?itemDiv:itemDiv.querySelector?.('[role="treeitem"],.blocklyTreeRow,.blocklyToolboxCategory')||itemDiv;
   }
   if(!target){
    const rows=[...(root?.querySelectorAll('[role="treeitem"],.blocklyTreeRow,.blocklyToolboxCategory')||[])];
    target=rows.find(x=>String(x.textContent||"").replace(/\\s+/g," ").trim()===step.category)||null;
   }
   if(!target){
    const labels=[...(root?.querySelectorAll(".blocklyTreeLabel,.blocklyToolboxCategoryLabel")||[])];
    const label=labels.find(x=>String(x.textContent||"").replace(/\\s+/g," ").trim()===step.category);
    target=label?.closest('[role="treeitem"],.blocklyTreeRow,.blocklyToolboxCategory')||label||null;
   }
  }else if(step?.block){
   const fly=workspace.getFlyout?.()?.getWorkspace?.();const block=fly?.getAllBlocks(false).find(x=>x.type===step.block);target=block?.getSvgRoot?.();
  }
  const ring=document.querySelector(".bl-guide-ring"),dropRing=document.querySelector(".bl-guide-drop-ring"),card=document.querySelector(".bl-guide-card");if(!ring||!card||!dropRing)return;
  if(!target){tutorialZoomStage=-1;ring.hidden=true;dropRing.hidden=true;card.style.left="50%";card.style.top="auto";card.style.bottom="22px";card.style.transform="translateX(-50%)";card.style.setProperty("--arrow-left","50%");return;}
  tutorialZoomStage=tutorialStage;
  const r=target.getBoundingClientRect();if(!r.width||!r.height){ring.hidden=true;dropRing.hidden=true;return;}
  ring.hidden=false;
  const pad=3;
  const left=r.left-pad,top=r.top-pad,width=r.width+pad*2,height=r.height+pad*2;
  ring.style.left=left+"px";ring.style.top=top+"px";ring.style.width=width+"px";ring.style.height=height+"px";
  let dropRect=null;
  const allBlocks=workspace.getAllBlocks(false);
  const eventBlock=allBlocks.find(b=>b.type==="event_message_create");
  const controlBlock=allBlocks.find(b=>b.type==="control_if");
  let dropConnection=null;
  if(step.drop==="workspace"){
   const area=document.querySelector("#blocks-workspace")?.getBoundingClientRect();
   if(area&&area.width&&area.height){
    const w=Math.min(240,Math.max(180,area.width*.34)),h=76;
    dropRect={left:area.left+area.width*.53-w/2,top:area.top+area.height*.48-h/2,width:w,height:h};
   }
  }else if(step.drop==="event")dropConnection=eventBlock?.nextConnection;
  else if(step.drop==="condition")dropConnection=controlBlock?.getInput("CONDITION")?.connection;
  else if(step.drop==="do")dropConnection=controlBlock?.getInput("DO")?.connection;
  if(dropConnection&&Number.isFinite(dropConnection.x)&&Number.isFinite(dropConnection.y)){
   const canvas=workspace.getCanvas(),svg=canvas?.ownerSVGElement;
   const matrix=canvas?.getScreenCTM?.();
   if(svg&&matrix){
    const point=svg.createSVGPoint();point.x=dropConnection.x;point.y=dropConnection.y;
    const screen=point.matrixTransform(matrix);
    dropRect={left:screen.x-24,top:screen.y-17,width:48,height:34};
   }
  }
  if(dropRect){
   dropRing.hidden=false;
   dropRing.style.left=dropRect.left+"px";dropRing.style.top=dropRect.top+"px";
   dropRing.style.width=dropRect.width+"px";dropRing.style.height=dropRect.height+"px";
  }else dropRing.hidden=true;
  const cardWidth=Math.min(360,window.innerWidth-28),cardHeight=card.getBoundingClientRect().height||150,margin=14;
  const candidates=[
   {left:margin,top:margin},{left:window.innerWidth-cardWidth-margin,top:margin},
   {left:margin,top:window.innerHeight-cardHeight-margin},
   {left:window.innerWidth-cardWidth-margin,top:window.innerHeight-cardHeight-margin}
  ];
  const avoid=[{left:r.left-8,top:r.top-8,right:r.right+8,bottom:r.bottom+8}];
  if(dropRect)avoid.push({left:dropRect.left-12,top:dropRect.top-12,right:dropRect.left+dropRect.width+12,bottom:dropRect.top+dropRect.height+12});
  const overlap=(a,b)=>Math.max(0,Math.min(a.left+cardWidth,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.top+cardHeight,b.bottom)-Math.max(a.top,b.top));
  candidates.forEach(c=>{c.top=Math.max(margin,Math.min(window.innerHeight-cardHeight-margin,c.top));c.score=avoid.reduce((sum,b)=>sum+overlap(c,b),0);});
  candidates.sort((a,b)=>a.score-b.score);
  const chosen=candidates[0];
  card.style.left=chosen.left+"px";card.style.top=chosen.top+"px";card.style.bottom="auto";card.style.transform="none";
  card.classList.remove("bl-guide-card-below");
  card.style.setProperty("--arrow-left",Math.max(18,Math.min(cardWidth-18,(r.left+r.width/2)-chosen.left))+"px");
  if(step.block&&target.scrollIntoView)target.scrollIntoView({block:"nearest",inline:"nearest",behavior:"smooth"});
 }
 function checkTutorialProgress(){
  const step=tutorialPlan[tutorialStage];if(!step?.block)return;
  const blocks=workspace.getAllBlocks(false),placed=blocks.find(b=>b.type===step.block);if(!placed)return;
  if(!step.connected){tutorialStage++;renderTutorialGuide();return;}
  if(step.connected==="next"){
   const eventBlock=blocks.find(b=>b.type==="event_message_create");if(eventBlock?.getNextBlock()===placed){tutorialStage++;renderTutorialGuide();}
  }else if(step.connected==="condition"){
   const control=blocks.find(b=>b.type==="control_if");if(control?.getInputTargetBlock("CONDITION")===placed){tutorialStage++;renderTutorialGuide();}
  }else if(step.connected==="do"){
   const control=blocks.find(b=>b.type==="control_if");if(control?.getInputTargetBlock("DO")===placed){tutorialStage++;renderTutorialGuide();}
  }
 }
 function setupEditorSettings(){
  const button=$("#blocks-settings");if(!button)return;
  const overlay=document.createElement("div");overlay.className="bl-settings-overlay";overlay.hidden=true;
  overlay.innerHTML='<section class="bl-settings-panel" role="dialog" aria-modal="true" aria-labelledby="bl-settings-title"><header><strong id="bl-settings-title">편집기 설정</strong><button type="button" data-settings-close aria-label="닫기">×</button></header><div class="bl-setting-row"><div><b>자동 저장</b><small>변경 사항을 잠시 후 자동으로 저장해요.</small></div><button type="button" class="bl-switch" role="switch" aria-checked="true" data-auto-save><span></span></button></div><p class="bl-settings-note">자동 저장을 끄면 상단의 저장 버튼을 눌러 직접 저장해야 해요.</p></section>';
  document.body.append(overlay);
  const toggle=overlay.querySelector("[data-auto-save]");
  const paint=()=>{toggle.classList.toggle("on",autoSaveEnabled);toggle.setAttribute("aria-checked",String(autoSaveEnabled));};
  const close=()=>{overlay.hidden=true;};
  button.addEventListener("click",()=>{paint();overlay.hidden=false;});
  overlay.querySelector("[data-settings-close]").addEventListener("click",close);
  overlay.addEventListener("click",e=>{if(e.target===overlay)close();});
  toggle.addEventListener("click",()=>{
   autoSaveEnabled=!autoSaveEnabled;localStorage.setItem("tend-blocks-auto-save",String(autoSaveEnabled));paint();
   if(!autoSaveEnabled&&saveTimer){clearTimeout(saveTimer);saveTimer=null;}
   if(autoSaveEnabled&&dirty)scheduleAutoSave(300);
   $("#blocks-save-state").textContent=dirty?(autoSaveEnabled?"변경 사항 있음 · 자동 저장 대기":"변경 사항 있음 · 저장 필요"):(autoSaveEnabled?"자동 저장 켜짐":"자동 저장 꺼짐");
  });
  paint();
 }
 function setupManagers(){
  const overlay=document.createElement("div");
  overlay.className="bl-manager-overlay bl-hidden";
  overlay.innerHTML=`<section class="bl-manager" role="dialog" aria-modal="true"><header><strong>프로젝트 요소 관리</strong><button type="button" data-close>닫기</button></header><nav class="bl-manager-tabs"><button data-tab="variables" class="active">변수</button><button data-tab="signals">신호</button></nav><div class="bl-manager-body"><section data-pane="variables"><p>숫자와 텍스트를 저장할 수 있어요. 변수 유형과 처음 저장할 값을 정해 주세요.</p><div class="bl-manager-create"><input id="manager-var-name" maxlength="40" placeholder="변수 이름"><select id="manager-var-type" aria-label="변수 유형"><option value="text">텍스트</option><option value="number">숫자</option></select><input id="manager-var-initial" maxlength="500" placeholder="처음 저장할 값"><button data-add="variable">변수 만들기</button></div><div id="manager-vars" class="bl-manager-list"></div></section><section data-pane="signals" class="bl-hidden"><p>같은 프로젝트 안에서 실행 흐름을 연결하는 신호예요.</p><div class="bl-manager-create"><input id="manager-signal-name" maxlength="40" placeholder="신호 이름"><button data-add="signal">신호 만들기</button></div><div id="manager-signals" class="bl-manager-list"></div></section></div></section>`;
  document.body.append(overlay);
  const render=()=>{
   const fill=(id,arr)=>{
    const host=$("#"+id);host.replaceChildren();
    if(!arr.length){host.textContent="아직 만든 항목이 없어요.";return;}
    arr.forEach(item=>{
     const row=document.createElement("div");row.className="bl-manager-row";
     const label=document.createElement("span");
     if(id==="manager-vars"){
      const type=item.value_type|| (typeof item.initial_value==="string"?"text":"number");
      const initial=item.initial_value??(type==="text"?"":0);
      label.textContent=item.name+" · "+(type==="text"?"텍스트":"숫자")+" · "+String(initial);
     }else label.textContent=item.name;
     const del=document.createElement("button");del.textContent="삭제";
     del.onclick=()=>{if(!confirm("삭제할까요?"))return;arr.splice(arr.indexOf(item),1);render();refreshVariableDropdowns();markDirty();};
     row.append(label,del);host.append(row);
    });
   };
   fill("manager-vars",variables);fill("manager-signals",signals);
  };
  overlay.querySelector("[data-close]").onclick=()=>overlay.classList.add("bl-hidden");
  overlay.onclick=e=>{if(e.target===overlay)overlay.classList.add("bl-hidden");};
  overlay.querySelectorAll("[data-tab]").forEach(btn=>btn.onclick=()=>{
   overlay.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===btn));
   overlay.querySelectorAll("[data-pane]").forEach(x=>x.classList.toggle("bl-hidden",x.dataset.pane!==btn.dataset.tab));
  });
  overlay.querySelectorAll("[data-add]").forEach(btn=>btn.onclick=()=>{
   const kind=btn.dataset.add;
   const input=$("#manager-"+(kind==="variable"?"var":"signal")+"-name");
   const name=input.value.trim();
   if(!name)return window.BLOCKS.notify("이름을 입력해 주세요.");
   const arr=kind==="variable"?variables:signals;
   if(arr.some(x=>x.name===name))return window.BLOCKS.notify("같은 이름이 이미 있어요.");
   if(arr.length>=50)return window.BLOCKS.notify("항목은 최대 50개까지 만들 수 있어요.");
   let variableData={};
   if(kind==="variable"){
    const type=$("#manager-var-type").value;
    const raw=$("#manager-var-initial").value;
    if(type==="number"){
     const parsed=raw.trim()===""?0:Number(raw);
     if(!Number.isFinite(parsed))return window.BLOCKS.notify("숫자 변수의 처음 저장할 값은 숫자로 입력해 주세요.");
     variableData={value_type:"number",initial_value:parsed};
    }else variableData={value_type:"text",initial_value:raw};
   }
   arr.push({id:crypto.randomUUID?.()||("id_"+Date.now()),name,...variableData});
   input.value="";
   if(kind==="variable")$("#manager-var-initial").value="";
   render();refreshVariableDropdowns();markDirty();
  });
  overlay.addEventListener("blocks-open-manager",()=>{render();overlay.classList.remove("bl-hidden");});
  const manageButton=$("#blocks-manage-elements");
  if(manageButton)manageButton.onclick=()=>{render();overlay.classList.remove("bl-hidden");};
 }
 init();
})();