const root = document.documentElement;
const params = new URLSearchParams(location.search);
let lang = params.get("lang") === "en" ? "en" : "zh";
let theme = "paper";
try { if (localStorage.getItem("ailab.reading.theme") === "dark") theme = "dark"; } catch {}
const mode = document.querySelector("#mode");
const back = document.querySelector("#back");
const langButtons = [...document.querySelectorAll("[data-lang]")];
const blocks = [...document.querySelectorAll("[data-content]")];
function render() {
  const en = lang === "en";
  root.lang = en ? "en" : "zh-Hant";
  root.dataset.theme = theme;
  document.title = en ? "From demo to delivery | AI Lab" : "從示範到企業交付｜AI Lab";
  document.querySelector("#skip").textContent = en ? "Skip to content" : "跳至內容";
  document.querySelector("#languages").setAttribute("aria-label", en ? "Language" : "語言");
  back.textContent = en ? "Back to AI Lab" : "返回 AI Lab";
  back.href = "../?lang=" + lang + "#proof-to-pilot-entry";
  mode.textContent = theme === "dark" ? (en ? "Light" : "淺色") : (en ? "Dark" : "深色");
  mode.setAttribute("aria-pressed", String(theme === "dark"));
  blocks.forEach(el => { el.hidden = el.dataset.content !== lang; });
  langButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.lang === lang)));
}
langButtons.forEach(button => button.addEventListener("click", () => {
  const open = [...document.querySelectorAll('[data-content="' + lang + '"] details')].map(el => el.open);
  lang = button.dataset.lang;
  document.querySelectorAll('[data-content="' + lang + '"] details').forEach((el, i) => { el.open = open[i]; });
  const url = new URL(location.href); url.searchParams.set("lang", lang); history.replaceState(null, "", url);
  render();
}));
mode.addEventListener("click", () => {
  theme = theme === "paper" ? "dark" : "paper";
  try { localStorage.setItem("ailab.reading.theme", theme); } catch {}
  render();
});
render();