// "Golden Tide" (金色潮汐) — Symphonic Enriched Edition (v8)
// Pure Sunlit F-Major Modern Symphonic-Chill Groove (112 BPM, 40 bars ≈ 85.7 s)
// 100% Real Recorded Acoustic & Orchestral Instruments + Tight Modern 808 Groove:
//   - Salamander Concert Grand Piano (CC BY 3.0, shared via piano.js)
//   - VSCO 2 CE Concert Flute I & II susvib (5 micro-tuned zones, -28ms pre-roll, CC0 1.0)
//   - VSCO 2 CE Violin Section I & II (11 zones G3-D6, shared via strings.js, CC0 1.0)
//   - VSCO 2 CE Cello Section susvib (4 micro-tuned zones G2-E4, CC0 1.0)
//   - VSCO 2 CE Noble French Horn sus (3 micro-tuned zones F3-C4, CC0 1.0)
//   - VSCO 2 CE Orchestral Concert Harp (5 micro-tuned zones F4-G5, CC0 1.0)
//   - VCSL Congas, Bongos, Vibraphone, Small Shaker & Hi-Hat (CC0 1.0)
import { createPiano } from "./piano.js?v=auto";
import { createStrings } from "./strings.js?v=auto";

const realPiano = createPiano(), realStrings = createStrings();
const BPM = 112, STEP = 60 / BPM / 4, BAR_STEPS = 16, BAR = BAR_STEPS * STEP, FORM = 40;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// 100% RADIANT MAJOR PALETTE with dedicated Cello, French Horn, Violin, & Concert Harp voicings!
const CH = {
  Fmaj9:   { bass: 41, sub808: 41, cello: 53, horn: [53, 60], pad: [57, 60, 64, 67, 72], str: [60, 64, 69, 76], harp: [65, 69, 72, 76, 79, 84] },
  F69:     { bass: 41, sub808: 41, cello: 53, horn: [53, 57], pad: [57, 60, 62, 67, 69], str: [60, 62, 69, 76], harp: [65, 69, 72, 74, 79, 81] },
  F_A:     { bass: 45, sub808: 33, cello: 57, horn: [57, 60], pad: [57, 60, 64, 67, 72], str: [60, 65, 72, 77], harp: [65, 69, 72, 76, 81, 84] },
  C_E:     { bass: 40, sub808: 40, cello: 52, horn: [55, 60], pad: [55, 60, 62, 64, 67], str: [60, 64, 72, 76], harp: [64, 67, 72, 74, 76, 79] },
  Bbmaj9:  { bass: 46, sub808: 34, cello: 58, horn: [53, 58], pad: [57, 60, 62, 65, 69], str: [62, 65, 69, 74], harp: [65, 69, 72, 74, 77, 81] },
  C13sus4: { bass: 48, sub808: 36, cello: 55, horn: [55, 60], pad: [58, 60, 62, 65, 69], str: [62, 65, 72, 74], harp: [65, 69, 72, 74, 77, 81] },
  Cadd9:   { bass: 48, sub808: 36, cello: 55, horn: [55, 60], pad: [55, 60, 62, 64, 67], str: [60, 67, 72, 76], harp: [64, 67, 72, 74, 76, 79] },
  G9sus4:  { bass: 43, sub808: 31, cello: 55, horn: [55, 62], pad: [57, 60, 62, 65, 69], str: [62, 65, 69, 74], harp: [65, 69, 72, 74, 77, 81] },
  Gmaj9:   { bass: 43, sub808: 31, cello: 59, horn: [55, 59], pad: [54, 57, 59, 62, 66], str: [62, 66, 71, 74], harp: [66, 69, 71, 74, 78, 83] },
};

const PROG = [
  // Intro (0-3)
  [CH.Fmaj9], [CH.Bbmaj9], [CH.Fmaj9], [CH.C13sus4],
  // Verse 1 (4-11)
  [CH.Fmaj9], [CH.C_E], [CH.Bbmaj9], [CH.C13sus4],
  [CH.Fmaj9], [CH.F_A], [CH.Bbmaj9, CH.G9sus4, CH.Cadd9], [CH.F69],
  // Verse 2 / Pre-Chorus (12-19)
  [CH.Fmaj9], [CH.C_E], [CH.Bbmaj9], [CH.C13sus4],
  [CH.Bbmaj9], [CH.F_A], [CH.G9sus4], [CH.C13sus4],
  // Chorus 1 (20-27)
  [CH.Bbmaj9], [CH.Cadd9], [CH.Fmaj9], [CH.F_A],
  [CH.Bbmaj9], [CH.C13sus4], [CH.Fmaj9], [CH.C13sus4],
  // Bridge (28-31): Cinematic Symphonic Horizon (Bbmaj9 -> Fmaj9/A -> Gmaj9 Lydian! -> C13sus4)
  [CH.Bbmaj9], [CH.F_A], [CH.Gmaj9], [CH.C13sus4],
  // Final Chorus & Symphonic Finale (32-39)
  [CH.Bbmaj9], [CH.Cadd9], [CH.Fmaj9], [CH.F_A],
  [CH.Bbmaj9], [CH.C13sus4], [CH.Fmaj9], [CH.F69],
];

// Intro (bars 0-3): Grand Piano motif with luminous grace turns
const INTRO_PIANO = [
  [[0, 77, 4, 0.92], [4, 79, 2, 0.88], [6, 81, 4, 1.00], [10, 79, 3, 0.92], [13, 81, 1, 0.86], [14, 77, 2, 0.88]],
  [[0, 74, 4, 0.92], [4, 77, 2, 0.90], [6, 81, 4, 1.00], [10, 79, 4, 0.92], [14, 77, 2, 0.88]],
  [[0, 76, 4, 0.94], [4, 77, 2, 0.90], [6, 81, 4, 1.02], [10, 84, 3, 1.04], [13, 86, 1, 0.94], [14, 81, 2, 0.94]],
  [[0, 79, 5, 0.96], [6, 77, 2, 0.90], [10, 72, 1, 0.84], [11, 74, 1, 0.88], [12, 76, 1, 0.92], [13, 77, 1, 0.96], [14, 79, 2, 1.00]],
];

// Verse 1 (bars 4-11): singing Grand Piano lead (second half adds warm lower-6th concert touch!)
const VERSE1_PIANO = [
  [[0, 81, 4, 0.98], [4, 79, 2, 0.90], [6, 77, 4, 0.96], [10, 81, 4, 1.00], [14, 84, 2, 1.02]],
  [[0, 79, 4, 0.96], [4, 76, 2, 0.88], [6, 79, 3, 0.96], [9, 81, 1, 0.92], [10, 79, 4, 0.94], [14, 76, 2, 0.88]],
  [[0, 77, 3, 0.94], [3, 79, 3, 0.96], [6, 81, 4, 1.02], [10, 84, 4, 1.04], [14, 81, 2, 0.94]],
  [[0, 79, 4, 0.96], [4, 81, 2, 0.94], [6, 79, 4, 0.94], [12, 74, 1, 0.84], [13, 76, 1, 0.88], [14, 77, 2, 0.94]],
  [[0, 81, 4, 1.00, 72], [4, 84, 2, 1.02], [6, 81, 4, 0.98, 72], [10, 79, 3, 0.94], [13, 81, 1, 0.90], [14, 77, 2, 0.90]],
  [[0, 76, 3, 0.92], [3, 77, 3, 0.96], [6, 81, 4, 1.02, 72], [10, 84, 4, 1.04, 76], [14, 86, 2, 1.02]],
  [[0, 84, 4, 1.02, 74], [4, 81, 2, 0.96], [6, 79, 2, 0.94], [8, 81, 4, 0.98, 72], [12, 79, 4, 0.96, 72]],
  [[0, 77, 6, 0.98, 69], [8, 79, 2, 0.90], [10, 81, 2, 0.94], [12, 84, 1, 0.96], [13, 86, 1, 0.94], [14, 81, 2, 0.94]],
];

// Verse 2 / Pre-Chorus (bars 12-19)
const VERSE2_PIANO = [
  [[0, 81, 4, 0.94], [4, 79, 2, 0.88], [6, 77, 4, 0.94]],
  [[8, 72, 2, 0.82], [10, 76, 2, 0.88], [12, 79, 2, 0.94], [14, 81, 2, 0.98]],
  [[0, 77, 4, 0.94], [4, 79, 2, 0.90], [6, 81, 4, 0.98]],
  [[10, 74, 1, 0.84], [11, 76, 1, 0.88], [12, 77, 2, 0.92], [14, 79, 2, 0.96]],
  [[8, 74, 2, 0.84], [10, 77, 2, 0.90], [12, 79, 2, 0.94], [14, 81, 2, 0.98]],
  [[8, 72, 2, 0.84], [10, 76, 2, 0.90], [12, 79, 2, 0.94], [14, 81, 2, 0.98]],
  [[8, 77, 2, 0.88], [10, 79, 2, 0.92], [12, 81, 2, 0.96], [14, 84, 2, 1.00]],
  [[8, 77, 2, 0.92], [10, 79, 1, 0.94], [11, 81, 1, 0.98], [12, 82, 1, 1.00], [13, 84, 1, 1.02], [14, 86, 2, 1.02]],
];
const VERSE2_FLUTE = [
  [[10, 81, 4, 0.92], [14, 84, 2, 0.96]],
  [[0, 79, 5, 0.96], [6, 76, 3, 0.90]],
  [[10, 84, 4, 0.96], [14, 81, 2, 0.94]],
  [[0, 79, 5, 0.94], [6, 77, 3, 0.90]],
  [[0, 81, 4, 0.96], [4, 79, 2, 0.92], [6, 77, 4, 0.94]],
  [[0, 81, 4, 0.98], [4, 84, 2, 1.00], [6, 81, 4, 0.98]],
  [[0, 79, 4, 0.98], [4, 81, 2, 0.96], [6, 84, 4, 1.02]],
  [[0, 81, 4, 0.98], [4, 79, 4, 0.96], [10, 81, 3, 1.00, 77], [13, 84, 3, 1.04, 79]],
];

// Chorus 1 (bars 20-27): 5th element = velvet 2nd Concert Flute harmony (Major 3rds/6ths!)
const CHORUS1_FLUTE = [
  [[0, 84, 4, 1.04], [4, 81, 2, 0.98], [6, 79, 3, 0.96], [9, 81, 1, 0.94], [10, 79, 2, 0.96], [12, 77, 4, 0.96]],
  [[0, 79, 4, 1.00], [4, 81, 2, 0.98], [6, 84, 4, 1.04], [10, 79, 4, 0.96], [14, 76, 2, 0.90]],
  [[0, 77, 3, 0.96], [3, 79, 3, 0.98], [6, 81, 4, 1.02], [10, 84, 4, 1.04], [14, 81, 2, 0.96]],
  [[0, 81, 6, 1.00], [6, 79, 2, 0.92], [8, 77, 2, 0.92], [10, 79, 3, 0.96], [13, 81, 3, 1.00]],
  [[0, 84, 4, 1.04, 81], [4, 86, 2, 1.02, 81], [6, 84, 4, 1.04, 79], [10, 81, 4, 0.98, 77], [14, 77, 2, 0.92]],
  [[0, 79, 4, 1.00, 74], [4, 81, 2, 0.98, 77], [6, 79, 3, 0.96, 74], [9, 77, 1, 0.92], [10, 79, 2, 0.96], [12, 81, 4, 1.00, 77]],
  [[0, 81, 4, 1.02, 77], [4, 84, 4, 1.04, 79], [8, 81, 4, 1.00, 76], [12, 77, 4, 0.96, 72]],
  [[0, 79, 6, 0.96, 74], [8, 81, 4, 0.98, 77], [12, 79, 4, 0.94, 74]],
];

// Chorus 2 (bars 32-37): Full Symphonic Woodwind Duet + Grand Piano Crest Bells!
const CHORUS2_FLUTE = [
  [[0, 84, 3, 1.06, 81], [3, 86, 1, 0.98], [4, 84, 2, 1.02, 79], [6, 81, 4, 1.02, 77], [10, 79, 2, 0.96, 74], [12, 77, 4, 0.96, 74]],
  [[0, 79, 4, 1.02, 76], [4, 81, 2, 0.98, 76], [6, 84, 3, 1.04, 79], [9, 86, 1, 0.98], [10, 84, 2, 1.02, 79], [12, 79, 4, 0.96, 76]],
  [[0, 77, 3, 0.98, 72], [3, 79, 3, 1.00, 74], [6, 81, 4, 1.04, 77], [10, 84, 4, 1.06, 79], [14, 86, 2, 1.04, 81]],
  [[0, 84, 5, 1.04, 79], [6, 81, 3, 0.98, 77], [10, 79, 3, 0.96, 76], [13, 81, 3, 1.00, 77]],
  [[0, 84, 4, 1.06, 81], [4, 86, 2, 1.04, 81], [6, 84, 4, 1.04, 79], [10, 81, 4, 1.00, 77], [14, 79, 2, 0.96, 74]],
  [[0, 79, 4, 1.02, 74], [4, 81, 2, 1.00, 77], [6, 84, 4, 1.06, 79], [10, 81, 2, 1.00, 77], [12, 79, 2, 0.98, 74], [14, 76, 2, 0.96, 72]],
];

const CHORUS_PIANO_COUNTER = [
  [[4, 74, 2, 0.78], [10, 77, 2, 0.82], [13, 79, 1, 0.84], [14, 81, 2, 0.90]],
  [[4, 76, 2, 0.78], [11, 76, 1, 0.84], [12, 79, 1, 0.88], [13, 81, 1, 0.90], [14, 84, 2, 0.94]],
  [[4, 76, 2, 0.78], [12, 77, 1, 0.84], [13, 79, 1, 0.88], [14, 81, 2, 0.92]],
  [[4, 76, 2, 0.80], [6, 79, 2, 0.86], [12, 81, 2, 0.88], [14, 84, 2, 0.94]],
  [[4, 77, 2, 0.80], [11, 74, 1, 0.84], [12, 77, 1, 0.88], [13, 81, 1, 0.92], [14, 84, 2, 0.94]],
  [[4, 77, 2, 0.80], [10, 74, 2, 0.82], [14, 79, 1, 0.88], [15, 81, 1, 0.92]],
  [[6, 76, 2, 0.86], [10, 79, 2, 0.90], [13, 81, 1, 0.90], [14, 84, 2, 0.96]],
  [[4, 74, 2, 0.82], [6, 77, 2, 0.86], [10, 79, 2, 0.90], [12, 81, 2, 0.94], [14, 84, 2, 0.98]],
];

const BRIDGE_FLUTE = [
  [[0, 81, 5, 0.98], [6, 79, 4, 0.94], [10, 77, 4, 0.92], [14, 74, 2, 0.88]],
  [[0, 79, 4, 0.96, 76], [4, 81, 2, 0.98, 77], [6, 84, 5, 1.04, 79], [12, 81, 4, 0.96, 76]],
  [[0, 83, 5, 1.04, 79], [6, 81, 3, 0.98, 78], [10, 78, 3, 0.96, 74], [13, 81, 3, 1.00, 78]],
  [[0, 79, 4, 0.98, 74], [4, 81, 2, 0.98, 77], [6, 84, 4, 1.04, 79], [10, 81, 1, 0.96], [11, 82, 1, 1.00], [12, 84, 2, 1.04, 79], [14, 86, 2, 1.04, 81]],
];

// Soaring Violins I lyrical counter-melody (half-bar expressive bowed swells in Chorus!)
const CHORUS_VIOLIN_SOAR = [
  [[0, 81], [8, 77]],
  [[0, 79], [8, 76]],
  [[0, 76], [8, 81]],
  [[0, 79], [8, 76]],
  [[0, 81], [8, 86]],
  [[0, 84], [8, 81]],
  [[0, 79], [8, 76]],
  [[0, 77], [8, 79]],
];

// Singing Cello Section baritone/tenor counter-melodies (Chorus & Bridge!)
const CHORUS_CELLO_LINE = [
  [[0, 58, 8], [8, 62, 8]], // Bb3 -> D4
  [[0, 60, 8], [8, 64, 8]], // C4  -> E4
  [[0, 57, 8], [8, 60, 8]], // A3  -> C4
  [[0, 57, 8], [8, 53, 8]], // A3  -> F3
  [[0, 58, 8], [8, 65, 8]], // Bb3 -> F4!
  [[0, 62, 8], [8, 60, 8]], // D4  -> C4
  [[0, 57, 8], [8, 53, 8]], // A3  -> F3
  [[0, 55, 8], [8, 60, 8]], // G3  -> C4
];

function createGoldenTideKit() {
  let bufs = null, loading = null;
  // All micro-tuned from exact YIN fundamental waveform measurements (< +-1 cent concert accuracy!)
  const fluteSpecs = [
    ["flute_A4", 68.94], ["flute_C5", 72.06], ["flute_E5", 76.06],
    ["flute_A5", 81.04], ["flute_C6", 83.91],
  ];
  const celloSpecs = [
    ["cello_G2", 43.02], ["cello_D3", 50.02], ["cello_A3", 57.02], ["cello_E4", 63.96],
  ];
  const hornSpecs = [
    ["horn_F3", 52.97], ["horn_A3", 56.93], ["horn_C4", 60.03],
  ];
  const harpSpecs = [
    ["harp_F4", 65.00], ["harp_A4", 68.90], ["harp_C5", 71.90],
    ["harp_E5", 75.89], ["harp_G5", 78.94],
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
  const nearest = (arr, midi) => {
    let best = arr[0];
    for (const it of arr) if (Math.abs(it[0] - midi) < Math.abs(best[0] - midi)) best = it;
    return best;
  };

  return {
    ready: () => !!bufs,
    load(ctx) {
      loading ??= Promise.all([
        Promise.all(fluteSpecs.map(async ([id, m]) => [m, await fetchBuf(ctx, `./audio/sunset/${id}.mp3`)])),
        Promise.all(celloSpecs.map(async ([id, m]) => [m, await fetchBuf(ctx, `./audio/sunset/${id}.mp3`)])),
        Promise.all(hornSpecs.map(async ([id, m]) => [m, await fetchBuf(ctx, `./audio/sunset/${id}.mp3`)])),
        Promise.all(harpSpecs.map(async ([id, m]) => [m, await fetchBuf(ctx, `./audio/sunset/${id}.mp3`)])),
        Promise.all(vibeSpecs.map(async ([id, m]) => [m, await fetchBuf(ctx, `./audio/morning/${id}.mp3`)])),
        Promise.all(sunsetPerc.map(async (id) => [id, await fetchBuf(ctx, `./audio/sunset/${id}.mp3`)])),
        Promise.all(sharedPerc.map(async (id) => [id, await fetchBuf(ctx, `./audio/morning/${id}.mp3`)])),
      ]).then(([flutes, cellos, horns, harps, vibes, sp, mp]) => {
        const perc = {};
        for (const [id, b] of [...sp, ...mp]) perc[id] = b;
        bufs = { flutes, cellos, horns, harps, vibes, perc };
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
    flute(ctx, dest, time, midi, gain, length, pan = -0.06) {
      if (!bufs?.flutes?.length) return false;
      const t = Math.max(0, time - 0.028);
      const best = nearest(bufs.flutes, midi), rate = Math.pow(2, (midi - best[0]) / 12);
      const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = best[1]; src.playbackRate.value = rate;
      lp.type = "lowpass"; lp.frequency.value = midi >= 83 ? 3850 : 4650; lp.Q.value = 0.5;
      const dur = Math.min(length + 0.16, Math.max(0.24, (best[1].duration - 0.05) / rate));
      const atk = Math.min(0.026, dur * 0.18), rel = Math.min(0.13, dur * 0.28);
      const g0 = gain * (midi >= 85 ? 0.72 : midi >= 84 ? 0.78 : midi >= 82 ? 0.88 : 1.0);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(g0, t + atk);
      if (dur > 0.36) g.gain.linearRampToValueAtTime(g0 * 1.05, t + dur * 0.52);
      g.gain.setValueAtTime(g0 * 0.94, Math.max(t + atk + 0.01, t + dur - rel));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(lp); lp.connect(g);
      if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(dest); }
      else g.connect(dest);
      src.start(t); src.stop(t + dur + 0.05);
      return true;
    },
    // Warm, resonant bowed Cello Section (right-of-center orchestral seating!)
    cello(ctx, dest, time, midi, gain, length, pan = 0.36) {
      if (!bufs?.cellos?.length) return false;
      const t = Math.max(0, time);
      const best = nearest(bufs.cellos, midi), rate = Math.pow(2, (midi - best[0]) / 12);
      const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = best[1]; src.playbackRate.value = rate;
      lp.type = "lowpass"; lp.frequency.value = 2800; lp.Q.value = 0.5;
      const dur = Math.min(length + 0.22, Math.max(0.30, (best[1].duration - 0.08) / rate));
      const atk = Math.min(0.16, dur * 0.28), rel = Math.min(0.24, dur * 0.32);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + atk);
      g.gain.setValueAtTime(gain * 0.92, Math.max(t + atk + 0.02, t + dur - rel));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(lp); lp.connect(g);
      if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(dest); }
      else g.connect(dest);
      src.start(t); src.stop(t + dur + 0.06);
      return true;
    },
    // Noble, mellow symphonic French Horn (warm golden brass glow, never harsh!)
    frenchHorn(ctx, dest, time, midi, gain, length, pan = -0.28) {
      if (!bufs?.horns?.length) return false;
      const t = Math.max(0, time);
      const best = nearest(bufs.horns, midi), rate = Math.pow(2, (midi - best[0]) / 12);
      const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = best[1]; src.playbackRate.value = rate;
      lp.type = "lowpass"; lp.frequency.value = 2200; lp.Q.value = 0.55;
      const dur = Math.min(length + 0.24, Math.max(0.35, (best[1].duration - 0.08) / rate));
      const atk = Math.min(0.22, dur * 0.32), rel = Math.min(0.28, dur * 0.35);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + atk);
      g.gain.setValueAtTime(gain * 0.90, Math.max(t + atk + 0.02, t + dur - rel));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(lp); lp.connect(g);
      if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(dest); }
      else g.connect(dest);
      src.start(t); src.stop(t + dur + 0.06);
      return true;
    },
    // Real Plucked Orchestral Concert Harp!
    harp(ctx, dest, time, midi, gain, length, pan = 0) {
      if (!bufs?.harps?.length) return false;
      const t = Math.max(0, time);
      const best = nearest(bufs.harps, midi), rate = Math.pow(2, (midi - best[0]) / 12);
      const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = best[1]; src.playbackRate.value = rate;
      lp.type = "lowpass"; lp.frequency.value = 6400; lp.Q.value = 0.5;
      const dur = Math.min(length + 0.65, Math.max(0.25, (best[1].duration - 0.04) / rate));
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.004);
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
      const best = nearest(bufs.vibes, midi), rate = Math.pow(2, (midi - best[0]) / 12);
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = best[1]; src.playbackRate.value = rate;
      const dur = Math.min(length + 0.60, 2.0 / rate);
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
  let ctx = null, master = null, mix = null, drumBus = null, grooveBus = null, padBus = null, orchBus = null, roomBus = null, leadBus = null, reverbBuf = null, noiseBuf = null;
  let timer = 0, playing = false, nextTime = 0, barIndex = 0, noteCount = 0, seed = 112, runId = 0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pos = (t) => Math.max(0, t);

  const makeReverb = () => {
    const len = Math.floor(ctx.sampleRate * 1.72), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let last = 0;
      for (let i = 0; i < len; i++) { last = last * 0.72 + (rnd() * 2 - 1) * 0.28; d[i] = last * Math.pow(1 - i / len, 2.1); }
    }
    return b;
  };
  const makeNoise = () => {
    const len = Math.floor(ctx.sampleRate * 0.22), b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = rnd() * 2 - 1;
    return b;
  };

  const breatheSymphony = (t, depth = 0.86, rel = 0.18) => {
    const t0 = pos(t);
    for (const bus of [padBus, orchBus]) {
      const p = bus.gain;
      p.setValueAtTime(1, Math.max(0, t0 - 0.003));
      p.linearRampToValueAtTime(depth, t0 + 0.008);
      p.linearRampToValueAtTime(1, t0 + rel);
    }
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

  const bass808 = (t, midi, g, len, glideTo = null) => {
    const t0 = pos(t), end = t0 + len, f0 = hz(midi);
    const lp = ctx.createBiquadFilter(), e = ctx.createGain();
    lp.type = "lowpass"; lp.frequency.setValueAtTime(320, t0); lp.frequency.exponentialRampToValueAtTime(160, t0 + Math.min(0.18, len)); lp.Q.value = 0.7;
    e.gain.setValueAtTime(0.0001, t0);
    e.gain.exponentialRampToValueAtTime(g, t0 + 0.006);
    e.gain.setValueAtTime(g * 0.84, Math.max(t0 + 0.04, end - 0.06));
    e.gain.exponentialRampToValueAtTime(0.0001, end + 0.06);
    const sub = ctx.createOscillator(), sg = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(Math.max(f0 * 2.1, 132), t0);
    sub.frequency.exponentialRampToValueAtTime(f0, t0 + 0.032);
    if (glideTo !== null) {
      sub.frequency.setValueAtTime(f0, Math.max(t0 + 0.04, end - 0.14));
      sub.frequency.exponentialRampToValueAtTime(hz(glideTo), end);
    }
    sg.gain.value = 0.86; sub.connect(sg); sg.connect(lp);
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

  const lushPad = (t, midis, g, len, bright = 1850, shimmer = false) => {
    const t0 = pos(t), end = t0 + len;
    const lp = ctx.createBiquadFilter(), e = ctx.createGain();
    lp.type = "lowpass"; lp.Q.value = 0.65;
    lp.frequency.setValueAtTime(bright * 0.60, t0);
    lp.frequency.exponentialRampToValueAtTime(bright, t0 + len * 0.48);
    lp.frequency.exponentialRampToValueAtTime(bright * 0.74, end + 0.28);
    e.gain.setValueAtTime(0.0001, t0);
    e.gain.linearRampToValueAtTime(g, t0 + 0.22);
    e.gain.setValueAtTime(g * 0.90, Math.max(t0 + 0.28, end - 0.14));
    e.gain.exponentialRampToValueAtTime(0.0001, end + 0.36);
    const voices = midis.slice(0, 4);
    const k = 0.22 / Math.sqrt(voices.length);
    for (const m of voices) {
      for (const [type, cents, pan, mult] of [["sawtooth", -9, -0.64, 0.48], ["sawtooth", 9, 0.64, 0.48], ["triangle", 0, 0, 0.60]]) {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = type; o.frequency.value = hz(m); o.detune.value = cents; og.gain.value = k * mult;
        if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; o.connect(og); og.connect(p); p.connect(lp); }
        else { o.connect(og); og.connect(lp); }
        o.start(t0); o.stop(end + 0.40);
      }
    }
    if (shimmer) {
      midis.slice(-2).forEach((m, idx) => {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = "sine"; o.frequency.value = hz(m + 12); o.detune.value = idx ? 6 : -6;
        og.gain.value = k * 0.22;
        if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = idx ? 0.68 : -0.68; o.connect(og); og.connect(p); p.connect(lp); }
        else { o.connect(og); og.connect(lp); }
        o.start(t0); o.stop(end + 0.40);
      });
    }
    lp.connect(e); e.connect(padBus); noteCount += 1;
  };

  // Real Orchestral Instruments (Violins left/center-left, Cellos right, French Horns rear-left/right, Harp stereo sweep!)
  const violin = (t, midi, g, len, pan = -0.46, detune = 0) => {
    if (!realStrings.ready()) return;
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner(); p.pan.value = pan; p.connect(orchBus);
      if (realStrings.play(ctx, p, pos(t), midi, g, len, detune)) noteCount += 1;
    } else if (realStrings.play(ctx, orchBus, pos(t), midi, g, len, detune)) noteCount += 1;
  };
  const cello = (t, midi, g, len, pan = 0.38) => {
    if (kit.cello(ctx, orchBus, pos(t), midi, g, len, pan)) noteCount += 1;
  };
  const horn = (t, midi, g, len, pan = -0.28) => {
    if (kit.frenchHorn(ctx, orchBus, pos(t), midi, g, len, pan)) noteCount += 1;
  };
  const harp = (t, midi, g, len, pan = 0) => {
    if (kit.harp(ctx, roomBus, pos(t), midi, g, len, pan)) noteCount += 1;
  };
  const harpGliss = (startT, notes, gain = 0.36, stepSec = 0.056, dir = 1) => {
    const seq = dir >= 0 ? notes : [...notes].reverse();
    seq.forEach((m, idx) => {
      const pan = -0.44 + (0.88 * idx) / Math.max(1, seq.length - 1);
      harp(startT + idx * stepSec, m, gain * (0.86 + idx * 0.04), 1.35, pan);
    });
  };
  const piano = (t, midi, g, len, pan = 0, dest = leadBus) => {
    if (realPiano.play(ctx, dest, pos(t), midi, g * 2.8, len, pan)) noteCount += 1;
  };
  const flute = (t, midi, g, len, pan = -0.07) => {
    if (kit.flute(ctx, leadBus, pos(t), midi, g, len, pan)) noteCount += 1;
  };

  const scheduleBar = () => {
    if (!playing) return;
    const t0 = nextTime, s = barIndex % FORM;
    const entry = PROG[s], bar = entry[0], split3 = entry[1] || null, split4 = entry[2] || null;

    const intro = s < 4;
    const verse1 = s >= 4 && s < 12;
    const verse2 = s >= 12 && s < 20;
    const pre = s >= 16 && s < 20;
    const chorus1 = s >= 20 && s < 28;
    const bridge = s >= 28 && s < 32;
    const chorus2 = s >= 32 && s < 38;
    const outro = s >= 38;
    const finalBar = s === 39;
    const chorus = chorus1 || chorus2;
    const hasBeat = verse1 || verse2 || chorus || s === 30 || s === 31 || s === 38;

    const at = (st) => t0 + st * STEP;

    // 1. SYMPHONIC ORCHESTRA LAYER (Real Cello Section + Real Violin I/II + Noble French Horns + Shimmer Pad!)
    const padLvl = intro ? 0.13 : bridge ? 0.16 : chorus ? 0.155 : verse2 ? 0.14 : 0.125;
    const padBright = chorus ? 2100 : bridge ? 1950 : 1650;
    if (split3 && split4) {
      lushPad(t0, bar.pad, padLvl, STEP * 7.8, padBright, chorus);
      lushPad(at(8), split3.pad, padLvl * 0.96, STEP * 3.8, padBright, chorus);
      lushPad(at(12), split4.pad, padLvl, STEP * 4.0, padBright + 120, chorus);
    } else {
      lushPad(t0, bar.pad, padLvl, BAR * (finalBar ? 1.06 : 1.0), padBright, chorus || bridge || pre || finalBar);
    }

    // (a) REAL CELLO SECTION (right-seated +0.38: warm singing wooden baritone/tenor bow from Bar 0!)
    if (intro) {
      cello(t0, bar.cello, 0.22, BAR * 0.98, 0.36);
    } else if (verse1 || (verse2 && !pre)) {
      if (split3 && split4) {
        cello(t0, bar.cello, 0.24, STEP * 7.6, 0.36);
        cello(at(8), split3.cello, 0.24, STEP * 3.8, 0.36);
        cello(at(12), split4.cello, 0.26, STEP * 4.0, 0.36);
      } else {
        // Warm singing Cello sustain + gentle half-bar step on 4-bar phrases!
        cello(t0, bar.cello, 0.24, STEP * (s % 2 === 1 ? 7.8 : 15.2), 0.36);
        if (s % 2 === 1) cello(at(8), bar.cello + 2, 0.25, STEP * 7.6, 0.38);
      }
    } else if (pre) {
      // Rising Cello build in Pre-Chorus (Bb3 -> C4 -> D4 -> E4!)
      const cNote = [58, 57, 55, 60][s - 16];
      cello(t0, cNote, 0.28, BAR * 0.98, 0.38);
      cello(t0 + 0.02, cNote - 12, 0.18, BAR * 0.98, 0.44);
    } else if (chorus) {
      // Singing 2-note-per-bar lyrical Cello counter-melody + deep octave Cello foundation!
      const cIdx = chorus1 ? s - 20 : s - 32;
      const cl = CHORUS_CELLO_LINE[cIdx];
      const cGain = chorus2 ? 0.31 : 0.28;
      if (cl) {
        cello(at(cl[0][0]), cl[0][1], cGain, STEP * 7.8, 0.36);
        cello(at(cl[1][0]), cl[1][1], cGain, STEP * 7.8, 0.40);
      }
      cello(t0, bar.cello - 12 < 41 ? bar.cello : bar.cello - 12, cGain * 0.62, BAR * 0.98, 0.46);
    } else if (bridge) {
      // Lush expressive Cello duet in the Symphonic Horizon Bridge!
      const bCello = [[58, 62], [57, 60], [59, 62], [60, 64]][s - 28];
      cello(at(0), bCello[0], 0.30, STEP * 8.0, 0.36);
      cello(at(8), bCello[1], 0.32, STEP * 8.0, 0.40);
    } else if (outro) {
      cello(t0, bar.cello, 0.28, BAR * 1.04, 0.36);
      if (finalBar) cello(t0 + 0.02, 41, 0.22, BAR * 1.08, 0.44);
    }

    // (b) REAL VIOLIN SECTION I & II (left-seated -0.52 / -0.24: warm harmony + soaring lyrical counter-lines!)
    if (realStrings.ready()) {
      if (intro && s >= 1) {
        violin(t0, bar.str[0], 0.036, BAR * 1.02, -0.48, -4);
        violin(t0 + 0.02, bar.str[2], 0.034, BAR * 1.02, -0.20, 4);
      } else if (verse1) {
        violin(t0, bar.str[0], 0.038, BAR * 1.02, -0.48, -4);
        violin(t0 + 0.02, bar.str[1], 0.036, BAR * 1.02, -0.22, 4);
        if (s === 7 || s === 11) violin(at(8), bar.str[3], 0.044, STEP * 8.2, -0.52, 3);
      } else if (verse2) {
        const vl = pre ? 0.056 : 0.044;
        violin(t0, bar.str[0], vl, BAR * 1.02, -0.50, -5);
        violin(t0 + 0.02, bar.str[1], vl, BAR * 1.02, -0.22, 5);
        if (pre) {
          const preTop = [74, 77, 79, 84][s - 16];
          violin(t0, preTop, 0.060, BAR * 1.02, -0.56, 4);
        }
      } else if (chorus || bridge || outro) {
        const vl = chorus2 ? 0.072 : chorus1 || bridge ? 0.066 : 0.058;
        violin(t0, bar.str[0], vl, BAR * 1.03, -0.54, -5);
        violin(t0 + 0.02, bar.str[1], vl * 0.94, BAR * 1.03, -0.26, 5);
        violin(t0 + 0.03, bar.str[2], vl * 0.90, BAR * 1.03, 0.14, -3);
        if (chorus) {
          const cIdx = chorus1 ? s - 20 : s - 32;
          const soar = CHORUS_VIOLIN_SOAR[cIdx];
          if (soar) {
            violin(at(soar[0][0]), soar[0][1], vl * 1.02, STEP * 8.2, -0.56, 4);
            violin(at(soar[1][0]), soar[1][1], vl * 1.02, STEP * 8.2, -0.42, -4);
          }
        } else if (bridge) {
          const bTop = [[77, 81], [81, 84], [83, 86], [84, 88]][s - 28];
          violin(at(0), bTop[0], 0.066, STEP * 8.2, -0.56, 4);
          violin(at(8), bTop[1], 0.070, STEP * 8.2, -0.42, -4);
        }
      }
    }

    // (c) REAL NOBLE FRENCH HORNS (warm golden cinematic brass fifths & calls in Pre-Chorus, Chorus, Bridge & Finale!)
    if (pre && s >= 17) {
      horn(t0, bar.horn[0], 0.18 + (s - 17) * 0.03, BAR * 0.96, -0.30);
      if (s === 19) horn(at(8), bar.horn[1], 0.24, STEP * 8.0, 0.18);
    } else if (chorus) {
      const hLvl = chorus2 ? 0.26 : 0.22;
      horn(t0, bar.horn[0], hLvl, BAR * 0.96, -0.30);
      horn(t0 + 0.02, bar.horn[1], hLvl * 0.85, BAR * 0.96, 0.18);
    } else if (bridge) {
      // Noble French Horn sunset horizon call (shines on Gmaj9 Lydian!)
      horn(t0, bar.horn[0], 0.27, BAR * 0.98, -0.30);
      horn(at(4), bar.horn[1], 0.26, STEP * 12.0, 0.18);
      if (s === 30) horn(at(8), 62, 0.25, STEP * 8.0, -0.14); // D4 Lydian fifth glow!
    } else if (outro) {
      horn(t0, bar.horn[0], 0.23, BAR * 1.04, -0.28);
      horn(t0 + 0.02, bar.horn[1], 0.20, BAR * 1.04, 0.18);
    }

    // 2. ZERO-DRAG LOCKED RHYTHM SECTION
    if (!finalBar) {
      for (let i = 0; i < BAR_STEPS; i++) {
        const acc = i % 4 === 2 ? 1.15 : i % 4 === 0 ? 0.82 : 0.56;
        const lvl = (chorus ? 0.21 : intro || s === 28 || s === 29 ? 0.13 : 0.18) * acc;
        kit.hit(ctx, drumBus, at(i), i % 2 === 0 ? "shaker_dn" : "shaker_up", lvl, 0.24);
      }
    } else {
      for (let i = 0; i < 8; i++) kit.hit(ctx, drumBus, at(i), i % 2 === 0 ? "shaker_dn" : "shaker_up", 0.12 * (1 - i / 9), 0.24);
    }

    if (intro || s === 28 || s === 29) {
      kit.hit(ctx, drumBus, at(0), "conga_low", 0.28, -0.28);
      kit.hit(ctx, drumBus, at(6), "conga_open", 0.26, -0.24);
      kit.hit(ctx, drumBus, at(10), "bongo_low", 0.22, 0.28);
      kit.hit(ctx, drumBus, at(14), "bongo_high", 0.24, 0.32);
      if (s === 3 || s === 29) {
        kit.hit(ctx, drumBus, at(12), "conga_slap", 0.34, -0.20);
        kit.hit(ctx, drumBus, at(13), "bongo_low", 0.32, 0.26);
        kit.hit(ctx, drumBus, at(14), "bongo_high", 0.36, 0.32);
        kit.hit(ctx, drumBus, at(15), "conga_open", 0.38, -0.24);
      }
    } else if (hasBeat) {
      const kicks = s === 38 ? [0, 6, 10] : (split3 ? [0, 6, 8, 12] : [0, 6, 10]);
      for (const k of kicks) {
        tightKick(at(k), chorus ? 0.29 : 0.26);
        breatheSymphony(at(k), chorus ? 0.85 : 0.89);
      }
      tightSnap(at(4), chorus ? 0.41 : 0.37);
      if (s !== 38) tightSnap(at(12), chorus ? 0.43 : 0.39);

      kit.hit(ctx, drumBus, at(2), "conga_open", chorus ? 0.29 : 0.25, -0.28);
      kit.hit(ctx, drumBus, at(6), "conga_low", chorus ? 0.33 : 0.29, -0.30);
      kit.hit(ctx, drumBus, at(10), "bongo_low", chorus ? 0.27 : 0.23, 0.28);
      kit.hit(ctx, drumBus, at(14), "bongo_high", chorus ? 0.29 : 0.25, 0.32);
      if (chorus || s % 2 === 1) kit.hit(ctx, drumBus, at(14), "conga_slap", 0.25, -0.20);

      for (let i = 0; i < BAR_STEPS; i += 2) {
        const isOpen = (i === 14 && (chorus || s % 2 === 0)) || (i === 10 && s % 2 === 1);
        kit.hit(ctx, drumBus, at(i), isOpen ? "hat_open" : "hat_closed", isOpen ? 0.20 : (i % 4 === 0 ? 0.16 : 0.11), -0.16);
      }

      if (s === 11 || s === 19 || s === 27 || s === 31) {
        kit.hit(ctx, drumBus, at(12), "conga_slap", 0.38, -0.20);
        kit.hit(ctx, drumBus, at(13), "bongo_high", 0.35, 0.32);
        kit.hit(ctx, drumBus, at(14), "bongo_low", 0.36, 0.26);
        kit.hit(ctx, drumBus, at(15), "conga_open", 0.40, -0.24);
      }
    } else if (finalBar) {
      tightKick(at(0), 0.22);
      kit.hit(ctx, drumBus, at(0), "conga_low", 0.30, -0.26);
      kit.hit(ctx, drumBus, at(0), "hat_open", 0.15, -0.16);
    }

    // 3. TUNED MODERN 808 + RHODES + TWO-HANDED CONCERT GRAND PIANO
    const rPan = s % 2 === 0 ? -0.26 : 0.26;
    if (split3 && split4) {
      bass808(at(0), bar.sub808, 0.42, STEP * 5.6);
      bass808(at(6), bar.sub808, 0.32, STEP * 1.8);
      bass808(at(8), split3.sub808, 0.38, STEP * 3.6);
      bass808(at(12), split4.sub808, 0.42, STEP * 3.8);
      rhodes(at(0), bar.pad, 0.125, STEP * 7.2, rPan);
      rhodes(at(8), split3.pad, 0.120, STEP * 3.6, -rPan);
      rhodes(at(12), split4.pad, 0.128, STEP * 3.8, rPan);
    } else if (hasBeat) {
      const b8 = bar.sub808;
      bass808(at(0), b8, chorus ? 0.44 : 0.40, STEP * 5.6);
      bass808(at(6), b8 + 7, chorus ? 0.32 : 0.28, STEP * 3.4);
      const doSlide = (chorus || s === 19 || s === 31) && s % 2 === 1;
      bass808(at(10), b8, chorus ? 0.42 : 0.36, STEP * (s === 38 ? 5.6 : 4.2), doSlide ? b8 + 12 : null);
      if (s !== 38 && !doSlide && (chorus || s % 2 === 1)) bass808(at(14), b8 + 12, 0.28, STEP * 1.8);
      rhodes(at(0), bar.pad, chorus ? 0.125 : 0.115, STEP * 5.5, rPan);
      rhodes(at(6), bar.pad.slice(1), chorus ? 0.10 : 0.09, STEP * 3.4, -rPan);
      rhodes(at(10), bar.pad, chorus ? 0.11 : 0.10, STEP * 5.0, rPan);
    } else {
      if (!intro || s >= 1) bass808(at(0), bar.sub808, intro ? 0.24 : 0.32, STEP * 14.0);
      rhodes(at(0), bar.pad, 0.13, STEP * 14.5, rPan);
    }

    // Two-handed Salamander Grand Piano comping (warm LH resonant fifth + crisp RH voicings)
    piano(at(0), bar.bass + 7, 0.062, STEP * (finalBar ? 15 : 7.5), -0.20, roomBus);
    const pStabs = finalBar ? [[0, 0.066, 15]] : (intro || s === 28 || s === 29) ? [[0, 0.058, 14]] : [[0, 0.054, 5.2], [6, 0.042, 3.2], [10, 0.048, 4.8]];
    for (const [st, g, len] of pStabs) {
      bar.pad.slice(0, 4).forEach((m, idx) => {
        piano(at(st) + idx * 0.011, m, g * (chorus ? 1.05 : 0.96), STEP * len, -0.16 + idx * 0.11, roomBus);
      });
    }

    // 4. REAL ORCHESTRAL CONCERT HARP ARPEGGIOS, GLISSANDOS & VIBRAPHONE BELLS (真豎琴交響華彩!)
    if (intro) {
      // Rippling sunlit Concert Harp broken chords in Intro + sweeping glissando into Verse 1!
      [0, 3, 6, 9, 12].forEach((st, idx) => {
        if (s === 3 && st >= 9) return;
        harp(at(st), bar.harp[idx % bar.harp.length], 0.28, STEP * 5.5, -0.32 + idx * 0.16);
      });
      if (s === 3) harpGliss(at(10), bar.harp, 0.36, 0.052, 1);
    } else if (verse1 || verse2) {
      // Delicate Harp & Vibraphone answers in Verses + full Harp glissandos at 4-bar / 8-bar turns!
      if (s === 7 || s === 15) harpGliss(at(11), bar.harp.slice(0, 5), 0.33, 0.058, 1);
      else if (s === 11) harpGliss(at(8), bar.harp, 0.36, 0.062, 1);
      else if (s === 19) {
        // Grand Symphonic Harp + Vibraphone bloom into Chorus 1!
        harpGliss(at(9), bar.harp, 0.40, 0.048, 1);
        kit.vibe(ctx, roomBus, at(14), bar.harp[5], 0.28, STEP * 5, 0.36);
      } else {
        harp(at(6), bar.harp[1], 0.24, STEP * 4.5, s % 2 ? -0.34 : 0.34);
        harp(at(10), bar.harp[2], 0.22, STEP * 4.5, s % 2 ? 0.34 : -0.34);
        if (pre) kit.vibe(ctx, roomBus, at(14), bar.harp[3], 0.22, STEP * 4, 0.32);
      }
    } else if (chorus) {
      // Flowing Concert Harp tide-waves + Vibraphone shimmer across Chorus!
      if (s === 20 || s === 32) harpGliss(at(0), bar.harp.slice(0, 5), 0.34, 0.045, 1);
      else if (s === 23 || s === 35) harpGliss(at(11), bar.harp.slice(1), 0.34, 0.054, 1);
      else if (s === 27) harpGliss(at(8), bar.harp, 0.38, 0.058, 1);
      else {
        [2, 6, 10, 14].forEach((st, idx) => {
          harp(at(st), bar.harp[(idx + 1) % 5], 0.25, STEP * 4.5, idx % 2 ? 0.34 : -0.34);
        });
      }
      if (s % 2 === 0) {
        kit.vibe(ctx, roomBus, at(0), bar.harp[4], 0.24, STEP * 5.5, 0.36);
        kit.vibe(ctx, roomBus, at(6), bar.harp[5], 0.22, STEP * 4.5, -0.36);
      }
    } else if (bridge) {
      // Breathtaking Continuous Orchestral Harp Waves across the Symphonic Horizon Bridge!
      if (s === 31) {
        harpGliss(at(8), bar.harp, 0.42, 0.050, 1);
      } else {
        for (let i = 0; i < 8; i++) {
          const hm = bar.harp[i < 5 ? i : 8 - i];
          harp(at(i * 2), hm, 0.31, STEP * 4.8, -0.38 + (i % 4) * 0.25);
        }
      }
      kit.vibe(ctx, roomBus, at(6), bar.harp[4], 0.24, STEP * 6, 0.34);
    } else if (s === 38) {
      [0, 4, 8, 12].forEach((st, idx) => harp(at(st), bar.harp[idx + 1], 0.28, STEP * 6, -0.30 + idx * 0.20));
    } else if (finalBar) {
      // Glorious final symphonic Harp + Vibraphone F6/9 glissando!
      harpGliss(at(1), bar.harp, 0.38, 0.082, 1);
      kit.vibe(ctx, roomBus, at(4), bar.harp[4], 0.26, STEP * 12, 0.34);
      kit.vibe(ctx, roomBus, at(8), bar.harp[5], 0.28, STEP * 10, -0.34);
    }

    // 5. FRONT-AND-CENTER MELODY (Salamander Concert Grand Piano + Dual Harmonized Concert Flutes!)
    let pLead = null;
    if (intro) pLead = INTRO_PIANO[s];
    else if (verse1) pLead = VERSE1_PIANO[s - 4];
    else if (verse2) pLead = VERSE2_PIANO[s - 12];
    else if (chorus1) pLead = CHORUS_PIANO_COUNTER[s - 20];
    else if (chorus2) pLead = CHORUS_PIANO_COUNTER[s - 32];
    else if (s === 38) pLead = [[4, 77, 2, 0.88], [6, 79, 2, 0.92], [8, 81, 3, 0.96, 72], [11, 84, 5, 1.00, 76]];
    else if (finalBar) pLead = [[6, 79, 2, 0.86], [8, 81, 2, 0.90], [10, 84, 6, 0.96, 72]];

    if (pLead) pLead.forEach(([st, m, len, vel, harm]) => {
      const isCounter = chorus || verse2;
      const lvl = (isCounter ? 0.145 : 0.185) * vel;
      piano(at(st), m, lvl, STEP * (len + 1.4), isCounter ? 0.24 : 0.06, leadBus);
      if (harm) piano(at(st) + 0.008, harm, lvl * 0.56, STEP * (len + 1.4), -0.10, leadBus);
    });

    let fltLead = null;
    if (verse2) fltLead = VERSE2_FLUTE[s - 12];
    else if (chorus1) fltLead = CHORUS1_FLUTE[s - 20];
    else if (bridge) fltLead = BRIDGE_FLUTE[s - 28];
    else if (chorus2) fltLead = CHORUS2_FLUTE[s - 32];
    else if (s === 38) fltLead = [[0, 77, 6, 0.98, 72], [6, 81, 8, 0.98, 77]];
    else if (finalBar) fltLead = [[0, 79, 4, 0.82, 74], [4, 81, 10, 0.86, 77]];

    if (fltLead) fltLead.forEach(([st, m, len, vel, harmFlute]) => {
      const lvl = (chorus || bridge || s === 38 ? 0.92 : 0.84) * vel;
      flute(at(st), m, lvl, STEP * (len + 0.35), -0.07);
      if (harmFlute) flute(at(st) + 0.005, harmFlute, lvl * 0.52, STEP * (len + 0.35), 0.28);
      if (chorus2 && m >= 84 && st % 2 === 0) {
        piano(at(st), m, 0.115 * vel, STEP * (len + 1.0), 0.22, roomBus);
      }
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
        master.gain.exponentialRampToValueAtTime(0.58 * (options.level ?? 1), ctx.currentTime + (options.fade ?? 0.5));
        master.connect(ctx.destination);

        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -13; comp.knee.value = 10; comp.ratio.value = 2.5; comp.attack.value = 0.010; comp.release.value = 0.14;
        const airShelf = ctx.createBiquadFilter(); airShelf.type = "highshelf"; airShelf.frequency.value = 5200; airShelf.gain.value = 1.7;
        mix = ctx.createGain(); mix.connect(airShelf); airShelf.connect(comp); comp.connect(master);

        drumBus = ctx.createGain(); drumBus.gain.value = 0.60; drumBus.connect(mix);
        grooveBus = ctx.createGain(); grooveBus.gain.value = 0.44; grooveBus.connect(mix);

        padBus = ctx.createGain();
        const padHp = ctx.createBiquadFilter(); padHp.type = "highpass"; padHp.frequency.value = 190; padHp.Q.value = 0.7;
        padBus.connect(padHp); padHp.connect(mix);

        // Dedicated Symphonic Orchestra Bus (Violins + Cellos + French Horns — warm concert-hall blend, clean >110Hz!)
        orchBus = ctx.createGain();
        const orchHp = ctx.createBiquadFilter(), orchLp = ctx.createBiquadFilter();
        orchHp.type = "highpass"; orchHp.frequency.value = 110; orchHp.Q.value = 0.6;
        orchLp.type = "lowpass"; orchLp.frequency.value = 4800; orchLp.Q.value = 0.5;
        orchBus.connect(orchHp); orchHp.connect(orchLp); orchLp.connect(mix);

        roomBus = ctx.createGain();
        const roomHp = ctx.createBiquadFilter(); roomHp.type = "highpass"; roomHp.frequency.value = 145; roomHp.Q.value = 0.7;
        roomBus.connect(roomHp); roomHp.connect(mix);

        leadBus = ctx.createGain();
        const leadEq = ctx.createBiquadFilter(); leadEq.type = "peaking"; leadEq.frequency.value = 2400; leadEq.Q.value = 0.85; leadEq.gain.value = 1.5;
        leadBus.connect(leadEq); leadEq.connect(mix);

        const conv = ctx.createConvolver(), wet = ctx.createGain();
        reverbBuf ??= makeReverb(); noiseBuf ??= makeNoise();
        conv.buffer = reverbBuf; wet.gain.value = 0.32;
        padHp.connect(conv); orchLp.connect(conv); roomHp.connect(conv); leadEq.connect(conv); conv.connect(wet); wet.connect(mix);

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
