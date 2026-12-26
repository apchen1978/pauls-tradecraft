const lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "zh";
document.documentElement.dataset.lang = lang;
document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";
