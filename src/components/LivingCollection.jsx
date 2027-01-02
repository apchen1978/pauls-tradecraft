import { useState } from "react";
import { ArrowDown, ArrowUpRight, ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { withDemoLang } from "../demoLinks.js";
import "./LivingCollection.css";

export const paintingIds = {
  alishan: "room01-alishan-forest-train",
  interior: "roomverse-room04-shanghai-slowly-interior-concept",
  bluehour: "room02-blue-hour",
  bund: "room04-shanghai-river-evening",
  lemons: "room03-lemons",
  newyork: "room02-city-new-york",
};
const gallery = (lang,id) => `/gallery/?lang=${lang}#${id}`;
const music = (lang,id) => `/music-lounge/?lang=${lang}#${id}`;
const asset = (id) => "/gallery/assets/"+id+"-mobile.webp";
const external = {target:"_blank",rel:"noopener noreferrer"};
const arrow = <ArrowUpRight size={16} aria-hidden="true"/>;
const interior = paintingIds.interior;
const pairs = [
  ["roomverse-taipei-101","first-train","雨霽首班車","First Train After Rain"],
  [paintingIds.bluehour,"brooklyn-windowsill","布魯克林窗台","Brooklyn Windowsill"],
  [paintingIds.lemons,"bay-area-afternoon","灣區晴日","West Coast Sun"],
  [interior,"adagio","慢板","Adagio"],
  [null,"lights-at-the-landing","渡口的燈","Lights at the Landing"]
];

export function RoomPair({index,lang}){
  const [id,song,zh,en]=pairs[index];
  return <div className="lc-pair">
    {id && <a href={gallery(lang,id)} {...external}>{lang==="zh"?"看原畫":"Painting"}{arrow}</a>}
    <a href={music(lang,song)} {...external}>{lang==="zh"?"聽"+zh:en}{arrow}</a>
  </div>;
}

function routes(lang, rooms, films){
  const t=(a,b)=>lang==="zh"?a:b;
  const art=(id,title,caption,src=id)=>({kind:t("畫作","Painting"),title,caption,image:asset(src),href:gallery(lang,id),cta:t("細看這幅畫","View painting")});
  const sound=(id,title,caption,src="sleeve-"+id)=>({kind:t("音樂","Music"),title,caption,image:asset(src),href:music(lang,id),cta:t("到音樂廳聆聽","Listen in the Lounge")});
  const room=(n,title,caption)=>({kind:"Room 0"+n,title,caption,image:rooms[n-1].image,href:withDemoLang(rooms[n-1].href,lang),cta:t("走進房間","Enter room")});
  function film(id,title,caption){
    const f=films.find(x=>x.id===id);
    return {kind:t("短片","Film"),title,caption,image:f.image,href:f.youtube,cta:t("在 YouTube 觀看","Watch on YouTube")};
  }
  return [
    {name:t("安靜的午後","A quiet afternoon"),label:"SHANGHAI",steps:[
      art("roomverse-room04-shanghai-slowly-concept",t("從街角往裡看","From the street"),t("先站在玻璃窗外。沿著咖啡杯的方向，找找誰在遞杯。","Stay outside the window for a moment. Follow the cup to the hands passing it across the counter.")),
      sound("adagio",t("慢板","Adagio"),t("先聽琴音消散。下一句響起前，窗邊的光彷彿也停了一會兒。","Listen to the notes fade. In the space before the next phrase, the light seems to pause.")),
      room(4,t("上海・慢板","Shanghai, Slowly"),t("這回坐到窗裡。換一次天氣，看看街道的光怎麼落在桌面。","Take a seat inside. Change the weather and watch the light from the street move across the table.")),
      art(paintingIds.bund,t("黃浦江傍晚","Huangpu at Dusk"),t("離開咖啡館，沿著水邊走。對岸的燈一盞一盞亮了。","Leave the café and walk along the water. Lights come on across the river."))
    ]},
    {name:t("今晚還不想睡","After midnight"),label:"BROOKLYN",steps:[
      art("sleeve-brooklyn-night-vinyl",t("布魯克林・雨夜黑膠","Brooklyn Rain & Vinyl"),t("窗上的雨滴很近，街燈很遠。視線最後落在轉盤上。","The rain is close, the lights far away. Let your eyes come to rest on the turntable."),"brooklyn-night-vinyl"),
      room(2,"Brooklyn Studio",t("把房間留在夜裡，從床邊望向窗外的水塔。","Keep the room in night mode. Look past the bed towards the rooftop water tower.")),
      sound("bund-at-night",t("夜色外灘","Bund at Night"),t("換一座城市，聽弱音小號怎麼跟節拍一前一後。","Cross to another city. Hear the muted trumpet move against the pulse.")),
      film("leave-the-light-on",t("那盞燈還亮著","Leave the Light On"),t("台北、上海、灣區。隔著時差，總有一扇窗還亮著。","Taipei, Shanghai, the Bay Area. Somewhere across the time zones, a window is still lit."))
    ]},
    {name:t("迎接新的早晨","A new morning"),label:"BAY AREA",steps:[
      art(paintingIds.lemons,t("藍盤上的檸檬","Lemons on a Blue Plate"),t("先看兩種顏色。藍盤托住一抹明黃，早晨就有了溫度。","Begin with two colours. A blue plate holds a slice of sunshine.")),
      room(3,"Bay Area Kitchen",t("從餐桌看向小院，讓眼睛慢慢適應窗外的亮度。","Look from the kitchen table into the garden. Give your eyes time to adjust.")),
      sound("brooklyn-windowsill",t("布魯克林窗台","Brooklyn Windowsill"),t("把西岸的陽光帶到東岸，聽窗台邊的早晨。","Carry the light from one coast to the other and listen to a morning by the window.")),
      film("first-train-after-rain",t("雨霽首班車","First Train After Rain"),t("雨停了，出門吧。留意畫面和節奏一起變亮的那一刻。","The rain has cleared. Watch where the image and the rhythm brighten together."))
    ]},
    {name:t("貿易人的想像","Beyond the harbour"),label:"TAIPEI",steps:[
      art("imagined-harbor",t("想像的港口","An Imagined Harbor"),t("一位碼頭工人、一個機器人，合抬同一只箱子。帆船停在他們身後。","A dockworker and a robot carry one crate together. Sailing ships lie behind them.")),
      art("modern-harbor",t("晨光裡的港口","Harbor in Morning Light"),t("換到今天的碼頭。從貨櫃和吊臂的比例，感受一艘船有多大。","Move to a modern quay. Use the containers and cranes to judge the scale of the ship.")),
      sound("lights-at-the-landing",t("渡口的燈","Lights at the Landing"),t("從大船走到小渡口。聽鋼琴如何把一句話交給弦樂。","Leave the ships for a small landing. Listen for the handoff from piano to strings.")),
      art("starry-departure",t("星夜出港","Departure Under the Stars"),t("回到作品集開場的那片海。這次，多看一會兒岸邊的光。","Return to the sea that opens this portfolio. This time, stay with the lights on shore."))
    ]}
  ];
}

export function LivingOpening({lang,s,rooms}){
 const t=(a,b)=>lang==="zh"?a:b;
 const [city,setCity]=useState(4);
 const scenes=[
  ["Taipei Living Room","台北客廳","夕陽照在電視牆上。坐一會兒，等台北亮燈。","Sunlight reaches the television wall. Sit awhile as Taipei lights up.",pairs[0][0]],
  ["Brooklyn Studio","布魯克林","從屋頂水塔看到窗邊的床。天還留著最後一點藍。","From the rooftop tower to the bedside, the last blue of the day lingers.",paintingIds.bluehour],
  ["Bay Area Kitchen","灣區廚房","一盤檸檬，一張橡木桌。門外的早晨剛剛開始。","Lemons on a plate, an oak table. Morning is just beginning beyond the door.",paintingIds.lemons],
  ["Shanghai, Slowly","上海・慢板","窗邊有光，吧台有兩位機器人。挑個位子，聽一段《慢板》。","Two robots tend the counter. Take the window seat and listen to Adagio.",interior],
  ["Helsinki Blue Hour","赫爾辛基的藍色時光","打開桌燈，從樺木桌前望向冬日港灣。","Look up from the birch desk as the harbour turns blue.",null]
 ];
 const [en,zh,description,english,key]=scenes[city];
 const href=withDemoLang(rooms[city].href,lang);
 return <>
 <div className="lc-banner"><p>THE LIVING COLLECTION</p><a href="#showcase-moods">{t("跟著心情逛","Explore by mood")} <ArrowDown size={15}/></a></div>
 <div className="lc-hero">
   <div className="lc-copy" aria-live="polite">
    <small>ROOMVERSE　 /　0{city+1}</small>
    <h2 id="showcase-heading">{s.headline}</h2>
    <h3>{t(zh,en)}</h3><em lang={t("en","zh-Hant")}>{t(en,zh)}</em>
    <p>{t(description,english)}</p>
    <a className="lc-gold" href={href} {...external}>{city===4?t("從 Room 05 赫爾辛基開始","Start with Room 05, Helsinki Blue Hour"):city===3?s.startCta:t("走進房間","Enter the room")} {arrow}</a>
   </div>
   <a className="lc-scene" href={href} {...external} aria-hidden="true" tabIndex="-1">
    <picture key={key}><source media="(min-width: 761px)" srcSet={key?"/gallery/assets/"+key+".webp":"/prototype/roomverse-3d/helsinki/poster.webp"}/><img src={key?asset(key):rooms[city].image} fetchPriority="high" alt=""/></picture>
   </a>
 </div>
 <div className="lc-cities" role="group" aria-label={t("切換主展","Choose a featured room")}>
 {scenes.map(([name,short],i)=><button type="button" key={name} aria-pressed={city===i} onClick={()=>setCity(i)}><i>0{i+1}</i>{t(i===4?"赫爾辛基":short,["Taipei","Brooklyn","Bay Area","Shanghai","Helsinki"][i])}</button>)}
 </div>
 <nav className="lc-doors" aria-label={t("AI 藝文特區導覽","AI Arts directory")}>
 {["immersive-teaser","showcase-short-film","showcase-gallery","showcase-music"].map((id,i)=><a key={id} href={"#"+id}>{t(["走進一間房","看一部短片","欣賞一幅畫","聽一首曲子"][i],["Enter a room","Watch a short","View a painting","Listen to music"][i])}<ArrowDown size={15}/></a>)}
 </nav>
 </>
}

export function MoodWalk({lang,rooms,films}){
 const t=(a,b)=>lang==="zh"?a:b;
 const [selected,setSelected]=useState(0);
 const [index,setIndex]=useState(0);
 const paths=routes(lang,rooms,films);
 const path=paths[selected], current=path.steps[index];
 const next=(selected+1)%paths.length;
 return <section id="showcase-moods" className="lc-walk">
   <small>CURATED WALKS　 /　 01 — 04</small>
   <h3>{t("跟著心情逛","Follow your mood")}</h3>
   <div className="lc-moods" role="group" aria-label={t("四條路線","Four walks")}>
   {paths.map((p,i)=><button type="button" key={p.label} aria-pressed={selected===i} onClick={()=>{setSelected(i);setIndex(0)}}>{p.name}</button>)}
   </div>
   <div className="lc-stop">
    <a href={current.href} {...external} className="lc-still" tabIndex="-1" aria-hidden="true"><img key={current.image} src={current.image} loading="lazy" alt=""/></a>
    <div className="lc-text">
     <div aria-live="polite" aria-atomic="true">
      <small>0{index+1} / 04　 ·　{current.kind}</small>
      <h4>{current.title}</h4><p>{current.caption}</p>
      <a href={current.href} {...external}>{current.cta} {arrow}</a>
     </div>
     <div className="lc-turn">
      <button type="button" aria-label={t("上一件","Previous work")} disabled={!index} onClick={()=>setIndex(index-1)}><ArrowLeft size={18}/></button>
      <button type="button" onClick={()=>{if(index===3){setSelected(next);setIndex(0)}else setIndex(index+1)}}>{index===3?t("換個心情","Next walk"):t("下一件","Next work")} <ArrowRight size={18}/></button>
     </div>
    </div>
   </div>
   <div className="lc-stops" role="group" aria-label={t("這趟散步的四件作品","Works on this walk")}>{path.steps.map((v,i)=><button type="button" key={v.href} aria-current={index===i?"step":undefined} onClick={()=>setIndex(i)}><i>0{i+1}</i>{v.title}</button>)}</div>
   <div className="lc-postscript"><span>{t("作品另開分頁，回來可以接著逛。","Works open in a new tab. Come back to continue your walk.")}</span><a href="#showcase-making">{t("看創作手記","Behind the work")} ↓</a></div>
 </section>
}


export function StudioNotes({lang,rooms,films,lens,label,bridge}){
 const t=(a,b)=>lang==="zh"?a:b;
 const [active,setActive]=useState(0);
 const notes=[
  {name:t("從畫到房間","From canvas to room"),title:t("同一間咖啡館，換個座位。","One café, two seats."),
   text:t("概念畫把視線放在遞杯的雙手。到了房間入口，靠窗熟睡的橘貓把視線拉低。試著從窗邊往吧台看，留意桌面和燈光怎麼接住這段距離。","The painting centres on the handoff across the counter. In the room poster, a sleeping cat draws your eye down to the window seat. Follow the light back across the tables."),
   pair:[[asset(interior),t("室內概念畫","Interior study"),gallery(lang,interior)],[rooms[3].image,t("咖啡館入口","Room entrance"),withDemoLang(rooms[3].href,lang)]]},
  {name:t("從雨巷到短片","From rain to film"),title:t("讓一盞燈回答。","Let the light answer."),
   text:t("上海的女孩原先要走過雨巷。試看走路的動作後，Paul 選擇讓她站遠一點，撐著紅傘。再看短片，留意人物停下來後，雨和窗光怎麼接手說故事。","The girl was going to cross the lane. After seeing the walk, Paul chose to keep her farther away under a red umbrella. In the film, watch how rain and window light carry the scene when she holds still."),
   pair:[[films.find(f=>f.id==="leave-the-light-on").image,t("那盞燈還亮著 · 短片","Leave the Light On · Film"),films.find(f=>f.id==="leave-the-light-on").youtube],[asset("sleeve-first-train"),t("雨霽首班車 · 音樂","First Train After Rain · Music"),music(lang,"first-train")]]},
  {name:t("從碼頭到旋律","From pier to piano"),title:t("一段旋律要在哪裡換氣？","Where does a melody breathe?"),
   text:t("《渡口的燈》第一版的和聲和弦樂留下了。Paul 覺得鋼琴太單薄，於是和 AI 重寫主旋律。聽第二次出現的樂句，找找哪些音多停了一會兒。","The harmony and strings stayed. Paul felt the piano sounded thin, so he and AI reworked the lead line. Listen for the slight hesitation when a phrase returns."),
   pair:[[asset("sleeve-lights-at-the-landing"),t("渡口的燈 · 看封面","Lights at the Landing · Cover"),gallery(lang,"sleeve-lights-at-the-landing")],[asset("harbor-dusk"),t("黃昏的港口 · 對照畫","Harbour at dusk · Companion piece"),gallery(lang,"harbor-dusk")]],listen:true}
 ];
 const note=notes[active];
 return <section className="lc-notes" id="showcase-making">
   <small>PAUL × AI　 /　 STUDIO NOTES</small>
   <h3>{t("創作手記","Behind the work")}</h3>
   <div className="lc-moods" role="group" aria-label={t("選一篇創作手記","Choose a studio note")}>{notes.map((entry,i)=><button type="button" key={i} aria-pressed={active===i} onClick={()=>setActive(i)}>{entry.name}</button>)}</div>
   <div className="lc-spread" aria-live="polite">
    <div><h4>{note.title}</h4><p>{note.text}</p>
    {note.listen&&<a href={music(lang,"lights-at-the-landing")} {...external}>{t("聽《渡口的燈》","Hear Lights at the Landing")} {arrow}</a>}
    <a href={`/ai-lab/how-made/?lang=${lang}`} {...external}>{t("到 AI Lab 看製作過程","Visit the making-of in AI Lab")} {arrow}</a></div>
    {note.pair.map(([src,caption,url])=><a href={url} key={src} {...external}><img src={src} loading="lazy" alt=""/><span>{caption} {arrow}</span></a>)}
   </div>
   <p className="lc-lens" data-lens><b>{label}</b>　{lens}</p><p className="lc-bridge">{bridge}</p>
   <blockquote><em>First, feel the world. Then discover how it was made.</em>{t("先感受這個世界，再發現它是如何被創造的。","")}</blockquote>
   <a href="#showcase-moods">{t("換個心情再逛一次","Choose another walk")} ↑</a>
 </section>
}