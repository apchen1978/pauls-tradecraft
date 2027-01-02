import { initTravelDoor } from "../travel-door.js?v=auto";
import { createTrackPlayer } from "../media-player.js?v=auto";
import { prayer } from "/music-lounge/prayer-beneath-the-stars.js?v=auto";
import { helsinki } from "/music-lounge/helsinki-blue-hour.js?v=auto";
import { landing } from "/music-lounge/lights-at-the-landing.js?v=auto";

import { firstLamps } from "/music-lounge/first-lamps-of-dusk.js?v=auto";
import { bayWindows } from "/music-lounge/windows-at-the-bay.js?v=auto";

import { createStoryCard } from "../story-card.js?v=auto";
import { initImmersiveDock } from "../immersive-dock.js?v=auto";
import { createHarbourSound, PRAYER_HARBOUR_GAIN } from "./water-sound.js?v=auto";
import { ORDER, PAGES, CARD, LINES, HELSI } from "./story.js?v=auto";

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const names=["entry","desk","chair","records","harbour","rear","middle","joinery"];
const times=ORDER;
const copy={
  zh:{
    title:"赫爾辛基的藍色時光",caption:"窗外冬日港灣，室內暖燈與黑膠。從雪晨坐到藍色時光。",
    portfolioHome:"回到作品集",travelDoorBtn:"其他房間",lang:"EN",language:"Switch to English",
    enter:"走進工作室　→",loading:"正在準備房間…",failed:"裝置無法顯示 3D，保留工作室的封面插畫。",
    guide:"拖曳或用方向鍵環顧，雙指縮放。點一下小赫，牠會跟你打招呼；書桌和閱讀椅也有故事。點唱機聽音樂，點門去別的房間。",
    credit:"以赫爾辛基南港為靈感的互動空間習作。封面為依據房間設計特別繪製的插畫，窗景為原創景觀。Paul × AI 共同創作。",
    room:"港邊工作室 360° 互動場景",poster:"封面插畫：冬日港灣的藍色時光，暖燈照亮藍灰色閱讀椅與白樺木家具。",
    views:"選擇視角",moods:"選擇光線",view:["入口","工作桌","閱讀椅","唱機","港灣","回望入口","站到房間中間","小赫的角落"],
    mood:["雪晨","藍色時光","雪夜","極光之夜"],auroraHint:"赫爾辛基偶爾在晴朗的磁暴夜晚可見極光。",full:"全螢幕",exit:"退出",plus:"放大",minus:"縮小",
    companion:"小赫，打個招呼",tip:{joinery:"點一下小赫，牠會跟你打招呼",desk:"點一下素描本，看設計師寫了什麼",chair:"點一下椅子，或那杯咖啡"},
    sketch:"素描本，翻開來看",laptop:"筆電，看看螢幕",chair:"閱讀椅，聽它的故事",cup:"小桌上的咖啡",toMusic:"去聽音樂",toRooms:"去別的房間",shut:"關閉",deck:["唱片機，播放音樂","唱片機，暫停音樂"],previous:"上一首",next:"下一首",play:"播放",pause:"暫停",sleep:"定時停止播放",harbour:["港灣聲：關","港灣聲：開"],off:"不計時",min:" 分鐘",error:"無法播放這首曲子。"
  },
  en:{
    title:"Helsinki Blue Hour",caption:"A winter harbour, warm lamplight and vinyl. Stay from snowy morning to blue hour.",
    portfolioHome:"Return to Portfolio",travelDoorBtn:"Other rooms",lang:"中文",language:"切換至繁體中文",
    enter:"Enter the studio　→",loading:"Preparing the room…",failed:"3D is unavailable. The studio cover illustration remains on view.",
    guide:"Drag or use the arrow keys to look around. Pinch to zoom. Tap Helsi, the little robot, to say hello. The desk and the reading chair have a story too. Tap the record player for music, or the door to travel.",
    credit:"An interactive study inspired by Helsinki’s South Harbour. The cover is an original illustration inspired by the room design, and the harbour is imagined. Created by Paul × AI.",
    room:"360° interactive harbour studio",poster:"Cover illustration: blue hour over a winter harbour, with lamplight, a blue-grey reading chair and birch furniture.",
    views:"Views",moods:"Light",view:["Entry","Desk","Chair","Records","Harbour","Look back","Stand in the middle","Meet Helsi"],
    mood:["Snow morning","Blue hour","Snow night","Aurora Night"],auroraHint:"Auroras are occasionally visible in Helsinki on clear geomagnetic-storm nights.",full:"Full screen",exit:"Exit",plus:"Zoom in",minus:"Zoom out",
    companion:"Helsi, say hello",tip:{joinery:"Tap Helsi to say hello",desk:"Tap the sketchbook to read a page",chair:"Tap the chair, or the coffee"},
    sketch:"Sketchbook, open it",laptop:"Laptop, look at the screen",chair:"Reading chair, hear its story",cup:"The coffee on the small table",toMusic:"Go to the music",toRooms:"Visit another room",shut:"Close",deck:["Record player, play music","Record player, pause music"],previous:"Previous recording",next:"Next recording",play:"Play",pause:"Pause",sleep:"Sleep timer",harbour:["Harbour: off","Harbour: on"],off:"Timer off",min:" min",error:"This recording is unavailable."
  }
};

let lang=params.get("lang")==="en"?"en":"zh";
let room, timer, view="entry", mood=times.includes(params.get("mood"))?times.indexOf(params.get("mood")):1;
let full=false, status="", told=false, said=null;
const door=initTravelDoor({currentRoom:"room05",getLang:()=>lang,onChoose:(_,href)=>location.assign(href)});
const records=[helsinki,landing,firstLamps,bayWindows,prayer];
const prayerIndex=records.indexOf(prayer);
// A silent Aurora selection is only a recommendation, never a media command.
// The actual player keeps its paused position until the visitor chooses Play.
let cue=times[mood]==="aurora"?prayerIndex:-1;
const selectedIndex=({playing,pending,index})=>!playing && !pending && cue>=0?cue:Math.max(0,index);
const player=createTrackPlayer({
  tracks:records.map(track=>({...track,sources:[{src:track.src,type:"audio/mp4"}],artwork:[{src:track.cover}]})),
  album:"ROOMVERSE · Helsinki Blue Hour",
  onState:showPlay,
  onError:()=>{ $("audioError").textContent=copy[lang].error; }
});
// The harbour lies under the music: it starts and stops with the record.
const harbour=createHarbourSound(), HARBOUR="roomverse.room05.harbour";
let water=true;
try { water=localStorage.getItem(HARBOUR)!=="0"; } catch { /* not remembered, still works */ }
harbour.change(mood);
function showHarbour(){
  const {playing,pending,index}=player.state();
  harbour.set(water && (playing || (pending && harbour.playing())), records[index]===prayer ? PRAYER_HARBOUR_GAIN : 1);
  $("harbour").textContent=copy[lang].harbour[+water];
  $("harbour").setAttribute("aria-pressed",String(water));
}
$("harbour").onclick=()=>{
  water=!water;
  try { localStorage.setItem(HARBOUR,water?"1":"0"); } catch { /* as above */ }
  if(water) harbour.wake();
  showHarbour();
};
function showPlay({playing,pending,index}){
  const track=records[selectedIndex({playing,pending,index})];
  room?.playing(playing);
  // The player glows while it is silent, and again after a pause.
  $("deck").classList.toggle("hint",!(playing||pending));
  $("deck").setAttribute("aria-label",copy[lang].deck[+(playing||pending)]);
  $("deck").setAttribute("aria-pressed",String(playing||pending));
  $("play").textContent=(playing||pending?"Ⅱ  "+copy[lang].pause:"▷  "+copy[lang].play)+" · "+(lang==="zh"?track.title:track.titleEn);
  $("play").setAttribute("aria-pressed",String(playing||pending));
  showHarbour();
}
function toggle(){
  $("audioError").textContent="";
  const s=player.state();
  if(s.playing||s.pending) player.pause();
  else {
    if(water) harbour.wake();
    const target=selectedIndex(s); cue=-1;
    player.play(target);
  }
}
$("play").onclick=$("deck").onclick=toggle;
// Everything that answers a tap, from the picture or from the keyboard.
const card=createStoryCard({stage:$("stage"),getLang:()=>lang,id:"sketchCard",key:"page",order:ORDER,pages:PAGES,ui:CARD,dockVar:"--r05-dock",
  onNext:next=>setMood(ORDER.indexOf(next)),onClose:()=>hush(true)});
function hush(back){
  if(back && ($("say").contains(document.activeElement) || $("sketchCard").contains(document.activeElement))) $("room").focus({preventScroll:true});
  said=null; card.hide(); showSay(); showTip();
}
function showSay(){
  const c=copy[lang];
  $("say").hidden=!said;
  if(!said) return;
  $("sayLine").textContent=(said==="companion"?HELSI[times[mood]]:LINES[said])[lang];
  for(const [id,key] of [["sayMusic","toMusic"],["sayRooms","toRooms"]]){
    $(id).textContent=c[key];
    $(id).hidden=said!=="companion";
  }
  $("sayClose").setAttribute("aria-label",c.shut);
}
function act(id){
  if(id==="deck") return toggle();
  hush();
  if(id==="door") return door.open($("room"));
  if(!id) return;
  told=true;
  if(id==="sketch") card.show(times[mood]);
  else {
    if(id==="companion") room.greet();
    said=id; showSay();
  }
  showTip();
}
for(const id of ["companion","sketch","laptop","chair","cup"]) $(id).onclick=()=>act(id);
$("sayClose").onclick=()=>hush(true);
$("sayMusic").onclick=()=>{ hush(true); setView("records"); };
$("sayRooms").onclick=()=>{ hush(true); door.open($("room")); };
// Each corner with something to tell offers it, until it has been told.
const teller={joinery:"companion",desk:"sketch",chair:"chair"};
function showTip(){
  $("tip").textContent=copy[lang].tip[view]||"";
  $("tip").hidden=told || !teller[view] || $(teller[view]).hidden || said || card.open();
}
function placeSpot(id,at){
  const spot=$(id);
  if(!at && document.activeElement===spot) $("room").focus({preventScroll:true});
  spot.hidden=!at;
  showTip();
  if(at) Object.assign(spot.style,{left:at.x+"px",top:at.y+"px",width:at.w+"px",height:at.h+"px"});
}
function skip(delta){
  if(water) harbour.wake();
  $("audioError").textContent="";
  const target=(selectedIndex(player.state())+delta+records.length)%records.length;
  cue=-1; player.play(target);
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
    b.onclick=()=>change(key);
    $(id).append(b);
  }
}
function setView(key){
  view=key; room.go(view);
  // The tip comes back on each visit to a corner, until the next tap.
  told=false; hush(); sync();
}
function setMood(next){
  const entering=next!==mood && times[next]==="aurora";
  mood=next; room.change(mood); harbour.change(mood); url();
  if(entering){
    const s=player.state();
    if(s.playing || s.pending){
      cue=-1;
      // A new aurora visit pairs with Prayer once. Re-clicks and normal
      // next/previous playback do not force it back or restart the side.
      if(s.index!==prayerIndex){
        $("audioError").textContent="";
        player.play(prayerIndex);
      }
    } else cue=prayerIndex;
  } else if(times[mood]!=="aurora") cue=-1;
  if(card.open()) card.turn(times[mood]);
  sync();
}
group("views",names,setView);
group("moods",times,key=>setMood(times.indexOf(key)));
function sync(){
  const c=copy[lang];
  document.documentElement.lang=lang==="zh"?"zh-Hant":"en";
  document.title="ROOMVERSE 05 · "+c.title;
  for(const id of ["portfolioHome","travelDoorBtn","lang","title","caption","enter","guide","credit"]) $(id).textContent=c[id];
  $("portfolioHome").href="/?lang="+lang;
  $("lang").setAttribute("aria-label",c.language);
  $("poster").querySelector("img").alt=c.poster;
  $("status").textContent=c[status]||"";
  $("immersiveEnter").textContent=full?c.exit:c.full;
  for(const id of ["views","moods","room","companion","sketch","laptop","chair","cup","plus","minus","sleep","previous","next"]) $(id).setAttribute("aria-label",c[id]);
  for(const [id,labels,key] of [["views",c.view,view],["moods",c.mood,times[mood]]]){
    [...$(id).children].forEach((b,i)=>{
      b.textContent=labels[i];
      if(id==="moods" && b.dataset.key==="aurora") b.title=c.auroraHint;
      b.setAttribute("aria-pressed",String(b.dataset.key===key));
    });
  }
  const duration=$("sleep").value||"0";
  $("sleep").replaceChildren(...[0,15,30,60].map(n=>new Option(n?n+c.min:c.off,n)));
  $("sleep").value=duration;
  showSay(); showTip();
  if(card.open()) card.refresh();
  showPlay(player.state()); player.refreshMetadata();
}
$("lang").onclick=()=>{lang=lang==="en"?"zh":"en";sync();url();};
$("minus").onclick=()=>room.magnify(.88);
$("plus").onclick=()=>room.magnify(1.14);
function expand(on){
  full=on;
  for(const name of ["full","room","is-immersive"]) $("shell").classList.toggle(name,on);
  dock();
  sync();
  $("immersiveEnter").focus({preventScroll:true});
  if(!on) $("stage").scrollIntoView({block:"nearest"});
}
// The fold-away controls of Rooms 01 to 03. What stands at the foot of the
// picture keeps clear of them.
$("controls").classList.add("immersive-controls");
initImmersiveDock({room:$("shell"),controls:$("controls")});
function dock(){
  const open=full && !$("shell").classList.contains("dock-collapsed");
  const high=open?Math.round($("controls").offsetHeight):0;
  if($("shell").style.getPropertyValue("--r05-dock")!==high+"px") $("shell").style.setProperty("--r05-dock",high+"px");
}
new ResizeObserver(dock).observe($("controls"));
new MutationObserver(dock).observe($("shell"),{attributes:true,attributeFilter:["class"]});
$("immersiveEnter").onclick=()=>expand(!full);
document.addEventListener("keydown",e=>{
  if(e.key!=="Escape" || door.element.open) return;
  if(said || card.open()) hush(true);
  else if(full) expand(false);
});

function fallback(){
  status="failed";
  if(full) expand(false);
  for(const id of ["room","deck","companion","sketch","laptop","chair","cup","tip","say","sketchCard","controls","music","tools","enter"]) $(id).hidden=true;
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
    room=await start(canvas,mood,act,placeSpot);
    canvas.addEventListener("webglcontextlost",fallback,{once:true});
    window.__room05={...room,harbour:harbour.info};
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
