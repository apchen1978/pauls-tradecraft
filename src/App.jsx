import { Component, useCallback, useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { LangProvider, useLang } from "./i18n.jsx";
import { scrollToElement, useCalmScroll } from "./calmScroll.js";
import { useReveal } from "./reveal.js";
import { useMediaFailsafe } from "./mediaFailsafe.js";
import ZhPhrase from "./zhPhrase.js";
import { currentPage, pageForHash, pageUrl } from "./portfolioPages.js";
import Nav from "./components/Nav.jsx";
import Hero from "./components/Hero.jsx";
import Footer from "./components/Footer.jsx";
import BelowFold from "./BelowFold.jsx";
import MgEgg from "./components/MgEgg.jsx";

// The sections below the hero used to load as a second, lazy chunk. That meant a
// visitor first waited for the main script, then for a second request, and saw an
// empty block meanwhile; if that second request stalled or the cached page pointed
// at a chunk a deploy had replaced, everything under the hero stayed blank with no
// error. They now ship with the main bundle, so there is no second request to lose.
// The boundary below only catches a render error inside those sections.
class BelowFoldBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="mx-auto max-w-[760px] px-5 py-24 text-center" role="alert">
        <p>內容載入失敗，請重新整理頁面。</p>
        <p>Content failed to load. Please reload the page.</p>
        <p>
          <a href="">重新整理 · Reload</a>
        </p>
      </div>
    );
  }
}

function SkipLink() {
  const { t } = useLang();
  return (
    <a href="#main" className="skip-link">
      {t.nav.skipToContent}
    </a>
  );
}

// Open every collapsed <details> that wraps an in-page anchor target, so links
// into the library or the collapsed works catalog land on visible content.
function revealHash(hash) {
  if (!hash || hash.length < 2) return null;
  const id = decodeURIComponent(hash.slice(1));
  // The mobile version of the MG card replaces its desktop counterpart.
  const compactMG = id === "garage-mg-mini-demo" && window.matchMedia("(max-width: 767px)").matches;
  const target = document.getElementById(compactMG ? "mg-spotlight" : id);
  if (!target) return null;
  let expanded = false;
  for (let el = target.parentElement; el; el = el.parentElement) {
    if (el.tagName === "DETAILS" && !el.open) {
      el.open = true;
      expanded = true;
    }
  }
  if (target.tagName === "DETAILS" && !target.open) target.open = true;
  if (expanded) requestAnimationFrame(() => scrollToElement(target));
  return target;
}

function useHashReveal(belowReady) {
  useEffect(() => {
    const isDesktopAbout = (hash) =>
      currentPage === "home" && hash === "#about" && document.documentElement.classList.contains("lenis");
    const alignNextFrame = (target, hash) => requestAnimationFrame(() => {
      if (window.location.hash === hash) scrollToElement(target);
    });
    const onClick = (event) => {
      const link = event.target.closest?.('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");
      const target = revealHash(hash);
      // Shift+Tab back to a card and select About again: no hashchange fires.
      if (target && hash === window.location.hash && isDesktopAbout(hash) &&
          !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        alignNextFrame(target, hash);
      }
    };
    const onHashChange = () => {
      const hash = window.location.hash;
      if (!hash) return;
      const target = revealHash(hash);
      if (target) {
        // Tabbing through decision cards can move the viewport before Lenis
        // sees the new position. Reconcile About just like Arts and More,
        // only while the fragment is still current.
        if (currentPage === "more" || currentPage === "arts" || isDesktopAbout(hash)) {
          alignNextFrame(target, hash);
        }
        return;
      }
      const page = pageForHash(hash);
      if (page !== currentPage) location.replace(pageUrl(page, document.documentElement.lang === "en" ? "en" : "zh", hash));
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("hashchange", onHashChange);
    // A target inside a just-opened panel can move as fonts and images above it
    // load, so re-align once the page has settled.
    // Sections below the hero load as a separate chunk, so wait for them
    // before looking for the target.
    const initial = belowReady ? revealHash(window.location.hash) : null;
    if (initial) {
      // Re-align only while the visitor is still on that anchor: if they have jumped elsewhere in the
      // meantime, the late align must not pull them back (it used to interrupt the next jump).
      const initialHash = window.location.hash;
      const align = () => { if (window.location.hash === initialHash) scrollToElement(initial); };
      requestAnimationFrame(align);
      if (document.readyState !== "complete") window.addEventListener("load", align, { once: true });
      document.fonts?.ready.then(align);
      setTimeout(align, 1200);
    }
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [belowReady]);
}

export default function App() {
  const [belowReady, setBelowReady] = useState(false);
  const onBelowReady = useCallback(() => setBelowReady(true), []);
  useHashReveal(belowReady);
  useCalmScroll();
  useReveal();
  useMediaFailsafe();
  return (
    <LangProvider>
      <MotionConfig reducedMotion="user">
        <SkipLink />
        <ZhPhrase />
        <div className="min-h-[100dvh]">
          <Nav />
          <main id="main">
            {currentPage === "home" && <Hero />}
            <BelowFoldBoundary>
              <BelowFold onReady={onBelowReady} />
            </BelowFoldBoundary>
          </main>
          <Footer />
        </div>
        <MgEgg />
      </MotionConfig>
    </LangProvider>
  );
}
