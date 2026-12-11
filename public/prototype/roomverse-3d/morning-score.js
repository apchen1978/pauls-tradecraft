// "Morning Pour" (早安咖啡) — Modern sunlit D-Major morning groove (114 BPM, 40 bars ≈ 84.2 s).
// Real recorded samples: Salamander Grand Piano (CC BY 3.0), VSCO 2 CE Violin Section (CC0),
// VCSL Cajon + Hi-Hat + Small Shaker + Vibraphone Soft Mallets (all CC0 1.0, see audio/morning/LICENSE.txt).
import { createPiano } from "./piano.js?v=auto";
import { createStrings } from "./strings.js?v=auto";

const realPiano = createPiano(), realStrings = createStrings();
const BPM = 114, STEP = 60 / BPM / 4, BAR_STEPS = 16, BAR = BAR_STEPS * STEP, FORM = 40;
const SWING_16 = 0.14;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

const CH = {
  Gmaj9:   { bass: 43, chord: [55, 59, 62, 66, 69] },
  Aadd9:   { bass: 45, chord: [57, 61, 64, 67, 71] },
  A13sus4: { bass: 45, chord: [55, 57, 62, 64, 66] },
  Dmaj9:   { bass: 38, chord: [50, 54, 57, 61, 64] },
};

const PROG = [
  // Intro (0-3): sunlit D Major welcome
  CH.Dmaj9, CH.Gmaj9, CH.Dmaj9, CH.A13sus4,
  // Verse 1 (4-11): bright uplifting Major (I -> V -> IV -> I, I -> IV -> V -> I)
  CH.Dmaj9, CH.Aadd9, CH.Gmaj9, CH.Dmaj9,
  CH.Dmaj9, CH.Gmaj9, CH.Aadd9, CH.Dmaj9,
  // Pre-Chorus (12-15): open Major lift (IV -> I -> IV -> V)
  CH.Gmaj9, CH.Dmaj9, CH.Gmaj9, CH.A13sus4,
  // Chorus 1 (16-23): joyful sunlit Major hook
  CH.Dmaj9, CH.Gmaj9, CH.Aadd9, CH.Dmaj9,
  CH.Gmaj9, CH.Aadd9, CH.Dmaj9, CH.A13sus4,
  // Bridge / Half-time Major glow (24-27)
  CH.Gmaj9, CH.Dmaj9, CH.Gmaj9, CH.A13sus4,
  // Final Chorus (28-35)
  CH.Dmaj9, CH.Gmaj9, CH.Aadd9, CH.Dmaj9,
  CH.Gmaj9, CH.Aadd9, CH.Dmaj9, CH.A13sus4,
  // Smooth Major Outro (36-39)
  CH.Gmaj9, CH.Aadd9, CH.Gmaj9, CH.Dmaj9,
];

const VERSE_HOOK = [
  [[0, 78, 3], [3, 81, 3], [6, 86, 4], [12, 81, 4]],
  [[0, 81, 3], [3, 85, 3], [6, 83, 4], [12, 81, 4]],
  [[0, 83, 3], [3, 81, 3], [6, 78, 4], [12, 74, 4]],
  [[0, 74, 3], [3, 78, 3], [6, 81, 6], [12, 78, 4]],
];
const PRE_HOOK = [
  [[0, 79, 3], [3, 83, 3], [6, 81, 4], [12, 78, 4]],
  [[0, 78, 3], [3, 81, 3], [6, 86, 4], [12, 85, 4]],
  [[0, 83, 3], [3, 81, 3], [6, 83, 4], [12, 86, 4]],
  [[0, 85, 4], [4, 83, 2], [6, 81, 4], [12, 78, 4]],
];
const CHORUS_HOOK = [
  [[0, 86, 3], [3, 85, 3], [6, 81, 2], [8, 78, 2], [10, 81, 3], [14, 86, 2]],
  [[0, 83, 3], [3, 86, 3], [6, 83, 4], [12, 81, 4]],
  [[0, 85, 3], [3, 83, 3], [6, 81, 4], [12, 78, 4]],
  [[0, 78, 3], [3, 81, 3], [6, 86, 6], [12, 81, 4]],
  [[0, 83, 3], [3, 81, 3], [6, 79, 4], [10, 81, 3], [14, 83, 2]],
  [[0, 85, 3], [3, 83, 3], [6, 81, 4], [12, 85, 4]],
  [[0, 86, 4], [4, 85, 2], [6, 81, 4], [12, 78, 2], [14, 81, 2]],
  [[0, 81, 6], [8, 83, 4], [12, 81, 4]],
];
const BRIDGE_HOOK = [
  [[0, 83, 6], [6, 81, 4], [10, 79, 6]],
  [[0, 78, 6], [6, 81, 4], [10, 86, 6]],
  [[0, 83, 6], [6, 86, 4], [10, 83, 6]],
  [[0, 85, 6], [6, 83, 4], [10, 81, 6]],
];

function createMorningKit() {
  let bufs = null, loading = null;
  const percNames = ["cajon_bass", "cajon_slap", "cajon_ghost", "hat_closed", "hat_open", "shaker_dn", "shaker_up"];
  const vibeSamples = [["vibe_D4", 74], ["vibe_F4", 77], ["vibe_A4", 81], ["vibe_C5", 84]];
  const decode = (ctx, data) => new Promise((resolve, reject) => {
    const r = ctx.decodeAudioData(data, resolve, reject);
    if (r && typeof r.then === "function") r.then(resolve, reject);
  });
  return {
    load(ctx) {
      loading ??= Promise.all([
        ...percNames.map(async (id) => {
          const res = await fetch(new URL(`./audio/morning/${id}.mp3`, import.meta.url));
          if (!res.ok) throw new Error(id);
          return [id, await decode(ctx, await res.arrayBuffer())];
        }),
        ...vibeSamples.map(async ([id, midi]) => {
          const res = await fetch(new URL(`./audio/morning/${id}.mp3`, import.meta.url));
          if (!res.ok) throw new Error(id);
          return [id, midi, await decode(ctx, await res.arrayBuffer())];
        }),
      ]).then((items) => {
        const perc = {}, vibes = [];
        for (const it of items) {
          if (it.length === 2) perc[it[0]] = it[1];
          else vibes.push([it[1], it[2]]);
        }
        bufs = { perc, vibes };
        return true;
      }, () => false);
      return loading;
    },
    hit(ctx, dest, time, name, gain, pan = 0, rate = 1) {
      if (!bufs?.perc[name]) return false;
      const t = Math.max(0, time);
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = bufs.perc[name]; src.playbackRate.value = rate;
      g.gain.setValueAtTime(gain, t);
      src.connect(g);
      if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(dest); }
      else g.connect(dest);
      src.start(t);
      return true;
    },
    vibe(ctx, dest, time, midi, gain, length, pan = 0) {
      if (!bufs?.vibes?.length) return false;
      const t = Math.max(0, time);
      let best = bufs.vibes[0];
      for (const item of bufs.vibes) if (Math.abs(item[0] - midi) < Math.abs(best[0] - midi)) best = item;
      const rate = Math.pow(2, (midi - best[0]) / 12);
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = best[1]; src.playbackRate.value = rate;
      const dur = Math.min(length + 0.45, 2.0 / rate);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(g);
      if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(dest); }
      else g.connect(dest);
      src.start(t); src.stop(t + dur + 0.05);
      return true;
    },
  };
}

const kit = createMorningKit();

export function createMorningMusic() {
  let ctx = null, master = null, mix = null, drumBus = null, grooveBus = null, duck = null, roomBus = null, leadBus = null, reverbBuf = null;
  let timer = 0, playing = false, nextTime = 0, barIndex = 0, noteCount = 0, seed = 53, runId = 0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pos = (t) => Math.max(0, t);

  const makeReverb = () => {
    const len = Math.floor(ctx.sampleRate * 1.25), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let last = 0;
      for (let i = 0; i < len; i++) { last = last * 0.62 + (rnd() * 2 - 1) * 0.38; d[i] = last * Math.pow(1 - i / len, 2.4); }
    }
    return b;
  };

  const pump = (t, depth = 0.88, rel = 0.18) => {
    const t0 = pos(t), p = duck.gain;
    p.setValueAtTime(1, Math.max(0, t0 - 0.003));
    p.linearRampToValueAtTime(depth, t0 + 0.008);
    p.linearRampToValueAtTime(1, t0 + rel);
  };

  // Gentle, breezy morning thump supporting real Cajon bass (never heavy or boomy)
  const lightKick = (t, g) => {
    const t0 = pos(t), o = ctx.createOscillator(), e = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(110, t0); o.frequency.exponentialRampToValueAtTime(54, t0 + 0.075);
    e.gain.setValueAtTime(0.0001, t0); e.gain.exponentialRampToValueAtTime(g, t0 + 0.005); e.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
    o.connect(e); e.connect(drumBus); o.start(t0); o.stop(t0 + 0.2);
  };

  // Light, agile round bass (sits cleanly under the piano without booming)
  const modernBass = (t, midi, g, len, glideFrom = null) => {
    const t0 = pos(t), end = t0 + len, f0 = hz(midi);
    const lp = ctx.createBiquadFilter(), e = ctx.createGain();
    lp.type = "lowpass"; lp.Q.value = 0.9;
    lp.frequency.setValueAtTime(820, t0); lp.frequency.exponentialRampToValueAtTime(320, t0 + Math.min(0.12, len));
    e.gain.setValueAtTime(0.0001, t0); e.gain.exponentialRampToValueAtTime(g, t0 + 0.01);
    e.gain.setValueAtTime(g * 0.8, Math.max(t0 + 0.02, end - 0.03));
    e.gain.exponentialRampToValueAtTime(0.0001, end + 0.04);
    for (const [type, mult, k] of [["sine", 1, 0.82], ["triangle", 1, 0.45], ["sawtooth", 2, 0.1]]) {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = type;
      if (glideFrom !== null) { o.frequency.setValueAtTime(hz(glideFrom) * mult, t0); o.frequency.exponentialRampToValueAtTime(f0 * mult, t0 + 0.045); }
      else o.frequency.value = f0 * mult;
      og.gain.value = k; o.connect(og); og.connect(lp); o.start(t0); o.stop(end + 0.08);
    }
    lp.connect(e); e.connect(grooveBus); noteCount += 1;
  };

  const warmPad = (t, midis, g, len, bright = 1600) => {
    const t0 = pos(t), end = t0 + len, lp = ctx.createBiquadFilter(), e = ctx.createGain();
    lp.type = "lowpass"; lp.Q.value = 0.6;
    lp.frequency.setValueAtTime(bright * 0.6, t0); lp.frequency.exponentialRampToValueAtTime(bright, t0 + len * 0.5); lp.frequency.exponentialRampToValueAtTime(bright * 0.7, end + 0.2);
    e.gain.setValueAtTime(0.0001, t0); e.gain.exponentialRampToValueAtTime(g, t0 + 0.25);
    e.gain.setValueAtTime(g * 0.9, Math.max(t0 + 0.3, end - 0.15)); e.gain.exponentialRampToValueAtTime(0.0001, end + 0.3);
    const k = 0.22 / Math.sqrt(midis.length);
    for (const m of midis) {
      for (const [type, cents, pan] of [["triangle", -8, -0.5], ["triangle", 8, 0.5], ["sine", 0, 0]]) {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = type; o.frequency.value = hz(m); o.detune.value = cents; og.gain.value = k;
        if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; o.connect(og); og.connect(p); p.connect(lp); }
        else { o.connect(og); og.connect(lp); }
        o.start(t0); o.stop(end + 0.35);
      }
    }
    lp.connect(e); e.connect(roomBus); noteCount += 1;
  };

  const piano = (t, midi, g, len, bright = 6800, dest = roomBus) => {
    const t0 = pos(t);
    if (realPiano.play(ctx, dest, t0, midi, g * 3.0, len, bright)) { noteCount += 1; return; }
    // Graceful soft electric-piano fallback if piano samples fail or are still loading
    const o = ctx.createOscillator(), e = ctx.createGain();
    o.type = "triangle"; o.frequency.value = hz(midi);
    e.gain.setValueAtTime(0.0001, t0); e.gain.exponentialRampToValueAtTime(g * 0.85, t0 + 0.01); e.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    o.connect(e); e.connect(dest); o.start(t0); o.stop(t0 + len + 0.05); noteCount += 1;
  };

  const scheduleBar = () => {
    if (!playing) return;
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
    const s = barIndex % FORM, t0 = nextTime, bar = PROG[s];
    const at = (step) => t0 + step * STEP + (step % 2 === 1 ? SWING_16 * STEP : 0);

    const intro = s < 4, verse = s >= 4 && s < 12, pre = s >= 12 && s < 16;
    const chorus = (s >= 16 && s < 24) || (s >= 28 && s < 36);
    const bridge = s >= 24 && s < 28, outro = s >= 36;
    const finalBar = s === 39;

    // 1. Light, breezy acoustic groove (real Cajon, Hi-Hat, Small Shaker)
    if (!finalBar) {
      for (let i = 0; i < BAR_STEPS; i++) {
        if (intro && i % 2 === 1) continue;
        const g = (i % 4 === 0 ? 0.13 : i % 2 === 0 ? 0.095 : 0.06) * (intro || outro ? 0.7 : chorus ? 1.1 : 0.95);
        kit.hit(ctx, drumBus, at(i), i % 2 === 0 ? "shaker_dn" : "shaker_up", g, -0.28, 0.98 + (i % 3) * 0.02);
      }
      if (!intro) {
        if (bridge) {
          kit.hit(ctx, drumBus, at(0), "cajon_bass", 0.44); lightKick(at(0), 0.12); pump(at(0), 0.9);
          kit.hit(ctx, drumBus, at(8), "cajon_slap", 0.38, 0.06);
          kit.hit(ctx, drumBus, at(14), "cajon_ghost", 0.22, -0.05);
          for (const i of [0, 4, 8, 12]) kit.hit(ctx, drumBus, at(i), "hat_closed", 0.15, 0.22);
          if (s === 27) {
            kit.hit(ctx, drumBus, at(12), "cajon_slap", 0.34);
            kit.hit(ctx, drumBus, at(14), "cajon_slap", 0.42);
            kit.hit(ctx, drumBus, at(15), "cajon_bass", 0.36);
          }
        } else {
          const kickSteps = chorus ? [0, 6, 10] : [0, 10];
          for (const k of kickSteps) {
            kit.hit(ctx, drumBus, at(k), "cajon_bass", chorus ? 0.48 : 0.42);
            lightKick(at(k), chorus ? 0.14 : 0.1);
            pump(at(k), chorus ? 0.86 : 0.9);
          }
          kit.hit(ctx, drumBus, at(4), "cajon_slap", chorus ? 0.44 : 0.38, 0.05);
          kit.hit(ctx, drumBus, at(12), "cajon_slap", chorus ? 0.46 : 0.4, 0.05);
          if (verse || chorus) {
            kit.hit(ctx, drumBus, at(7), "cajon_ghost", 0.18, -0.06);
            kit.hit(ctx, drumBus, at(15), "cajon_ghost", 0.2, -0.06);
          }
          for (let i = 0; i < BAR_STEPS; i += 2) {
            const isOpen = (chorus || pre) && i === 14;
            kit.hit(ctx, drumBus, at(i), isOpen ? "hat_open" : "hat_closed", isOpen ? 0.19 : (i % 4 === 0 ? 0.18 : 0.12), 0.22);
          }
          if (s === 15) {
            kit.hit(ctx, drumBus, at(13), "cajon_ghost", 0.26);
            kit.hit(ctx, drumBus, at(14), "cajon_slap", 0.44);
            kit.hit(ctx, drumBus, at(15), "cajon_bass", 0.4);
          }
        }
      }
    } else {
      kit.hit(ctx, drumBus, at(0), "cajon_bass", 0.34); lightKick(at(0), 0.1);
      kit.hit(ctx, drumBus, at(0), "hat_open", 0.14, 0.22);
    }

    // 2. Light, agile syncopated bass
    if (!intro && !finalBar) {
      if (bridge) {
        modernBass(at(0), bar.bass, 0.36, STEP * 7.5);
        modernBass(at(8), bar.bass, 0.32, STEP * 7.5);
      } else {
        modernBass(at(0), bar.bass, 0.35, STEP * 5.2);
        modernBass(at(6), bar.bass + 7, 0.26, STEP * 3.4);
        modernBass(at(10), bar.bass, 0.33, STEP * 3.8);
        if (chorus || (verse && s % 2 === 1)) {
          modernBass(at(14), bar.bass + 12, 0.28, STEP * 2.0, bar.bass + 10);
        }
      }
    } else if (finalBar) {
      modernBass(at(0), bar.bass, 0.3, STEP * 14);
    }

    // 3. Open-bright Salamander Grand Piano comping
    const chordStabs = finalBar ? [[0, 0.068, 15]] : bridge ? [[0, 0.062, 14]] : [[0, 0.06, 5.5], [6, 0.048, 3.8], [10, 0.054, 5.5]];
    for (const [st, g, len] of chordStabs) {
      bar.chord.forEach((m, i) => {
        piano(at(st) + i * 0.014, m, g * (chorus ? 1.06 : 0.96), STEP * len, chorus ? 7400 : 6400);
      });
    }

    // 4. Real Vibraphone shimmer
    const vibeNotes = [bar.chord[2] + 12, bar.chord[3] + 12, bar.chord[4] + 12];
    if (intro || outro) {
      [0, 6, 10, 14].forEach((st, idx) => {
        if (finalBar && st > 6) return;
        kit.vibe(ctx, roomBus, at(st), vibeNotes[idx % vibeNotes.length], 0.24, STEP * 5, idx % 2 ? 0.32 : -0.32);
      });
    } else if (verse || pre) {
      kit.vibe(ctx, roomBus, at(6), vibeNotes[1], 0.22, STEP * 4.5, 0.35);
      kit.vibe(ctx, roomBus, at(14), vibeNotes[2], 0.25, STEP * 4.5, -0.35);
    } else if (chorus) {
      [0, 6, 10, 14].forEach((st, idx) => {
        kit.vibe(ctx, roomBus, at(st), vibeNotes[idx % vibeNotes.length], 0.28, STEP * 4.5, idx % 2 ? 0.36 : -0.36);
      });
    } else if (bridge) {
      [0, 8].forEach((st, idx) => kit.vibe(ctx, roomBus, at(st), vibeNotes[idx + 1] ?? vibeNotes[0], 0.28, STEP * 7, idx ? 0.3 : -0.3));
    }

    // 5. Warm stereo pad & real violin section swell
    if (pre || chorus || bridge) warmPad(t0, bar.chord.slice(1), chorus ? 0.16 : 0.13, BAR, chorus ? 1850 : 1400);
    if ((chorus || bridge) && realStrings.ready()) {
      [bar.chord[2] + 12, bar.chord[4] + 12].forEach((m, idx) => {
        realStrings.play(ctx, roomBus, pos(t0 + idx * 0.02), m, chorus ? 0.044 : 0.034, BAR * 1.02, idx ? 5 : -5);
      });
    }

    // 6. Bright unducked Lead Melody (Salamander Piano + Chorus Vibraphone sparkle)
    let mel = null;
    if (verse) mel = VERSE_HOOK[(s - 4) % 4];
    else if (pre) mel = PRE_HOOK[s - 12];
    else if (s >= 16 && s < 24) mel = CHORUS_HOOK[s - 16];
    else if (bridge) mel = BRIDGE_HOOK[s - 24];
    else if (s >= 28 && s < 36) mel = CHORUS_HOOK[s - 28];
    else if (outro && !finalBar) mel = VERSE_HOOK[(s - 36) % 4];
    else if (finalBar) mel = [[0, 78, 4], [4, 81, 4], [8, 86, 8]];

    if (mel) mel.forEach(([st, m, len], idx) => {
      const micro = Math.sin(s * 6.3 + idx * 2.1) * 0.004;
      const dyn = 0.94 + 0.1 * Math.sin(s * 3.1 + idx * 1.7);
      const t = at(st) + micro;
      piano(t, m, (chorus ? 0.18 : 0.155) * dyn, STEP * (len + 1.4), 8400, leadBus);
      if (chorus) kit.vibe(ctx, leadBus, t + 0.006, m, 0.28 * dyn, STEP * (len + 1.6), idx % 2 ? 0.24 : -0.24);
    });

    barIndex += 1; nextTime += BAR;
    timer = setTimeout(scheduleBar, Math.max(50, (nextTime - ctx.currentTime - 0.6) * 1000));
  };

  return {
    start(track = 0, options = {}) {
      if (playing) return true;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      try {
        ctx ??= new AC(); ctx.resume?.(); seed = 53;
        master = ctx.createGain(); master.gain.setValueAtTime(0.0001, ctx.currentTime); master.gain.exponentialRampToValueAtTime(0.62 * (options.level ?? 1), ctx.currentTime + (options.fade ?? 0.6)); master.connect(ctx.destination);
        const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 2.6; comp.attack.value = 0.012; comp.release.value = 0.14;
        const highShelf = ctx.createBiquadFilter(); highShelf.type = "highshelf"; highShelf.frequency.value = 8000; highShelf.gain.value = 1.6;
        mix = ctx.createGain(); mix.connect(highShelf); highShelf.connect(comp); comp.connect(master);

        drumBus = ctx.createGain(); drumBus.gain.value = 0.52; drumBus.connect(mix);
        grooveBus = ctx.createGain(); grooveBus.gain.value = 0.5; grooveBus.connect(mix);
        duck = ctx.createGain(); duck.connect(mix);
        roomBus = ctx.createGain(); roomBus.connect(duck);

        leadBus = ctx.createGain();
        const leadEq = ctx.createBiquadFilter(); leadEq.type = "peaking"; leadEq.frequency.value = 2800; leadEq.Q.value = 0.9; leadEq.gain.value = 2.2;
        leadBus.connect(leadEq); leadEq.connect(mix);

        const conv = ctx.createConvolver(), wet = ctx.createGain();
        reverbBuf ??= makeReverb(); conv.buffer = reverbBuf; wet.gain.value = 0.24;
        roomBus.connect(conv); leadEq.connect(conv); conv.connect(wet); wet.connect(mix);

        playing = true; barIndex = 0; noteCount = 0; const run = ++runId;
        realStrings.load(ctx); kit.load(ctx);
        realPiano.load(ctx).then(() => { if (!playing || run !== runId) return; nextTime = ctx.currentTime + 0.18; scheduleBar(); });
        return true;
      } catch { playing = false; return false; }
    },
    resume() { try { if (playing && ctx && ctx.state !== "running") ctx.resume(); } catch { /* ignore */ } },
    stop() {
      if (!playing) return;
      playing = false; clearTimeout(timer); timer = 0;
      const old = master;
      try { old.gain.cancelScheduledValues(ctx.currentTime); old.gain.setValueAtTime(Math.max(0.0001, old.gain.value), ctx.currentTime); old.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4); } catch { /* already gone */ }
      setTimeout(() => { try { old?.disconnect(); } catch { /* already stopped */ } }, 1500);
    },
    tracks: () => [{ zh: "早安咖啡", en: "Morning Pour" }],
    state: () => ({ playing, context: ctx ? ctx.state : "none", bars: barIndex, notes: noteCount, track: 0, title: "早安咖啡", titleEn: "Morning Pour", piano: realPiano.ready() }),
  };
}
