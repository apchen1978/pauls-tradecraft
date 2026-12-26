// The site switches language with ?lang=en on the same URL (there is no /en/ path).
// Each bilingual page lists zh-Hant / en / x-default alternates in its head; this keeps the
// canonical pointing at the English URL when the English version is open, so the two
// languages never share one canonical (task card P3-1, 2026-12-07).
(() => {
  try {
    const here = new URL(location.href);
    if (here.searchParams.get("lang") !== "en") return;
    // Two case pages hold both languages on one page, Chinese first. Their English address opens at the English part.
    if (!here.hash) document.querySelector("div.en#en")?.scrollIntoView({ behavior: "instant" });
    const link = document.querySelector('link[rel="canonical"]');
    if (!link) return;
    const canonical = new URL(link.href);
    canonical.search = "?lang=en";
    link.href = canonical.toString();
  } catch {
    /* leave the canonical as written */
  }
})();
