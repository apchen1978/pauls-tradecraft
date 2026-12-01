// AI Lab Reading UX: 2px reading progress bar, Warm Paper / Dark toggle, and sticky 3-part switcher dock.
const THEME_KEY = "ailab.reading.theme";

const LABELS = {
  zh: {
    toPaper: "☀ 暖紙",
    toDark: "🌙 深色",
    toPaperAria: "切換為暖紙日間閱讀模式",
    toDarkAria: "切換為深色夜間閱讀模式",
    dockAria: "快速切換三部",
    parts: [
      { id: "p1", href: "#c0", label: "一・個人實作" },
      { id: "p2", href: "#part2", label: "二・企業治理" },
      { id: "p3", href: "#part3", label: "三・公司導入" },
    ],
  },
  en: {
    toPaper: "☀ Paper",
    toDark: "🌙 Dark",
    toPaperAria: "Switch to Warm Paper reading mode",
    toDarkAria: "Switch to Dark reading mode",
    dockAria: "Jump between Parts I, II, and III",
    parts: [
      { id: "p1", href: "#c0", label: "I · Practice" },
      { id: "p2", href: "#part2", label: "II · Governance" },
      { id: "p3", href: "#part3", label: "III · Rollout" },
    ],
  },
};

function langKey() {
  return (document.documentElement.lang || "").toLowerCase().startsWith("en") ? "en" : "zh";
}

function initReadingUx() {
  const header = document.querySelector("header.top");
  if (!header || document.getElementById("reading-theme-btn")) return;

  // 1. Warm Paper / Dark toggle button in header
  const themeBtn = document.createElement("button");
  themeBtn.type = "button";
  themeBtn.id = "reading-theme-btn";
  themeBtn.className = "theme-btn";

  const langGroup = document.getElementById("lang-group");
  if (langGroup && langGroup.parentElement === header) {
    const tools = document.createElement("div");
    tools.className = "top-tools";
    header.insertBefore(tools, langGroup);
    tools.append(themeBtn, langGroup);
  } else {
    header.append(themeBtn);
  }

  let theme = "dark";
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "paper" || saved === "dark") theme = saved;
  } catch { /* ignore private mode */ }

  const applyTheme = () => {
    if (theme === "paper") {
      document.documentElement.setAttribute("data-theme", "paper");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    const copy = LABELS[langKey()];
    const isPaper = theme === "paper";
    themeBtn.textContent = isPaper ? copy.toDark : copy.toPaper;
    themeBtn.setAttribute("aria-pressed", String(isPaper));
    themeBtn.setAttribute("aria-label", isPaper ? copy.toDarkAria : copy.toPaperAria);
  };

  themeBtn.addEventListener("click", () => {
    theme = theme === "paper" ? "dark" : "paper";
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* ignore */ }
    applyTheme();
  });

  // 2. 2px Reading Progress Bar pinned to header bottom
  const prog = document.createElement("div");
  prog.className = "read-progress";
  prog.setAttribute("aria-hidden", "true");
  const fill = document.createElement("span");
  fill.className = "read-progress-fill";
  prog.append(fill);
  header.append(prog);

  // 3. Sticky 3-Part Switcher Dock right below header
  const dock = document.createElement("nav");
  dock.id = "part-dock";
  dock.className = "part-dock";
  const tabsWrap = document.createElement("div");
  tabsWrap.className = "part-dock-tabs";
  const meter = document.createElement("span");
  meter.className = "part-dock-meter";
  meter.textContent = "0%";
  dock.append(tabsWrap, meter);
  header.after(dock);

  let activePart = "p1";

  const renderDock = () => {
    const copy = LABELS[langKey()];
    dock.setAttribute("aria-label", copy.dockAria);
    tabsWrap.replaceChildren(
      ...copy.parts.map((p) => {
        const a = document.createElement("a");
        a.href = p.href;
        a.className = `part-tab${p.id === activePart ? " is-active" : ""}`;
        a.dataset.part = p.id;
        a.textContent = p.label;
        return a;
      }),
    );
  };

  const setActivePart = (partId) => {
    if (activePart === partId) return;
    activePart = partId;
    const accentVar = partId === "p3" ? "var(--part3)" : partId === "p2" ? "var(--part2)" : "var(--part1)";
    document.documentElement.style.setProperty("--active-accent", accentVar);
    tabsWrap.querySelectorAll(".part-tab").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.part === partId);
    });
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      fill.style.transform = `scaleX(${ratio.toFixed(4)})`;
      meter.textContent = `${Math.round(ratio * 100)}%`;

      const hero = document.querySelector(".hero");
      const showAfter = hero ? Math.min(hero.offsetTop + hero.offsetHeight * 0.55, 520) : 360;
      dock.classList.toggle("is-visible", window.scrollY > showAfter);

      const p2 = document.getElementById("part2") || document.getElementById("c13");
      const p3 = document.getElementById("part3") || document.getElementById("c19");
      const y = window.scrollY + window.innerHeight * 0.35;
      if (p3 && y >= p3.offsetTop) setActivePart("p3");
      else if (p2 && y >= p2.offsetTop) setActivePart("p2");
      else setActivePart("p1");
    });
  };

  applyTheme();
  renderDock();
  onScroll();

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  new MutationObserver(() => {
    applyTheme();
    renderDock();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initReadingUx, { once: true });
} else {
  initReadingUx();
}
