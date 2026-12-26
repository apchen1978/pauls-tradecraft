// Only choices from the three scripted stories. Never persist names, free text or a deal.
const keys={
 xiu:{doc:[null,0,1,2],found:[false,true],rule:['','verify','auto','never'],supply:['fabric','finished'],pieces:[80,200,300],wash:[true,false]},
 qing:{person:['','bid','watch'],logo:['','edge','inside'],closed:[false,true],sent:[false,true],batch:[6,0,1,2,3,4,5],gift:['unsure','stock','made']},
 zhe:{parts:['with','request','none'],decision:['','read','drop'],fitGuess:['','yes','measure'],warn:[false,true]}
}
const key=id=>'trade-radar.play.v1.'+id
function clean(id,data){
 const saved={}
 for(const [k,values] of Object.entries(keys[id]))saved[k]=values.includes(data[k])?data[k]:values[0]
 if(id==='xiu')saved.spread=Number.isInteger(data.spread)&&data.spread>=0&&data.spread<=100?data.spread:0
 const field=id==='zhe'?'picks':'history'
 const replies=Array.isArray(data[field])?data[field]:[]
 saved[field]=[]
 if(['ask','promise','check'].includes(replies[0])){
   saved[field].push(replies[0])
   if((replies[0]==='promise'?['correct','insist','push']:['date','vague','push']).includes(replies[1])) saved[field].push(replies[1])
 }
 saved.scene=[0,1,2,3,4,5].includes(data.scene)?data.scene:0
 if(saved.scene===5&&saved[field].length!==2)saved.scene=4
 if(saved.scene<4)saved[field]=[]
 if(id==='qing'&&saved.batch!==4)saved.sent=false
 return saved
}
export function readStory(id){
 try{
   const data=JSON.parse(localStorage.getItem(key(id)))
   return data?clean(id,data):null
 }catch{return null}
}
export function rememberStory(id,data){
 try{localStorage.setItem(key(id),JSON.stringify(clean(id,data)));return true}catch{return false}
}
export function clearStories(){
 try{for(const id in keys)localStorage.removeItem(key(id));return true}catch{return false}
}
