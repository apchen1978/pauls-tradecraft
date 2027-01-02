import {stories} from "../prototype/trade-radar/object-stories.js";

// The catalogue owns the art. Only the paired frames get a curator's note.
const objects = {
  de:["窗簾","Curtains"], uk:["雨傘","Umbrella"], ae:["壁紙","Wallpaper"],
  us:["行李箱","Luggage"], sg:["背包","Backpack"], jp:["水碗","Pet bowl"],
  au:["保溫瓶","Bottle"], "tools-us":["五金工具","Tools"]
};
const notes = {
  "room01-taipei-window-101":[
    "夕光在簾腳畫了一道細線。簽樣那天，我會請工廠把整片洗過、晾乾，再量一次這道線離地多遠。",
    "Sunlight traces the hem. Before signing off, I’d ask the mill to wash and dry a whole panel, then measure the gap above the floor."],
  "room01-taipei-blue-hour-20261229":[
    "入夜後，簾下漏進來的光特別清楚。兩份報價寫著一樣的長度，我會先問，量的是洗前，還是洗後？",
    "After dark, a sliver of light gives the gap away. Two quotes list the same length. Was it measured before washing or after?"],
  "london-rain":[
    "窗邊的傘，有一整晚可以等雨停。倫敦的活動卻不能延期。做傘和做包的兩間工廠，誰該先收到簽樣？",
    "The umbrella can wait all night for the rain to stop. The London event can’t move. Which factory gets approval first, the one making the bags or the umbrellas?"],
  "ws-seoul":[
    "透過傘面，還看得見窗裡的暖光。若只改了印花，傘架能先開工嗎？我會把圖稿和結構分開問。",
    "Window light comes through the canopy. If only the print changes, can work on the frame begin? I’d ask for separate approvals."],
  "ws-yellow-umbrella":[
    "兩個背影，約好在同一把傘下碰面。合包出貨也有個碰面的日子，兩件貨都到了，才輪到包裝的人動手。",
    "Two figures meet under one yellow canopy. A gift set has a meeting date too. The packer can start only when both pieces arrive."],
  "golden-frond":[
    "轉過紙卷，金色就暗了一階。要是設計師在意這一點，我會先寄能轉著看光的小裁片，讓整本樣冊再等一等。",
    "Gold darkens around the roll. If that detail matters, I’d send a cutting the designer can turn in the light before shipping a whole sample book."],
  "ws-souk":[
    "在拱廊裡挑花色的人，和回辦公室簽訂單的人，可能隔著好幾道門。樣冊先寄給誰，得問清楚。",
    "The person choosing a pattern in the arcade may be several doors away from the person signing the order. Where should the sample book go?"],
  "flight-tag":[
    "小飛機把行李認了出來。倘若輪子壞了，客服更想看另一張照片，翻過箱底，讓輪座的孔位入鏡。",
    "The little plane identifies the suitcase. For a replacement wheel, I’d ask for a different picture. Turn the case over and show the mounting holes."],
  "ws-tokyo":[
    "車站再大，揮一下手就找到了人。補件到了海外倉，還差最後一段。誰有地址，誰負責把輪子送到旅客手上？",
    "A wave finds someone in the busiest station. A wheel at a depot still has one journey left. Who has the address and who makes that delivery?"],
  "first-departure":[
    "傘露出一小截，伸手就拿得到。若要把這只側袋加深兩公分，現貨上印個標的報價，還能用嗎？",
    "Just enough umbrella shows to grab it. Make the pocket two centimetres deeper and a quote for printing on finished bags deserves another look."],
  "ws-joochiat":[
    "一排相似的店屋，細看才發現窗扇各有尺寸。背包也一樣。客人說要客製，我先問，換顏色、加印，還是重新裁片？",
    "Look along the row and the shutters begin to differ. When a buyer says ‘custom’, I ask which detail changes. A colour, a print, or the cut of the bag?"],
  "sky-blue-pause":[
    "這一抹藍若先賣完，下一張訂單可能只有一個顏色。首批可以混色，下一批能單補藍色嗎？",
    "If blue sells out first, the next order might be a single shade. A mixed opening order leaves that question unanswered."],
  "ws-daikanyama":[
    "樹影在窗紗上慢慢換位置。小店的架位也有限。為了湊足三個顏色，多做的那一批水碗，會等在哪裡？",
    "Shadows shift across the curtain. Shelf space in a small shop is just as precious. If each colour needs its own run, where will the extra bowls wait?"],
  "ws-sydney":[
    "渡輪有下一班，訂單未必有下一批。若把整年的預估先做成專色瓶蓋，沒用完的部分由誰買下？",
    "The ferry runs again tomorrow. A second order is less certain. If we colour a year’s worth of lids now, who buys the unused ones?"],
  "ws-bondi":[
    "岩壁的金和浪尖的白，只隔一道水線。換一次品牌色，昨天那批瓶蓋就可能用不上了。代存和承購，合約要分開寫。",
    "Only a waterline divides gold from white. A change of brand colour could strand yesterday’s lids. I’d put storage and purchase in separate clauses."],
  "imagined-harbor":[
    "一人一端，木箱抬得很穩。談到關稅，雙方也說各扛一半。我會先把那一半，寫成每組工具的金額。",
    "Two hands at either end steady the crate. When a buyer suggests splitting duty, I’d first translate ‘half’ into a cost per tool set."],
  "modern-harbor":[
    "拖船轉向了，貨輪還在慢慢靠岸。海上的日子照過，匯率鎖價卻有期限。船期往後移，報價該在哪一天重看？",
    "The tug turns while the ship inches into port. A currency lock has an end date. If the sailing slips, when should we review the quote?"]
};

const owners = new Map();
for (const [id,[,frames]] of Object.entries(stories)) {
  for (const [key] of frames) owners.set(key,id);
}

export function behind(key,lang){
  const id=owners.get(key);
  if(!id||!notes[key])return null;
  const en=lang==="en", label=objects[id][+en];
  return {
    note:notes[key][+en],
    action:en?"Explore the "+label.toLowerCase()+" story":"走進物件誌 · "+label,
    url:"/?lang="+(en?"en":"zh")+"&object="+id+"&lens=art&piece="+key+"#signature-story"
  };
}
