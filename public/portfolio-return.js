// Each page owns its fixed destination. Query strings can select a known
// entry context, never a URL. Keep ordinary links usable in a new tab.
(() => {
  const labels = {
    garage: ["回創意孵化", "Digital Garage"],
    workshop: ["回日常工坊", "Everyday Workshop"],
    practical: ["回實用商務工具", "Practical tools"],
    showcase: ["回 AI 藝文特區", "AI Arts"],
    overseas: ["回延伸閱讀", "Further reading"],
    how: ["回延伸閱讀", "Further reading"],
    human: ["回 AI 協作", "AI collaboration"],
    marketing: ["回行銷地圖", "Marketing map"],
    immersive: ["回品牌與空間", "Brand & space"],
    case: ["回案例", "Back to case"],
    works: ["回作品目錄", "Work catalog"],
    deck: ["回作品目錄", "Work catalog"],
    tracker: ["回作品目錄", "Work catalog"],
    simulations: ["回作品目錄", "Work catalog"],
    commercial: ["回商務決策工作台", "Decision desk"],
  };
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const from = params.get("from");
  const path = location.pathname.replace(/index\.html$/, "");
  // The same prototype may be reached from a case or directly from its card.
  const cases = {
    "/prototype/one-send/": "one-send",
    "/prototype/one-container-12-steps/": "first-container",
    "/prototype/trade-street/": "first-container",
    "/prototype/collab-story/": "how-i-run-ai-agents",
    "/ai-lab/how-made/": "how-i-run-ai-agents",
  };
  const source = cases[path];
  const viaCase = source && from === source + "-case";
  if (viaCase) {
    for (const toggle of document.querySelectorAll("a[data-language-link]")) {
      const url = new URL(toggle.href);
      url.searchParams.set("from", source + "-case");
      toggle.href = url.href;
    }
  }
  for (const link of document.querySelectorAll("a[data-portfolio-return]")) {
    if (link.hasAttribute("data-case-only") && !viaCase) continue;
    const room = link.hasAttribute("data-room-entry");
    // Direct room links retain the dedicated portfolio-home shortcut.
    if (room && !["home", "map", "brand"].includes(from)) continue;
    let anchor = link.dataset.portfolioReturn;
    if (from === "map" && (room || link.hasAttribute("data-map-entry"))) anchor = "marketing-map";
    if (from === "brand" && room) anchor = "immersive-teaser";
    if (path === "/pilot-evidence/") anchor = "simulations";
    const group = anchor === "overseas-lead-discovery" ? "works" : anchor.split("-")[0];
    const section = viaCase ? "case" : group;
    if (!Object.hasOwn(labels, section)) continue;
    function sync() {
      const lang = new URLSearchParams(location.search).get("lang");
      const en = lang === "en" || (lang !== "zh" && (root.lang.startsWith("en") || location.hash === "#en"));
      const code = en ? "en" : "zh";
      const suffix = source === "first-container" ? "?lang=" + code : en ? "#en" : "";
      const href = viaCase ? "/cases/" + source + "/" + suffix : "/?lang=" + code + "#" + anchor;
      const text = "← " + (link.hasAttribute("data-portfolio-primary") && !viaCase
        ? (en ? "Back to Portfolio" : "返回作品集")
        : labels[section][en ? 1 : 0]);
      if (link.getAttribute("href") !== href) link.setAttribute("href", href);
      const caption = link.querySelector(".brand-sub") || link;
      if (caption.textContent !== text) caption.textContent = text;
      if (link.hasAttribute("aria-label")) link.setAttribute("aria-label", text);
    }
    // Some standalone demos rebuild header text and href on language changes.
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["lang"] });
    if (!link.classList.contains("portfolio-return")) {
      observer.observe(link, { childList: true, attributes: true, attributeFilter: ["href"] });
    }
    window.addEventListener("hashchange", sync);
    sync();
  }
})();
