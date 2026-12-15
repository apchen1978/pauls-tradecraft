import { useEffect, useRef, useState } from "react";
import { CaretDown, FilePdf, List, X } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { openGarageThenScroll } from "../sectionLinks.js";
import { onePagerUrl } from "../data/onePager.js";
import "./Nav.css";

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
  const [compact, setCompact] = useState(() => window.matchMedia("(width < 640px)").matches);

  useEffect(() => {
    const media = window.matchMedia("(width < 640px)");
    const update = () => setCompact(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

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

  const menuRef = useRef(null);
  const triggerRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const dismiss = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  const links = [
    { href: sectionHref("#selected-works"), label: t.nav.selectedWorks, tier: "selected" },
    { href: "#showcase", label: t.nav.showcase, tier: "featured" },
    { href: "#works", label: t.nav.works, tier: "major" },
    { href: "#ai-lab", label: t.nav.aiLab, tier: "lab" },
    { href: ENGLISH_URL, label: t.nav.english, tier: "english", external: true },
    { href: "#garage", label: t.nav.garage },
    { href: "#gaming-world", label: t.nav.games },
    { href: "#everyday-workshop", label: t.nav.workshop },
    { href: "#capabilities", label: t.nav.services },
    { href: "#trade-notes", label: t.nav.notes },
    { href: "#about", label: t.nav.about },
  ];

  const primary = links.filter((link) => link.tier && (compact || link.tier !== "selected"));
  const secondary = links.filter((link) => !link.tier);

  function renderLink({ href, label, external, tier }) {
    const emphasis = {
      featured: "hover:bg-amber/12",
      major: "hover:bg-cyan/12",
    };
    return (
      <a
        key={href}
        href={href}
        aria-current={activeId && href.endsWith("#" + activeId) ? "location" : undefined}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        onClick={() => {
          if (href === "#garage") openGarageThenScroll();
          setOpen(false);
        }}
        className={emphasis[tier] || "border-transparent"}
      >
        {label}
      </a>
    );
  }

  const featured = (
    <a href={sectionHref("#selected-works")} className="portfolio-contact btn-gold-tech" onClick={() => setOpen(false)}>
      {lang === "zh" ? "看精選作品" : "View featured work"}
    </a>
  );

  return (
    <header className="portfolio-header sticky top-0 z-50">
      <nav className="mx-auto flex max-w-7xl items-center px-4 md:px-6">
        <a href="#top" className="portfolio-brand" onClick={() => setOpen(false)}>
          <svg width="34" height="34" viewBox="-20 -20 40 40" fill="none" aria-hidden="true">
            <circle r="15" stroke="currentColor" strokeWidth=".9" />
            <path d="M-10-10 10 10M-10 10 10-10" stroke="currentColor" strokeWidth=".8" />
            {[0, 90, 180, 270].map((angle) => (
              <g key={angle} transform={"rotate(" + angle + ")"}>
                <path d="M0-20 4-4 0 0-4-4Z" fill="#102538" stroke="currentColor" strokeWidth=".8" />
                <path d="M0-20 4-4 0 0Z" fill="currentColor" />
              </g>
            ))}
          </svg>
          <span>{t.brand}<small>{t.hero.kicker}</small></span>
        </a>
        <div className="portfolio-links hidden xl:flex">{primary.filter((link) => link.tier !== "selected").map(renderLink)}</div>
        <div className="portfolio-menu" ref={menuRef}>
          <button
            ref={triggerRef}
            onClick={() => setOpen((value) => !value)}
            aria-controls="portfolio-destinations"
            aria-expanded={open}
          >
            <span className="hidden xl:inline-flex">{lang === "zh" ? "更多" : "More"}</span>
            <span className="sr-only xl:hidden">{open ? t.nav.closeMenu : t.nav.openMenu}</span>
            <CaretDown className="hidden xl:block" size={14} aria-hidden />
            {open ? <X className="xl:hidden" aria-hidden size={22} /> : <List className="xl:hidden" aria-hidden size={22} />}
          </button>
          <div id="portfolio-destinations" hidden={!open} data-lenis-prevent="">
            <div className="portfolio-list">{primary.map(renderLink)}</div>
            <div className="portfolio-list">{secondary.map(renderLink)}</div>
            <div className="portfolio-list">
              <a href={onePagerUrl(lang)} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
                <FilePdf size={17} aria-hidden />
                {t.hero.ctaOnePager}
              </a>
            </div>
          </div>
        </div>
        <button
          className="portfolio-lang"
          onClick={toggle}
          aria-label={lang === "zh" ? "切換語言" : "Switch language"}
        >
          {t.langLabel}
        </button>
        {!compact && featured}
      </nav>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden">
        <span ref={progressRef} className="block h-full origin-left bg-[#dec08c]" style={{ transform: "scaleX(0)" }} />
      </div>
    </header>
  );
}
