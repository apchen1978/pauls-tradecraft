// The notes on the plant pot (Paul 2027-01-01): two people who share a home and keep missing each other, told in seven notes, one per mood.
// Two hands take turns: the first writes in green-black ink, the second in blue. No new object: the sticky note that was already on the pot is redrawn.
export const ORDER = ["chic", "golden", "rain", "tech", "family", "slow", "tv"];
const LINES = {
  chic: { zh: ["出門前，", "記得澆花。"], en: ["Water the plant", "before you go."] },
  golden: { zh: ["澆了。它好像", "長高了一點。"], en: ["Done. I think", "it has grown."] },
  rain: { zh: ["下雨，今天不用澆。", "你有帶傘嗎？"], en: ["Rain: no watering.", "Got an umbrella?"] },
  tech: { zh: ["還在忙？", "燈幫你留著。"], en: ["Still working?", "I left a lamp on."] },
  family: { zh: ["湯在電鍋裡，", "多煮了一碗。"], en: ["Soup in the cooker.", "One extra bowl."] },
  slow: { zh: ["今天換我澆，", "你睡。"], en: ["My turn to water.", "You sleep in."] },
  tv: { zh: ["不用寫了，", "我就在沙發上。"], en: ["No need to write.", "I'm on the sofa."] },
};
const INK = ["#2f4a3a", "#2a4f8f"];
const title = { zh: (i) => `花盆上的便條 · ${i + 1}/7`, en: (i) => `Notes on the plant pot · ${i + 1}/7` };
const tell = (mood, lang) => { const text = LINES[mood][lang].join(lang === "zh" ? "" : " "); return lang === "zh" ? `「${text}」` : `“${text}”`; };
// The first note keeps its place in the three-room set (1/3 here, 2/3 in Brooklyn, 3/3 in the Bay Area kitchen).
export const PAGES = Object.fromEntries(ORDER.map((mood, i) => [mood, Object.fromEntries(["zh", "en"].map((lang) => [lang, [title[lang](i), (i === 0 ? (lang === "zh" ? "便條 1/3：" : "Note 1/3: ") : "") + tell(mood, lang)]]))]));
export const UI = { zh: { next: "下一張 →", again: "從第一張再看", close: "關閉便條", label: "花盆上的便條" }, en: { next: "Next note →", again: "Start again", close: "Close the notes", label: "Notes on the plant pot" } };
export const inkOf = (mood) => INK[ORDER.indexOf(mood) % 2];

export function paintNote(canvas, mood, lang) {
  const g = canvas.getContext("2d"), i = ORDER.indexOf(mood), second = i % 2 === 1;
  g.setTransform(canvas.width / 384, 0, 0, canvas.height / 320, 0, 0);
  g.fillStyle = "#f6e58d"; g.fillRect(0, 0, 384, 320); g.fillStyle = "#ecd878"; g.fillRect(0, 0, 384, 24);
  const fade = g.createLinearGradient(0, 24, 0, 320); fade.addColorStop(0, "rgba(120,92,20,.10)"); fade.addColorStop(.3, "rgba(120,92,20,0)"); fade.addColorStop(1, "rgba(120,92,20,.08)"); g.fillStyle = fade; g.fillRect(0, 24, 384, 296);
  g.fillStyle = g.strokeStyle = INK[i % 2]; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  const hand = second ? "'DFKai-SB','BiauKai','Kaiti TC','STXingkai','KaiTi','Bradley Hand','Ink Free','Segoe Print',cursive" : "'KaiTi','STKaiti','Kaiti TC','BiauKai','DFKai-SB','Segoe Script','Snell Roundhand',cursive";
  const lines = LINES[mood][lang === "en" ? "en" : "zh"]; let size = 80; const font = () => { g.font = `${second ? "" : "600 "}${size}px ${hand}`; };
  font(); while (size > 24 && Math.max(...lines.map((line) => g.measureText(line).width)) > 336) { size -= 2; font(); }
  lines.forEach((line, row) => { g.save(); g.translate(192, (lines.length > 1 ? 168 - size * .62 : 168) + row * size * 1.24); g.transform(1, second ? -.035 : .015, second ? -.14 : -.03, 1, 0, 0); g.lineWidth = second ? .8 : 1.4; g.strokeText(line, 0, 0); g.fillText(line, 0, 0); g.restore(); });
  const mark = (color, draw) => { g.fillStyle = color; g.beginPath(); draw(); g.fill(); };
  if (mood === "chic") mark("#4a91bb", () => { g.moveTo(330, 246); g.bezierCurveTo(312, 268, 310, 282, 330, 290); g.bezierCurveTo(350, 282, 348, 268, 330, 246); }); // the drop the first note always had
  if (mood === "golden") { mark("#5f8a4a", () => g.ellipse(320, 266, 7, 19, .7, 0, 7)); mark("#5f8a4a", () => g.ellipse(341, 262, 6, 16, -.5, 0, 7)); }
  if (mood === "tv") { g.strokeStyle = "#c4533f"; g.lineWidth = 5; g.beginPath(); g.moveTo(330, 286); g.bezierCurveTo(296, 262, 312, 240, 330, 256); g.bezierCurveTo(348, 240, 364, 262, 330, 286); g.stroke(); }
}
