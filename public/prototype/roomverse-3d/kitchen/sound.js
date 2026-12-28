// Room 03's own record (Paul, 2026-11-18: Room 03 is a Bay Area flat; its record player only played pieces borrowed from Room 02 and Room 04, so give it one new piece of its own, played first).
// "灣區晴日" / "West Coast Sun": the EP03 piano arrangement, shared with Music Lounge.
// 24 bars in G at 92 BPM. The upper-register answer gives way to a breath at bar 12,
// a second lift at bar 16, and a widening cadence. ?take=classic retains the first recording's score.
import { createPiano } from "../piano.js?v=auto";
const realPiano = createPiano(), PIANO_K = 3.0;
const CLASSIC = typeof location !== "undefined" && new URLSearchParams(location.search).get("take") === "classic";
// Take 2 (Paul 2026-12-27, after he kept Brooklyn Windowsill's original tune and okayed Fire Escape Rain's new shape): every note of the studio take stays;
// what changes is the shape around it. The story in one sentence: a clear West Coast morning, the sun climbs over the bay, is brightest at the high C of
// bar 19, then the afternoon settles and the tune comes home to G. So the parts come in one after another (the piano alone for bars 1-2, the shaker at
// bar 3, the soft kick at bar 5, a small bell over the tune in the second lift at bars 17-20), the level rises to one peak at bar 19 (about 8 dB above
// the start) and comes down, and the last G and its chord ring on for a few seconds. The old take is kept at ?take=bay-v1, with ?take=classic as it was.
const BAY_V1 = typeof location !== "undefined" && new URLSearchParams(location.search).get("take") === "bay-v1";
const NEW_BAY = !CLASSIC && !BAY_V1;
// The level of each of the 24 bars (1 = the old take's level); the peak is bar 19 (index 18), the held high C.
const BAY_LEVEL = [.62,.64,.68,.7,.68,.7,.72,.74,.84,.86,.9,.88,.8,.8,.86,.9,1.08,1.3,1.6,1.3,1.04,.92,.84,.8];
export const bayTake = { level: BAY_LEVEL };
const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
const BPM = 92, STEP = 60 / BPM / 4, SWING = 0.07, BAR_STEPS = 16, FORM_BARS = 24; // 24-bar form: bars 0-15 (with a bar-12 breath), then bars 16-23 variation, breath, and slight ritardando cadence home to G
const CHORDS = [
  { bass: 43, comp: [59, 62, 66, 69] },   // Gmaj9: B D F# A
  { bass: 40, comp: [55, 59, 62, 66] },   // Em9: G B D F#
  { bass: 36, comp: [55, 59, 62, 64] },   // Cmaj9: G B D E
  { bass: 38, comp: [54, 57, 59, 64] },   // D6/9: F# A B E
];
// melodies: [step, midi, length in steps] per bar (Paul, 2026-11-18: brighter, sunnier, a warm holiday-greeting feel). The hook is a bouncy, syncopated climb (root or fifth, third, fifth,
// then the sixth or ninth on the off-beat) that comes back over the IV chord; the second bar of each pair answers it. Strong beats sit on chord tones; the colour notes (the sixth, the ninth)
// fall on the off-beats. Bars 8 to 11 lift the same shape about an octave higher, up to C6, and the last bar walks up to the leading tone and lands on G on the next downbeat.
const HOOK = [[0, 67, 2], [2, 71, 2], [4, 74, 2], [7, 76, 2], [10, 74, 2], [12, 71, 3]];   // G B D E D B: over Gmaj9 and again over Cmaj9 (the fifth, seventh, ninth and third)
const MELODY_A = [
  HOOK,                                                            // Gmaj9: the call
  [[0, 71, 2], [3, 69, 2], [6, 67, 2], [8, 66, 3], [12, 67, 1], [14, 71, 2]],   // Em9: the answer, B A G, the ninth F#, a pickup back up
  HOOK,                                                            // Cmaj9: the call again
  [[0, 74, 2], [2, 76, 2], [4, 78, 2], [7, 76, 2], [10, 74, 2], [12, 69, 3]],   // D6/9: D E F# E D A, the answer climbs
];
const MELODY_B = [ // the lift
  [[0, 79, 2], [2, 81, 2], [4, 83, 2], [7, 81, 2], [10, 79, 2], [12, 76, 3]],   // Gmaj9: G A B A G E (the ninth and the sixth)
  [[0, 79, 2], [3, 78, 2], [6, 76, 2], [8, 74, 3], [12, 78, 1], [14, 79, 2]],   // Em9: G F# E D, F# G
  [[0, 79, 2], [2, 81, 2], [4, 83, 2], [7, 84, 2], [10, 83, 2], [12, 79, 3]],   // Cmaj9: up to C6, the peak
  [[0, 81, 2], [3, 78, 2], [6, 76, 2], [8, 78, 2], [10, 81, 2], [12, 83, 3]],   // D6/9: A F# E F# A, the sixth B leads back into the hook
];
const CADENCE = [[0, 74, 2], [2, 76, 2], [4, 78, 2], [7, 81, 2], [10, 78, 2], [12, 76, 1], [14, 78, 2], [16, 79, 8]]; // the last bar (D6/9): up to A, down, F# and home to G on the next downbeat
const MELODY_B2 = [ // bars 16-19: syncopated variation of the lift, holding B5/C6 before stepping down with space at phrase tails
  [[0, 79, 2], [3, 81, 2], [6, 83, 4], [11, 81, 2]],
  [[0, 79, 3], [4, 78, 2], [7, 76, 3], [12, 78, 2]],
  [[0, 79, 2], [3, 83, 2], [6, 84, 5], [12, 83, 2], [14, 81, 2]],
  [[0, 79, 3], [4, 78, 2], [7, 76, 3], [11, 74, 3]],
];
const BREATH_20 = [[0, 67, 2], [2, 71, 2], [4, 74, 3]]; // bar 20: first half of HOOK only, leaving beats 3-4 open for the comp and bossa groove
const BREATH_21 = [[2, 71, 4], [8, 67, 5]]; // bar 21: two gentle long answer notes
const CADENCE_WIDE = [[0, 74, 2], [2, 76, 2], [4, 78, 2], [7, 81, 2], [10, 78, 2], [12, 76, 1], [14, 78, 2], [16, 79, 10]]; // bar 23: widened resolution home to G
// Columns follow Gmaj9, Em9, Cmaj9 and D13. Keep the bass and inner voices
// open under the hook, varying the upper extensions on each four-bar pass.
const VOICINGS = [
  [[43, 50, 59, 66, 69], [40, 47, 55, 62, 66], [48, 55, 59, 62, 64], [45, 50, 60, 64, 66]],
  [[43, 50, 59, 62, 66], [40, 47, 55, 62, 69], [48, 55, 59, 64, 69], [45, 50, 60, 66, 71]],
  [[43, 50, 59, 66, 69], [40, 47, 55, 62, 66], [48, 55, 59, 62, 64], [45, 50, 60, 64, 71]],
  [[43, 50, 59, 62, 69], [40, 47, 55, 62, 66], [48, 55, 59, 62, 64], [45, 50, 57, 60, 66]],
  [[43, 50, 59, 64, 69], [40, 47, 55, 62, 69], [48, 55, 59, 62, 64], [45, 50, 60, 66, 71]],
  [[43, 50, 59, 66, 69], [40, 47, 55, 62, 66], [48, 55, 59, 62, 64], [45, 50, 60, 64, 66]],
];
const ANSWERS = [[50, 55, 59, 66], [47, 54, 59, 62], [48, 55, 59, 64], [50, 57, 60, 66]];
const ROLL_MS = [[48, 44, 35, 26], [37, 34, 27, 21], [23, 29, 24, 20], [26, 38, 27, 23]];
const BAR_LENGTH = [
  1.018, 1.01, 1, 0.998, 0.995, 0.997, 1.003, 1.017, 0.994, 0.99, 0.994, 1.02,
  1.013, 1, 0.996, 1.014, 0.993, 0.99, 0.996, 1.025, 1.018, 1.011, 1.042, 1.115,
];
const PHRASE_GAIN = [
  0.84, 0.78, 0.90, 0.86, 0.94, 0.89, 0.96, 1, 0.89, 0.86, 0.92, 0.84,
  0.76, 0.88, 0.93, 0.90, 0.86, 0.90, 0.92, 0.82, 0.78, 0.73, 0.87, 0.81,
];

export const BAY_TITLE = { zh: "灣區晴日", en: "West Coast Sun" };
export const BAY_BARS = FORM_BARS; // one time through the form, about 63 s at 92 BPM

export function createBayRecord() {
  let ctx = null, bus = null, master = null, crackle = null, timer = 0, playing = false, nextTime = 0, barIndex = 0, noteCount = 0, seed = 23, pianoBus = null, noise = null, reverbBuffer = null, runId = 0, levelRide = null;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // fixed seed: the same small variations every time, like a record
  const jitter = (ms) => (rnd() - 0.5) * 2 * ms / 1000;
  const vary = (gain) => gain * (0.9 + rnd() * 0.2);
  const noiseBuffer = () => {
    if (!noise) { const length = Math.floor(ctx.sampleRate * 0.4); noise = ctx.createBuffer(1, length, ctx.sampleRate); const data = noise.getChannelData(0); for (let i = 0; i < length; i++) data[i] = rnd() * 2 - 1; }
    return noise;
  };
  const shaker = (time, gain) => { // high band-passed noise, very short
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = noiseBuffer(); band.type = "bandpass"; band.frequency.value = CLASSIC ? 6800 : 4800; band.Q.value = 0.9;
    g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(gain, time + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.07); src.connect(band); band.connect(g); g.connect(bus); src.start(time); src.stop(time + 0.1);
  };
  const rim = (time, gain) => { // a soft wooden click: a short triangle blip with a touch of noise
    const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = "triangle"; osc.frequency.value = 1750;
    g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(gain, time + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.04); osc.connect(g); g.connect(bus); osc.start(time); osc.stop(time + 0.06); noteCount += 1;
  };
  const kick = (time, gain) => { // a soft, round thump
    const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = "sine"; osc.frequency.setValueAtTime(110, time); osc.frequency.exponentialRampToValueAtTime(48, time + 0.12);
    g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(gain, time + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.3); osc.connect(g); g.connect(bus); osc.start(time); osc.stop(time + 0.32);
  };
  const bass = (time, midi, gain, length) => { // a warm upright-like bass: a sine with a quiet octave, plucked
    const out = ctx.createGain(), low = ctx.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 420;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + 0.015); out.gain.exponentialRampToValueAtTime(gain * 0.45, time + 0.18); out.gain.exponentialRampToValueAtTime(0.0001, time + length);
    for (const [ratio, level, type] of [[1, 1, "sine"], [2, 0.22, "triangle"]]) { const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = type; osc.frequency.value = hz(midi) * ratio; g.gain.value = level; osc.connect(g); g.connect(out); osc.start(time); osc.stop(time + length + 0.05); }
    out.connect(low); low.connect(bus); noteCount += 1;
  };
  const piano = (time, midi, gain, length, pan = 0) => { // a real piano note, or a simple synth if the samples could not load
    if (realPiano.play(ctx, pianoBus, time, midi, gain * PIANO_K, CLASSIC ? length : length + 0.085, pan)) { noteCount += 1; return; }
    const out = ctx.createGain(), osc = ctx.createOscillator(), osc2 = ctx.createOscillator(); osc.type = "triangle"; osc2.type = "sine"; osc.frequency.value = hz(midi); osc2.frequency.value = hz(midi) * 2;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + 0.01); out.gain.exponentialRampToValueAtTime(0.0001, time + length); osc.connect(out); osc2.connect(out); out.connect(bus); osc.start(time); osc2.start(time); osc.stop(time + length + 0.05); osc2.stop(time + length + 0.05); noteCount += 1;
  };
  const bell = (time, midi, gain) => { // a small bell: a sine with two quieter inharmonic partials and a quick ring-out
    const out = ctx.createGain(); out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + 0.004); out.gain.exponentialRampToValueAtTime(0.0001, time + 0.9);
    for (const [ratio, level] of [[1, 1], [2.76, 0.28], [5.4, 0.08]]) { const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = "sine"; osc.frequency.value = hz(midi) * ratio; g.gain.value = level; osc.connect(g); g.connect(out); osc.start(time); osc.stop(time + 0.95); }
    out.connect(bus); noteCount += 1;
  };
  const reverb = () => { // an airy, bright room (longer and lighter than Room 02's)
    const length = Math.floor(ctx.sampleRate * 1.8), buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) { const data = buffer.getChannelData(channel); let last = 0; for (let i = 0; i < length; i++) { last = last * 0.35 + (rnd() * 2 - 1) * 0.65; data[i] = last * Math.pow(1 - i / length, 2.2); } }
    return buffer;
  };
  const classicBar = (local, chord, t0) => {
    const step = STEP, at = (i) => t0 + i * step + (i % 2 ? SWING * step : 0), pos = (t) => Math.max(0, t);
    // percussion from bar 2: a soft kick on one and three, a bossa-style rim figure, sixteenth shakers (the accent on the beat)
    if (local >= 2) {
      kick(pos(at(0) + jitter(5)), 0.32); kick(pos(at(8) + jitter(5)), 0.22);
      for (const i of (local % 2 ? [2, 6, 12] : [0, 6, 10])) rim(pos(at(i) + jitter(4)), 0.05);
      for (let i = 0; i < BAR_STEPS; i += 1) shaker(pos(at(i) + jitter(3)), i % 4 === 0 ? 0.05 : i % 2 ? 0.022 : 0.032);
    }
    // the bass: root, fifth on the "and" of two, root on three, fifth to lead on
    bass(pos(at(0)), chord.bass, 0.3, step * 5); bass(pos(at(6)), chord.bass + 7, 0.2, step * 2); bass(pos(at(8)), chord.bass, 0.26, step * 5); bass(pos(at(14)), chord.bass + 7, 0.18, step * 2);
    // the comp: a gently rolled chord on the one, a light push on the "and" of two, an answer on four
    chord.comp.forEach((midi, i) => piano(pos(at(0) + i * 0.03 + jitter(5)), midi, vary(0.062), step * 7, -0.2 + i * 0.12));
    chord.comp.slice(1).forEach((midi, k) => piano(pos(at(6) + k * 0.018), midi, vary(0.034), step * 3, 0.12 - k * 0.08));
    chord.comp.slice(2).forEach((midi, k) => piano(pos(at(12) + k * 0.018), midi, vary(0.03), step * 3, 0.1));
    if (local < 2) return;
    const row = local === 15 ? CADENCE : (local >= 8 && local <= 11 ? MELODY_B : MELODY_A)[local % 4];
    for (const [i, midi, length] of row) {
      const t = pos(at(i) + 0.008 + jitter(5));
      piano(t, midi, vary(0.095), step * (length + 0.6), 0.22);
      if (local % 2 === 0 && i < 8) bell(t, midi + 12, local >= 8 && local <= 11 ? 0.012 : 0.016);
    }
  };
  const studioBar = (bar, chord, t0, step) => {
    const lift = (bar >= 8 && bar <= 11) || (bar >= 16 && bar <= 19);
    const breath = [12, 20, 21].includes(bar), closing = bar >= 22;
    const level = PHRASE_GAIN[bar], column = bar % 4;
    const at = (i) => t0 + step * (i + (i % 2 ? 0.078 : 0) + (i % 4 === 2 ? 0.038 : 0)) + 0.006 * Math.sin(Math.PI * i / 8);
    if (NEW_BAY && levelRide) levelRide.gain.setTargetAtTime(BAY_LEVEL[bar], Math.max(t0 - 0.05, ctx.currentTime), 0.4); // take 2: the whole mix rides the bar's level
    // take 2 brings the percussion in one part at a time: the shaker from bar 3 (index 2), the kick from bar 5 (index 4). A skipped hit still draws its
    // random numbers (and makes the noise when the old take did), so every note that stays keeps its old timing and loudness.
    const kickB = NEW_BAY && bar < 4 ? () => {} : kick;
    const low = (i, semitones, gain, hold) => bass(at(i) + 0.009 + jitter(4), chord.bass + semitones, gain * level, step * hold);
    low(0, 0, bar === 0 ? 0.036 : 0.056, 7.7);
    if (bar > 1 && !breath && !closing && column !== 3) low(6, 7, 0.045, 2.1);
    if (bar !== 23) low(8, bar % 2 ? 7 : 0, 0.056, 6.8);
    if (!lift && !breath && bar > 1 && column !== 3 && !closing) low(14, 7, 0.038, 2.3);
    if (bar > 1 && !closing && bar !== 12 && bar !== 21) {
      kickB(at(0), 0.048 * level);
      if (column !== 3 && !breath) kickB(at(8) + 0.008, 0.028 * level);
      for (let i = 0; i < (bar === 19 ? 10 : 16); i += 2) {
        if (i === 12 && column === 3) continue;
        shaker(at(i) + jitter(9) + 0.005, vary((i % 4 === 0 ? 0.014 : 0.021) * level));
        if (i === 6 && column === 1) shaker(at(7) + 0.01, 0.009);
      }
    }

    const keys = VOICINGS[Math.floor(bar / 4)][column];
    const roll = (i, notes, velocity, hold, gaps) => {
      let lag = 0;
      notes.forEach((note, j) => {
        const weight = [0.96, 0.82, 1, 0.83, 0.72][j];
        const length = Math.max(0.32, step * hold - lag * 0.8 + 0.03 * (3 - j));
        piano(at(i) + 0.005 + lag, note, velocity * level * weight * (0.955 + 0.09 * rnd()), length, -0.24 + (note - 40) * 0.012);
        lag += gaps[j % gaps.length] / 1000;
      });
    };
    const attack = bar < 2 ? 0.070 : lift ? 0.054 : breath ? 0.056 : 0.052;
    roll(0, keys, attack, bar < 2 ? 9.7 : breath ? 10.9 : 8.2, ROLL_MS[bar < 2 ? bar : 2 + bar % 2]);
    if (bar === 0) {
      roll(8, [50, 55, 59, 66, 69], 0.041, 7.1, [52, 44, 39, 34]);
      piano(at(12) + 0.026, 71, 0.068, step * 3.9, 0.09);
      return;
    }
    if (bar === 1) {
      roll(8, [47, 54, 59, 62], 0.039, 6.7, [40, 33, 26]);
      piano(at(14) + 0.016, 66, 0.055, step * 2, 0.05);
      return;
    }
    if (!closing) {
      if (!breath && column !== 3) roll(7, ANSWERS[column], 0.027, 5.3, [25, 30, 22]);
      if ([3, 5, 7, 9, 12, 15, 17, 19, 20, 21].includes(bar)) {
        const beat = bar === 21 ? 11 : column === 3 ? 9 : 12;
        roll(beat, column === 3 ? [50, 54, 60, 64, 71] : keys.slice(1), breath ? 0.037 : 0.030, 15.9 - beat, [37, 30, 27, 25]);
      }
    } else if (bar === 22) roll(9, [48, 55, 59, 64], 0.034, 6.8, [41, 32, 28]);
    else roll(8, [45, 50, 60, 66, 71], 0.032, 7.9, [46, 38, 30, 27]);

    // Hold the high answer back slightly. Only the last cadence resolves onto the next downbeat.
    const row = bar < 16 ? (bar === 15 ? CADENCE.slice(0, -1) : (lift ? MELODY_B : MELODY_A)[column])
      : bar < 20 ? MELODY_B2[column] : [BREATH_20, BREATH_21, HOOK, CADENCE_WIDE][column];
    row.forEach(([i, key, n], j) => {
      if (bar === 12 && i < 4) return;
      const last = j === row.length - 1;
      const accent = last ? 0.84 : [0.98, 0.87, 1.12, 1.01, 0.91, 0.84, 1][j];
      const shape = accent * (key >= 81 ? 0.78 : key >= 78 ? 0.87 : 1);
      const time = at(i) + 0.013 + jitter(6) + (last ? 0.016 : j === 2 ? -0.009 : 0) + (bar === 23 ? i * i * 0.00045 : 0);
      const ringOut = NEW_BAY && i === 16 ? 2.6 : 0; // take 2: the last G and its chord ring on
      const length = step * (n + (last ? 0.15 : 0.54)) + (i === 16 ? 0.42 : 0) + ringOut;
      piano(time, key, 0.110 * level * shape * (0.967 + 0.066 * rnd()), length, 0.065 + 0.007 * (key - 67));
      if (NEW_BAY && bar >= 16 && bar <= 19 && n >= 2) bell(time, key + 12, bar === 18 ? 0.013 : 0.009); // take 2: a small bell over the tune in the second lift
      if (i === 16) {
        bass(time - 0.061, 43, 0.069, 1.98 + ringOut);
        VOICINGS[0][0].forEach((note, k) => piano(time - 0.065 + k * 0.035, note, 0.047 - k * 0.002, 2.42 - k * 0.053 + ringOut, -0.18 + 0.057 * k));
      }
    });
  };
  const scheduleBar = () => {
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
    const section = barIndex % FORM_BARS, chord = CHORDS[section % 4];
    const step = STEP * (CLASSIC ? 1 : BAR_LENGTH[section]);
    if (CLASSIC) classicBar(section < 16 ? section : section - 8, chord, nextTime);
    else studioBar(section, chord, nextTime, step);
    barIndex += 1; nextTime += BAR_STEPS * step;
    timer = setTimeout(scheduleBar, Math.max(50, (nextTime - ctx.currentTime - 0.6) * 1000));
  };
  return {
    // Call from inside a tap. Returns true if it started.
    start() {
      if (playing) return true;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext; if (!AudioContextClass) return false;
      try {
        ctx ??= new AudioContextClass(); ctx.resume?.(); seed = 23;
        master = ctx.createGain(); master.gain.setValueAtTime(0.0001, ctx.currentTime); master.gain.exponentialRampToValueAtTime(0.62, ctx.currentTime + (CLASSIC ? 0.6 : 0.09));
        if (NEW_BAY) { levelRide = ctx.createGain(); levelRide.gain.value = BAY_LEVEL[0]; master.connect(levelRide); levelRide.connect(ctx.destination); } else { levelRide = null; master.connect(ctx.destination); } // take 2: the bar-by-bar level rides on the whole mix
        const air = ctx.createBiquadFilter(); air.type = "lowpass"; air.frequency.value = CLASSIC ? 8200 : 6750;
        const compressor = ctx.createDynamicsCompressor(); compressor.threshold.value = -18; compressor.knee.value = 8; compressor.ratio.value = 3.5; compressor.attack.value = 0.005; compressor.release.value = 0.16;
        bus = ctx.createGain(); bus.connect(air); air.connect(compressor); compressor.connect(master);
        // One piano filter for this arrangement only. Other rooms keep the shared piano defaults.
        pianoBus = bus;
        if (!CLASSIC) {
          pianoBus = ctx.createBiquadFilter();
          pianoBus.frequency.value = 4200;
          pianoBus.Q.value = 0.4;
          pianoBus.connect(bus);
        }
        const room = ctx.createConvolver(), send = ctx.createGain(), wet = ctx.createGain(); reverbBuffer ??= reverb(); room.buffer = reverbBuffer; send.gain.value = CLASSIC ? 0.2 : 0.245; wet.gain.value = 0.85; bus.connect(send); send.connect(room); room.connect(wet); wet.connect(master);
        if (CLASSIC) {
          crackle = ctx.createBufferSource(); const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), data = buffer.getChannelData(0);
          for (let i = 0; i < data.length; i++) data[i] = (rnd() < 0.0003 ? (rnd() * 2 - 1) * 0.9 : 0) + (rnd() * 2 - 1) * 0.003; // a very faint record crackle
          crackle.buffer = buffer; crackle.loop = true; const high = ctx.createBiquadFilter(), crackleGain = ctx.createGain(); high.type = "highpass"; high.frequency.value = 1400; crackleGain.gain.value = 0.1; crackle.connect(high); high.connect(crackleGain); crackleGain.connect(master); crackle.start();
        } else {
          // Start the musical random sequence at the same point as the 48 kHz master,
          // without allocating or playing the classic three-second crackle loop.
          seed = 1482251937;
        }
        playing = true; barIndex = 0; noteCount = 0; const run = ++runId;
        realPiano.load(ctx).then(() => { if (!playing || run !== runId) return; nextTime = ctx.currentTime + 0.25; scheduleBar(); }); // the piano samples load on the first tap (about 1 MB, once); the first bar waits for them
        return true;
      } catch { playing = false; return false; }
    },
    stop() {
      if (!playing) return;
      playing = false; clearTimeout(timer); timer = 0;
      const old = master, oldCrackle = crackle;
      try { old.gain.cancelScheduledValues(ctx.currentTime); old.gain.setValueAtTime(Math.max(0.0001, old.gain.value), ctx.currentTime); old.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7); } catch { /* the graph may already be gone */ }
      setTimeout(() => { try { oldCrackle?.stop(); old?.disconnect(); } catch { /* already stopped */ } }, 1500);
    },
    state: () => ({ playing, context: ctx ? ctx.state : "none", bars: barIndex, notes: noteCount, title: BAY_TITLE.zh, titleEn: BAY_TITLE.en, piano: realPiano.ready() }),
  };
}
