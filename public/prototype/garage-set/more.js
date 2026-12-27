// The four decision games point to each other. Add a page here and it appears on the others.
const SET = [
  ["seven-days", "展後七天", "八張名片，先寄給誰？"],
  ["how-far-calls", "四通電話", "都要你讓一點"],
  ["one-sentence", "一句話，傳到最後", "「希望」撐到第幾手？"],
  ["eight-weeks", "錢，像水位一樣", "這張單，接不接？"],
];
const nav = document.createElement("nav");
nav.setAttribute("aria-label", "再玩一件");
nav.style.cssText = "max-width:640px;margin:0 auto;padding:0 18px 48px;display:grid;gap:10px";
nav.innerHTML = `<b style="font-size:1.1rem">再玩一件</b>${SET.filter(([slug]) => !location.pathname.includes(`/${slug}/`)).map(([slug, title, line]) =>
  `<a href="/prototype/${slug}/" style="display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:60px;padding:10px 18px;border-radius:18px;background:#fffaf0;color:#1d2f3a;text-decoration:none;box-shadow:0 3px 0 #0003"><span><b>${title}</b><br>${line}</span><span aria-hidden="true">→</span></a>`).join("")}`;
// Only after a game is finished: each page shows one of these on its last screen.
const main = document.querySelector("main");
const update = () => { nav.style.display = main.querySelector("[data-again], .phrases, #own") ? "grid" : "none"; };
main.after(nav);
new MutationObserver(update).observe(main, { childList: true });
update();
