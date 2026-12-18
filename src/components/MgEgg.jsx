import { useEffect, useRef, useState } from "react";
import { useLang } from "../i18n.jsx";

// Easter egg (Paul 2026-12-18, "fun also counts"): type M then G anywhere outside a text field,
// or tap the brand mark five times on a phone, and MG the desk pet runs across the page,
// stops to wave, and runs off. Pictures come from the MG page's own sprite folders.
const RUN = Array.from({ length: 8 }, (_, i) => `/mg-mini-demo/assets/running-right/0${i}.webp`);
const WAVE = Array.from({ length: 4 }, (_, i) => `/mg-mini-demo/assets/waving/0${i}.webp`);
const RUN_IN_MS = 1700;
const WAVE_MS = 2600;
const RUN_OUT_MS = 1500;

export default function MgEgg() {
  const { lang } = useLang();
  const en = lang === "en";
  const [phase, setPhase] = useState(null); // null | "in" | "wave" | "out"
  const [frame, setFrame] = useState(0);
  const typed = useRef("");
  const taps = useRef([]);
  const busy = useRef(false);

  useEffect(() => {
    const start = () => {
      if (busy.current) return;
      busy.current = true;
      [...RUN, ...WAVE].forEach((src) => { const img = new Image(); img.src = src; });
      setPhase("in");
    };
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      typed.current = (typed.current + (e.key || "").toLowerCase()).slice(-2);
      if (typed.current === "mg") { typed.current = ""; start(); }
    };
    const onClick = (e) => {
      if (!e.target.closest?.(".portfolio-brand")) return;
      const now = Date.now();
      taps.current = [...taps.current.filter((t) => now - t < 2000), now];
      if (taps.current.length >= 5) { taps.current = []; start(); }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("click", onClick); };
  }, []);

  useEffect(() => {
    if (!phase) return undefined;
    const frames = phase === "wave" ? WAVE : RUN;
    const tick = setInterval(() => setFrame((f) => (f + 1) % frames.length), phase === "wave" ? 180 : 70);
    const next = setTimeout(() => {
      if (phase === "in") setPhase("wave");
      else if (phase === "wave") setPhase("out");
      else { setPhase(null); busy.current = false; }
      setFrame(0);
    }, phase === "in" ? RUN_IN_MS : phase === "wave" ? WAVE_MS : RUN_OUT_MS);
    return () => { clearInterval(tick); clearTimeout(next); };
  }, [phase]);

  if (!phase) return null;
  const src = (phase === "wave" ? WAVE : RUN)[frame % (phase === "wave" ? WAVE.length : RUN.length)];
  return (
    <div className={`mg-egg mg-egg-${phase}`} aria-live="polite">
      <style>{`
        .mg-egg { position: fixed; left: 0; bottom: 14px; z-index: 80; width: 100%; height: 0; pointer-events: none; }
        .mg-egg-runner { position: absolute; bottom: 0; width: 104px; height: 112px; transform: translateX(-130px); }
        .mg-egg-runner img { width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 8px 12px rgba(0,0,0,.45)); }
        .mg-egg-in .mg-egg-runner { animation: mgEggIn ${RUN_IN_MS}ms cubic-bezier(.3,.7,.4,1) forwards; }
        .mg-egg-wave .mg-egg-runner { transform: translateX(calc(42vw - 52px)); }
        .mg-egg-out .mg-egg-runner { transform: translateX(calc(42vw - 52px)); animation: mgEggOut ${RUN_OUT_MS}ms cubic-bezier(.6,0,.9,.6) forwards; }
        @keyframes mgEggIn { from { transform: translateX(-130px); } to { transform: translateX(calc(42vw - 52px)); } }
        @keyframes mgEggOut { from { transform: translateX(calc(42vw - 52px)); } to { transform: translateX(calc(100vw + 30px)); } }
        .mg-egg-bubble { position: absolute; bottom: 124px; left: calc(42vw - 70px); max-width: min(260px, 80vw); padding: 10px 14px; border-radius: 14px; background: #fffaf0; color: #2b1d12; font-size: 14px; line-height: 1.5; box-shadow: 0 10px 30px rgba(0,0,0,.35); pointer-events: auto; animation: mgEggPop .3s cubic-bezier(.2,.9,.3,1.3); }
        .mg-egg-bubble a { display: inline-block; margin-top: 2px; color: #b4561f; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
        @keyframes mgEggPop { from { transform: scale(.6); opacity: 0; } to { transform: none; opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .mg-egg-in .mg-egg-runner, .mg-egg-out .mg-egg-runner { animation: none; transform: translateX(calc(42vw - 52px)); }
          .mg-egg-out { opacity: 0; transition: opacity .3s; }
        }
      `}</style>
      <div className="mg-egg-runner"><img src={src} alt="" width="104" height="112" /></div>
      {phase === "wave" ? (
        <p className="mg-egg-bubble">
          {en ? "Hi, I'm MG! Fancy a game?" : "嗨，我是 MG！要不要來玩？"}
          <br />
          <a href={en ? "/mg-mini-demo/?lang=en" : "/mg-mini-demo/"} target="_blank" rel="noopener noreferrer">{en ? "Go see MG →" : "去找 MG 玩 →"}</a>
        </p>
      ) : null}
    </div>
  );
}
