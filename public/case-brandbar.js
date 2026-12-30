// Keep the brand bar's words and home link in the page's current language.
(() => {
  const bar = document.querySelector(".pt-brandbar");
  if (!bar) return;
  const words = {
    zh: { sub: "Paul Chen · 國際業務 × AI", back: "← 回作品集" },
    en: { sub: "Paul Chen · Sales × AI", back: "← Portfolio" },
  };
  const apply = () => {
    const root = document.documentElement;
    const lang = (root.dataset.lang || root.lang || "zh").startsWith("en") ? "en" : "zh";
    const href = "/?lang=" + lang;
    for (const a of bar.querySelectorAll("a")) a.href = href;
    bar.querySelector(".pt-brandbar-sub").textContent = words[lang].sub;
    bar.querySelector(".pt-brandbar-back").textContent = words[lang].back;
  };
  apply();
  new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "data-lang"] });
})();
