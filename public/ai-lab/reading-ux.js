// AI Lab Reading UX: 2px reading progress bar, Warm Paper / Dark toggle, and sticky 3-part switcher dock.
const THEME_KEY = "ailab.reading.theme";

const LABELS = {
  zh: {
    toPaper: "☀ 暖紙",
    toDark: "🌙 深色",
    toPaperAria: "切換為暖紙日間閱讀模式",
    toDarkAria: "切換為深色夜間閱讀模式",
    share: "複製連結",
    shareAria: "複製 AI Lab 網址，貼給朋友就能進來",
    copied: "已複製 AI Lab 連結，貼給朋友就能進來",
    copyFail: "無法自動複製，請從網址列複製",
    audioBtn: "🎧 導讀",
    audioPlaying: "🔊 播放中",
    audioAria: "開啟 AI 語音導讀播放器",
    audioClose: "關閉播放器",
    audioDisclaimer: "AI 語音導讀",
    dockAria: "快速切換三部",
    parts: [
      { id: "p1", href: "#c0", label: "一・個人實作", ep: "第一部", title: "個人實作：AI 從聊天到一起工作" },
      { id: "p2", href: "#part2", label: "二・企業治理", ep: "第二部", title: "企業治理：權限、資料與人工簽核" },
      { id: "p3", href: "#part3", label: "三・公司導入", ep: "第三部", title: "公司導入：星圖、沙盤與記憶飛輪" },
    ],
  },
  en: {
    toPaper: "☀ Paper",
    toDark: "🌙 Dark",
    toPaperAria: "Switch to Warm Paper reading mode",
    toDarkAria: "Switch to Dark reading mode",
    share: "Copy link",
    shareAria: "Copy the AI Lab link to paste to a friend",
    copied: "AI Lab link copied. Paste it to a friend.",
    copyFail: "Could not copy automatically. Please copy from the address bar.",
    audioBtn: "🎧 Audio",
    audioPlaying: "🔊 Playing",
    audioAria: "Open AI Audio Brief player",
    audioClose: "Close player",
    audioDisclaimer: "AI Audio Brief",
    dockAria: "Jump between Parts I, II, and III",
    parts: [
      { id: "p1", href: "#c0", label: "I · Practice", ep: "Part I", title: "Personal Practice: From Chat to Working Together" },
      { id: "p2", href: "#part2", label: "II · Governance", ep: "Part II", title: "Enterprise Governance: Access, Data & Gates" },
      { id: "p3", href: "#part3", label: "III · Rollout", ep: "Part III", title: "Company Rollout: Chain, Sandbox & Flywheel" },
    ],
  },
};

function langKey() {
  return (document.documentElement.lang || "").toLowerCase().startsWith("en") ? "en" : "zh";
}

function initReadingUx() {
  const header = document.querySelector("header.top");
  if (!header || document.getElementById("reading-theme-btn")) return;

  // 1. Audio Brief + Warm Paper / Dark toggle buttons in header
  const audioBtn = document.createElement("button");
  audioBtn.type = "button";
  audioBtn.id = "audio-brief-btn";
  audioBtn.className = "audio-btn";
  audioBtn.setAttribute("aria-expanded", "false");

  const shareBtn = document.createElement("button");
  shareBtn.type = "button";
  shareBtn.id = "share-lab-btn";
  shareBtn.className = "theme-btn share-btn";

  const themeBtn = document.createElement("button");
  themeBtn.type = "button";
  themeBtn.id = "reading-theme-btn";
  themeBtn.className = "theme-btn";

  const langGroup = document.getElementById("lang-group");
  if (langGroup && langGroup.parentElement === header) {
    const tools = document.createElement("div");
    tools.className = "top-tools";
    header.insertBefore(tools, langGroup);
    tools.append(shareBtn, audioBtn, themeBtn, langGroup);
  } else {
    header.append(shareBtn, audioBtn, themeBtn);
  }

  // Share: copy the address of the whole AI Lab (the entrance), so a friend can be sent straight in.
  const toast = document.createElement("div");
  toast.className = "share-toast";
  toast.id = "share-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  document.body.append(toast);
  let toastTimer = 0;
  const showToast = (text) => {
    toast.textContent = text;
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-on"), 2600);
  };
  const labUrl = () => `${location.origin}/ai-lab/${langKey() === "en" ? "?lang=en" : ""}`;
  const copyText = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch { /* fall through */ }
    try {
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.append(ta); ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch { return false; }
  };
  const renderShare = () => {
    const copy = LABELS[langKey()];
    const ico = document.createElement("span"); ico.setAttribute("aria-hidden", "true"); ico.textContent = "🔗";
    const txt = document.createElement("span"); txt.className = "share-txt"; txt.textContent = copy.share;
    shareBtn.replaceChildren(ico, txt);
    shareBtn.setAttribute("aria-label", copy.shareAria);
  };
  shareBtn.addEventListener("click", async () => {
    const copy = LABELS[langKey()];
    const url = labUrl();
    if (await copyText(url)) { showToast(copy.copied); return; }
    if (navigator.share) { try { await navigator.share({ title: document.title, url }); return; } catch { /* cancelled */ } }
    showToast(copy.copyFail);
  });
  renderShare();

  let theme = "paper";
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
      const p3 = document.getElementById("part3") || document.getElementById("c20");
      const y = window.scrollY + window.innerHeight * 0.35;
      if (p3 && y >= p3.offsetTop) setActivePart("p3");
      else if (p2 && y >= p2.offsetTop) setActivePart("p2");
      else setActivePart("p1");
    });
  };

  // 4. Floating Mini Podcast Audio Brief Player (lazy-loaded MP3s, zero initial payload)
  const audioEl = new Audio();
  audioEl.preload = "none";
  const RATES = [1, 1.25, 1.5];
  let rateIdx = 0;
  let audioPart = "p1";
  let audioOpen = false;
  let loadedSrc = "";

  const audioDock = document.createElement("aside");
  audioDock.id = "audio-brief-player";
  audioDock.className = "audio-dock";
  audioDock.hidden = true;

  const dockTop = document.createElement("div");
  dockTop.className = "audio-dock-top";
  const epTabs = document.createElement("div");
  epTabs.className = "audio-ep-tabs";
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "audio-close";
  closeBtn.textContent = "×";
  dockTop.append(epTabs, closeBtn);

  const controls = document.createElement("div");
  controls.className = "audio-controls";
  const playBtn = document.createElement("button");
  playBtn.type = "button";
  playBtn.className = "audio-play";
  playBtn.textContent = "▶";
  const scrub = document.createElement("input");
  scrub.type = "range";
  scrub.className = "audio-scrub";
  scrub.min = "0";
  scrub.max = "100";
  scrub.value = "0";
  scrub.step = "0.5";
  const timeEl = document.createElement("span");
  timeEl.className = "audio-time";
  timeEl.textContent = "0:00 / 1:15";
  const rateBtn = document.createElement("button");
  rateBtn.type = "button";
  rateBtn.className = "audio-rate";
  rateBtn.textContent = "1.0x";
  controls.append(playBtn, scrub, timeEl, rateBtn);

  const meta = document.createElement("div");
  meta.className = "audio-meta";
  const titleEl = document.createElement("span");
  titleEl.className = "audio-title";
  const discEl = document.createElement("span");
  meta.append(titleEl, discEl);

  audioDock.append(dockTop, controls, meta);
  document.body.append(audioDock);

  const fmt = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const trackUrl = () => `/ai-lab/audio/brief-${audioPart}-${langKey()}.mp3?v=2`;

  const syncAudioUi = () => {
    const copy = LABELS[langKey()];
    const playing = !audioEl.paused && !audioEl.ended;
    audioBtn.textContent = playing ? copy.audioPlaying : copy.audioBtn;
    audioBtn.setAttribute("aria-label", copy.audioAria);
    audioBtn.setAttribute("aria-expanded", String(audioOpen));
    closeBtn.setAttribute("aria-label", copy.audioClose);
    playBtn.textContent = playing ? "⏸" : "▶";
    playBtn.setAttribute("aria-label", playing ? (langKey() === "en" ? "Pause" : "暫停") : (langKey() === "en" ? "Play" : "播放"));
    const cur = copy.parts.find((p) => p.id === audioPart) || copy.parts[0];
    titleEl.textContent = cur.title;
    discEl.textContent = copy.audioDisclaimer;
    epTabs.replaceChildren(
      ...copy.parts.map((p) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "audio-ep";
        b.textContent = p.ep;
        b.setAttribute("aria-pressed", String(p.id === audioPart));
        b.addEventListener("click", () => selectTrack(p.id, true));
        return b;
      }),
    );
  };

  const selectTrack = (partId, autoPlay = false) => {
    audioPart = partId;
    const nextUrl = trackUrl();
    if (loadedSrc !== nextUrl) {
      audioEl.pause();
      audioEl.src = nextUrl;
      audioEl.playbackRate = RATES[rateIdx];
      loadedSrc = nextUrl;
      scrub.value = "0";
      timeEl.textContent = "0:00 / --:--";
    }
    syncAudioUi();
    if (autoPlay) audioEl.play().catch(() => {});
  };

  audioBtn.addEventListener("click", () => {
    audioOpen = !audioOpen;
    if (audioOpen) {
      audioDock.hidden = false;
      requestAnimationFrame(() => audioDock.classList.add("is-open"));
      if (!loadedSrc) selectTrack(activePart, false);
    } else {
      audioDock.classList.remove("is-open");
      setTimeout(() => { if (!audioOpen) audioDock.hidden = true; }, 220);
    }
    syncAudioUi();
  });

  closeBtn.addEventListener("click", () => {
    audioEl.pause();
    audioOpen = false;
    audioDock.classList.remove("is-open");
    setTimeout(() => { if (!audioOpen) audioDock.hidden = true; }, 220);
    syncAudioUi();
  });

  playBtn.addEventListener("click", () => {
    if (!loadedSrc) selectTrack(audioPart, true);
    else if (audioEl.paused) audioEl.play().catch(() => {});
    else audioEl.pause();
  });

  rateBtn.addEventListener("click", () => {
    rateIdx = (rateIdx + 1) % RATES.length;
    audioEl.playbackRate = RATES[rateIdx];
    rateBtn.textContent = `${RATES[rateIdx].toFixed(RATES[rateIdx] === 1.25 ? 2 : 1)}x`;
  });

  scrub.addEventListener("input", () => {
    if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
      audioEl.currentTime = (Number(scrub.value) / 100) * audioEl.duration;
    }
  });

  audioEl.addEventListener("loadedmetadata", () => {
    timeEl.textContent = `${fmt(audioEl.currentTime)} / ${fmt(audioEl.duration)}`;
  });
  audioEl.addEventListener("timeupdate", () => {
    if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
      scrub.value = String((audioEl.currentTime / audioEl.duration) * 100);
      timeEl.textContent = `${fmt(audioEl.currentTime)} / ${fmt(audioEl.duration)}`;
    }
  });
  audioEl.addEventListener("play", syncAudioUi);
  audioEl.addEventListener("pause", syncAudioUi);
  audioEl.addEventListener("ended", syncAudioUi);

  const syncTopHeight = () => {
    document.documentElement.style.setProperty("--top-h", `${header.offsetHeight}px`);
  };

  applyTheme();
  renderDock();
  syncAudioUi();
  syncTopHeight();
  onScroll();

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    syncTopHeight();
    onScroll();
  }, { passive: true });
  new MutationObserver(() => {
    applyTheme();
    renderShare();
    renderDock();
    syncTopHeight();
    if (loadedSrc && loadedSrc !== trackUrl()) {
      const wasPlaying = !audioEl.paused;
      selectTrack(audioPart, wasPlaying);
    } else {
      syncAudioUi();
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initReadingUx, { once: true });
} else {
  initReadingUx();
}
