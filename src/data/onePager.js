// The One-Pager PDF is generated in CI by scripts/make-onepager.mjs, one file per language.
export const onePagerUrl = (lang) => (lang === "en" ? "/files/Paul-Tradecraft-OnePager-EN.pdf" : "/files/Paul-Tradecraft-OnePager-ZH.pdf");
// Paul 2026-12-22: on a phone the A4 PDF is tiny, so the menu and the hero-facts link open the one-column web page (same content, with a PDF download on it).
export const onePagerPageUrl = (lang) => (lang === "en" ? "/files/onepager-en.html" : "/files/onepager-zh.html");
export const isPhoneViewport = () => typeof window !== "undefined" && window.matchMedia("(max-width: 700px)").matches;
export const onePagerLinkFor = (lang) => (isPhoneViewport() ? onePagerPageUrl(lang) : onePagerUrl(lang));
