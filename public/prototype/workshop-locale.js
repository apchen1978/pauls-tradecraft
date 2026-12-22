// Locale switch shared by the four standalone Everyday Workshop tools.
// Only static text/attributes are translated here. Tool render functions translate
// computed results themselves, so typed values, timers and stored progress stay intact.
window.workshopLocale = function (copy) {
  const root = document.documentElement;
  let en = new URLSearchParams(location.search).get("lang") === "en";
  const tr = (zh, english) => en ? english : zh;
  const nodes = [], attrs = [];
  const walker = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    const value = node.nodeValue.trim();
    if (Object.hasOwn(copy, value) && !node.parentElement.closest("[data-portfolio-return]")) {
      nodes.push([node, node.nodeValue, node.nodeValue.replace(value, copy[value])]);
    }
  }
  for (const el of document.querySelectorAll("[aria-label], [placeholder], [download], meta[content]")) {
    for (const attr of ["aria-label", "placeholder", "download", "content"]) {
      const value = el.getAttribute(attr);
      if (value !== null && Object.hasOwn(copy, value)) attrs.push([el, attr, value, copy[value]]);
    }
  }
  const title = document.title;
  const button = document.createElement("button");
  button.type = "button";
  button.id = "workshop-language";
  button.className = "workshop-language noprint";
  document.querySelector("main").prepend(button);
  let redraw = () => {};
  function apply() {
    for (const [node, zh, english] of nodes) if (node.isConnected) node.nodeValue = tr(zh, english);
    for (const [el, attr, zh, english] of attrs) el.setAttribute(attr, tr(zh, english));
    if (Object.hasOwn(copy, title)) document.title = tr(title, copy[title]);
    root.lang = en ? "en" : "zh-Hant";
    button.textContent = tr("English", "繁體中文");
    button.lang = tr("en", "zh-Hant");
    button.setAttribute("aria-label", tr("Switch to English", "切換至繁體中文"));
    // These pages have one fixed return destination. The explicit collection view
    // keeps this link independent of legacy hash-only routing.
    const back = document.querySelector("a[data-portfolio-return]");
    if (back) {
      back.href = `/?lang=${en ? "en" : "zh"}&view=more#${back.dataset.portfolioReturn}`;
      back.textContent = tr("← 回日常工坊", "← Everyday Workshop");
    }
    const footer = document.querySelector(".foot a");
    if (footer) footer.href = `/?lang=${en ? "en" : "zh"}&view=more#everyday-workshop`;
  }
  button.addEventListener("click", () => {
    en = !en;
    const url = new URL(location.href);
    url.searchParams.set("lang", en ? "en" : "zh");
    history.replaceState(history.state, "", url);
    apply();
    redraw();
  });
  apply();
  return { tr, isEnglish: () => en, onChange: fn => { redraw = fn; } };
};
