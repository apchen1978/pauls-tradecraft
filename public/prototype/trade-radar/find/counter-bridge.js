import {checkReply,project} from './counter-wire.js?v=auto'
export function launch({side,kind,qty,terms,hidden,zh},onReply,failed){
 const local=location.origin==='http://127.0.0.1:48941'
 const origin=local?'http://127.0.0.1:48942':'https://apchen1978.github.io'
 const popup=window.open(origin+(local?'':'/well-said/codex')+'/triangle.html?round=3&lang='+(zh?'zh':'en'),'_blank')
 if(!popup){failed();return ()=>{}}
 const expires=Date.now()+900000
 let port,done=false
 function stop(){
   done=true
   clearInterval(timer);removeEventListener('message',start);removeEventListener('pagehide',stop)
   port?.postMessage({type:'expired'});port?.close()
 }
 const timer=setInterval(()=>{if(popup.closed||Date.now()>expires){stop();failed()}},1200)
 function start(e){
   if(done||port||e.source!==popup||e.origin!==origin||e.data?.type!=='offer:ready'||e.data.v!==1)return
   const pair=new MessageChannel()
   port=pair.port1
   port.onmessage=({data})=>{
     if(done||Date.now()>expires||data?.type!=='offer:return'||data.v!==1||data.side!==side)return
     const result=checkReply(data,side)
     if(!result)return
     port.postMessage({type:'received'});stop();onReply(result)
   }
   popup.postMessage({type:'offer:start',v:1,side,kind,qty,hidden,ask:project(side,terms,hidden)},origin,[pair.port2])
 }
 addEventListener('message',start);addEventListener('pagehide',stop)
 return stop
}