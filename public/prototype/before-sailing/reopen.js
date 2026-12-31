// One fresh practice round. Never send a company, quote, shortfall or private notes.
export function reopen(origin,zh,kind,action,value,done,error){
 const local=origin==='http://127.0.0.1:48942'
 const tab=window.open(origin+(local?'':'/well-said/codex')+'/triangle.html?round=2&lang='+(zh?'zh':'en'),'_blank')
 if(!tab){error();return ()=>{}}
 let channel,active=true
 const timer=setTimeout(fail,10*60*1000)
 const closed=setInterval(()=>{if(tab.closed)fail()},1200)
 function stop(){
   active=false
   window.removeEventListener('message',start)
   window.removeEventListener('pagehide',stop)
   clearInterval(closed);clearTimeout(timer)
   channel?.postMessage({type:'expire'});channel?.close()
 }
 function fail(){stop();error()}
 function start(e){
   if(!active||e.source!==tab||e.origin!==origin||e.data?.type!=='terms:ready'||e.data.v!==1||channel)return
   const pair=new MessageChannel()
   channel=pair.port1
   channel.onmessage=({data:d})=>{
     if(!active||d?.type!=='terms:trial'||d.v!==1||d.action!==action||!Number.isFinite(d.value))return
     const n=d.value
     if(action==='credit'?(!Number.isInteger(n)||n<0||n>365):(!/^\d+(\.\d{1,2})?$/.test(String(n))||n>100))return
     channel.postMessage({type:'received'})
     stop()
     done(n)
   }
   tab.postMessage({type:'terms:start',v:1,kind,action,value},origin,[pair.port2])
 }
 window.addEventListener('message',start)
 window.addEventListener('pagehide',stop)
 return stop
}