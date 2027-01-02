import {validPick,samePick} from "./table-model.js";
const key="trade.objects.v1", life=30*60*1000;
export function readDeal(id){
  try{
    const x=JSON.parse(sessionStorage.getItem(key));
    if(x?.v===1&&(!id||x.id===id)&&Number.isSafeInteger(x.at)&&x.at<=Date.now()&&Date.now()-x.at<life&&
      validPick(x.id,x.start)&&validPick(x.id,x.now)&&(!x.before||validPick(x.id,x.before))){
      return {id:x.id,start:x.start,now:x.now,before:x.before||null};
    }
  }catch{}
  return null;
}
export function remember(id,start,now,before=null){
  if(!validPick(id,start)||!validPick(id,now)||(before&&!validPick(id,before)))return false;
  try{sessionStorage.setItem(key,JSON.stringify({v:1,id,start,now,before,at:Date.now()}));return true}catch{return false}
}
export function forgetDeal(){try{sessionStorage.removeItem(key)}catch{}}
const local=location.origin==="http://127.0.0.1:49741";
const origin=local?"http://127.0.0.1:49742":"https://apchen1978.github.io";
export function buyerLink(id,lang){
  return origin+(local?"":"/well-said")+"/codex/mia.html?lang="+(lang==="en"?"en":"zh")+"&buyer="+id;
}
export function openBuyer(id,pick,lang,report){
  if(!validPick(id,pick))return;
  const token=crypto.randomUUID(), opened=Date.now();
  const popup=window.open(buyerLink(id,lang)+"&table=1","_blank");
  if(!popup){report("blocked");return}
  let port,done=false;
  const end=(state,next)=>{
    if(done)return;
    done=true;
    window.removeEventListener("message",hello);
    window.removeEventListener("pagehide",cancel);
    clearInterval(timer);
    port?.postMessage({v:1,type:state==="proposal"?"table:ok":"table:stop",token});
    port?.close();
    report(state,next)
  };
  function hello(e){
    if(e.origin!==origin||e.source!==popup||e.data?.type!=="table:ready"||e.data.v!==1||e.data.id!==id||port)return;
    const pipe=new MessageChannel();
    port=pipe.port1;
    port.onmessage=({data:d})=>{
      if(d?.v!==1||d.type!=="table:return"||d.id!==id||d.token!==token||!validPick(id,d.pick)||Date.now()-opened>=life)return end("expired");
      if(!samePick(pick,d.pick))end("proposal",d.pick)
    };
    popup.postMessage({v:1,type:"table:start",id,pick,token,desk:location.pathname.startsWith("/prototype/trade-radar/")},origin,[pipe.port2]);
    report("connected")
  }
  const cancel=()=>end("cancel");
  const timer=setInterval(()=>{
    if(popup.closed)cancel();
    else if(Date.now()-opened>(port?life:18000))end("expired")
  },750);
  window.addEventListener("message",hello);
  window.addEventListener("pagehide",cancel);
  report("waiting");
  return cancel;
}
export function message(state,t){
  const pair={
    blocked:["瀏覽器未開新分頁。允許彈出視窗再試，原案仍在。","Allow pop-ups to retry. The original is intact."],
    waiting:["正在連接 Well Said…","Connecting to Well Said…"],
    connected:["談判中，回傳後可比較。","In rehearsal. Return a proposal to compare."],
    expired:["交接未完成。請重開談判，原案仍在。","Session unavailable. Reopen from the original."],
    cancel:["已結束，原案不變。","Closed. Original retained."],
    storage:["分頁儲存不可用，請在本頁試談。","Tab storage unavailable. Practise here instead."],
    applied:["已採用試算，尚未核准。","Applied for modelling only. No approval."],
    proposal:["收到試談方案，請核對後決定。","Review the proposal before applying."],
  }[state];
  return pair?t(...pair):"";
}
