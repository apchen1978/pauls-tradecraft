import { initTravelDoor } from "../travel-door.js?v=auto";
import { createTrackPlayer } from "../media-player.js?v=auto";
import { helsinki } from "/music-lounge/helsinki-blue-hour.js?v=auto";
import { landing } from "/music-lounge/lights-at-the-landing.js?v=auto";

import { firstLamps } from "/music-lounge/first-lamps-of-dusk.js?v=auto";
import { bayWindows } from "/music-lounge/windows-at-the-bay.js?v=auto";

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const names=["entry","desk","chair","records","harbour","rear","middle","joinery"];
const times=["day","blue","snow"];
const copy={
  zh:{
    title:"赫爾辛基的藍色時光",caption:"窗外冬日港灣，室內暖燈與黑膠。從雪晨坐到藍色時光。",
    portfolioHome:"回到作品集",travelDoorBtn:"其他房間",lang:"EN",language:"Switch to English",
    enter:"走進工作室　→",loading:"正在準備房間…",failed:"裝置無法顯示 3D，保留工作室的封面插畫。",
    guide:"拖曳或用方向鍵環顧，雙指縮放。點一下小赫，牠會跟你打招呼；點唱機聽音樂，點門去別的房間。",
    credit:"以赫爾辛基南港為靈感的互動空間習作。封面為依據房間設計特別繪製的插畫，窗景為原創景觀。Paul × AI 共同創作。",
    room:"港邊工作室 360° 互動場景",poster:"封面插畫：冬日港灣的藍色時光，暖燈照亮藍灰色閱讀椅與白樺木家具。",
    views:"選擇視角",moods:"選擇光線",view:["入口","工作桌","閱讀椅","唱機","港灣","回望入口","站到房間中間","小赫的角落"],
    mood:["雪晨","藍色時光","雪夜"],full:"全螢幕",exit:"退出",plus:"放大",minus:"縮小",
    companion:"小赫，打個招呼",tip:"點一下小赫，牠會跟你打招呼",deck:["唱片機，播放音樂","唱片機，暫停音樂"],previous:"上一首",next:"下一首",play:"播放",pause:"暫停",sleep:"定時停止播放",off:"不計時",min:" 分鐘",error:"無法播放這首曲子。"
  },
  en:{
    title:"Helsinki Blue Hour",caption:"A winter harbour, warm lamplight and vinyl. Stay from snowy morning to blue hour.",
    portfolioHome:"Return to Portfolio",travelDoorBtn:"Other rooms",lang:"中文",language:"切換至繁體中文",
    enter:"Enter the studio　→",loading:"Preparing the room…",failed:"3D is unavailable. The studio cover illustration remains on view.",
    guide:"Drag or use the arrow keys to look around. Pinch to zoom. Tap Helsi, the little robot, to say hello, the record player for music, or the door to travel.",
    credit:"An interactive study inspired by Helsinki’s South Harbour. The cover is an original illustration inspired by the room design, and the harbour is imagined. Created by Paul × AI.",
    room:"360° interactive harbour studio",poster:"Cover illustration: blue hour over a winter harbour, with lamplight, a blue-grey reading chair and birch furniture.",
    views:"Views",moods:"Light",view:["Entry","Desk","Chair","Records","Harbour","Look back","Stand in the middle","Meet Helsi"],
    mood:["Snow morning","Blue hour","Snow night"],full:"Full screen",exit:"Exit",plus:"Zoom in",minus:"Zoom out",
    companion:"Helsi, say hello",tip:"Tap Helsi to say hello",deck:["Record player, play music","Record player, pause music"],previous:"Previous recording",next:"Next recording",play:"Play",pause:"Pause",sleep:"Sleep timer",off:"Timer off",min:" min",error:"This recording is unavailable."
  }
};

let lang=params.get("lang")==="en"?"en":"zh";
let room, timer, view="entry", mood=times.includes(params.get("mood"))?times.indexOf(params.get("mood")):1;
let full=false, status="", greeted=false;
const door=initTravelDoor({currentRoom:"room05",getLang:()=>lang,onChoose:(_,href)=>location.assign(href)});
const records=[helsinki,landing,firstLamps,bayWindows];
const player=createTrackPlayer({
  tracks:records.map(track=>({...track,sources:[{src:track.src,type:"audio/mp4"}],artwork:[{src:track.cover}]})),
  album:"ROOMVERSE · Helsinki Blue Hour",
  onState:showPlay,
  onError:()=>{ $("audioError").textContent=copy[lang].error; }
});
function showPlay({playing,pending,index}){
  const track=records[Math.max(0,index)];
  room?.playing(playing);
  // The player glows while it is silent, and again after a pause.
  $("deck").classList.toggle("hint",!(playing||pending));
  $("deck").setAttribute("aria-label",copy[lang].deck[+(playing||pending)]);
  $("deck").setAttribute("aria-pressed",String(playing||pending));
  $("play").textContent=(playing||pending?"Ⅱ  "+copy[lang].pause:"▷  "+copy[lang].play)+" · "+(lang==="zh"?track.title:track.titleEn);
  $("play").setAttribute("aria-pressed",String(playing||pending));
}
function toggle(){
  $("audioError").textContent="";
  const s=player.state();
  if(s.playing||s.pending) player.pause();
  else player.play(Math.max(0,s.index));
}
$("play").onclick=$("deck").onclick=toggle;
$("companion").onclick=()=>room.greet();
function showTip(){
  $("tip").hidden=greeted || view!=="joinery" || $("companion").hidden;
}
function placeSpot(id,at){
  const spot=$(id);
  if(!at && document.activeElement===spot) $("room").focus({preventScroll:true});
  spot.hidden=!at;
  showTip();
  if(at) Object.assign(spot.style,{left:at.x+"px",top:at.y+"px",width:at.w+"px",height:at.h+"px"});
}
function skip(delta){
  $("audioError").textContent="";
  player.play((Math.max(0,player.state().index)+delta+records.length)%records.length);
}
$("previous").onclick=()=>skip(-1);
$("next").onclick=()=>skip(1);
$("sleep").onchange=()=>{
  clearTimeout(timer);
  if(+$("sleep").value) timer=setTimeout(()=>{
    player.pause();
    $("sleep").value="0";
  },+$("sleep").value*60000);
};
window.addEventListener("pagehide",()=>player.stop());

function url(){
  const u=new URL(location.href);
  u.searchParams.set("lang",lang);
  u.searchParams.set("mood",times[mood]);
  history.replaceState(history.state,"",u);
}
function group(id,keys,change){
  for(const key of keys){
    const b=document.createElement("button");
    b.dataset.key=key;
    b.onclick=()=>{change(key); sync();};
    $(id).append(b);
  }
}
group("views",names,key=>{
  view=key; room.go(view);
  // The tip comes back on each visit to Helsi's corner, until the next hello.
  greeted=false; showTip();
});
group("moods",times,key=>{mood=times.indexOf(key);room.change(mood);url();});
function sync(){
  const c=copy[lang];
  document.documentElement.lang=lang==="zh"?"zh-Hant":"en";
  document.title="ROOMVERSE 05 · "+c.title;
  for(const id of ["portfolioHome","travelDoorBtn","lang","title","caption","enter","guide","credit","tip"]) $(id).textContent=c[id];
  $("portfolioHome").href="/?lang="+lang;
  $("lang").setAttribute("aria-label",c.language);
  $("poster").querySelector("img").alt=c.poster;
  $("status").textContent=c[status]||"";
  $("immersiveEnter").textContent=full?c.exit:c.full;
  for(const id of ["views","moods","room","companion","plus","minus","sleep","previous","next"]) $(id).setAttribute("aria-label",c[id]);
  for(const [id,labels,key] of [["views",c.view,view],["moods",c.mood,times[mood]]]){
    [...$(id).children].forEach((b,i)=>{
      b.textContent=labels[i];
      b.setAttribute("aria-pressed",String(b.dataset.key===key));
    });
  }
  const duration=$("sleep").value||"0";
  $("sleep").replaceChildren(...[0,15,30,60].map(n=>new Option(n?n+c.min:c.off,n)));
  $("sleep").value=duration;
  showPlay(player.state()); player.refreshMetadata();
}
$("lang").onclick=()=>{lang=lang==="en"?"zh":"en";sync();url();};
$("minus").onclick=()=>room.magnify(.88);
$("plus").onclick=()=>room.magnify(1.14);
function expand(on){
  full=on;
  $("shell").classList.toggle("full",on);
  sync();
  $("immersiveEnter").focus({preventScroll:true});
  if(!on) $("stage").scrollIntoView({block:"nearest"});
}
$("immersiveEnter").onclick=()=>expand(!full);
document.addEventListener("keydown",e=>{
  if(full && e.key==="Escape" && !door.element.open) expand(false);
});

function fallback(){
  status="failed";
  if(full) expand(false);
  for(const id of ["room","deck","companion","tip","controls","music","tools","enter"]) $(id).hidden=true;
  $("poster").hidden=$("welcome").hidden=false;
  $("status").textContent=copy[lang].failed;
  $("guide").hidden=true;
  player.stop();
}
async function enter(){
  $("enter").hidden=true;
  status="loading";
  $("status").textContent=copy[lang].loading;
  const canvas=$("room");
  try {
    if(!canvas.getContext("webgl2",{antialias:true,powerPreference:"low-power"})) return fallback();
    const {start}=await import("./scene.js?v=auto");
    $("poster").hidden=true;
    canvas.hidden=false;
    room=await start(canvas,mood,toggle,()=>door.open(canvas),placeSpot,()=>{ greeted=true; showTip(); });
    canvas.addEventListener("webglcontextlost",fallback,{once:true});
    window.__room05=room;
    $("welcome").hidden=true;
    for(const id of ["controls","tools","music"]) $(id).hidden=false;
    canvas.focus({preventScroll:true});
  } catch(error) {
    console.error(error);
    fallback();
  }
}
$("enter").onclick=enter;
sync();
if(/^room0[1-4]$/.test(params.get("from"))) enter();
