// The checking desk: the same run as the timeline below, played in five short scenes.
// Rejected counts come from trace.jsonl. The log does not say how many claims were checked in all, so only rejected ones are shown,
// and it gives no reason per claim in round two, so those slips stay blank.
const NS = "http://www.w3.org/2000/svg";
const TEXT = {
  zh: {
    seek: "搜尋員", check: "查核員", person: "負責人", ai: "AI", human: "人", back: "退回", kept: "留下", sent: "寄出", claims: "條", firms: "家", letters: "封",
    role: "經銷商", stamp: "退", keep: "留下 6 家", drop: "排除 2 家", draft: "草稿，沒有寄出", play: "再看一次", skip: "跳過", group: "選一段來看",
    tabs: [["第 1 輪", (n) => `退回 ${n} 條`], ["第 2 輪", (n) => `退回 ${n} 條`], ["第 3 輪", (n) => `退回 ${n} 條`], ["換人看", () => "8 家留 6 家"], ["信件", () => "寄出 0 封"]],
    doing: ["第一輪：查核員逐條打開來源。", "搜尋員重做，查核員再查一次。", "最後一次重做，再查。", "AI 查完了。現在換人看。", "撰稿員替留下的公司寫信。"],
    say: [
      ["第一輪：逐條打開來源核對，退回 12 條。", "其中 10 條把公司寫成「經銷商」，卻沒有任何頁面這樣說。"],
      ["重做後再查：又退回 7 條，牽涉 4 家公司。", "有的頁面說法不同，有的說得比來源更強。"],
      ["第三輪：0 條退回，8 家通過資料查核。", "規則是最多重做 2 次，這次剛好用完。"],
      ["最後換人看：8 家只留下 6 家。", "另外 2 家角色不明，或自稱製造商，負責人把它們排除。"],
      ["6 封信寫好草稿，一封都沒有寄。", "寄出就收不回來，這一步留給人。"],
    ],
  },
  en: {
    seek: "Researcher", check: "Checker", person: "Decision-maker", ai: "AI", human: "Human", back: "Sent back", kept: "Kept", sent: "Sent", claims: "claims", firms: "firms", letters: "letters",
    role: "Distributor", stamp: "✕", keep: "6 kept", drop: "2 left out", draft: "Drafts, not sent", play: "Replay", skip: "Skip", group: "Pick a scene",
    tabs: [["Round 1", (n) => `${n} sent back`], ["Round 2", (n) => `${n} sent back`], ["Round 3", (n) => `${n} sent back`], ["A human looks", () => "6 of 8 kept"], ["Letters", () => "0 sent"]],
    doing: ["Round one: the checker opens every source.", "The researcher reworks. The checker looks again.", "One last rework, one more check.", "The AI is done. Now a human looks.", "The writer drafts a letter to each firm kept."],
    say: [
      ["Round one: every source opened, 12 claims sent back.", "Ten of them called a company a distributor when no page said so."],
      ["Reworked and checked again: 7 more sent back, from 4 companies.", "Some pages said otherwise. Some claims went further than the source."],
      ["Round three: none sent back. 8 companies pass the data check.", "The rule allows two reworks at most. This run used both."],
      ["Then a human looks: only 6 of the 8 stay.", "The other 2 had an unclear role or call themselves manufacturers."],
      ["Six letters drafted. None sent.", "A sent letter cannot be taken back, so that step stays with people."],
    ],
  },
};
const ICON = {
  lens: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm4.8 11.3L20 20",
  person: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6",
  firm: "M4 20.5V8.5l6-3v15M10 20.5V4l10 4v12.5M2.5 20.5h19M7 11.5v0M7 15.5v0M13.5 10h3M13.5 13.5h3M13.5 17h3",
  letter: "M3 6.5h18v12H3zM3.5 7l8.5 6.5L20.5 7",
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const part = (t, a, d) => clamp((t - a) / d);
const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const land = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.1 * (x - 1) ** 3 + 1.1 * (x - 1) ** 2);
const mix = (a, b, k) => a + (b - a) * k;
// A fixed little disorder, so the slips look put down by hand and land the same way every time.
const wobble = (i) => ((i * 47) % 11) - 5;
const FLY = 0.95, DROPPED = [2, 5];
// How fast the desk moves (1 = the scene lengths below), and how long a result stays up so that it can be read to the end.
const RATE = 0.68;
const readTime = (text, lang) => 1 + (lang === "zh" ? text.length / 8 : text.split(/\s+/).length * 0.3);

export function buildReplay(lang, trace) {
  const x = TEXT[lang];
  const rounds = trace.filter((r) => r.agent === "qa").map((r) => r.rejected ?? 0);
  if (rounds.length !== 3) return null;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const icon = (name) => { const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 24 24"); const p = document.createElementNS(NS, "path"); p.setAttribute("d", ICON[name]); s.append(p); return s; };

  const box = el("div", "replay"); box.dataset.state = "rest";
  const desk = el("div", "replay-desk"); desk.setAttribute("aria-hidden", "true");
  const lamp = el("div", "replay-lamp"), pool = el("div", "replay-pool"), pulse = el("div", "replay-pulse");
  const tray = el("div", "replay-tray"); tray.append(el("i"), el("i"), el("i"), el("b", null, x.seek), el("small", null, x.ai));
  const post = (cls, name, label, tag) => { const n = el("div", `replay-post ${cls}`), d = el("span"); d.append(icon(name)); n.append(d, el("b", null, label), el("small", null, tag)); return n; };
  const checker = post("is-ai", "lens", x.check, x.ai), person = post("is-human", "person", x.person, x.human);
  const tally = el("div", "replay-tally"), tallyName = el("small"), tallyNum = el("b"), tallyUnit = el("small"); tally.append(tallyName, tallyNum, tallyUnit);
  const slips = Array.from({ length: Math.max(...rounds) }, (_, i) => { const n = el("div", "replay-slip"); n.append(el("em", null, x.role), el("i"), el("i"), el("strong", null, x.stamp)); n.dataset.n = i; return n; });
  const firms = Array.from({ length: 8 }, () => { const n = el("div", "replay-firm"), a = icon("firm"), b = icon("letter"); a.classList.add("f"); b.classList.add("l"); n.append(a, b, el("strong", null, "✓")); return n; });
  const keepTag = el("div", "replay-tag is-keep"), dropTag = el("div", "replay-tag is-drop", x.drop);
  desk.append(lamp, pool, tray, pulse, checker, person, tally, ...slips, ...firms, keepTag, dropTag);
  const again = el("button", "replay-again"); again.type = "button";
  const say = el("div", "replay-say"), line = el("p"), more = el("p"); say.append(line, more);
  const tabs = el("div", "replay-tabs"); tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", x.group);
  const buttons = x.tabs.map(([name, result], i) => { const b = el("button"); b.type = "button"; b.append(el("span", null, name), el("b", null, result(rounds[i]))); b.onclick = () => play(i, i); tabs.append(b); return b; });
  tabs.append(again);
  const stage = el("div", "replay-stage"); stage.append(desk);
  box.append(stage, say, tabs);

  // Scene lengths in seconds. hold: the moment the scene has told its story; the rest clears the desk.
  const pace = [0.2, 0.2, 0.18];
  const scenes = [0, 1, 2, 3, 4].map((i) => {
    if (i < 2) { const done = 0.5 + (rounds[i] - 1) * pace[i] + FLY; return { done, hold: done + (i ? 1.3 : 1.5), len: done + (i ? 1.9 : 2.1) }; }
    if (i === 2) { const done = 0.6 + 7 * pace[2] + FLY; return { done, hold: done + 1.1, len: done + 1.1 }; }
    return i === 3 ? { done: 2.9, hold: 4.2, len: 4.2 } : { done: 1.3, hold: 2.3, len: 2.3 };
  });
  let W = 0, H = 0, small = false, scene = 4, time = scenes[4].hold, last = 4, before = 0, frame = 0, started = false, whole = false, shown = "";

  const at = () => {
    const w = small ? 50 : 90, h = small ? 37 : 58, gx = small ? Math.min(56, (W - 10) / 6) : 108, y1 = small ? 184 : 230, gy = small ? 48 : 72, top = small ? 74 : 92;
    const cell = (i, cols, cx) => ({ x: cx + ((i % cols) - (cols - 1) / 2) * gx, y: y1 + Math.floor(i / cols) * gy });
    return { w, h, tray: { x: small ? W * 0.14 : W * 0.15, y: top }, spot: { x: W / 2, y: top + (small ? 34 : 44) }, grid: (i) => cell(i, 6, W / 2), row: (i) => cell(i, 4, W / 2), kept: (i) => cell(i, 3, W * (small ? 0.66 : 0.64)), out: (i) => ({ x: W * (small ? 0.15 : 0.2), y: y1 + i * gy }) };
  };
  const put = (n, p, r = 0, s = 1, o = 1) => { n.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%) rotate(${r.toFixed(1)}deg) scale(${s.toFixed(3)})`; n.style.opacity = o.toFixed(3); };
  // From the tray, under the lens for a moment, then to its place on the desk.
  const fly = (k, a, b, c) => {
    if (k < 0.44) { const q = ease(k / 0.44); return { x: mix(a.x, b.x, q), y: mix(a.y, b.y, q) - Math.sin(q * Math.PI) * 18, up: 1 + 0.12 * q }; }
    if (k < 0.6) return { ...b, up: 1.12 };
    const q = land((k - 0.6) / 0.4); return { x: mix(b.x, c.x, q), y: mix(b.y, c.y, q), up: mix(1.12, 1, q) };
  };

  function draw() {
    if (!W) return;
    const g = at(), s = scenes[scene], t = time;
    const human = scene > 3 ? 1 : scene === 3 ? ease(part(t, 0, 0.6)) : 0;
    box.style.setProperty("--human", human.toFixed(3));
    put(tray, g.tray, 0, 1, 1 - human * 0.75);
    put(checker, { x: g.spot.x, y: g.tray.y - (small ? 14 : 16) }, 0, 1 - 0.15 * human, 1 - human);
    put(person, { x: g.spot.x, y: g.tray.y - (small ? 14 : 16) }, 0, 0.85 + 0.15 * human, human);
    let beat = 0, count = 0;
    slips.forEach((n, i) => {
      n.classList.toggle("says-role", scene === 0 && i < 10);
      if (scene > 1 || i >= rounds[scene]) { n.style.opacity = 0; return; }
      const go = 0.5 + i * pace[scene], k = part(t, go, FLY), clear = ease(part(t, s.hold + i * 0.015, 0.42)), p = fly(k, g.tray, g.spot, g.grid(i));
      const hit = part(k, 0.46, 0.1); if (hit > 0) count++;
      if (k > 0.46 && k < 0.8) beat = Math.max(beat, 1 - part(k, 0.46, 0.34));
      put(n, { x: mix(p.x, g.tray.x, clear), y: mix(p.y, g.tray.y, clear) }, wobble(i) * part(k, 0.6, 0.4) * (1 - clear), p.up * (1 - clear * 0.45), Math.min(part(k, 0, 0.12), 1 - part(clear, 0.75, 0.25)));
      const seal = n.lastChild; seal.style.opacity = hit; seal.style.transform = `translate(-50%,-50%) rotate(${-12 + wobble(i + 3)}deg) scale(${mix(2.1, 1, ease(hit)).toFixed(3)})`;
    });
    let keep = 0, out = 0, passed = 0;
    firms.forEach((n, i) => {
      if (scene < 2) { n.style.opacity = 0; return; }
      const gone = DROPPED.includes(i), slot = gone ? out++ : keep++;
      if (scene === 2) {
        const k = part(t, 0.6 + i * pace[2], FLY), p = fly(k, g.tray, g.spot, g.row(i)), ok = part(k, 0.46, 0.12); if (ok > 0) passed++;
        put(n, p, 0, p.up, part(k, 0, 0.12)); n.lastChild.style.opacity = ok; n.lastChild.style.transform = `scale(${mix(1.9, 1, ease(ok)).toFixed(3)})`; n.className = "replay-firm"; return;
      }
      // The two that leave are dealt with in their turn, not at the end, the way a person reads down a list.
      const k = scene === 3 ? land(part(t, 0.85 + i * 0.19, 0.7)) : 1, a = g.row(i), b = gone ? g.out(slot) : g.kept(slot);
      if (k > 0.5 && !gone) passed++;
      put(n, { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) }, gone ? 5 * k * (slot ? -1 : 1) : 0, gone ? 1 - 0.1 * k : 1, gone ? 1 - 0.25 * k : 1);
      const post = scene === 4 && !gone && t > 0.15 + slot * 0.13;
      n.className = `replay-firm${k > 0.5 ? (gone ? " is-out" : " is-in") : ""}${post ? " is-letter" : ""}`; n.lastChild.style.opacity = gone ? 1 - k : post ? 0 : 1; n.lastChild.style.transform = "none";
    });
    const tagIn = scene === 3 ? part(t, 2.5, 0.4) : scene === 4 ? 1 : 0, y = g.kept(0).y - g.h / 2 - (small ? 17 : 22);
    const words = scene === 4 && t > 0.9 ? x.draft : x.keep; if (keepTag.textContent !== words) keepTag.textContent = words;
    put(keepTag, { x: g.kept(1).x, y }, 0, 1, tagIn); put(dropTag, { x: g.out(0).x, y }, 0, 1, tagIn);
    put(pulse, { x: g.spot.x, y: g.tray.y - (small ? 14 : 16) }, 0, 1 + (1 - beat) * 0.9, beat * 0.8);
    put(pool, { x: g.spot.x, y: g.spot.y + (small ? 60 : 70) });
    const [name, num, unit, tone] = scene < 3 ? [x.back, scene === 2 ? 0 : count, x.claims, scene === 2 ? "good" : "bad"] : scene === 3 ? [x.kept, passed, x.firms, "gold"] : [x.sent, 0, x.letters, "gold"];
    tallyName.textContent = name; tallyUnit.textContent = unit; if (tallyNum.textContent !== String(num)) tallyNum.textContent = num; tally.dataset.tone = tone;
    put(tally, { x: small ? W * 0.86 : W * 0.85, y: g.tray.y }, 0, 1 + beat * 0.06);
    // Say what is being done first, and the result only once it is on the desk.
    const told = t >= s.done, stamp = `${scene}${told}${last}${box.dataset.state}`;
    if (stamp !== shown) {
      shown = stamp; box.dataset.scene = scene + 1;
      line.textContent = told ? x.say[scene][0] : x.doing[scene]; more.textContent = told ? x.say[scene][1] : "";
      const story = whole && box.dataset.state !== "rest";
      buttons.forEach((b, i) => {
        if (i === scene) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
        b.classList.toggle("is-yet", story && (i > scene || (i === scene && !told)));
      });
    }
  }
  function tick(now) {
    const s = scenes[scene], dt = Math.min(0.1, (now - (before || now)) / 1000); before = now;
    // Once the result is told, the desk waits for the reader. A scene played alone stays as it is, so it need not wait.
    const waiting = scene < last && time >= s.done && time < s.hold;
    time += dt * (waiting ? (s.hold - s.done) / readTime(x.say[scene].join(" "), lang) : RATE);
    if (scene === last && time >= s.hold) return rest(last);
    if (time >= s.len) { scene += 1; time = 0; }
    draw(); frame = requestAnimationFrame(tick);
  }
  function label() { again.textContent = box.dataset.state !== "rest" ? x.skip : x.play; }
  function rest(i) { cancelAnimationFrame(frame); scene = i; time = scenes[i].hold; box.dataset.state = "rest"; label(); draw(); }
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  function play(from, to) {
    started = true; whole = to > from;
    if (calm.matches) return rest(to);
    cancelAnimationFrame(frame); scene = from; last = to; before = 0; time = 0; box.dataset.state = "playing"; label(); draw(); frame = requestAnimationFrame(tick);
  }
  const skip = () => { started = true; rest(4); };
  again.onclick = () => (box.dataset.state !== "rest" ? skip() : play(0, 4));
  again.hidden = calm.matches;

  new ResizeObserver(() => { W = desk.clientWidth; H = desk.clientHeight; small = innerWidth <= 590; box.classList.toggle("is-small", small); draw(); }).observe(desk);
  // Start once, when the desk is really in front of the visitor and the first-visit guide is out of the way.
  if (!calm.matches) {
    scene = 0; time = 0; whole = true; box.dataset.state = "waiting";
    // Several notices can arrive together; only the latest one counts.
    let seen = false;
    const go = () => { if (seen && !started && !document.querySelector("dialog[open]")) { watch.disconnect(); play(0, 4); } };
    const watch = new IntersectionObserver((news) => { seen = news.at(-1).isIntersecting; go(); }, { threshold: 0.6 });
    watch.observe(stage);
    document.addEventListener("close", () => setTimeout(go, 350), true);
  }
  label(); draw();
  function showHumanReview() {
    const reviewScene = 3;
    play(reviewScene, reviewScene);
    buttons[reviewScene].focus({ preventScroll: true });
    box.scrollIntoView({ block: "center" });
  }
  return { box, showHumanReview };
}
