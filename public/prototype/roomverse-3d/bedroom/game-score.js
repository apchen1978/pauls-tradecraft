// "Late-Night Game" (夜戰), Room 02's game-night piece and track 11 of the Music Lounge (Paul 2026-11-28: a new, intense, EDM-flavoured loop for gaming;
// Paul 2026-12-01: upgraded to 48 bars with real Salamander Grand Piano + VSCO 2 CE violin lead, stereo lush pad, and heavy 808 sub-bass; ?take=classic preserves the original 32-bar synth loop).
//   140 BPM, E minor, 48 bars (about 82 s), loops: bars 0-3 intro, 4-7 build 1, 8-15 drop A, 16-19 breakdown (legato piano+strings, lush pad, 808), 20-23 build 2,
//   24-31 drop B, 32-35 half-time bridge (Cmaj7-D6-G-B7sus4/B7), 36-43 final grand reprise (with E6 peak on bar 40), 44-47 taper outro sweeping smoothly into bar 0.
//   The pulse is a side-chain: every kick ducks the bass, the chords and the arpeggio and they swell back. Piano/strings samples load in the background without blocking bar 0 and fall back to synth if unavailable.
import { createPiano } from "../piano.js?v=auto"; // Salamander Grand Piano (CC BY 3.0), already in repo
import { createStrings } from "../strings.js?v=auto"; // VSCO 2 CE violin section (CC0 1.0), already in repo

const realPiano = createPiano(), realStrings = createStrings();
const TAKE = typeof location !== "undefined" ? new URLSearchParams(location.search).get("take") : null;
const CLASSIC = TAKE === "classic";
const DROP_B_V2 = !CLASSIC && TAKE === "v2-dropb";
const S48 = !CLASSIC && !DROP_B_V2; // default: 48-bar Piano+Strings + lushPad + heavy 808 (audition S48v2)
const BPM = 140, STEP = 60 / BPM / 4, BAR_STEPS = 16, FORM = S48 ? 48 : 32;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const LEAD_MODE = (() => { try { const v = new URLSearchParams(location.search).get("lead"); return ["sax", "synth", "both"].includes(v) ? v : "both"; } catch { return "both"; } })(); // QA: ?lead=sax|synth|both

// One chord a bar. Bars 0-3 of each eight: Em C G D; bars 4-7: Em C D B (the B major leans back into Em).
const CHORDS = [
  { bass: 40, tones: [64, 67, 71] }, { bass: 36, tones: [60, 64, 67] }, { bass: 43, tones: [62, 67, 71] }, { bass: 38, tones: [62, 66, 69] },
  { bass: 40, tones: [64, 67, 71] }, { bass: 36, tones: [60, 64, 67] }, { bass: 38, tones: [62, 66, 69] }, { bass: 35, tones: [63, 66, 71] },
];
// The hook, [step, midi, length in steps] per bar of the eight. Every note is a chord tone of its bar (Paul 2026-11-28: the bright synth lead felt a little off the chords, so no passing notes now).
const HOOK = [
  [[0, 83, 3], [3, 79, 1], [4, 76, 4], [10, 79, 3], [13, 83, 3]],        // Em: B G E . G B
  [[0, 79, 3], [3, 76, 1], [4, 72, 4], [10, 76, 3], [13, 79, 3]],        // C: G E C . E G
  [[0, 74, 3], [3, 79, 1], [4, 83, 4], [10, 79, 3], [13, 74, 3]],        // G: D G B . G D
  [[0, 78, 3], [3, 81, 1], [4, 86, 4], [10, 81, 3], [13, 78, 3]],        // D: F# A D . A F#
  [[0, 83, 4], [4, 79, 2], [6, 76, 2], [8, 79, 4], [12, 83, 4]],         // Em: B G E G B, the answer
  [[0, 84, 4], [4, 79, 2], [6, 76, 2], [8, 72, 4], [12, 76, 4]],         // C: C6 G E C E
  [[0, 86, 4], [4, 81, 2], [6, 78, 2], [8, 74, 4], [12, 78, 4]],         // D: D6 A F# D F#
  [[0, 83, 4], [4, 78, 4], [8, 75, 4], [12, 71, 4]],                     // B: B F# D# B, down onto the chord and round to the start
];
// Opt-in Drop B counter-line (?take=v2-dropb only; HOOK above is untouched).
const DROP_B_COUNTER = {
  24: [[8, 71, 1, "sax"], [9, 76, 1, "sax"]],
  25: [[8, 72, 1, "sax"], [9, 76, 1, "sax"]],
  26: [[8, 74, 1, "sax"], [9, 79, 1, "sax"]],
  27: [[8, 78, 1, "sax"], [9, 81, 1, "sax"], [14, 81, 2, "sax"]],
  28: [[6, 67, 2, "sax"], [8, 71, 4, "sax"], [12, 88, 4, "synth"]],
  29: [[6, 67, 2, "sax"], [8, 64, 2, "sax"], [10, 67, 2, "sax"]],
  30: [[6, 69, 2, "sax"], [8, 66, 2, "sax"], [10, 69, 2, "sax"]],
  31: [[6, 71, 2, "sax"], [8, 66, 4, "sax"], [12, 66, 4, "sax"]],
};
// Flowing legato breakdown melody (bars 16-19, 3 connected notes spanning all 16 steps).
const BRK_LEGATO = [
  [[0, 76, 6], [6, 79, 5], [11, 83, 6]],
  [[0, 79, 6], [6, 76, 5], [11, 72, 6]],
  [[0, 74, 6], [6, 79, 5], [11, 83, 6]],
  [[0, 81, 6], [6, 78, 5], [11, 74, 6]],
];
// 48-bar extension: half-time bridge (bars 32-35: Cmaj7-D6-G-B7sus4/B7) + taper outro (bars 46-47: D-B).
const EXT_BRIDGE = {
  32: { bass: 36, tones: [60, 64, 67, 71], cutoff: 2400, rise: 0, melody: [[0, 76, 4], [6, 79, 4], [12, 81, 4]] },          // Cmaj7: E5 G5 A5
  33: { bass: 38, tones: [62, 66, 69, 71], cutoff: 2400, rise: 0, melody: [[0, 81, 4], [6, 78, 4], [12, 74, 4]] },          // D6: A5 F#5 D5
  34: { bass: 43, tones: [62, 67, 71], cutoff: 2400, rise: 1.5, melody: [[0, 79, 4], [6, 83, 4], [12, 81, 4]] },            // G (pure triad): G5 B5 A5
  35: { bass: 35, tonesA: [64, 66, 69, 71], tonesB: [63, 66, 69, 71], melody: [[0, 76, 6], [8, 75, 6]] },                   // B7sus4 -> B7: E5 -> D#5
};
const EXT_OUTRO_MELODY = {
  46: [[0, 78, 4], [6, 81, 4], [12, 78, 4]], // D: F#5 A5 F#5 (0.75x)
  47: [[0, 75, 6], [8, 71, 6]],              // B: D#5 B4 (0.70x)
};

function createGameMusic() {
  let ctx = null, master = null, mix = null, toneBus = null, duck = null, leadBus = null, drumBus = null, sendNode = null, timer = 0, playing = false, nextTime = 0, barIndex = 0, noteCount = 0, seed = 11, gseed = 73, noise = null, reverbBuffer = null, runId = 0, level = 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grnd = () => (gseed = (gseed * 16807) % 2147483647) / 2147483647;
  const pos = (t) => Math.max(0, t);
  const noiseBuffer = () => noise ??= (() => { const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; return b; })();
  const reverb = () => { const length = Math.floor(ctx.sampleRate * 1.6), b = ctx.createBuffer(2, length, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let last = 0; for (let i = 0; i < length; i++) { last = last * 0.6 + (rnd() * 2 - 1) * 0.4; d[i] = last * Math.pow(1 - i / length, 2.4); } } return b; };
  const panned = (node, pan, bus) => { if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; node.connect(p); p.connect(bus); } else node.connect(bus); noteCount += 1; };

  // ---- drums (straight to the drum bus, so they are never ducked) ----
  const kick = (t, g) => {
    const o = ctx.createOscillator(), e = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
    e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + 0.003); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.27); o.connect(e); e.connect(drumBus); o.start(t); o.stop(t + 0.32);
    const n = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), ne = ctx.createGain(); n.buffer = noiseBuffer(); hp.type = "highpass"; hp.frequency.value = 2200; ne.gain.setValueAtTime(g * 0.28, t); ne.gain.exponentialRampToValueAtTime(0.0001, t + 0.018); n.connect(hp); hp.connect(ne); ne.connect(drumBus); n.start(t); n.stop(t + 0.03); noteCount += 1;
  };
  const clap = (t, g) => {
    for (const [d, k] of [[0, 1], [0.011, 0.8], [0.023, 0.9]]) { const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), e = ctx.createGain(); n.buffer = noiseBuffer(); bp.type = "bandpass"; bp.frequency.value = 1500; bp.Q.value = 0.9; e.gain.setValueAtTime(g * k, t + d); e.gain.exponentialRampToValueAtTime(0.0001, t + d + (d > 0.02 ? 0.16 : 0.03)); n.connect(bp); bp.connect(e); e.connect(drumBus); n.start(t + d); n.stop(t + d + 0.2); }
    noteCount += 1;
  };
  const hat = (t, g, open) => { const n = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), e = ctx.createGain(); n.buffer = noiseBuffer(); hp.type = "highpass"; hp.frequency.value = 7200; e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(0.0001, t + (open ? 0.2 : 0.04)); n.connect(hp); hp.connect(e); e.connect(drumBus); n.start(t); n.stop(t + 0.25); noteCount += 1; };
  const snare = (t, g) => {
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), e = ctx.createGain(); n.buffer = noiseBuffer(); bp.type = "bandpass"; bp.frequency.value = 2000; bp.Q.value = 0.7; e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.13); n.connect(bp); bp.connect(e); e.connect(drumBus); n.start(t); n.stop(t + 0.16);
    const o = ctx.createOscillator(), oe = ctx.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.08); oe.gain.setValueAtTime(g * 0.5, t); oe.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); o.connect(oe); oe.connect(drumBus); o.start(t); o.stop(t + 0.12); noteCount += 1;
  };
  const riser = (t, len, g) => { // a rising wash of noise with a sine climbing an octave and a half
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), e = ctx.createGain(); n.buffer = noiseBuffer(); n.loop = true; bp.type = "bandpass"; bp.Q.value = 1.1; bp.frequency.setValueAtTime(450, t); bp.frequency.exponentialRampToValueAtTime(9000, t + len);
    e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + len); e.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.05); n.connect(bp); bp.connect(e); e.connect(drumBus); n.start(t); n.stop(t + len + 0.1);
    const o = ctx.createOscillator(), oe = ctx.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(880, t + len); oe.gain.setValueAtTime(0.0001, t); oe.gain.exponentialRampToValueAtTime(g * 0.25, t + len); oe.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.05);
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600; o.connect(lp); lp.connect(oe); oe.connect(drumBus); o.start(t); o.stop(t + len + 0.1); noteCount += 1;
  };
  const downlifter = (t, len, g) => { const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), e = ctx.createGain(); n.buffer = noiseBuffer(); n.loop = true; bp.type = "bandpass"; bp.Q.value = 1.1; bp.frequency.setValueAtTime(8000, t); bp.frequency.exponentialRampToValueAtTime(300, t + len); e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(0.0001, t + len); n.connect(bp); bp.connect(e); e.connect(drumBus); n.start(t); n.stop(t + len + 0.05); noteCount += 1; };
  const impact = (t, g) => { // the light switching on at a drop: a burst of air and a deep sub that falls
    const n = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), e = ctx.createGain(); n.buffer = noiseBuffer(); hp.type = "highpass"; hp.frequency.value = 2600; e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 1.5); n.connect(hp); hp.connect(e); e.connect(drumBus); n.start(t); n.stop(t + 1.55);
    const o = ctx.createOscillator(), oe = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.9); oe.gain.setValueAtTime(g * 2.2, t); oe.gain.exponentialRampToValueAtTime(0.0001, t + 1.0); o.connect(oe); oe.connect(drumBus); o.start(t); o.stop(t + 1.05); noteCount += 1;
  };

  // ---- the side-chain: the tone bus dips on every kick and swells back ----
  const pump = (t, depth, release = 0.24) => { const p = duck.gain; p.setValueAtTime(1, Math.max(0, t - 0.002)); p.linearRampToValueAtTime(depth, t + 0.006); p.linearRampToValueAtTime(1, t + release); };

  // ---- tonal voices (through the ducked tone bus unless said otherwise) ----
  const bass = (t, midi, g, len, open = 700) => { // a saw and a sine an octave under, through a low-pass that opens on the attack
    const lp = ctx.createBiquadFilter(), e = ctx.createGain(), end = t + len; lp.type = "lowpass"; lp.Q.value = 3; lp.frequency.setValueAtTime(open, t); lp.frequency.exponentialRampToValueAtTime(180, t + Math.min(len, 0.16));
    e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + 0.008); e.gain.setValueAtTime(g, Math.max(t + 0.01, end - 0.03)); e.gain.exponentialRampToValueAtTime(0.0001, end + 0.02);
    const layers = S48 ? [["sawtooth", hz(midi), 0.92], ["sine", hz(midi), 0.88], ["square", hz(midi) / 2, 0.28]] : [["sawtooth", hz(midi), 0.85], ["sine", hz(midi), 0.55], ["square", hz(midi) / 2, 0.18]];
    for (const [type, f, k] of layers) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = f; og.gain.value = k; o.connect(og); og.connect(lp); o.start(t); o.stop(end + 0.05); }
    lp.connect(e); e.connect(toneBus); noteCount += 1;
  };
  const sub808 = (t, midi, g, len) => { // deep 808 sub-bass with pitch-drop punch and warm 2nd harmonic
    const t0 = pos(t), end = t0 + len, f0 = hz(midi);
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), o3 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), e = ctx.createGain(), g2 = ctx.createGain(), g3 = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(f0 * 2.8, t0); o.frequency.exponentialRampToValueAtTime(f0, t0 + 0.055);
    o2.type = "triangle"; o2.frequency.setValueAtTime(f0 * 2.8, t0); o2.frequency.exponentialRampToValueAtTime(f0, t0 + 0.055); g2.gain.value = 0.36;
    o3.type = "sine"; o3.frequency.value = f0 * 2; g3.gain.value = 0.22;
    lp.type = "lowpass"; lp.frequency.value = 280; lp.Q.value = 1.1;
    e.gain.setValueAtTime(0.0001, t0); e.gain.exponentialRampToValueAtTime(g * 1.45, t0 + 0.01); e.gain.setValueAtTime(g * 1.25, Math.max(t0 + 0.08, end - 0.08)); e.gain.exponentialRampToValueAtTime(0.0001, end + 0.1);
    o.connect(lp); o2.connect(g2); g2.connect(lp); o3.connect(g3); g3.connect(lp); lp.connect(e); e.connect(toneBus);
    o.start(t0); o.stop(end + 0.14); o2.start(t0); o2.stop(end + 0.14); o3.start(t0); o3.stop(end + 0.14); noteCount += 1;
  };
  const lushPad = (t, midis, g, len, bright = 1400) => { // wide stereo warm pad wrapping the lead
    const t0 = pos(t), end = t0 + len;
    const lp = ctx.createBiquadFilter(), e = ctx.createGain();
    lp.type = "lowpass"; lp.Q.value = 0.65;
    lp.frequency.setValueAtTime(bright * 0.55, t0); lp.frequency.exponentialRampToValueAtTime(bright, t0 + len * 0.5); lp.frequency.exponentialRampToValueAtTime(bright * 0.65, end + 0.25);
    e.gain.setValueAtTime(0.0001, t0); e.gain.exponentialRampToValueAtTime(g, t0 + 0.28); e.gain.setValueAtTime(g * 0.92, Math.max(t0 + 0.35, end - 0.15)); e.gain.exponentialRampToValueAtTime(0.0001, end + 0.35);
    const k = 0.28 / Math.sqrt(midis.length);
    for (const m of midis) {
      for (const [type, cents, oct, pan] of [["sawtooth", -10, 0, -0.55], ["sawtooth", 10, 0, 0.55], ["triangle", 0, -12, 0]]) {
        const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = hz(m + oct); o.detune.value = cents; og.gain.value = type === "triangle" ? k * 0.9 : k * 0.65;
        if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; o.connect(og); og.connect(p); p.connect(lp); } else { o.connect(og); og.connect(lp); }
        o.start(t0); o.stop(end + 0.4);
      }
    }
    lp.connect(e); e.connect(leadBus); noteCount += 1;
  };
  const supersaw = (t, midis, g, len, cutoff, rise = 0, detunes = null) => { // wide EDM chord: 5 detuned saws in ?take=classic; reduced detune & trimmed tail by default for lower oscillator load
    const t0 = pos(t), lp = ctx.createBiquadFilter(), e = ctx.createGain(), end = t0 + len; lp.type = "lowpass"; lp.Q.value = 0.8; lp.frequency.setValueAtTime(cutoff, t0); if (rise) lp.frequency.exponentialRampToValueAtTime(cutoff * rise, end);
    const tail = CLASSIC ? 0.08 : 0.02, rel = CLASSIC ? 0.04 : 0.018;
    const spread = detunes ?? (CLASSIC ? [-15, -7, 0, 7, 15] : [-14, 0, 14]);
    const oscGain = (0.2 * Math.sqrt(5 / spread.length)) / Math.sqrt(midis.length);
    e.gain.setValueAtTime(0.0001, t0); e.gain.exponentialRampToValueAtTime(g, t0 + 0.02); e.gain.setValueAtTime(g, Math.max(t0 + 0.03, end - 0.06)); e.gain.exponentialRampToValueAtTime(0.0001, end + rel);
    for (const m of midis) for (const cents of spread) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "sawtooth"; o.frequency.value = hz(m); o.detune.value = cents; og.gain.value = oscGain; o.connect(og); og.connect(lp); o.start(t0); o.stop(end + tail); }
    lp.connect(e); e.connect(toneBus); noteCount += 1;
  };
  const supersawGated = (t, midis, g, pulses, stepDur, gateLen, cutoff) => { // single supersaw instance gated 8x on one shared GainNode (breakdown)
    const t0 = pos(t), lp = ctx.createBiquadFilter(), e = ctx.createGain(), totalEnd = t0 + (pulses - 1) * stepDur + gateLen;
    lp.type = "lowpass"; lp.Q.value = 0.8; lp.frequency.setValueAtTime(cutoff, t0);
    const spread = [-14, 0, 14], oscGain = (0.2 * Math.sqrt(5 / spread.length)) / Math.sqrt(midis.length);
    e.gain.setValueAtTime(0.0001, t0);
    for (let k = 0; k < pulses; k++) {
      const p0 = pos(t0 + k * stepDur), pEnd = p0 + gateLen;
      e.gain.setValueAtTime(0.0001, p0); e.gain.exponentialRampToValueAtTime(g, p0 + 0.02);
      e.gain.setValueAtTime(g, Math.max(p0 + 0.03, pEnd - 0.06)); e.gain.exponentialRampToValueAtTime(0.0001, pEnd + 0.018);
    }
    for (const m of midis) for (const cents of spread) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "sawtooth"; o.frequency.value = hz(m); o.detune.value = cents; og.gain.value = oscGain; o.connect(og); og.connect(lp); o.start(t0); o.stop(totalEnd + 0.02); }
    lp.connect(e); e.connect(toneBus); noteCount += 1;
  };
  const pluck = (t, midi, g, pan) => { // an arpeggio pluck: a saw and a square, a short filter sweep
    const lp = ctx.createBiquadFilter(), e = ctx.createGain(); lp.type = "lowpass"; lp.Q.value = 2; lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(900, t + 0.14);
    e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + 0.004); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    for (const [type, cents] of [["sawtooth", -6], ["square", 6]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = hz(midi); o.detune.value = cents; og.gain.value = 0.5; o.connect(og); og.connect(lp); o.start(t); o.stop(t + 0.2); }
    lp.connect(e); panned(e, pan, toneBus);
  };
  const synthLead = (t, midi, g, len) => { // a bright saw lead: two detuned saws and an octave of square under a low-pass that opens a little on the attack
    const lp = ctx.createBiquadFilter(), e = ctx.createGain(), end = t + len; lp.type = "lowpass"; lp.Q.value = 0.8; lp.frequency.setValueAtTime(3400, t); lp.frequency.exponentialRampToValueAtTime(2000, t + 0.25);
    e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + 0.012); e.gain.setValueAtTime(g * 0.85, Math.max(t + 0.02, end - 0.05)); e.gain.exponentialRampToValueAtTime(0.0001, end + 0.05);
    for (const [type, f, cents, k] of [["sawtooth", 1, -9, 0.5], ["sawtooth", 1, 9, 0.5], ["square", 0.5, 0, 0.12]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = hz(midi) * f; o.detune.value = cents; og.gain.value = k; o.connect(og); og.connect(lp); o.start(t); o.stop(end + 0.08); }
    lp.connect(e); e.connect(leadBus); noteCount += 1;
  };
  const sax = (t, midi, g, len, scoop = true) => { // default S48v2 uses real Salamander Piano + VSCO 2 CE violin section when loaded; falls back to synth sax (and always uses synth in ?take=classic)
    if (S48 && realPiano.ready()) {
      const t0 = pos(t), d = Math.max(0.35, len + 0.25);
      if (realPiano.play(ctx, leadBus, t0, midi, g * 2.6, d, 4200)) {
        if (realStrings.ready()) {
          realStrings.play(ctx, leadBus, t0, midi, g * 2.1, Math.max(0.35, len + 0.2), -5);
          realStrings.play(ctx, leadBus, t0, midi, g * 1.8, Math.max(0.35, len + 0.2), 5);
        }
        noteCount += 1;
        return;
      }
    }
    const body = ctx.createGain(), f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), e = ctx.createGain(), end = t + Math.max(0.12, len);
    f1.type = "peaking"; f1.frequency.value = 850; f1.Q.value = 2.2; f1.gain.value = 7; f2.type = "peaking"; f2.frequency.value = 1650; f2.Q.value = 2.5; f2.gain.value = 6; lp.type = "lowpass"; lp.frequency.value = 3600; lp.Q.value = 0.7;
    e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + 0.03); e.gain.setValueAtTime(g * 0.9, Math.max(t + 0.05, end - 0.06)); e.gain.exponentialRampToValueAtTime(0.0001, end + 0.07);
    const lfo = ctx.createOscillator(), depth = ctx.createGain(); lfo.frequency.value = 5.6; depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(14, t + 0.3); lfo.connect(depth); lfo.start(t); lfo.stop(end + 0.1);
    for (const [type, k] of [["sawtooth", 0.62], ["square", 0.3]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = hz(midi); if (scoop) { o.detune.setValueAtTime(-55, t); o.detune.linearRampToValueAtTime(0, t + 0.07); } depth.connect(o.detune); og.gain.value = k; o.connect(og); og.connect(body); o.start(t); o.stop(end + 0.1); }
    const br = ctx.createBufferSource(), brf = ctx.createBiquadFilter(), brg = ctx.createGain(); br.buffer = noiseBuffer(); brf.type = "bandpass"; brf.frequency.value = 3000; brf.Q.value = 0.8; brg.gain.setValueAtTime(g * 0.16, t); brg.gain.exponentialRampToValueAtTime(g * 0.04, t + 0.2); br.connect(brf); brf.connect(brg); brg.connect(body); br.start(t); br.stop(end + 0.1);
    body.connect(f1); f1.connect(f2); f2.connect(lp); lp.connect(e); panned(e, 0.12, leadBus);
  };
  const lead = (t, midi, g, len, which) => { // which: "synth", "sax" or "both"; ?lead= overrides everything for QA
    const mode = LEAD_MODE === "both" ? which : LEAD_MODE;
    if (mode === "synth" || mode === "both") synthLead(t, midi, g * (mode === "both" ? 0.42 : 0.85), len);
    if (mode === "sax" || mode === "both") sax(t, midi, g * 1.25, len);
  };

  const scheduleBar = () => {
    if (!playing) return;
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05; // after a background pause pick up from now instead of piling the missed notes on top of one another
    const s = barIndex % FORM, t0 = nextTime, at = (i) => t0 + i * STEP, cb = s % 8, chord = CHORDS[cb];
    if (S48 && s >= 32) {
      if (s < 36) {
        // Half-time bridge (bars 32-35): Cmaj7 -> D6 -> G -> B7sus4/B7
        const b = EXT_BRIDGE[s];
        kick(pos(at(0)), 0.85); pump(pos(at(0)), 0.35, 0.24);
        if (s < 35) {
          clap(pos(at(8)), 0.42);
          for (const i of [2, 6, 10, 14]) hat(pos(at(i)), 0.07, true);
          supersaw(pos(t0), b.tones, 0.22, STEP * 15.5, b.cutoff, b.rise);
          const arpTones = [...b.tones, b.tones[0] + 12], order = [0, 1, 2, 3, 2, 1, 2, 3];
          for (let i = 0; i < BAR_STEPS; i += 2) pluck(pos(at(i)), arpTones[order[i % 8]] + 12, 0.12, i % 2 ? 0.45 : -0.45);
        } else {
          for (const i of [2, 6]) hat(pos(at(i)), 0.07, true);
          [8, 10, 12, 14].forEach((i, k) => snare(pos(at(i)), 0.12 + 0.04 * k));
          supersaw(pos(t0), b.tonesA, 0.22, STEP * 7.6, 2600);
          supersaw(pos(at(8)), b.tonesB, 0.24, STEP * 7.6, 3000);
          const order = [0, 1, 2, 3, 2, 1, 2, 3];
          for (let i = 0; i < BAR_STEPS; i += 2) {
            const halfTones = i < 8 ? b.tonesA : b.tonesB;
            const arpTones = [...halfTones, halfTones[0] + 12];
            pluck(pos(at(i)), arpTones[order[i % 8]] + 12, 0.12, i % 2 ? 0.45 : -0.45);
          }
        }
        sub808(pos(t0), b.bass, 0.68, STEP * 7.6); sub808(pos(at(8)), b.bass, 0.58, STEP * 7.6);
        lushPad(pos(t0), s < 35 ? b.tones : b.tonesA, 0.34, STEP * 16, s === 34 ? 2000 : 1450);
        b.melody.forEach(([i, m, l]) => lead(pos(at(i)), m, 0.16, STEP * (l + 1.8), "sax"));
      } else if (s < 44) {
        // Final Grand Reprise (bars 36-43): 8-bar orchestral EDM climax over CHORDS[0..7] & HOOK[0..7]
        const idx = s - 36, c = CHORDS[idx], hookBar = HOOK[idx];
        if (s === 36) impact(pos(t0), 0.085);
        for (const i of [0, 4, 8, 12]) { kick(pos(at(i)), 1.0); pump(pos(at(i)), 0.12, 0.25); }
        for (const i of [4, 12]) clap(pos(at(i)), 0.55);
        for (let i = 0; i < BAR_STEPS; i++) {
          if (i % 4 === 2) hat(pos(at(i)), 0.11, true);
          else if (i % 2 === 1) hat(pos(at(i)), 0.07, false);
        }
        sub808(pos(t0), c.bass, 0.66, STEP * 7.5); sub808(pos(at(8)), c.bass, 0.62, STEP * 7.5);
        for (const i of [2, 6, 7, 10, 14, 15]) bass(pos(at(i)), c.bass, 0.6, STEP * (i % 4 === 3 ? 1 : 3), 950);
        supersaw(pos(t0), c.tones, 0.32, STEP * 15.5, 4800);
        supersaw(pos(t0), c.tones.map((m) => m - 12), 0.11, STEP * 15.5, 1800, 0, [0]);
        lushPad(pos(t0), c.tones, 0.28, STEP * 16, 1900);
        const arpTones = [...c.tones, c.tones[0] + 12], order = [0, 1, 2, 3, 2, 1, 2, 3];
        for (let i = 0; i < BAR_STEPS; i++) pluck(pos(at(i)), arpTones[order[i % 8]] + 12, 0.18, i % 2 ? 0.45 : -0.45);
        hookBar.forEach(([i, m, l]) => lead(pos(at(i)), m, 0.25, STEP * (l + 0.8), "both"));
        if (s === 40) lead(pos(at(12)), 88, 0.2, STEP * 4.5, "both"); // uplifting E6 climax peak
      } else {
        // Smooth Atmospheric Taper Outro (bars 44-47): Em -> C -> D -> B (seam into bar 0)
        const c = CHORDS[s === 44 ? 0 : s === 45 ? 1 : s === 46 ? 6 : 7];
        const reprise = s < 46;
        for (const i of (s === 47 ? [0, 4, 8] : [0, 4, 8, 12])) {
          kick(pos(at(i)), reprise ? 0.95 : s === 46 ? 0.85 : 0.8);
          pump(pos(at(i)), reprise ? 0.14 : s === 46 ? 0.2 : 0.24, 0.24);
        }
        for (const i of (s === 47 ? [4] : [4, 12])) clap(pos(at(i)), reprise ? 0.5 : s === 46 ? 0.4 : 0.36);
        for (let i = 0; i < BAR_STEPS; i++) {
          if (s === 47 && i >= 12) continue;
          if (i % 4 === 2) hat(pos(at(i)), reprise ? 0.1 : s === 46 ? 0.08 : 0.07, true);
          else if (reprise && i % 2 === 1) hat(pos(at(i)), 0.06, false);
        }
        if (s === 47) downlifter(pos(at(8)), STEP * 8, 0.06);
        const bassPat = reprise ? [2, 6, 7, 10, 14, 15] : s === 46 ? [2, 6, 10, 14] : [2, 6, 10];
        for (const i of bassPat) bass(pos(at(i)), c.bass, reprise ? 0.45 : s === 46 ? 0.36 : 0.32, STEP * (i % 4 === 3 ? 1 : 3), reprise ? 850 : s === 46 ? 650 : 600);
        supersaw(pos(t0), c.tones, reprise ? 0.28 : s === 46 ? 0.24 : 0.2, STEP * 15.5, reprise ? 3400 : s === 46 ? 2800 : 2200);
        const arpTones = [...c.tones, c.tones[0] + 12], order = [0, 1, 2, 3, 2, 1, 2, 3];
        for (let i = 0; i < (s === 47 ? 12 : BAR_STEPS); i += (reprise ? 1 : 2)) {
          pluck(pos(at(i)), arpTones[order[i % 8]] + 12, reprise ? 0.16 : s === 46 ? 0.12 : 0.1, i % 2 ? 0.45 : -0.45);
        }
        if (reprise) {
          const scale = s === 44 ? 0.85 : 0.8;
          HOOK[s - 44].forEach(([i, m, l]) => lead(pos(at(i)), m, 0.25 * scale, STEP * (l + 0.5), "both"));
        } else {
          const scale = s === 46 ? 0.75 : 0.7;
          lushPad(pos(t0), c.tones, 0.26, STEP * 16, 1400);
          sub808(pos(t0), c.bass, 0.55, STEP * 12);
          EXT_OUTRO_MELODY[s].forEach(([i, m, l]) => lead(pos(at(i)), m, 0.22 * scale, STEP * (l + 1.6), "sax"));
        }
      }
      barIndex += 1; nextTime += BAR_STEPS * STEP;
      timer = setTimeout(scheduleBar, Math.max(50, (nextTime - ctx.currentTime - 0.6) * 1000));
      return;
    }
    const intro = s < 4, build1 = s >= 4 && s < 8, dropA = s >= 8 && s < 16, brk = s >= 16 && s < 20, build2 = s >= 20 && s < 24, dropB = s >= 24 && s < 32;
    const drop = dropA || dropB, kicks = !brk, rollBar = s === 7 || (s >= 21 && s <= 23);
    // the beat: four on the floor, each kick ducking the tone bus; the second build starts it again lighter
    if (kicks) for (const i of [0, 4, 8, 12]) {
      if (s === 7 && i >= 12) continue; if (s === 23 && i >= 12) continue; if (!S48 && s === 31 && i === 12) continue;
      kick(at(i), (drop ? 1.0 : intro ? 0.6 : 0.85) * (s === 20 ? 0.8 : 1)); pump(at(i), drop ? 0.1 : intro ? 0.45 : 0.25, drop ? 0.25 : 0.22);
    }
    if (s === 7 || s === 23) { /* the bar before a drop: the last beat falls silent, the riser and the roll carry it */ }
    if (!intro && !brk && !(s === 4)) for (const i of [4, 12]) { if ((s === 7 || s === 23) && i === 12) continue; clap(at(i), drop ? 0.55 : 0.4); }
    // hats: open offbeats from the start, sixteenths come in with the second half of the build and stay in the drops
    for (let i = 0; i < BAR_STEPS; i++) {
      if (brk) { if (i % 4 === 2) hat(at(i), 0.035, false); continue; }
      if (i % 4 === 2) hat(at(i), drop ? 0.11 : 0.08, true); else if ((drop || s >= 6 || build2) && i % 2 === 1) hat(at(i), drop ? 0.07 : 0.05, false);
    }
    // snare roll: bar 7 and bars 21-23, getting faster each bar
    if (rollBar) {
      const stepsPer = s === 21 ? 4 : s === 22 ? 2 : 1, start = s === 7 ? 8 : 0;
      for (let i = start; i < BAR_STEPS; i += stepsPer) { if ((s === 23) && i >= 12) break; snare(at(i), 0.12 + 0.18 * ((s === 7 ? (i - 8) / 8 : i / 16))); }
    }
    if (s === 6) riser(t0, BAR_STEPS * STEP * 2, 0.07); if (s === 22) riser(t0, BAR_STEPS * STEP * 2, 0.07); // two bars of wash into each drop
    if (s === 8 || s === 24) impact(t0, 0.09);
    if (!S48 && s === 31) downlifter(at(8), STEP * 8, 0.06); // in 32-bar modes, bar 31 sweeps down; in 48-bar S48, bar 47 sweeps down
    // the bass: a low root on the one under the groove, then offbeat pulses that the kicks duck (the "impulse")
    if (!brk) {
      const pattern = drop ? [2, 6, 7, 10, 14, 15] : [2, 6, 10, 14];
      for (const i of pattern) { if ((s === 7 || s === 23) && i >= 12) continue; bass(at(i), chord.bass, drop ? 0.5 : intro ? 0.2 : 0.36, STEP * (i % 4 === 3 ? 1 : 3), drop ? 900 : 600); }
    }
    // the chords: none in the first four bars; they rise in the build, fill the drops, gate in the breakdown
    const sawTones = chord.tones;
    if (build1 && s >= 5) supersaw(t0, sawTones, 0.22, STEP * 15.5, 800 + (s - 5) * 700, 1.7);
    if (drop) {
      if (S48) { sub808(pos(t0), chord.bass, dropB ? 0.62 : 0.54, STEP * 7.5); sub808(pos(at(8)), chord.bass, dropB ? 0.58 : 0.5, STEP * 7.5); }
      supersaw(t0, sawTones, dropB ? 0.34 : 0.3, STEP * 15.5, 5000);
      supersaw(t0, sawTones.map((m) => m - 12), 0.12, STEP * 15.5, 1800, 0, CLASSIC ? null : [0]);
    }
    if (brk) { // the gated pad: eight eighth-note pulses, the "pulse" without any kick
      if (CLASSIC) { for (let k = 0; k < 8; k++) supersaw(at(k * 2), sawTones, 0.16, STEP * 1.7, 3000); }
      else supersawGated(t0, sawTones, S48 ? 0.1 : 0.16, 8, STEP * 2, STEP * 1.7, S48 ? 2200 : 3000);
    }
    if (build2) supersaw(t0, sawTones, 0.22, STEP * 15.5, 900 + (s - 20) * 800, 1.6);
    // the arpeggio: sixteenths through the chord tones, panned left and right, closed at first and open in the drops
    if (!brk || s % 2 === 0) {
      const arpTones = [...sawTones, sawTones[0] + 12], order = [0, 1, 2, 3, 2, 1, 2, 3];
      const stepSkip = brk ? 2 : 1;
      for (let i = 0; i < BAR_STEPS; i += stepSkip) { if (intro && s < 2) continue; if ((s === 7 || s === 23) && i >= 12) continue; pluck(at(i), arpTones[order[i % 8]] + 12, drop ? 0.2 : intro ? 0.08 : 0.15, i % 2 ? 0.45 : -0.45); }
    }
    // the hook: synth lead in Drop A's first half, real Piano+Strings (or sax in classic) answering; lush pad + 808 in Breakdown & Drop B
    const hookBar = HOOK[cb];
    if (s >= 8 && s < 12) hookBar.forEach(([i, m, l]) => lead(at(i), m, 0.22, STEP * (l + 0.5), "synth"));
    if (s >= 12 && s < 16) hookBar.forEach(([i, m, l]) => lead(at(i), m, 0.22, STEP * (l + 0.5), "sax"));
    if (brk) {
      if (S48) {
        lushPad(pos(t0), sawTones, 0.34, STEP * 16, 1500);
        sub808(pos(t0), chord.bass, 0.62, STEP * 15.5);
        BRK_LEGATO[s - 16].forEach(([i, m, l]) => lead(pos(at(i)), m, 0.165, STEP * (l + 1.4), "sax"));
      } else {
        hookBar.forEach(([i, m, l]) => lead(at(i), m, 0.2, STEP * (l + 0.8), "sax"));
      }
    }
    if (dropB) {
      if (S48) lushPad(pos(t0), sawTones, 0.22, STEP * 16, 1800);
      hookBar.forEach(([i, m, l]) => lead(at(i), m, S48 ? 0.24 : 0.25, STEP * (l + (S48 ? 0.8 : 0.5)), "both"));
      if (DROP_B_V2 && DROP_B_COUNTER[s]) {
        for (const [i, m, l, voice] of DROP_B_COUNTER[s]) {
          if (voice === "sax" && (LEAD_MODE === "both" || LEAD_MODE === "sax")) {
            sax(pos(at(i) + (grnd() - 0.5) * 0.004), m, 0.16 * (0.95 + grnd() * 0.1), STEP * (l + 0.35), false);
          } else if (voice === "synth" && (LEAD_MODE === "both" || LEAD_MODE === "synth")) {
            synthLead(pos(at(i)), m, 0.11 * (0.95 + grnd() * 0.1), STEP * (l + 0.4));
          }
        }
      }
    }
    barIndex += 1; nextTime += BAR_STEPS * STEP;
    timer = setTimeout(scheduleBar, Math.max(50, (nextTime - ctx.currentTime - 0.6) * 1000));
  };

  return {
    start(track = 0, options = {}) {
      if (playing) return true;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext; if (!AudioContextClass) return false;
      try {
        ctx ??= new AudioContextClass(); ctx.resume?.(); seed = 11; gseed = 73; level = options.level ?? 1;
        if (S48) { realPiano.load(ctx); realStrings.load(ctx); } // background-load existing piano & violin samples; never blocks bar 0
        master = ctx.createGain(); master.gain.setValueAtTime(0.0001, ctx.currentTime); master.gain.exponentialRampToValueAtTime(0.24 * level, ctx.currentTime + (options.fade ?? 0.6)); master.connect(ctx.destination);
        const compressor = ctx.createDynamicsCompressor(); compressor.threshold.value = -14; compressor.knee.value = 10; compressor.ratio.value = 4; compressor.attack.value = 0.004; compressor.release.value = 0.12;
        mix = ctx.createGain();
        if (S48) {
          const lowShelf = ctx.createBiquadFilter(); lowShelf.type = "lowshelf"; lowShelf.frequency.value = 95; lowShelf.gain.value = 4.0;
          mix.connect(lowShelf); lowShelf.connect(compressor);
        } else {
          mix.connect(compressor);
        }
        compressor.connect(master);
        duck = ctx.createGain(); toneBus = ctx.createGain(); toneBus.connect(duck); duck.connect(mix);
        drumBus = ctx.createGain(); drumBus.connect(mix);
        leadBus = ctx.createGain(); leadBus.gain.value = 1; leadBus.connect(mix);
        const room = ctx.createConvolver(), wet = ctx.createGain(); sendNode = ctx.createGain(); reverbBuffer ??= reverb(); room.buffer = reverbBuffer; sendNode.gain.value = S48 ? 0.34 : 0.18; wet.gain.value = 0.8;
        leadBus.connect(sendNode); sendNode.connect(room); room.connect(wet); wet.connect(master);
        playing = true; barIndex = 0; noteCount = 0; const run = ++runId; nextTime = ctx.currentTime + 0.12; scheduleBar();
        void run; return true;
      } catch { playing = false; return false; }
    },
    resume() { try { if (playing && ctx && ctx.state !== "running") ctx.resume(); } catch { /* ignore */ } },
    stop() {
      if (!playing) return;
      playing = false; clearTimeout(timer); timer = 0;
      const old = master;
      try { old.gain.cancelScheduledValues(ctx.currentTime); old.gain.setValueAtTime(Math.max(0.0001, old.gain.value), ctx.currentTime); old.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4); } catch { /* the graph may already be gone */ }
      setTimeout(() => { try { old?.disconnect(); } catch { /* already stopped */ } }, 1500);
    },
    tracks: () => [{ zh: "夜戰", en: "Late-Night Game" }],
    state: () => ({ playing, context: ctx ? ctx.state : "none", bars: barIndex, notes: noteCount, track: 0, title: "夜戰", titleEn: "Late-Night Game", piano: S48 && realPiano.ready() }),
  };
}
export { createGameMusic };
