// "Golden Tide" (金色潮汐) — Pure Sunlit F-Major Modern Coastal Groove (112 BPM, 40 bars ≈ 85.7 s)
// Zero minor gloom (100% radiant Maj9 / add9 / 6/9 / 13sus4 harmony & pure major melody),
// zero-drag locked band pocket, lush wide stereo Sunset Pad, and rich piano/flute/vibraphone flourishes.
// Real recorded samples:
//   - Salamander Grand Piano (CC BY 3.0, shared via piano.js)
//   - VSCO 2 CE Concert Flute susvib (5 micro-tuned zones, -28ms pre-roll, CC0 1.0)
//   - VCSL Conga & Bongos (5 zones, CC0 1.0)
//   - VCSL Hi-Hat, Small Shaker & Soft-Mallet Vibraphone (shared from audio/morning/, CC0 1.0)
//   - VSCO 2 CE Violin Section (shared via strings.js, CC0 1.0)
import { createPiano } from "./piano.js?v=auto";
import { createStrings } from "./strings.js?v=auto";

const realPiano = createPiano(), realStrings = createStrings();
const BPM = 112, STEP = 60 / BPM / 4, BAR_STEPS = 16, BAR = BAR_STEPS * STEP, FORM = 40;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// 100% RADIANT, FRESH MODERN MAJOR CHORD PALETTE (zero minor chords! + tuned 808 sweet-spot roots!)
const CH = {
  Fmaj9:   { bass: 41, sub808: 41, pad: [57, 60, 64, 67, 72], arp: [69, 72, 76, 79, 84] },
  F69:     { bass: 41, sub808: 41, pad: [57, 60, 62, 67, 69], arp: [69, 72, 74, 79, 81] },
  F_A:     { bass: 45, sub808: 33, pad: [57, 60, 64, 67, 72], arp: [69, 72, 76, 79, 84] }, // A1 (55Hz) deep 808!
  C_E:     { bass: 40, sub808: 40, pad: [55, 60, 62, 64, 67], arp: [67, 72, 74, 76, 79] }, // E2 (82Hz)
  Bbmaj9:  { bass: 46, sub808: 34, pad: [57, 60, 62, 65, 69], arp: [69, 72, 74, 77, 81] }, // Bb1 (58Hz) iconic 808!
  C13sus4: { bass: 48, sub808: 36, pad: [58, 60, 62, 65, 69], arp: [70, 72, 74, 77, 81] }, // C2 (65Hz) iconic 808!
  Cadd9:   { bass: 48, sub808: 36, pad: [55, 60, 62, 64, 67], arp: [67, 72, 74, 76, 79] }, // C2 (65Hz)
  G9sus4:  { bass: 43, sub808: 31, pad: [57, 60, 62, 65, 69], arp: [69, 72, 74, 77, 81] }, // G1 (49Hz)
  Gmaj9:   { bass: 43, sub808: 31, pad: [54, 57, 59, 62, 66], arp: [66, 69, 71, 74, 78] }, // Bridge Lydian G!
};

// Every single bar radiates sunlit Major color (Fmaj9 -> Cadd9/E -> Bbmaj9 -> C13sus4 -> Fmaj9...)
const PROG = [
  // Intro (0-3): warm wide pad bloom + sparkling real grand piano & vibraphone welcome
  [CH.Fmaj9], [CH.Bbmaj9], [CH.Fmaj9], [CH.C13sus4],
  // Verse 1 (4-11): pure sunny F-Major storytelling with stepwise sunlit bass glides!
  [CH.Fmaj9], [CH.C_E], [CH.Bbmaj9], [CH.C13sus4],
  [CH.Fmaj9], [CH.F_A], [CH.Bbmaj9, CH.G9sus4, CH.Cadd9], [CH.F69],
  // Verse 2 / Pre-Chorus (12-19): Concert Flute enters to trade bright major flourishes with Grand Piano!
  [CH.Fmaj9], [CH.C_E], [CH.Bbmaj9], [CH.C13sus4],
  [CH.Bbmaj9], [CH.F_A], [CH.G9sus4], [CH.C13sus4],
  // Chorus 1 (20-27): joyful golden-hour major bloom (IVmaj9 -> V -> Imaj9 -> I/3 -> IVmaj9 -> V -> Imaj9!)
  [CH.Bbmaj9], [CH.Cadd9], [CH.Fmaj9], [CH.F_A],
  [CH.Bbmaj9], [CH.C13sus4], [CH.Fmaj9], [CH.C13sus4],
  // Bridge (28-31): pure major sunset horizon lift (Bbmaj9 -> Fmaj9/A -> Gmaj9 Lydian! -> C13sus4)
  [CH.Bbmaj9], [CH.F_A], [CH.Gmaj9], [CH.C13sus4],
  // Final Chorus & Golden Outro (32-39): peak joyful Flute + Grand Piano + Vibraphone celebration!
  [CH.Bbmaj9], [CH.Cadd9], [CH.Fmaj9], [CH.F_A],
  [CH.Bbmaj9], [CH.C13sus4], [CH.Fmaj9], [CH.F69],
];

// 100% BRIGHT MAJOR MELODIES (clear F-Major tonal center: F-G-A-Bb-C-D-E, landing warmly on A, C, F, G, E!)
// Intro (bars 0-3): expressive Grand Piano motif with graceful 16th-note ornaments
const INTRO_PIANO = [
  [[0, 77, 4, 0.90], [4, 79, 2, 0.86], [6, 81, 4, 0.98], [10, 79, 4, 0.90], [14, 77, 2, 0.86]],
  [[0, 74, 4, 0.92], [4, 77, 2, 0.88], [6, 81, 4, 0.98], [10, 79, 4, 0.92], [14, 77, 2, 0.86]],
  [[0, 76, 4, 0.92], [4, 77, 2, 0.88], [6, 81, 4, 1.00], [10, 84, 4, 1.02], [14, 81, 2, 0.92]],
  // Sparkling 16th-note piano run lifting tightly into Verse 1!
  [[0, 79, 5, 0.96], [6, 77, 2, 0.88], [10, 72, 1, 0.82], [11, 74, 1, 0.86], [12, 76, 1, 0.90], [13, 77, 1, 0.94], [14, 79, 2, 0.98]],
];

// Verse 1 (bars 4-11): singing real Salamander Grand Piano lead — crisp, joyful, ornamental!
const VERSE1_PIANO = [
  // Fmaj9: bright major hook A5 -> G5 -> F5 -> A5 -> C6!
  [[0, 81, 4, 0.98], [4, 79, 2, 0.90], [6, 77, 4, 0.96], [10, 81, 4, 1.00], [14, 84, 2, 1.02]],
  // Cadd9/E: glides smoothly G5 -> E5 -> G5 -> A5 -> G5
  [[0, 79, 4, 0.96], [4, 76, 2, 0.88], [6, 79, 3, 0.96], [9, 81, 1, 0.92], [10, 79, 4, 0.94], [14, 76, 2, 0.88]],
  // Bbmaj9: warm wide major lift F5 -> G5 -> A5 -> C6 -> A5
  [[0, 77, 3, 0.94], [3, 79, 3, 0.96], [6, 81, 4, 1.02], [10, 84, 4, 1.04], [14, 81, 2, 0.94]],
  // C13sus4: sunny bounce G5 -> A5 -> G5 + quick ornamental climb
  [[0, 79, 4, 0.96], [4, 81, 2, 0.94], [6, 79, 4, 0.94], [12, 74, 1, 0.84], [13, 76, 1, 0.88], [14, 77, 2, 0.94]],
  // Second half lifts even brighter!
  [[0, 81, 4, 1.00], [4, 84, 2, 1.02], [6, 81, 4, 0.98], [10, 79, 4, 0.94], [14, 77, 2, 0.90]],
  [[0, 76, 3, 0.92], [3, 77, 3, 0.96], [6, 81, 4, 1.02], [10, 84, 4, 1.04], [14, 86, 2, 1.02]],
  // Split Bbmaj9 -> G9sus4 -> Cadd9 sunny major cascade!
  [[0, 84, 4, 1.02], [4, 81, 2, 0.96], [6, 79, 2, 0.94], [8, 81, 4, 0.98], [12, 79, 4, 0.96]],
  // Radiant F6/9 home landing + crisp sparkling piano filigree!
  [[0, 77, 6, 0.98], [8, 79, 2, 0.90], [10, 81, 2, 0.94], [12, 84, 1, 0.94], [13, 81, 1, 0.90], [14, 79, 2, 0.92]],
];

// Verse 2 / Pre-Chorus (bars 12-19): Real Concert Flute enters & trades radiant major phrases with Grand Piano!
const VERSE2_PIANO = [
  [[0, 81, 4, 0.92], [4, 79, 2, 0.86], [6, 77, 4, 0.92]],
  [[10, 76, 2, 0.86], [12, 79, 2, 0.92], [14, 81, 2, 0.96]],
  [[0, 77, 4, 0.94], [4, 79, 2, 0.90], [6, 81, 4, 0.98]],
  [[10, 74, 1, 0.84], [11, 76, 1, 0.88], [12, 77, 2, 0.92], [14, 79, 2, 0.96]],
  [[10, 77, 2, 0.88], [12, 79, 2, 0.92], [14, 81, 2, 0.96]],
  [[10, 76, 2, 0.88], [12, 79, 2, 0.92], [14, 81, 2, 0.96]],
  [[10, 79, 2, 0.90], [12, 81, 2, 0.94], [14, 84, 2, 0.98]],
  // Sparkling cascading Grand Piano flourish right into Chorus!
  [[8, 77, 2, 0.90], [10, 79, 1, 0.92], [11, 81, 1, 0.96], [12, 82, 1, 0.98], [13, 84, 1, 1.00], [14, 81, 2, 0.96]],
];
const VERSE2_FLUTE = [
  [[10, 81, 4, 0.90], [14, 84, 2, 0.94]],
  [[0, 79, 5, 0.96], [6, 76, 3, 0.90]],
  [[10, 84, 4, 0.96], [14, 81, 2, 0.92]],
  [[0, 79, 5, 0.94], [6, 77, 3, 0.90]],
  // Pre-Chorus (bars 16-19): soaring upward major build!
  [[0, 81, 4, 0.96], [4, 79, 2, 0.92], [6, 77, 4, 0.94]],
  [[0, 81, 4, 0.98], [4, 84, 2, 1.00], [6, 81, 4, 0.98]],
  [[0, 79, 4, 0.98], [4, 81, 2, 0.96], [6, 84, 4, 1.02]],
  [[0, 81, 4, 0.98], [4, 79, 4, 0.96], [10, 81, 3, 1.00], [13, 84, 3, 1.04]],
];

// Chorus 1 (bars 20-27): PURE JOYFUL SUNLIT MAJOR HOOK on Concert Flute!
const CHORUS1_FLUTE = [
  // Bbmaj9: radiant C6 -> A5 -> G5 -> F5 -> A5!
  [[0, 84, 4, 1.04], [4, 81, 2, 0.98], [6, 79, 3, 0.96], [9, 81, 1, 0.94], [10, 79, 2, 0.96], [12, 77, 4, 0.96]],
  // Cadd9: bright major answer G5 -> A5 -> C6 -> G5!
  [[0, 79, 4, 1.00], [4, 81, 2, 0.98], [6, 84, 4, 1.04], [10, 79, 4, 0.96], [14, 76, 2, 0.90]],
  // Fmaj9: warm home bloom F5 -> G5 -> A5 -> C6!
  [[0, 77, 3, 0.96], [3, 79, 3, 0.98], [6, 81, 4, 1.02], [10, 84, 4, 1.04], [14, 81, 2, 0.96]],
  // Fmaj9/A: glowing sustain + graceful upward turn
  [[0, 81, 6, 1.00], [6, 79, 2, 0.92], [8, 77, 2, 0.92], [10, 79, 3, 0.96], [13, 81, 3, 1.00]],
  // Bbmaj9: joyful second half lift!
  [[0, 84, 4, 1.04], [4, 86, 2, 1.02], [6, 84, 4, 1.04], [10, 81, 4, 0.98], [14, 77, 2, 0.92]],
  // C13sus4: sparkling major cascade
  [[0, 79, 4, 1.00], [4, 81, 2, 0.98], [6, 79, 3, 0.96], [9, 77, 1, 0.92], [10, 79, 2, 0.96], [12, 81, 4, 1.00]],
  // Fmaj9: triumphant golden landing on A5 -> C6 -> F5!
  [[0, 81, 4, 1.02], [4, 84, 4, 1.04], [8, 81, 4, 1.00], [12, 77, 4, 0.96]],
  // C13sus4: light buoyant turnaround
  [[0, 79, 6, 0.96], [8, 81, 4, 0.98], [12, 79, 4, 0.94]],
];

// Chorus 2 (bars 32-37): EVEN MORE JOYFUL & ORNATE final bloom!
const CHORUS2_FLUTE = [
  [[0, 84, 3, 1.06], [3, 86, 1, 0.98], [4, 84, 2, 1.02], [6, 81, 4, 1.02], [10, 79, 2, 0.96], [12, 77, 4, 0.96]],
  [[0, 79, 4, 1.02], [4, 81, 2, 0.98], [6, 84, 3, 1.04], [9, 86, 1, 0.98], [10, 84, 2, 1.02], [12, 79, 4, 0.96]],
  [[0, 77, 3, 0.98], [3, 79, 3, 1.00], [6, 81, 4, 1.04], [10, 84, 4, 1.06], [14, 86, 2, 1.04]],
  [[0, 84, 5, 1.04], [6, 81, 3, 0.98], [10, 79, 3, 0.96], [13, 81, 3, 1.00]],
  // Bbmaj9 -> C13sus4 final lift!
  [[0, 84, 4, 1.06], [4, 86, 2, 1.04], [6, 84, 4, 1.04], [10, 81, 4, 1.00], [14, 79, 2, 0.96]],
  [[0, 79, 4, 1.02], [4, 81, 2, 1.00], [6, 84, 4, 1.06], [10, 81, 2, 1.00], [12, 79, 2, 0.98], [14, 76, 2, 0.96]],
];

// Sparkling Salamander Grand Piano filigree fills answering the Flute in Chorus!
const CHORUS_PIANO_FILLS = [
  [[14, 77, 1, 0.84], [15, 79, 1, 0.88]],
  [[12, 76, 1, 0.84], [13, 79, 1, 0.88], [14, 84, 2, 0.92]],
  [[12, 77, 2, 0.86], [14, 81, 2, 0.90]],
  [[6, 76, 1, 0.82], [7, 79, 1, 0.86], [14, 84, 2, 0.92]],
  [[12, 74, 1, 0.84], [13, 77, 1, 0.88], [14, 81, 2, 0.92]],
  [[14, 79, 1, 0.86], [15, 81, 1, 0.90]],
  [[6, 76, 2, 0.86], [10, 79, 2, 0.90], [14, 84, 2, 0.94]],
  [[6, 77, 2, 0.86], [10, 79, 2, 0.90], [12, 81, 2, 0.94], [14, 84, 2, 0.96]],
];

// Bridge (bars 28-31): PURE SUNLIT MAJOR HORIZON (Bbmaj9 -> Fmaj9/A -> Gmaj9 Lydian! -> C13sus4)
const BRIDGE_FLUTE = [
  // Bbmaj9: warm golden float A5 -> G5 -> F5 -> D5
  [[0, 81, 5, 0.98], [6, 79, 4, 0.94], [10, 77, 4, 0.92], [14, 74, 2, 0.88]],
  // Fmaj9/A: glowing major lift G5 -> A5 -> C6 -> A5
  [[0, 79, 4, 0.96], [4, 81, 2, 0.98], [6, 84, 5, 1.04], [12, 81, 4, 0.96]],
  // Gmaj9 (Lydian II-Major sunshine!!): B5 -> A5 -> F#5 -> A5 -> B5!!
  [[0, 83, 5, 1.04], [6, 81, 3, 0.98], [10, 78, 3, 0.96], [13, 81, 3, 1.00]],
  // C13sus4: joyful ornamental climb straight into Final Chorus!
  [[0, 79, 4, 0.98], [4, 81, 2, 0.98], [6, 84, 4, 1.04], [10, 81, 1, 0.96], [11, 82, 1, 1.00], [12, 84, 2, 1.04], [14, 86, 2, 1.04]],
];

function createGoldenTideKit() {
  let bufs = null, loading = null;
  const fluteSpecs = [
    ["flute_A4", 68.94], ["flute_C5", 72.06], ["flute_E5", 76.06],
    ["flute_A5", 81.04], ["flute_C6", 83.91],
  ];
  const vibeSpecs = [["vibe_D4", 74], ["vibe_F4", 77], ["vibe_A4", 81], ["vibe_C5", 84]];
  const sunsetPerc = ["conga_low", "conga_open", "conga_slap", "bongo_low", "bongo_high"];
  const sharedPerc = ["hat_closed", "hat_open", "shaker_dn", "shaker_up"];

  const decode = (ctx, data) => new Promise((res, rej) => {
    const r = ctx.decodeAudioData(data, res, rej);
    if (r && typeof r.then === "function") r.then(res, rej);
  });
  const fetchBuf = async (ctx, relPath) => {
    const res = await fetch(new URL(relPath, import.meta.url));
    if (!res.ok) throw new Error(relPath);
    return decode(ctx, await res.arrayBuffer());
  };

  return {
    ready: () => !!bufs,
    load(ctx) {
      loading ??= Promise.all([
        Promise.all(fluteSpecs.map(async ([id, m]) => [m, await fetchBuf(ctx, `./audio/sunset/${id}.mp3`)])),
        Promise.all(vibeSpecs.map(async ([id, m]) => [m, await fetchBuf(ctx, `./audio/morning/${id}.mp3`)])),
        Promise.all(sunsetPerc.map(async (id) => [id, await fetchBuf(ctx, `./audio/sunset/${id}.mp3`)])),
        Promise.all(sharedPerc.map(async (id) => [id, await fetchBuf(ctx, `./audio/morning/${id}.mp3`)])),
      ]).then(([flutes, vibes, sp, mp]) => {
        const perc = {};
        for (const [id, b] of [...sp, ...mp]) perc[id] = b;
        bufs = { flutes, vibes, perc };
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
    // -28ms breath pre-roll so Concert Flute locks DEAD-ON the beat with zero drag!
    flute(ctx, dest, time, midi, gain, length, pan = -0.05) {
      if (!bufs?.flutes?.length) return false;
      const t = Math.max(0, time - 0.028);
      let best = bufs.flutes[0];
      for (const it of bufs.flutes) if (Math.abs(it[0] - midi) < Math.abs(best[0] - midi)) best = it;
      const rate = Math.pow(2, (midi - best[0]) / 12);
      const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = best[1]; src.playbackRate.value = rate;
      lp.type = "lowpass"; lp.frequency.value = midi >= 83 ? 3800 : 4600; lp.Q.value = 0.5;
      const dur = Math.min(length + 0.14, Math.max(0.24, (best[1].duration - 0.05) / rate));
      const atk = Math.min(0.026, dur * 0.18), rel = Math.min(0.12, dur * 0.28);
      const g0 = gain * (midi >= 85 ? 0.72 : midi >= 84 ? 0.78 : midi >= 82 ? 0.88 : 1.0);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(g0, t + atk);
      g.gain.setValueAtTime(g0 * 0.94, Math.max(t + atk + 0.01, t + dur - rel));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(lp); lp.connect(g);
      if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(dest); }
      else g.connect(dest);
      src.start(t); src.stop(t + dur + 0.05);
      return true;
    },
    vibe(ctx, dest, time, midi, gain, length, pan = 0) {
      if (!bufs?.vibes?.length) return false;
      const t = Math.max(0, time);
      let best = bufs.vibes[0];
      for (const it of bufs.vibes) if (Math.abs(it[0] - midi) < Math.abs(best[0] - midi)) best = it;
      const rate = Math.pow(2, (midi - best[0]) / 12);
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = best[1]; src.playbackRate.value = rate;
      const dur = Math.min(length + 0.55, 2.0 / rate);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(g);
      if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(dest); }
      else g.connect(dest);
      src.start(t); src.stop(t + dur + 0.05);
      return true;
    },
  };
}

const kit = createGoldenTideKit();

export function createGoldenTideMusic() {
  let ctx = null, master = null, mix = null, drumBus = null, grooveBus = null, padBus = null, roomBus = null, leadBus = null, reverbBuf = null, noiseBuf = null;
  let timer = 0, playing = false, nextTime = 0, barIndex = 0, noteCount = 0, seed = 112, runId = 0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pos = (t) => Math.max(0, t);

  const makeReverb = () => {
    const len = Math.floor(ctx.sampleRate * 1.48), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let last = 0;
      for (let i = 0; i < len; i++) { last = last * 0.68 + (rnd() * 2 - 1) * 0.32; d[i] = last * Math.pow(1 - i / len, 2.25); }
    }
    return b;
  };
  const makeNoise = () => {
    const len = Math.floor(ctx.sampleRate * 0.22), b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = rnd() * 2 - 1;
    return b;
  };

  const breathePad = (t, depth = 0.84, rel = 0.18) => {
    const t0 = pos(t), p = padBus.gain;
    p.setValueAtTime(1, Math.max(0, t0 - 0.003));
    p.linearRampToValueAtTime(depth, t0 + 0.008);
    p.linearRampToValueAtTime(1, t0 + rel);
  };

  const tightKick = (t, g) => {
    const t0 = pos(t), o = ctx.createOscillator(), e = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(118, t0); o.frequency.exponentialRampToValueAtTime(52, t0 + 0.055);
    e.gain.setValueAtTime(0.0001, t0); e.gain.exponentialRampToValueAtTime(g, t0 + 0.002); e.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.145);
    o.connect(e); e.connect(drumBus); o.start(t0); o.stop(t0 + 0.16);
  };

  const tightSnap = (t, g) => {
    const t0 = pos(t);
    const o = ctx.createOscillator(), oe = ctx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(440, t0); o.frequency.exponentialRampToValueAtTime(220, t0 + 0.020);
    oe.gain.setValueAtTime(0.0001, t0); oe.gain.exponentialRampToValueAtTime(g * 0.58, t0 + 0.0015); oe.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.036);
    o.connect(oe); oe.connect(drumBus); o.start(t0); o.stop(t0 + 0.045);
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ne = ctx.createGain();
    n.buffer = noiseBuf; bp.type = "bandpass"; bp.frequency.value = 2100; bp.Q.value = 1.1;
    ne.gain.setValueAtTime(0.0001, t0); ne.gain.exponentialRampToValueAtTime(g * 0.62, t0 + 0.003); ne.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.070);
    n.connect(bp); bp.connect(ne); ne.connect(drumBus); n.start(t0); n.stop(t0 + 0.085);
  };

  // Clean, punchy, melodic modern 808 sub-bass (warm tuned sine + soft 2nd harmonic so it reads on both headphones & speakers, zero mud!)
  const bass808 = (t, midi, g, len, glideTo = null) => {
    const t0 = pos(t), end = t0 + len, f0 = hz(midi);
    const lp = ctx.createBiquadFilter(), e = ctx.createGain();
    lp.type = "lowpass"; lp.frequency.setValueAtTime(320, t0); lp.frequency.exponentialRampToValueAtTime(160, t0 + Math.min(0.18, len)); lp.Q.value = 0.7;
    e.gain.setValueAtTime(0.0001, t0);
    e.gain.exponentialRampToValueAtTime(g, t0 + 0.006);
    e.gain.setValueAtTime(g * 0.84, Math.max(t0 + 0.04, end - 0.06));
    e.gain.exponentialRampToValueAtTime(0.0001, end + 0.06);
    // Main 808 fundamental with crisp 32ms punch pitch-drop
    const sub = ctx.createOscillator(), sg = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(Math.max(f0 * 2.1, 132), t0);
    sub.frequency.exponentialRampToValueAtTime(f0, t0 + 0.032);
    if (glideTo !== null) {
      sub.frequency.setValueAtTime(f0, Math.max(t0 + 0.04, end - 0.14));
      sub.frequency.exponentialRampToValueAtTime(hz(glideTo), end);
    }
    sg.gain.value = 0.86; sub.connect(sg); sg.connect(lp);
    // Warm harmonic octave-up body so the 808 pitch stays crystal clear on laptop/phone speakers
    const body = ctx.createOscillator(), bg = ctx.createGain();
    body.type = "triangle";
    body.frequency.setValueAtTime(f0 * 2, t0);
    if (glideTo !== null) {
      body.frequency.setValueAtTime(f0 * 2, Math.max(t0 + 0.04, end - 0.14));
      body.frequency.exponentialRampToValueAtTime(hz(glideTo) * 2, end);
    }
    bg.gain.value = 0.28; body.connect(bg); bg.connect(lp);
    lp.connect(e); e.connect(grooveBus);
    sub.start(t0); sub.stop(end + 0.08);
    body.start(t0); body.stop(end + 0.08);
    noteCount += 1;
  };

  const rhodes = (t, midis, g, len, pan = 0) => {
    const t0 = pos(t), end = t0 + len;
    const lp = ctx.createBiquadFilter(), e = ctx.createGain();
    lp.type = "lowpass"; lp.frequency.setValueAtTime(2400, t0); lp.frequency.exponentialRampToValueAtTime(1150, end + 0.08);
    e.gain.setValueAtTime(0.0001, t0); e.gain.linearRampToValueAtTime(g, t0 + 0.008);
    e.gain.setValueAtTime(g * 0.78, Math.max(t0 + 0.03, end - 0.08)); e.gain.exponentialRampToValueAtTime(0.0001, end + 0.14);
    const k = 0.27 / Math.sqrt(midis.length);
    midis.forEach((m, idx) => {
      const f = hz(m), st = t0 + idx * 0.007;
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = "sine"; o.frequency.value = f; og.gain.setValueAtTime(k, st);
      o.connect(og); og.connect(lp); o.start(st); o.stop(end + 0.16);
      if (idx >= midis.length - 2) {
        const tn = ctx.createOscillator(), tg = ctx.createGain();
        tn.type = "sine"; tn.frequency.value = f * 3;
        tg.gain.setValueAtTime(k * 0.20, st); tg.gain.exponentialRampToValueAtTime(0.0001, st + 0.18);
        tn.connect(tg); tg.connect(lp); tn.start(st); tn.stop(st + 0.20);
      }
    });
    lp.connect(e);
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; e.connect(p); p.connect(roomBus); }
    else e.connect(roomBus);
    noteCount += 1;
  };

  const lushPad = (t, midis, g, len, bright = 1750) => {
    const t0 = pos(t), end = t0 + len;
    const lp = ctx.createBiquadFilter(), e = ctx.createGain();
    lp.type = "lowpass"; lp.Q.value = 0.65;
    lp.frequency.setValueAtTime(bright * 0.58, t0);
    lp.frequency.exponentialRampToValueAtTime(bright, t0 + len * 0.50);
    lp.frequency.exponentialRampToValueAtTime(bright * 0.72, end + 0.25);
    e.gain.setValueAtTime(0.0001, t0);
    e.gain.linearRampToValueAtTime(g, t0 + 0.22);
    e.gain.setValueAtTime(g * 0.90, Math.max(t0 + 0.28, end - 0.14));
    e.gain.exponentialRampToValueAtTime(0.0001, end + 0.34);
    const voices = midis.slice(0, 4);
    const k = 0.22 / Math.sqrt(voices.length);
    for (const m of voices) {
      for (const [type, cents, pan, mult] of [["sawtooth", -9, -0.62, 0.52], ["sawtooth", 9, 0.62, 0.52], ["triangle", 0, 0, 0.65]]) {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = type; o.frequency.value = hz(m); o.detune.value = cents; og.gain.value = k * mult;
        if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; o.connect(og); og.connect(p); p.connect(lp); }
        else { o.connect(og); og.connect(lp); }
        o.start(t0); o.stop(end + 0.38);
      }
    }
    lp.connect(e); e.connect(padBus); noteCount += 1;
  };

  const vibeCascade = (startT, notes, gain = 0.30, stepSec = 0.064, dir = 1) => {
    const seq = dir >= 0 ? notes : [...notes].reverse();
    seq.forEach((m, idx) => {
      const pan = -0.36 + (0.72 * idx) / Math.max(1, seq.length - 1);
      if (kit.vibe(ctx, roomBus, pos(startT + idx * stepSec), m, gain * (0.88 + idx * 0.04), 0.95, pan)) noteCount += 1;
    });
  };

  // Real Salamander Grand Piano (100% authentic acoustic concert piano! 7th arg is stereo pan -1..1)
  const piano = (t, midi, g, len, pan = 0, dest = leadBus) => {
    if (realPiano.play(ctx, dest, pos(t), midi, g * 2.8, len, pan)) { noteCount += 1; return; }
  };
  const flute = (t, midi, g, len, pan = -0.05) => {
    if (kit.flute(ctx, leadBus, pos(t), midi, g, len, pan)) noteCount += 1;
  };

  const scheduleBar = () => {
    if (!playing) return;
    const t0 = nextTime, s = barIndex % FORM;
    const entry = PROG[s], bar = entry[0], split3 = entry[1] || null, split4 = entry[2] || null;

    const intro = s < 4;
    const verse1 = s >= 4 && s < 12;
    const verse2 = s >= 12 && s < 20;
    const chorus1 = s >= 20 && s < 28;
    const bridge = s >= 28 && s < 32;
    const chorus2 = s >= 32 && s < 38;
    const outro = s >= 38;
    const finalBar = s === 39;
    const chorus = chorus1 || chorus2;
    const hasBeat = verse1 || verse2 || chorus || s === 30 || s === 31 || s === 38;

    const at = (st) => t0 + st * STEP; // Pure zero-drag straight modern pocket

    // 1. LUSH WIDE STEREO SUNSET PAD + REAL VIOLIN HALO (pure radiant major bloom!)
    const padLvl = intro ? 0.16 : bridge ? 0.22 : chorus ? 0.21 : verse2 ? 0.175 : finalBar ? 0.19 : 0.15;
    const padBright = chorus ? 2150 : bridge ? 2000 : verse2 ? 1750 : 1550;
    if (split3 && split4) {
      lushPad(t0, bar.pad, padLvl, STEP * 7.8, padBright);
      lushPad(at(8), split3.pad, padLvl * 0.96, STEP * 3.8, padBright);
      lushPad(at(12), split4.pad, padLvl, STEP * 4.0, padBright + 150);
    } else {
      lushPad(t0, bar.pad, padLvl, BAR * (finalBar ? 1.05 : 1.0), padBright);
    }
    if ((s >= 16 || (intro && s >= 2)) && realStrings.ready()) {
      const strLvl = chorus ? 0.066 : bridge ? 0.070 : s >= 16 ? 0.048 : 0.038;
      [bar.pad[2] + 12, bar.pad[4] ? bar.pad[4] + 12 : bar.pad[3] + 12].forEach((m, idx) => {
        realStrings.play(ctx, roomBus, pos(t0 + idx * 0.02), m, strLvl, BAR * 1.02, idx ? 5 : -5);
      });
    }

    // 2. ZERO-DRAG LOCKED RHYTHM SECTION (kick, snap, congas, bongos, shaker, hats)
    if (!finalBar) {
      for (let i = 0; i < BAR_STEPS; i++) {
        const acc = i % 4 === 2 ? 1.15 : i % 4 === 0 ? 0.82 : 0.56;
        const lvl = (chorus ? 0.22 : intro || s === 28 || s === 29 ? 0.14 : 0.19) * acc;
        kit.hit(ctx, drumBus, at(i), i % 2 === 0 ? "shaker_dn" : "shaker_up", lvl, 0.24);
      }
    } else {
      for (let i = 0; i < 8; i++) kit.hit(ctx, drumBus, at(i), i % 2 === 0 ? "shaker_dn" : "shaker_up", 0.13 * (1 - i / 9), 0.24);
    }

    if (intro || s === 28 || s === 29) {
      kit.hit(ctx, drumBus, at(0), "conga_low", 0.30, -0.28);
      kit.hit(ctx, drumBus, at(6), "conga_open", 0.28, -0.24);
      kit.hit(ctx, drumBus, at(10), "bongo_low", 0.24, 0.28);
      kit.hit(ctx, drumBus, at(14), "bongo_high", 0.26, 0.32);
      if (s === 3 || s === 29) {
        kit.hit(ctx, drumBus, at(12), "conga_slap", 0.36, -0.20);
        kit.hit(ctx, drumBus, at(13), "bongo_low", 0.34, 0.26);
        kit.hit(ctx, drumBus, at(14), "bongo_high", 0.38, 0.32);
        kit.hit(ctx, drumBus, at(15), "conga_open", 0.40, -0.24);
      }
    } else if (hasBeat) {
      const kicks = s === 38 ? [0, 6, 10] : (split3 ? [0, 6, 8, 12] : [0, 6, 10]);
      for (const k of kicks) {
        tightKick(at(k), chorus ? 0.30 : 0.27);
        breathePad(at(k), chorus ? 0.83 : 0.88);
      }
      tightSnap(at(4), chorus ? 0.42 : 0.38);
      if (s !== 38) tightSnap(at(12), chorus ? 0.44 : 0.40);

      kit.hit(ctx, drumBus, at(2), "conga_open", chorus ? 0.30 : 0.26, -0.28);
      kit.hit(ctx, drumBus, at(6), "conga_low", chorus ? 0.34 : 0.30, -0.30);
      kit.hit(ctx, drumBus, at(10), "bongo_low", chorus ? 0.28 : 0.24, 0.28);
      kit.hit(ctx, drumBus, at(14), "bongo_high", chorus ? 0.30 : 0.26, 0.32);
      if (chorus || s % 2 === 1) kit.hit(ctx, drumBus, at(14), "conga_slap", 0.26, -0.20);

      for (let i = 0; i < BAR_STEPS; i += 2) {
        const isOpen = (i === 14 && (chorus || s % 2 === 0)) || (i === 10 && s % 2 === 1);
        kit.hit(ctx, drumBus, at(i), isOpen ? "hat_open" : "hat_closed", isOpen ? 0.21 : (i % 4 === 0 ? 0.17 : 0.12), -0.16);
      }

      if (s === 11 || s === 19 || s === 27 || s === 31) {
        kit.hit(ctx, drumBus, at(12), "conga_slap", 0.40, -0.20);
        kit.hit(ctx, drumBus, at(13), "bongo_high", 0.36, 0.32);
        kit.hit(ctx, drumBus, at(14), "bongo_low", 0.38, 0.26);
        kit.hit(ctx, drumBus, at(15), "conga_open", 0.42, -0.24);
      }
    } else if (finalBar) {
      tightKick(at(0), 0.24);
      kit.hit(ctx, drumBus, at(0), "conga_low", 0.32, -0.26);
      kit.hit(ctx, drumBus, at(0), "hat_open", 0.16, -0.16);
    }

    // 3. TUNED MODERN 808 + RHODES + REAL GRAND PIANO COMPING
    const rPan = s % 2 === 0 ? -0.26 : 0.26;
    if (split3 && split4) {
      bass808(at(0), bar.sub808, 0.44, STEP * 5.6);
      bass808(at(6), bar.sub808, 0.34, STEP * 1.8);
      bass808(at(8), split3.sub808, 0.40, STEP * 3.6);
      bass808(at(12), split4.sub808, 0.44, STEP * 3.8);
      rhodes(at(0), bar.pad, 0.135, STEP * 7.2, rPan);
      rhodes(at(8), split3.pad, 0.130, STEP * 3.6, -rPan);
      rhodes(at(12), split4.pad, 0.138, STEP * 3.8, rPan);
    } else if (hasBeat) {
      const b8 = bar.sub808;
      // Locked modern 808 pattern matching kicks [0, 6, 10] + tasteful octave slide on Chorus turnarounds!
      bass808(at(0), b8, chorus ? 0.46 : 0.42, STEP * 5.6);
      bass808(at(6), b8 + 7, chorus ? 0.34 : 0.30, STEP * 3.4);
      const doSlide = (chorus || s === 19 || s === 31) && s % 2 === 1;
      bass808(at(10), b8, chorus ? 0.44 : 0.38, STEP * (s === 38 ? 5.6 : 4.2), doSlide ? b8 + 12 : null);
      if (s !== 38 && !doSlide && (chorus || s % 2 === 1)) bass808(at(14), b8 + 12, 0.30, STEP * 1.8);
      rhodes(at(0), bar.pad, chorus ? 0.135 : 0.125, STEP * 5.5, rPan);
      rhodes(at(6), bar.pad.slice(1), chorus ? 0.11 : 0.10, STEP * 3.4, -rPan);
      rhodes(at(10), bar.pad, chorus ? 0.12 : 0.11, STEP * 5.0, rPan);
    } else {
      if (!intro || s >= 2) bass808(at(0), bar.sub808, 0.34, STEP * 14.0);
      rhodes(at(0), bar.pad, 0.14, STEP * 14.5, rPan);
    }

    // Warm Real Salamander Grand Piano chord comping (properly centered-stereo!)
    const pStabs = finalBar ? [[0, 0.068, 15]] : (intro || s === 28 || s === 29) ? [[0, 0.060, 14]] : [[0, 0.056, 5.2], [6, 0.044, 3.2], [10, 0.050, 4.8]];
    for (const [st, g, len] of pStabs) {
      bar.pad.slice(0, 4).forEach((m, idx) => {
        const pan = -0.18 + idx * 0.12;
        piano(at(st) + idx * 0.011, m, g * (chorus ? 1.06 : 0.96), STEP * len, pan, roomBus);
      });
    }

    // 4. SPARKLING VIBRAPHONE & GRAND PIANO HARP-LIKE FLOURISHES (華彩!)
    if (s === 0) vibeCascade(at(12), bar.arp.slice(0, 4), 0.25, 0.062, 1);
    else if (s === 3) vibeCascade(at(11), bar.arp, 0.29, 0.052, 1);
    else if (s === 7 || s === 15) vibeCascade(at(12), bar.arp.slice(1), 0.26, 0.060, 1);
    else if (s === 11) vibeCascade(at(8), bar.arp, 0.28, 0.065, 1);
    else if (s === 19) vibeCascade(at(10), bar.arp, 0.33, 0.050, 1);
    else if (s === 20 || s === 24 || s === 32 || s === 36) {
      kit.vibe(ctx, roomBus, at(0), bar.arp[3], 0.27, STEP * 6, 0.34);
      kit.vibe(ctx, roomBus, at(6), bar.arp[4], 0.25, STEP * 5, -0.34);
      kit.vibe(ctx, roomBus, at(10), bar.arp[2], 0.23, STEP * 5, 0.30);
    } else if (s === 27) vibeCascade(at(8), bar.arp, 0.28, 0.062, 1);
    else if (s === 28 || s === 29 || s === 30) {
      vibeCascade(at(6), bar.arp.slice(1), 0.28, 0.070, s === 29 ? -1 : 1);
      [0, 3, 6, 10, 12, 14].forEach((st, idx) => {
        piano(at(st), bar.arp[idx % bar.arp.length] - 12, 0.095, STEP * 4.5, idx % 2 ? 0.22 : -0.22, roomBus);
      });
    } else if (s === 31) vibeCascade(at(10), bar.arp, 0.34, 0.048, 1);
    else if (finalBar) {
      vibeCascade(at(2), bar.arp, 0.32, 0.090, 1);
      bar.arp.forEach((m, idx) => piano(at(0) + idx * 0.025, m - 12, 0.088, STEP * 15, -0.20 + idx * 0.10, roomBus));
    }

    // 5. FRONT-AND-CENTER MELODY (100% Real Salamander Grand Piano & Real Concert Flute — pure radiant Major!)
    let pLead = null;
    if (intro) pLead = INTRO_PIANO[s];
    else if (verse1) pLead = VERSE1_PIANO[s - 4];
    else if (verse2) pLead = VERSE2_PIANO[s - 12];
    else if (chorus1) pLead = CHORUS_PIANO_FILLS[s - 20];
    else if (chorus2) pLead = CHORUS_PIANO_FILLS[s - 32];
    else if (s === 38) pLead = [[4, 77, 2, 0.88], [6, 79, 2, 0.92], [8, 81, 3, 0.96], [11, 84, 5, 1.00]];
    else if (finalBar) pLead = [[6, 79, 2, 0.84], [8, 81, 2, 0.88], [10, 84, 6, 0.94]];

    if (pLead) pLead.forEach(([st, m, len, vel]) => {
      const isEcho = chorus || verse2;
      piano(at(st), m, (isEcho ? 0.145 : 0.185) * vel, STEP * (len + 1.4), isEcho ? 0.18 : 0.06, leadBus);
    });

    let fltLead = null;
    if (verse2) fltLead = VERSE2_FLUTE[s - 12];
    else if (chorus1) fltLead = CHORUS1_FLUTE[s - 20];
    else if (bridge) fltLead = BRIDGE_FLUTE[s - 28];
    else if (chorus2) fltLead = CHORUS2_FLUTE[s - 32];
    else if (s === 38) fltLead = [[0, 77, 6, 0.98], [6, 81, 8, 0.98]];
    else if (finalBar) fltLead = [[0, 79, 4, 0.82], [4, 81, 10, 0.86]];

    if (fltLead) fltLead.forEach(([st, m, len, vel]) => {
      const lvl = (chorus || bridge || s === 38 ? 0.94 : 0.84) * vel;
      flute(at(st), m, lvl, STEP * (len + 0.35), -0.05);
    });

    barIndex += 1; nextTime += BAR;
    timer = setTimeout(scheduleBar, Math.max(50, (nextTime - ctx.currentTime - 0.6) * 1000));
  };

  return {
    start(track = 0, options = {}) {
      if (playing) return true;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      try {
        ctx ??= new AC(); ctx.resume?.(); seed = 112;
        master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, ctx.currentTime);
        master.gain.exponentialRampToValueAtTime(0.62 * (options.level ?? 1), ctx.currentTime + (options.fade ?? 0.5));
        master.connect(ctx.destination);

        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -13; comp.knee.value = 10; comp.ratio.value = 2.5; comp.attack.value = 0.008; comp.release.value = 0.13;
        const airShelf = ctx.createBiquadFilter(); airShelf.type = "highshelf"; airShelf.frequency.value = 5200; airShelf.gain.value = 1.6;
        mix = ctx.createGain(); mix.connect(airShelf); airShelf.connect(comp); comp.connect(master);

        drumBus = ctx.createGain(); drumBus.gain.value = 0.62; drumBus.connect(mix);
        grooveBus = ctx.createGain(); grooveBus.gain.value = 0.46; grooveBus.connect(mix);

        padBus = ctx.createGain();
        const padHp = ctx.createBiquadFilter(); padHp.type = "highpass"; padHp.frequency.value = 185; padHp.Q.value = 0.7;
        padBus.connect(padHp); padHp.connect(mix);

        roomBus = ctx.createGain();
        const roomHp = ctx.createBiquadFilter(); roomHp.type = "highpass"; roomHp.frequency.value = 160; roomHp.Q.value = 0.7;
        roomBus.connect(roomHp); roomHp.connect(mix);

        leadBus = ctx.createGain();
        const leadEq = ctx.createBiquadFilter(); leadEq.type = "peaking"; leadEq.frequency.value = 2400; leadEq.Q.value = 0.85; leadEq.gain.value = 1.6;
        leadBus.connect(leadEq); leadEq.connect(mix);

        const conv = ctx.createConvolver(), wet = ctx.createGain();
        reverbBuf ??= makeReverb(); noiseBuf ??= makeNoise();
        conv.buffer = reverbBuf; wet.gain.value = 0.28;
        padHp.connect(conv); roomHp.connect(conv); leadEq.connect(conv); conv.connect(wet); wet.connect(mix);

        playing = true; barIndex = 0; noteCount = 0; const run = ++runId;
        Promise.all([kit.load(ctx), realPiano.load(ctx), realStrings.load(ctx)]).then(() => {
          if (!playing || run !== runId) return;
          nextTime = ctx.currentTime + 0.16;
          scheduleBar();
        });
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
    tracks: () => [{ zh: "金色潮汐", en: "Golden Tide" }],
    state: () => ({ playing, context: ctx ? ctx.state : "none", bars: barIndex, notes: noteCount, track: 0, title: "金色潮汐", titleEn: "Golden Tide", kit: kit.ready(), piano: realPiano.ready(), strings: realStrings.ready() }),
  };
}
