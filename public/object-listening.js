// A short reading inside the current page. No second audio player or 3D scene.
import { stories, artImage } from "./prototype/trade-radar/object-stories.js?v=auto";

const tracks = {
  adagio: ["de", "一扇窗的慢板", "A window in slow time", "room01-taipei-window-101", "台北客廳", "Taipei",
    "鋼琴的尾音還在，窗框的影子已移過一塊坐墊。這次，先別跟著旋律走。看那道光，在簾腳停了多久。", "The piano note lingers as a window shadow crosses a cushion. For a moment, follow the light along the hem."],
  "rain-at-the-shikumen": ["uk", "雨落在不同的傘上", "One rain, many umbrellas", "room04-rain-lane", "上海", "Shanghai",
    "弄堂裡的雨剛停，石板上還留著燈影。把這一段雨聲帶去倫敦，看看光怎麼從地面移到傘骨上。", "The rain has stopped in the lane. Lamplight lingers on the wet stones. Carry that sound to London and see the light trace the ribs of an umbrella."],
  "lights-at-the-landing": ["us", "抵達以前", "Before we arrive", "harbor-dusk", "港口", "Harbour",
    "隔著水，看得見岸上的燈，還看不清接你的人。等行李轉盤動起來，你會先認出哪一件小東西？", "From across the water you can see the lights, but not the person waiting for you. At the carousel, what small detail will you recognise first?"]
};
const materials = {
  curtain: ["de", "把午後留久一點", "A little more afternoon",
    "拉上半扇窗簾，光就換了落腳的地方。做窗簾的人還得想得更遠。洗過一次，簾腳會離地多高？", "Draw the curtain halfway and the light lands somewhere new. A curtain maker looks one wash ahead. How high will the hem sit then?"],
  wall: ["ae", "當花紋走過一整面牆", "Where two rolls meet",
    "在一小片紙上，你先看見花紋。退到沙發這裡，眼睛卻會去找兩卷紙相接的那條線。換到第三卷，顏色還一樣嗎？", "Up close you notice the pattern. From the sofa you notice where two rolls meet. When the third goes up, will its shade still match?"]
};
const names = {de:["窗簾","Curtains"],ae:["壁紙","Wallpaper"],uk:["雨傘","Umbrellas"],us:["行李箱","Luggage"]};
const captions={
  "room01-taipei-window-101":["台北客廳 · 窗外的101","Taipei 101 at Sunset"],
  "room01-taipei-blue-hour-20261229":["台北客廳 · 窗外的燈","Lights Beyond the Window"],
  "golden-frond":["金葉成卷","Leaves of Gold"],
  "ws-souk":["老市集的布卷","Bolts of Cloth"],
  "room04-rain-lane":["雨後弄堂","Lane After the Rain"],
  "london-rain":["倫敦雨夜","London in the Rain"],
  "ws-seoul":["同一把傘","Under One Umbrella"],
  "ws-yellow-umbrella":["同一把黃傘","Under the Same Yellow Umbrella"],
  "harbor-dusk":["黃昏的港口","Harbour at Dusk"],
  "flight-tag":["下一班機","Next Flight"],
  "ws-tokyo":["新宿的揮手","A Wave in Shinjuku"]
};
const imageFor = key => ({
  "room04-rain-lane":"/gallery/assets/room04-rain-lane-v2-mobile.webp",
  "harbor-dusk":"/gallery/assets/harbor-dusk-mobile.webp?v=2"
})[key] || artImage(key);

export function listeningNote(key, lang, selection="") {
  const room=Object.hasOwn(materials,key);
  if (!room && !Object.hasOwn(tracks,key)) return null;
  const t=(zh,en)=>lang==="zh"?zh:en;
  const data=room?materials[key]:tracks[key];
  const [id,zh,en]=data;
  const title=t(zh,en);
  const pages=stories[id][1].map(([piece,cn,label,copy,text])=>({piece,label:t(cn,label),text:t(copy,text)}));
  // A musical pairing is a curatorial association, never a claim about composition.
  if (room) pages[0].text=t(data[3],data[4]);
  else {
    const first={piece:data[3],label:t(data[4],data[5]),text:t(data[6],data[7])};
    if (first.piece===pages[0].piece) pages[0]=first;
    else pages.unshift(first);
  }
  const button=document.createElement("button");
  button.type="button";
  button.className="listening-note";
  button.setAttribute("aria-expanded","false");
  button.dataset.reading=key;
  button.setAttribute("aria-haspopup","dialog");
  const tag=document.createElement("span");
  tag.textContent=room?t("材質手記","Material note"):t("配樂選景","Listening notes");
  const heading=document.createElement("strong");
  heading.textContent=title;
  button.append(tag,heading);
  button.onclick=()=>{
    const dialog=document.createElement("dialog");
    dialog.className="listening-folio";
    dialog.dataset.source=room?"room":"lounge";
    dialog.setAttribute("aria-labelledby","folio-title");
    dialog.innerHTML=`<div class="folio-grid">
      <figure><img alt=""><figcaption></figcaption></figure>
      <section>
        <small lang="en">${room?"THE OBJECTS WE LIVE WITH":"THE WORLD BEHIND THE MUSIC"}</small>
        <h2 id="folio-title"></h2><div class="folio-source"></div><div class="folio-choices" role="group"></div>
        <p aria-live="polite" aria-atomic="true"></p>
        <a target="_blank" rel="noopener noreferrer"></a>
        <button type="button" class="folio-back" autofocus></button>
      </section></div>`;
    const get=selector=>dialog.querySelector(selector);
    get("h2").textContent=title;
    get(".folio-source").textContent=(room?t("客廳選材 · ","Your room · "):t("選曲 · ","Track · "))+selection;
    get(".folio-back").textContent=room?t("← 回到我的客廳","← Back to my room"):t("← 回到音樂廳","← Back to the Lounge");
    get(".folio-back").onclick=()=>dialog.close();
    const group=get(".folio-choices");
    group.setAttribute("aria-label",t("換一幅畫","Change scene"));
    const link=get("a");
    link.textContent=t("物件誌 · "+names[id][0],"Object study · "+names[id][1])+" ↗";
    link.setAttribute("aria-label",link.textContent+t("，另開分頁"," · opens in a new tab"));
    function turn(n){
      const page=pages[n];
      get("img").src=imageFor(page.piece);
      const caption=captions[page.piece];
      get("img").alt=caption?t(...caption):page.label;
      get("figcaption").textContent=get("img").alt;
      get("p").textContent=page.text;
      [...group.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===n)));
      const piece=stories[id][1].some(f=>f[0]===page.piece)?page.piece:stories[id][1][0][0];
      link.href="/?lang="+lang+"&object="+id+"&lens=art&piece="+piece+(room?"":"&track="+key)+"#signature-story";
    }
    pages.forEach(({label},i)=>{
      const b=document.createElement("button");
      b.type="button"; b.textContent=label;b.onclick=()=>turn(i);group.append(b);
    });
    turn(0);
    document.body.append(dialog);
    // Escape belongs to the reading while it is open, not the controls behind it.
    dialog.addEventListener("keydown",event=>{if(event.key==="Escape")event.stopPropagation()});
    dialog.addEventListener("close",()=>{
      dialog.remove();
      button.setAttribute("aria-expanded","false");
      if(button.isConnected)button.focus({preventScroll:true});
    },{once:true});
    dialog.showModal();
    button.setAttribute("aria-expanded","true");
    dialog.scrollTop=0;
  };
  return button;
}

// A deliberate trip to another work keeps the original player mounted.
// Ordinary tab changes in Room 01 continue to follow the room's stop policy.
let leavingForArt=0;
export function keepListening(isPlaying){
  document.addEventListener("click",event=>{
    const link=event.target.closest?.("a[href]");
    if(!link||event.defaultPrevented||!isPlaying()||link.origin!==location.origin||
       link.pathname===location.pathname||link.hasAttribute("download"))return;
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    if(!link.target||link.target==="_self"){
      const target=link.getAttribute("target"),rel=link.getAttribute("rel");
      link.target="_blank";
      link.relList.add("noopener","noreferrer");
      setTimeout(()=>{
        if(target===null)link.removeAttribute("target");else link.target=target;
        if(rel===null)link.removeAttribute("rel");else link.rel=rel;
      },0);
    }
    if(link.target==="_blank")leavingForArt=performance.now()+1800;
  });
  return ()=>{
    const keep=leavingForArt>performance.now();
    leavingForArt=0;
    return keep;
  };
}
