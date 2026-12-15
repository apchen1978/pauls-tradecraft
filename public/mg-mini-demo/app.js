// MG Mini Demo v3 — plain JS, zero dependencies.
// 14 states (10 expressions/sleep + idle, run-left, run-right, wake), WebP-optimized assets.
// v2 behaviors (dance/happy/think/excited/heart/blush) reuse existing art:
// frame sequences + CSS bob/float/squash motion, no new artwork.
//
// Paul 2026-12-16 review pass:
//  - a tap on an awake cat now answers with a short reaction instead of starting a run it never stops;
//  - only the cat on screen is fetched at first paint, the other states arrive when you start playing;
//  - the cat is a focusable button, the label is announced, and reduced motion is respected;
//  - every so often it waves, purrs, blushes or wanders across the desk on its own;
//  - the state count on the page comes from ASSETS, so the copy cannot drift.
(function () {
  "use strict";

  function interleaveRun() {
    var L = ["running-left/00", "running-left/01", "running-left/02", "running-left/03", "running-left/04", "running-left/05", "running-left/06", "running-left/07"];
    var R = ["running-right/00", "running-right/01", "running-right/02", "running-right/03", "running-right/04", "running-right/05", "running-right/06", "running-right/07"];
    var out = [];
    for (var i = 0; i < Math.max(L.length, R.length); i++) {
      if (i < L.length) out.push(L[i]);
      if (i < R.length) out.push(R[i]);
    }
    return out;
  }

  var ASSETS = {
    idle:       { frames: ["idle/00", "idle/01", "idle/02", "idle/03", "idle/04", "idle/05"], delay: 220, loop: true, cls: "" },
    "run-left": { frames: ["running-left/00", "running-left/01", "running-left/02", "running-left/03", "running-left/04", "running-left/05", "running-left/06", "running-left/07"], delay: 85, loop: true, cls: "" },
    "run-right":{ frames: ["running-right/00", "running-right/01", "running-right/02", "running-right/03", "running-right/04", "running-right/05", "running-right/06", "running-right/07"], delay: 85, loop: true, cls: "" },
    wave:       { frames: ["waving/00", "waving/01", "waving/02", "waving/03"], delay: 170, loop: false, cls: "" },
    cute:       { frames: ["cute/00"], delay: 700, loop: true, cls: "" },
    jump:       { frames: ["jumping/00", "jumping/01", "jumping/02", "jumping/03", "jumping/04"], delay: 110, loop: false, cls: "" },
    sleep:      { frames: ["failed/00", "failed/01", "failed/02", "failed/03", "failed/04", "failed/05", "failed/06", "failed/07"], delay: 260, loop: true, cls: "" },
    wake:       { frames: ["waiting/00", "waiting/01", "waiting/02", "waiting/03", "waiting/04", "waiting/05"], delay: 170, loop: false, cls: "" },
    // --- v2 expression pack ---
    dance:      { frames: interleaveRun(), delay: 85, loop: true, cls: "v2-bob" },
    happy:      { frames: ["jumping/00", "jumping/01", "jumping/02", "jumping/03", "jumping/04"], delay: 110, loop: true, cls: "v2-squash" },
    think:      { frames: ["waiting/00", "waiting/01", "waiting/02", "waiting/03", "waiting/04", "waiting/05"], delay: 280, loop: true, cls: "v2-float" },
    excited:    { frames: ["running/00", "running/01", "running/02", "running/03", "running/04", "running/05"], delay: 55, loop: true, cls: "v2-bob" },
    heart:      { frames: ["heart/00", "heart/01", "heart/02", "heart/03"], delay: 260, loop: true, cls: "v2-float" },
    blush:      { frames: ["blush/00", "blush/01"], delay: 400, loop: true, cls: "v2-squash" },
  };

  var pet = document.getElementById("pet");
  var img = document.getElementById("petImg");
  var stateLabel = document.getElementById("stateLabel");
  var stage = document.getElementById("stage");
  var taskbar = stage.querySelector(".taskbar");
  var resetButton = document.getElementById("btnReset");

  // The page prints the state count from the table above, so the copy cannot outgrow it.
  var stateCount = Object.keys(ASSETS).length;
  var countNode = document.getElementById("stateCount");
  if (countNode) countNode.textContent = String(stateCount);
  var tagCount = document.getElementById("tagStateCount");
  if (tagCount) tagCount.textContent = String(stateCount);
  document.title = "MG — Mini Demo v3 (" + stateCount + " states)";

  var prefersReduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  var current = "idle";
  var timer = null;
  var holdTimer = null;
  var idleTimer = null;
  var dragging = false;
  var activePointerId = undefined;
  var lastMoveX = 0;
  var startX = 0;
  var startY = 0;
  var movedDuringDrag = false;
  var dragThreshold = 6; // px of movement before we consider it a drag, not a tap
  var offsetX = 0, offsetY = 0;

  // --- lazy frames: a state's images are created the first time that state is used -----------------------------
  var frameCache = {};
  function framesFor(name) {
    if (!frameCache[name]) {
      frameCache[name] = ASSETS[name].frames.map(function (frame) {
        var im = new Image();
        im.src = "assets/" + frame + ".webp";
        return im;
      });
    }
    return frameCache[name];
  }

  // First paint carries only the resting cat. The rest of the pack is fetched once the visitor starts playing, one
  // state at a time in idle time, so the opening screen stays small and later reactions are already warm.
  var prefetchOrder = ["run-left", "run-right", "wave", "cute", "jump", "sleep", "wake", "dance", "happy", "think", "excited", "heart", "blush"];
  var prefetchIndex = 0;
  var prefetching = false;
  function prefetchNext() {
    if (prefetchIndex >= prefetchOrder.length) { prefetching = false; return; }
    framesFor(prefetchOrder[prefetchIndex++]);
    setTimeout(prefetchNext, 90);
  }
  function startPrefetch() {
    if (prefetching || prefetchIndex >= prefetchOrder.length) return;
    prefetching = true;
    setTimeout(prefetchNext, 0);
  }

  function setLabel(text) {
    if (!text) {
      stateLabel.classList.remove("show");
      stateLabel.textContent = "";
      return;
    }
    stateLabel.textContent = text;
    stateLabel.classList.add("show");
  }

  function setMotionClass(name) {
    var cls = ASSETS[name].cls;
    pet.classList.remove("v2-bob", "v2-float", "v2-squash");
    if (cls) pet.classList.add(cls);
  }

  function clearTimers() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
  }

  function play(name, label, opts) {
    opts = opts || {};
    clearTimers();
    current = name;
    pet.classList.toggle("running", name === "run-left" || name === "run-right");
    pet.classList.toggle("cute-mode", name === "cute");
    setMotionClass(name);
    var spec = ASSETS[name];
    var frames = framesFor(name);
    var i = 0;
    if (label) setLabel(label); else setLabel(null);
    function step() {
      if (frames[i]) img.src = frames[i].src;
      i += 1;
      if (i >= frames.length) {
        if (spec.loop) { i = 0; timer = setTimeout(step, spec.delay); }
        else if (name === "sleep") { setLabel("Sleeping — click to wake"); }
        else { returnToIdle(); }
      } else {
        timer = setTimeout(step, spec.delay);
      }
    }
    step();
    if (opts.holdMs) {
      holdTimer = setTimeout(function () {
        if (current === name && !dragging) returnToIdle();
      }, opts.holdMs);
    }
  }

  function returnToIdle() {
    clearTimers();
    pet.classList.remove("running", "cute-mode");
    play("idle", null, {});
  }

  // --- reactions: a tap on an awake cat answers instead of running -------------------------------------------------
  var REACTIONS = [
    { state: "cute", label: "Purr…", hold: 1500 },
    { state: "heart", label: "♥", hold: 1600 },
    { state: "blush", label: "Blush!", hold: 1400 },
    { state: "wave", label: "Hi!", hold: 1300 },
  ];
  var lastReaction = -1;
  function react() {
    if (current === "sleep") { wake(); return; }
    var index = Math.floor(Math.random() * REACTIONS.length);
    if (index === lastReaction) index = (index + 1) % REACTIONS.length;
    lastReaction = index;
    var pick = REACTIONS[index];
    play(pick.state, pick.label, { holdMs: pick.hold });
  }

  // Wake from sleep on click/tap (idle state follows).
  function wake() {
    if (current !== "sleep") return;
    play("wake", "Wake!", {});
  }

  function stageMetrics() {
    var stageRect = stage.getBoundingClientRect();
    var taskbarHeight = taskbar ? taskbar.offsetHeight : 0;
    return { left: stageRect.left, top: stageRect.top, width: stageRect.width, height: stageRect.height - taskbarHeight };
  }

  function clampPosition(x, y) {
    var metrics = stageMetrics();
    var w = pet.offsetWidth, h = pet.offsetHeight;
    return {
      x: Math.max(0, Math.min(metrics.width - w, x)),
      y: Math.max(0, Math.min(metrics.height - h, y)),
    };
  }

  // --- Drag (Pointer Events: mouse + touch) ---
  pet.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    startPrefetch();
    dragging = true;
    movedDuringDrag = false;
    activePointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    pet.classList.remove("landing", "gliding");
    pet.classList.add("dragging");
    var rect = pet.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    lastMoveX = e.clientX;
    try { pet.setPointerCapture(e.pointerId); } catch (_) {}
    // No run here: a tap must not start a run. Movement starts it in pointermove.
  });

  pet.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    e.preventDefault();
    if (activePointerId !== undefined && e.pointerId !== activePointerId) return;
    var dx = e.clientX - lastMoveX;
    if (!movedDuringDrag && Math.hypot(e.clientX - startX, e.clientY - startY) > dragThreshold) movedDuringDrag = true;
    if (!movedDuringDrag) { lastMoveX = e.clientX; return; }
    if (current === "sleep") wake();
    var metrics = stageMetrics();
    var pos = clampPosition(e.clientX - metrics.left - offsetX, e.clientY - metrics.top - offsetY);
    pet.style.left = pos.x + "px";
    pet.style.top = pos.y + "px";
    pet.style.transform = "none";
    // Directional running while dragging
    if (Math.abs(dx) > 2) {
      var name = dx < 0 ? "run-left" : "run-right";
      if (current !== name) play(name, null, {});
    }
    lastMoveX = e.clientX;
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    pet.classList.remove("dragging");
    if (e && e.pointerId !== undefined) {
      try { pet.releasePointerCapture(e.pointerId); } catch (_) {}
    }
    if (!movedDuringDrag) {
      // It was a tap, not a drag: wake if sleeping, otherwise answer with a small reaction.
      if (current === "sleep") wake();
      else react();
      return;
    }
    // Dropped: a short landing squash before settling.
    if (!prefersReduced) {
      pet.classList.add("landing");
      setTimeout(function () { pet.classList.remove("landing"); }, 330);
    }
    returnToIdle();
  }
  pet.addEventListener("pointerup", endDrag);
  pet.addEventListener("pointercancel", endDrag);

  // --- Idle life: every so often the cat does something on its own --------------------------------------------------
  function clampNumber(value, low, high) { return Math.max(low, Math.min(high, value)); }

  function wander() {
    var metrics = stageMetrics();
    var rect = pet.getBoundingClientRect();
    var cx = rect.left - metrics.left, cy = rect.top - metrics.top;
    var w = pet.offsetWidth, h = pet.offsetHeight;
    var tx = clampNumber(cx + (Math.random() * 260 - 130), 0, metrics.width - w);
    var ty = clampNumber(cy + (Math.random() * 160 - 80), 0, metrics.height - h);
    var dir = tx < cx - 4 ? "run-left" : "run-right";
    pet.classList.add("gliding");
    pet.style.left = tx + "px";
    pet.style.top = ty + "px";
    pet.style.transform = "none";
    play(dir, null, {});
    setTimeout(function () {
      pet.classList.remove("gliding");
      if (current === "run-left" || current === "run-right") returnToIdle();
    }, 900);
  }

  function idleMoment() {
    if (!dragging && !document.hidden && current === "idle" && !prefersReduced) {
      var r = Math.random();
      if (r < 0.4) play("wave", "Hi!", { holdMs: 1400 });
      else if (r < 0.68) play("cute", "Purr…", { holdMs: 1700 });
      else if (r < 0.85) play("blush", "Blush!", { holdMs: 1400 });
      else wander();
    }
    scheduleIdleLife();
  }

  function scheduleIdleLife() {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(idleMoment, 20000 + Math.random() * 16000);
  }

  // --- Controls ---
  function bind(id, state, label) {
    document.getElementById(id).addEventListener("click", function () {
      startPrefetch();
      play(state, label, {});
    });
  }
  bind("btnWave", "wave", "Wave!");
  bind("btnCute", "cute", "Cute!");
  bind("btnJump", "jump", "Jump!");
  bind("btnSleep", "sleep", "Sleeping — click to wake");
  bind("btnDance", "dance", "Dance!");
  bind("btnHappy", "happy", "Happy!");
  bind("btnThink", "think", "Think...");
  bind("btnExcited", "excited", "Excited!");
  bind("btnHeart", "heart", "Heart!");
  bind("btnBlush", "blush", "Blush!");

  function reset() {
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
    pet.classList.remove("landing", "gliding");
    pet.style.left = "";
    pet.style.top = "";
    pet.style.transform = "";
    returnToIdle();
    setLabel(null);
  }
  resetButton.addEventListener("click", function () { startPrefetch(); reset(); });

  // --- Keyboard: w c j s d h k x l b · arrows nudge · Enter/Space reacts · Esc resets ---------------------------------
  var shortcutMap = { w: "wave", c: "cute", j: "jump", s: "sleep", d: "dance", h: "happy", k: "think", x: "excited", l: "heart", b: "blush" };
  var shortcutLabels = { w: "Wave!", c: "Cute!", j: "Jump!", s: "Sleeping — click to wake", d: "Dance!", h: "Happy!", k: "Think...", x: "Excited!", l: "Heart!", b: "Blush!" };
  var STEP = 24;
  document.addEventListener("keydown", function (e) {
    var key = e.key.toLowerCase();
    if (key === "escape") { reset(); return; }
    if (key === "enter" || key === " ") {
      if (document.activeElement === pet) { e.preventDefault(); startPrefetch(); react(); }
      return;
    }
    if (key.indexOf("arrow") === 0) {
      e.preventDefault();
      startPrefetch();
      if (current === "sleep") { wake(); return; }
      var rect = pet.getBoundingClientRect();
      var metrics = stageMetrics();
      var x = rect.left - metrics.left, y = rect.top - metrics.top;
      var dx = key === "arrowleft" ? -STEP : key === "arrowright" ? STEP : 0;
      var dy = key === "arrowup" ? -STEP : key === "arrowdown" ? STEP : 0;
      var pos = clampPosition(x + dx, y + dy);
      pet.classList.remove("gliding", "landing");
      pet.style.left = pos.x + "px";
      pet.style.top = pos.y + "px";
      pet.style.transform = "none";
      var name = dx < 0 ? "run-left" : dx > 0 ? "run-right" : "run-right";
      play(name, null, { holdMs: 260 });
      return;
    }
    if (shortcutMap[key]) {
      startPrefetch();
      play(shortcutMap[key], shortcutLabels[key], {});
    }
  });

  // Start alive immediately with the resting cat only; the rest of the pack follows the first interaction.
  framesFor("idle");
  play("idle", null, {});
  scheduleIdleLife();
})();
