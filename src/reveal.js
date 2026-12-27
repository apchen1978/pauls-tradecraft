import { useEffect } from "react";

// Quiet scroll reveal for the home page (Paul 2026-12-14: the page felt flat).
// Section headings, kickers and cards below the first screen fade in and rise a few pixels the first time
// they scroll into view. Nothing is hidden unless this runs: the class `reveal-ready` on <html> is what
// lets the CSS hide waiting elements, and it is only added when IntersectionObserver exists and the
// visitor has not asked for reduced motion. Elements already on screen are never hidden, and content that
// other code animates (framer-motion wrappers, the gsap flagship card, the decision-flow figure) is skipped.

const TARGETS = [
  "main section h2",
  "main section .eyebrow",
  "main section article",
].join(", ");
const SKIP = "#top, [data-featured-copy], [data-featured-visual], .decision-flow, [data-no-reveal]";
const STAGGER_MS = 70;
const MAX_STAGGER = 4;

function animatedByOthers(el) {
  // framer-motion writes inline opacity/transform on the elements it animates
  for (let node = el; node && node !== document.body; node = node.parentElement) {
    const style = node.getAttribute?.("style") || "";
    if (/opacity|transform/.test(style)) return true;
  }
  return false;
}

export function useReveal() {
  useEffect(() => {
    if (typeof IntersectionObserver !== "function" || typeof MutationObserver !== "function") return undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return undefined;
    const root = document.documentElement;
    root.classList.add("reveal-ready");

    const seen = new WeakSet();
    const io = new IntersectionObserver((entries) => {
      const entering = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      entering.forEach((entry, index) => {
        const el = entry.target;
        io.unobserve(el);
        waiting.delete(el);
        el.style.setProperty("--reveal-delay", `${Math.min(index, MAX_STAGGER) * STAGGER_MS}ms`);
        el.classList.add("reveal-in");
        // hand the element back to its normal styles once it has landed
        window.setTimeout(() => {
          el.classList.remove("reveal-wait", "reveal-in");
          el.style.removeProperty("--reveal-delay");
        }, 900 + Math.min(index, MAX_STAGGER) * STAGGER_MS);
      });
    }, { rootMargin: "0px 0px 60px 0px", threshold: 0.01 });

    const waiting = new Set();
    const consider = (el) => {
      if (seen.has(el)) return;
      seen.add(el);
      if (el.closest(SKIP) || animatedByOthers(el)) return;
      const box = el.getBoundingClientRect();
      if (box.height === 0 && box.width === 0) return; // inside a closed fold: picked up when it opens
      if (box.top < window.innerHeight) return; // already on screen: never hide it
      el.classList.add("reveal-wait");
      waiting.add(el);
      io.observe(el);
    };
    // A jump (a nav link, a fast fling) can carry the page past an element without it ever crossing the
    // screen, so the observer never fires. When scrolling settles, anything already passed is shown at once.
    let settleTimer = 0;
    const onScroll = () => {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        for (const el of waiting) {
          if (!el.isConnected) { waiting.delete(el); continue; }
          if (el.getBoundingClientRect().top < window.innerHeight) {
            io.unobserve(el);
            el.classList.remove("reveal-wait", "reveal-in");
            waiting.delete(el);
          }
        }
      }, 140);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const scan = (scope) => scope.querySelectorAll?.(TARGETS).forEach(consider);

    // the home page mounts its lower half after the first paint, and folds render their content on open
    const watch = new MutationObserver((records) => {
      for (const r of records) r.addedNodes.forEach((n) => { if (n.nodeType === 1) { if (n.matches?.(TARGETS)) consider(n); scan(n); } });
    });
    watch.observe(document.querySelector("main") || document.body, { childList: true, subtree: true });
    const onToggle = (e) => {
      const d = e.target;
      if (!(d instanceof HTMLDetailsElement) || !d.open) return;
      d.querySelectorAll(TARGETS).forEach((el) => { seen.delete(el); });
      requestAnimationFrame(() => scan(d));
    };
    document.addEventListener("toggle", onToggle, true);
    const start = () => scan(document);
    if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });

    const stop = () => {
      root.classList.remove("reveal-ready");
      document.querySelectorAll(".reveal-wait, .reveal-in").forEach((el) => el.classList.remove("reveal-wait", "reveal-in"));
    };
    reduced.addEventListener?.("change", () => { if (reduced.matches) stop(); });
    return () => {
      io.disconnect();
      watch.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(settleTimer);
      document.removeEventListener("toggle", onToggle, true);
      window.removeEventListener("load", start);
      stop();
    };
  }, []);
}
