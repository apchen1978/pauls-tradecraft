// The five things on the whiteboard (Paul 2027-01-01): one weekend told by a to-do list, one page per mood.
// No new objects: the board's own picture is redrawn with the marks that belong to the mood, and the rest of the room already holds the clues (the shoes, the phone, the desk note).
import * as THREE from "../vendor/three.module.min.js";
import { createStoryCard } from "../story-card.js?v=auto";

export const ORDER = ["focus", "golden", "night", "weekend", "sunday", "series"];
export const PAGES = {
  focus: { zh: ["ship Fri", "貨趕上了。週五下午，卡車開走，白板上打了第一個勾。"], en: ["ship Fri", "It made the truck. Friday afternoon, and the board gets its first tick."] },
  golden: { zh: ["gym 7pm", "門口的球鞋不見了。人去了健身房，留夕陽看家。"], en: ["gym 7pm", "The sneakers by the door are gone. Off to the gym, with the sunset minding the room."] },
  night: { zh: ["call buyer", "布魯克林快半夜，亞洲已經是週六早上。電話那頭說：「好，就這樣。」"], en: ["call buyer", "Nearly midnight in Brooklyn, Saturday morning in Asia. The voice on the line says: “Good. Let's do it.”"] },
  weekend: { zh: ["sample list", "樣品清單劃掉一半，剩下的明天再說。今天是週六。"], en: ["sample list", "Half the sample list is crossed off. The rest can wait; it is Saturday."] },
  sunday: { zh: ["mum Sun", "床頭的手機亮著，剛傳出去一句：「媽，我吃飽了。」然後才去找早餐。"], en: ["mum Sun", "The phone by the bed is lit. Just sent: “Mum, I've eaten.” Then the hunt for breakfast begins."] },
  series: { zh: ["see you next week", "五件事都打了勾，球鞋也在門口。最下面多了一行字：「下週見。」"], en: ["see you next week", "All five ticked, and the sneakers are home by the door. One new line at the bottom: “see you next week.”"] },
};
const UI = { zh: { next: "下一件 →", again: "從頭再看一次", close: "關閉白板故事", label: "白板上的五件事" }, en: { next: "Next →", again: "Start again", close: "Close the whiteboard story", label: "Five things on the whiteboard" } };
// What the rest of the room says on each page (the door mat answers for the shoes, there or not).
export const DOOR = {
  golden: { zh: "門墊空著，球鞋跟著去健身房了。", en: "An empty mat: the sneakers have gone to the gym." },
  night: { zh: "球鞋回來了，鞋帶還沒解開。", en: "The sneakers are back, laces still tied." },
  any: { zh: "球鞋停在門口，等下一個七點。", en: "The sneakers wait by the door for the next 7pm." },
};
export const NOTE = {
  focus: { zh: "便條 2/3：「貨趕上了。今晚早點睡，明天的光更好。」", en: "Note 2/3: “It shipped. Go to bed early tonight; tomorrow's light is better.”" },
  series: { zh: "便條 2/3：「下週的第一行，先空著。」", en: "Note 2/3: “Leave next week's first line empty for now.”" },
};
export const PHONE_SUNDAY = { zh: "手機亮著，剛傳出去一句：「媽，我吃飽了。」", en: "The phone is lit. Just sent: “Mum, I've eaten.”" };

const W = 1000, H = 1450, INK = "#1c1c1c", RED = "#c43131";
// a tick beside each line, [x, y, pen]; the red gym line gets the black pen, the others the red one
const TICKS = { ship: [520, 345, RED], call: [630, 520, RED], gym: [800, 745, INK], list: [700, 985, RED], mum: [545, 1120, RED] };
const DONE = { focus: ["ship"], golden: ["ship"], night: ["ship", "gym", "call"], weekend: ["ship", "gym", "call"], sunday: ["ship", "gym", "call", "mum"], series: ["ship", "gym", "call", "list", "mum"] };

// The board's picture with the mood's marks on it. `redraw` is called whenever a picture arrives.
export function createBoard({ url, compact, redraw }) {
  const k = compact ? .7 : 1, canvas = document.createElement("canvas"); canvas.width = W * k; canvas.height = H * k;
  const g = canvas.getContext("2d"), map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  let mood = "focus", nextWeek = null;
  const base = new Image(), load = (image, file) => { image.onload = () => { draw(); redraw(); }; image.src = url(file); return image; };
  const ready = (image) => image?.complete && image.naturalWidth > 0;
  function draw() {
    g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = "#f7f5f0"; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = "round";
    if (ready(base)) g.drawImage(base, 0, 0, W, H);
    for (const key of DONE[mood]) {
      const [x, y, pen] = TICKS[key]; g.strokeStyle = pen; g.lineWidth = 11; g.beginPath();
      g.moveTo(x, y - 22); g.quadraticCurveTo(x + 14, y - 8, x + 24, y + 18); g.quadraticCurveTo(x + 48, y - 40, x + 92, y - 74); g.stroke();
    }
    if (mood === "weekend" || mood === "sunday") { g.strokeStyle = RED; g.lineWidth = 8; g.beginPath(); g.moveTo(104, 984); g.bezierCurveTo(190, 968, 260, 996, 372, 976); g.stroke(); } // half the list, and the pen stops
    if (mood === "series" && ready(nextWeek)) g.drawImage(nextWeek, 96, 1222);
    map.needsUpdate = true;
  }
  load(base, "room02-whiteboard-v1.webp"); draw();
  return { map, state: () => ({ mood, ticks: [...DONE[mood]], lastLine: mood === "series" && ready(nextWeek) }),
    show(name) { if (!DONE[name]) return; mood = name; if (name === "series") nextWeek ??= load(new Image(), "room02-board-next-week-v1.webp"); draw(); } };
}

// The card under the board (story-card.js, shared with Room 01).
export const createCard = (options) => createStoryCard({ ...options, id: "boardStory", key: "board", order: ORDER, pages: PAGES, ui: UI, dockVar: "--r02-dock" });
