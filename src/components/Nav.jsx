import { useEffect, useRef, useState } from "react";
import { FilePdf, List, X } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { openGarageThenScroll } from "../sectionLinks.js";
import { onePagerUrl } from "../data/onePager.js";

const ENGLISH_URL = "https://apchen1978.github.io/well-said/codex/";
const SPY_IDS = ["showcase", "selected-works", "ai-lab", "works", "garage", "capabilities", "trade-notes", "about"];

// On the homepage a hash scrolls in place. Anywhere else, the same item returns home.
function sectionHref(hash) {
  const path = window.location.pathname;
  const onHome = path === "/" || path === "/index.html";
  return onHome ? hash : `/${hash}`;
}

export default function Nav() {
  const { lang, t, toggle } = useLang();
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState("");
  const progressRef = useRef(null);

  // Reading progress bar (GPU scaleX, zero React re-renders) + Scroll Spy (IntersectionObserver).
  useEffect(() => {
    let raf = 0;
    const updateProgress = () => {
      raf = 0;
      const bar = progressRef.current;
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      if (window.scrollY < 260) setActiveId("");
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    const observed = new Set();
    const io = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(
          (entries) => {
            const visible = entries
              .filter((e) => e.isIntersecting)
              .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
            if (visible.length > 0 && window.scrollY >= 260) {
              setActiveId(visible[0].target.id);
            }
          },
          { rootMargin: "-18% 0px -65% 0px", threshold: 0 }
        )
      : null;

    const attachSections = () => {
      if (!io) return true;
      for (const id of SPY_IDS) {
        if (observed.has(id)) continue;
        const el = document.getElementById(id);
        if (el) {
          io.observe(el);
          observed.add(id);
        }
      }
      return observed.size === SPY_IDS.length;
    };

    let mo = null;
    if (!attachSections() && typeof MutationObserver !== "undefined") {
      mo = new MutationObserver(() => {
        if (attachSections()) mo?.disconnect();
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      io?.disconnect();
      mo?.disconnect();
    };
  }, []);

  // Close the mobile menu with the Escape key (P0-A accessibility).
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    // Right after the brand (home). Compact, so the two existing pills still lead the bar.
    { href: sectionHref("#selected-works"), label: t.nav.selectedWorks, tier: "selected" },
    // The three main destinations lead the desktop navigation.
    { href: "#showcase", label: t.nav.showcase, tier: "featured" },
    { href: "#works", label: t.nav.works, tier: "major" },
    { href: "#ai-lab", label: t.nav.aiLab, tier: "lab" },
    // Business English sits next to AI Lab (it opens the Well Said practice site).
    { href: ENGLISH_URL, label: t.nav.english, tier: "english", external: true },
    { href: "#garage", label: t.nav.garage, tier: "garage" },
    { href: "#gaming-world", label: t.nav.games, tier: "garage" },
    { href: "#everyday-workshop", label: t.nav.workshop, tier: "garage" },
    { href: "#capabilities", label: t.nav.services, tier: "method" },
    { href: "#trade-notes", label: t.nav.notes, tier: "notes" },
    { href: "#about", label: t.nav.about, tier: "about" },
  ];

  // Decluttered executive nav: top 2 destinations keep subtle Cyan/Amber glass pills;
  // secondary destinations use clean borderless links with hover glass reveal.
  const TIER_DESKTOP = {
    featured: "rounded-full border border-amber/45 bg-amber/12 px-1.5 py-1.5 font-semibold text-gold decoration-transparent transition-all hover:bg-amber/22 hover:border-gold focus-visible:brightness-110",
    major: "rounded-full border border-cyan/45 bg-cyan/12 px-1.5 py-1.5 font-semibold text-cyan decoration-transparent transition-all hover:bg-cyan/22 hover:border-cyan focus-visible:brightness-110",
    lab: "rounded-full border border-transparent px-1.5 py-1.5 font-medium text-ondark decoration-transparent transition-all hover:border-white/15 hover:bg-white/[0.06] hover:text-bone",
    garage: "rounded-full border border-transparent px-1.5 py-1.5 font-medium text-ondark decoration-transparent transition-all hover:border-white/15 hover:bg-white/[0.06] hover:text-bone",
    method: "rounded-full border border-transparent px-1.5 py-1.5 font-medium text-ondark decoration-transparent transition-all hover:border-white/15 hover:bg-white/[0.06] hover:text-bone",
    notes: "rounded-full border border-transparent px-1.5 py-1.5 font-medium text-ondark decoration-transparent transition-all hover:border-white/15 hover:bg-white/[0.06] hover:text-bone",
    about: "rounded-full border border-transparent px-1.5 py-1.5 font-medium text-ondark decoration-transparent transition-all hover:border-white/15 hover:bg-white/[0.06] hover:text-bone",
    english: "rounded-full border border-transparent px-1.5 py-1.5 font-medium text-ondark decoration-transparent transition-all hover:border-white/15 hover:bg-white/[0.06] hover:text-bone",
    selected: "rounded-full border border-transparent px-1.5 py-1.5 font-medium text-bone decoration-transparent transition-all hover:border-white/15 hover:bg-white/[0.06] hover:text-gold",
  };
  const TIER_MENU = {
    featured: "border border-amber/50 bg-amber/15 font-semibold text-gold hover:bg-amber/25",
    major: "border border-cyan/50 bg-cyan/15 font-semibold text-cyan hover:bg-cyan/25",
    lab: "border border-white/20 bg-white/[0.06] text-bone hover:bg-white/[0.1]",
    garage: "border border-white/15 bg-white/[0.03] text-ondark hover:bg-white/[0.08]",
    method: "border border-white/15 bg-white/[0.03] text-ondark hover:bg-white/[0.08]",
    notes: "border border-white/15 bg-white/[0.03] text-ondark hover:bg-white/[0.08]",
    about: "border border-white/15 bg-white/[0.03] text-ondark hover:bg-white/[0.08]",
    english: "border border-teal-300/40 bg-teal-300/10 text-teal-200 hover:bg-teal-300/20",
    selected: "border border-white/20 bg-white/[0.06] font-semibold text-bone hover:bg-white/[0.1]",
  };
  const followSectionLink = (href) => {
    if (href === "#garage") openGarageThenScroll();
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#07090E]/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 md:h-[76px] md:px-6">
        <a href="#top" className="flex shrink-0 items-baseline gap-2 whitespace-nowrap" onClick={() => setOpen(false)}>
          <span className="text-lg font-semibold tracking-[-0.02em] text-bone">{t.brand}</span>
          <span className={`hidden border-l border-bone/25 pl-2 text-xs font-medium text-ondark-meta sm:inline xl:hidden`}>{t.brandNote}</span>
        </a>

        <div className={`hidden items-center gap-0 text-[12px] font-medium text-ondark 2xl:gap-1 2xl:text-[13px] xl:flex`}>
          {links.map((l) => {
            const isActive = Boolean(activeId && !l.external && l.href.endsWith(`#${activeId}`));
            const activeClass = isActive
              ? l.tier === "featured" || l.tier === "major"
                ? " ring-1 ring-white/40 brightness-110"
                : " !border-gold/55 !bg-white/[0.1] !text-bone"
              : "";
            return (
              <a
                key={l.href}
                href={l.href}
                aria-current={isActive ? "location" : undefined}
                {...(l.external ? { target: "_blank", rel: "noopener" } : {})}
                onClick={() => followSectionLink(l.href)}
                className={`whitespace-nowrap transition-colors ${l.tier ? TIER_DESKTOP[l.tier] : "border border-transparent py-1.5 underline decoration-transparent decoration-2 underline-offset-8 hover:text-bone hover:decoration-gold focus-visible:text-bone focus-visible:decoration-gold"}${activeClass}`}
              >
                {l.label}
              </a>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
          <button
            onClick={() => {
              toggle();
              setOpen(false);
            }}
            className="rounded-field border border-bone/30 px-3 py-1.5 text-sm font-semibold text-ondark transition-colors hover:border-gold hover:text-gold"
            aria-label={lang === "zh" ? "切換語言" : "Switch language"}
          >
            {t.langLabel}
          </button>
          <a
            href="#contact"
            className="btn-gold-tech hidden rounded-field bg-gold px-4 py-2 text-sm font-semibold text-pine transition-all hover:brightness-110 focus-visible:outline-offset-4 active:scale-[0.98] sm:inline-block"
            onClick={() => setOpen(false)}
          >
            {t.nav.contact}
          </a>
          <button
            onClick={() => setOpen((v) => !v)}
            className={`rounded-field border border-bone/30 p-2 text-ondark transition-colors hover:border-gold hover:text-gold xl:hidden`}
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <List size={20} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className={`border-t border-bone/15 bg-pine px-4 py-4 xl:hidden`}>
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                {...(l.external ? { target: "_blank", rel: "noopener" } : {})}
                onClick={() => followSectionLink(l.href)}
                className={`rounded-field px-3 py-2.5 text-sm font-medium transition-colors ${l.tier ? TIER_MENU[l.tier] : "text-ondark hover:bg-bone/10 hover:text-bone"}`}
              >
                {l.label}
              </a>
            ))}
            <a
              href={onePagerUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="link-pill mt-1 justify-center gap-1.5 text-sm font-medium text-ondark focus-visible:outline-offset-4"
            >
              <FilePdf size={16} weight="bold" aria-hidden="true" className="shrink-0" />
              {t.hero.ctaOnePager}
            </a>
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="mt-1 rounded-field bg-gold px-3 py-2.5 text-center text-sm font-semibold text-pine focus-visible:outline-offset-4"
            >
              {t.nav.contact}
            </a>
          </div>
        </div>
      )}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-white/[0.04]">
        <span
          ref={progressRef}
          className="block h-full w-full origin-left bg-gradient-to-r from-cyan via-amber to-gold will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </header>
  );
}
