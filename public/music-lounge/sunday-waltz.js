// "週日華爾滋" / "Sunday Waltz": the Music Lounge's thirteenth track and its first waltz (Paul, 2026-12-03: add one more piece; Claude wrote it).
// A slow, warm waltz in three, 84 beats a minute, in E-flat major: a rolled bass note on one, soft comp chords on two and three, a brushed shaker, a real piano for the tune (piano.js: Salamander
// Grand Piano, CC BY 3.0, credited on the page), a small bell doubling the lifted phrase, and a quiet pad under the middle part. Everything is written here note by note; no sample of a recorded song is used.
// The form is thirty-two bars: A (8 bars: Ebmaj9, Cm9, Abmaj9, Bb13, Gm7, Cm9, Fm7, Bb13), A again with the tune lifted to G5 and one peak on Bb5, B (8 bars, half notes over a pad: the
// chords move Ab, Bb13, Gm7, Cm9, Fm7, Bb13, Eb, Bb13sus so the last bar leans back home), then A once more, softer, ending on a held E-flat. Nothing plays until the visitor taps play; start() runs inside that tap.
import { createPiano } from "/prototype/roomverse-3d/piano.js?v=auto";
const realPiano = createPiano(), PIANO_K = 3.0;
const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
const BPM = 84, STEP = 60 / BPM / 4, BAR_STEPS = 12, FORM_BARS = 32; // twelve sixteenth steps in a bar of three beats; about 69 s a time through
const CH = {
  Eb:  { bass: 39, comp: [55, 58, 62, 65] },   // Ebmaj9: G Bb D F
  Cm:  { bass: 36, comp: [58, 62, 63, 67] },   // Cm9: Bb D Eb G
  Ab:  { bass: 44, comp: [55, 58, 60, 63] },   // Abmaj9: G Bb C Eb
  B13: { bass: 46, comp: [53, 56, 62, 67] },   // Bb13: F Ab D G
  Gm:  { bass: 43, comp: [58, 62, 65, 67] },   // Gm7: Bb D F G
  Fm:  { bass: 41, comp: [56, 60, 63, 65] },   // Fm7: Ab C Eb F
  Bs:  { bass: 46, comp: [53, 58, 63, 67] },   // Bb13sus: F Bb Eb G
};
const FORM = [
  "Eb", "Cm", "Ab", "B13", "Gm", "Cm", "Fm", "B13",   // A
  "Eb", "Cm", "Ab", "B13", "Gm", "Cm", "Fm", "B13",   // A, tune lifted
  "Ab", "B13", "Gm", "Cm", "Fm", "B13", "Eb", "Bs",   // B
  "Eb", "Cm", "Ab", "B13", "Gm", "Cm", "B13", "Eb",   // A, softer, home
];
// melody rows per bar: [step, midi, length in steps]. Strong beats sit on chord tones; the colour notes (the ninth, the sixth) fall on the weaker beats.
const MELODY = [
  [[0, 70, 6], [6, 74, 3], [9, 72, 3]], [[0, 70, 8], [8, 67, 4]], [[0, 68, 4], [4, 72, 4], [8, 75, 4]], [[0, 74, 6], [6, 72, 3], [9, 70, 3]],
  [[0, 67, 4], [4, 70, 4], [8, 74, 4]], [[0, 75, 6], [6, 74, 3], [9, 72, 3]], [[0, 72, 6], [6, 68, 3], [9, 70, 3]], [[0, 70, 4], [4, 68, 4], [8, 67, 4]],
  [[0, 75, 6], [6, 79, 3], [9, 77, 3]], [[0, 75, 8], [8, 74, 4]], [[0, 72, 4], [4, 75, 4], [8, 79, 4]], [[0, 77, 6], [6, 79, 3], [9, 77, 3]],
  [[0, 74, 4], [4, 77, 4], [8, 79, 4]], [[0, 82, 6], [6, 79, 3], [9, 77, 3]], [[0, 75, 6], [6, 72, 3], [9, 68, 3]], [[0, 74, 4], [4, 72, 4], [8, 70, 4]],
  [[0, 72, 6], [6, 75, 6]], [[0, 74, 6], [6, 77, 6]], [[0, 74, 6], [6, 70, 6]], [[0, 72, 8], [8, 70, 4]],
  [[0, 72, 6], [6, 75, 6]], [[0, 77, 4], [4, 74, 4], [8, 79, 4]], [[0, 79, 8], [8, 77, 4]], [[0, 77, 6], [6, 75, 3], [9, 74, 3]],
  [[0, 70, 6], [6, 74, 3], [9, 72, 3]], [[0, 70, 8], [8, 67, 4]], [[0, 68, 4], [4, 72, 4], [8, 75, 4]], [[0, 74, 6], [6, 72, 3], [9, 70, 3]],
  [[0, 67, 4], [4, 70, 4], [8, 74, 4]], [[0, 75, 6], [6, 74, 3], [9, 72, 3]], [[0, 74, 6], [6, 72, 3], [9, 70, 3]], [[0, 75, 12]],
];
const GAIN = [ // melody level per bar: A at 1, the lifted A a touch warmer, B quieter and open, the last A softer
  1, 1, 1, 1, 1, 1, 1, 1,
  1.04, 1.04, 1.06, 1.06, 1.06, 1.1, 1.04, 1.02,
  0.86, 0.86, 0.84, 0.84, 0.86, 0.9, 0.92, 0.88,
  0.9, 0.88, 0.88, 0.86, 0.86, 0.84, 0.82, 0.8,
];
export const WALTZ_TITLE = { zh: "週日華爾滋", en: "Sunday Waltz" };
export const WALTZ_BARS = FORM_BARS;

export function createSundayWaltz() {
  let ctx = null, bus = null, master = null, timer = 0, playing = false, nextTime = 0, barIndex = 0, noteCount = 0, seed = 31, noise = null, reverbBuffer = null, runId = 0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // fixed seed: the same small variations every time
  const jitter = (ms) => (rnd() - 0.5) * 2 * ms / 1000;
  const vary = (gain) => gain * (0.92 + rnd() * 0.16);
  const noiseBuffer = () => {
    if (!noise) { const length = Math.floor(ctx.sampleRate * 0.4); noise = ctx.createBuffer(1, length, ctx.sampleRate); const data = noise.getChannelData(0); for (let i = 0; i < length; i++) data[i] = rnd() * 2 - 1; }
    return noise;
  };
  const shaker = (time, gain) => { // a brush on a snare skin: band-passed noise, very short
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = noiseBuffer(); band.type = "bandpass"; band.frequency.value = 5600; band.Q.value = 0.8;
    g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(gain, time + 0.018); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.11); src.connect(band); band.connect(g); g.connect(bus); src.start(time); src.stop(time + 0.13);
  };
  const bass = (time, midi, gain, length) => { // a warm upright-like bass: a sine with a quiet octave, plucked
    const out = ctx.createGain(), low = ctx.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 400;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + 0.02); out.gain.exponentialRampToValueAtTime(gain * 0.5, time + 0.22); out.gain.exponentialRampToValueAtTime(0.0001, time + length);
    for (const [ratio, level, type] of [[1, 1, "sine"], [2, 0.2, "triangle"]]) { const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = type; osc.frequency.value = hz(midi) * ratio; g.gain.value = level; osc.connect(g); g.connect(out); osc.start(time); osc.stop(time + length + 0.05); }
    out.connect(low); low.connect(bus); noteCount += 1;
  };
  const piano = (time, midi, gain, length, pan = 0) => { // a real piano note, or a simple synth if the samples could not load
    if (realPiano.play(ctx, bus, time, midi, gain * PIANO_K, length, pan, (rnd() - 0.5) * 6)) { noteCount += 1; return; } // a few cents of drift per note, so repeated notes are not identical copies
    const out = ctx.createGain(), osc = ctx.createOscillator(), osc2 = ctx.createOscillator(); osc.type = "triangle"; osc2.type = "sine"; osc.frequency.value = hz(midi); osc2.frequency.value = hz(midi) * 2;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + 0.01); out.gain.exponentialRampToValueAtTime(0.0001, time + length); osc.connect(out); osc2.connect(out); out.connect(bus); osc.start(time); osc2.start(time); osc.stop(time + length + 0.05); osc2.stop(time + length + 0.05); noteCount += 1;
  };
  const bell = (time, midi, gain) => { // a small bell: a sine with two quieter inharmonic partials and a quick ring-out
    const out = ctx.createGain(); out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + 0.004); out.gain.exponentialRampToValueAtTime(0.0001, time + 1.1);
    for (const [ratio, level] of [[1, 1], [2.76, 0.26], [5.4, 0.07]]) { const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = "sine"; osc.frequency.value = hz(midi) * ratio; g.gain.value = level; osc.connect(g); g.connect(out); osc.start(time); osc.stop(time + 1.2); }
    out.connect(bus); noteCount += 1;
  };
  const pad = (time, midi, gain, length) => { // a quiet sustained note with a slow swell, for the middle part
    const out = ctx.createGain(), low = ctx.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 1600;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + 0.5); out.gain.setValueAtTime(gain, time + length - 0.6); out.gain.exponentialRampToValueAtTime(0.0001, time + length);
    for (const detune of [-5, 5]) { const osc = ctx.createOscillator(); osc.type = "triangle"; osc.frequency.value = hz(midi); osc.detune.value = detune; osc.connect(out); osc.start(time); osc.stop(time + length + 0.05); }
    out.connect(low); low.connect(bus); noteCount += 1;
  };
  const reverb = () => { // an airy room
    const length = Math.floor(ctx.sampleRate * 2.0), buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) { const data = buffer.getChannelData(channel); let last = 0; for (let i = 0; i < length; i++) { last = last * 0.66 + (rnd() * 2 - 1) * 0.34; data[i] = last * Math.pow(1 - i / length, 2.65); } }
    return buffer;
  };
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  // Bars flex a little, the way a pianist leans into the end of a phrase: a touch slower on the last bar of each four-bar phrase, a touch quicker on the first bar after it.
  const rubato = (section) => section === 30 ? 1.05 : section === 31 ? 1.14 : section % 4 === 3 ? 1.035 : section % 4 === 0 ? 0.99 : 1;
  const GRACE = { 8: 74, 13: 80, 22: 77 }; // a quick grace note just before the first tune note of these bars (D before Eb, Ab before Bb, F before G)
  const scheduleIntro = () => { // the very first bar, once: a rolled E-flat arpeggio climbing into the tune, with a bell on its last two notes (the first ten seconds were asked to be stronger)
    const t0 = ctx.currentTime + 0.25, step = STEP * 1.3, at = (i) => t0 + i * step;
    [[0, 51, 0.05], [1.5, 55, 0.045], [3, 58, 0.052], [4.5, 62, 0.058], [6, 65, 0.064], [7.5, 70, 0.072], [9, 74, 0.082], [10.5, 77, 0.074]]
      .forEach(([i, midi, g], k) => piano(at(i) + jitter(4), midi, g, step * (12 - i), -0.25 + k * 0.07));
    bass(at(0), 39, 0.17, step * 7);
    bell(at(9), 86, 0.013); bell(at(10.5), 89, 0.011);
    CH.Eb.comp.forEach((midi, k) => pad(at(1.5) + k * 0.02, midi, 0.01, step * 11));
    return t0 + BAR_STEPS * step;
  };
  const scheduleBar = () => {
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05; // after a background pause pick up from now instead of piling the missed notes on top of one another
    const section = barIndex % FORM_BARS, chord = CH[FORM[section]], t0 = nextTime, last = section === 31;
    const opening = barIndex < 4; // the first four bars of the first time through get a richer start
    const step = STEP * rubato(section), pos = t => Math.max(0, t), boost = opening ? 1.32 : 1.15;
    // Lean towards two, relax on three and lift the hand just before the next harmony.
    const breath = Math.sin(section * 1.82);
    const at = i => t0 + i * step + (i === 0 ? 0 : i < 6 ? -0.012 : i < 9 ? 0.011 : 0.019) * (1 + 0.23 * breath);
    const same = FORM[(section + 1) % FORM_BARS] === FORM[section];
    const pedal = last ? 13.2 : same ? 12.32 : section % 4 === 3 ? 11.35 : 11.82;
    const phrase = [0.98, 0.91, 1, 0.83][section % 4];
    // left hand: the bass note on one, with a piano note an octave above it for body (pedal: it rings through the bar)
    bass(pos(at(0) + jitter(4)), chord.bass, 0.18 * phrase, step * (last ? 9 : 4.5));
    piano(pos(at(0) + jitter(3)), chord.bass + 12, vary(0.053) * boost * phrase, step * pedal, -0.3);
    if (last) chord.comp.forEach((midi, i) => piano(pos(at(0) + 0.038 + i * 0.043 + jitter(4)), midi, 0.053, step * 13.25, -0.2 + i * 0.13)); // the closing bar rolls one long chord
    else if (section >= 16 && section < 24) { // the middle part: a slowly rolled chord, a soft echo of its top notes, and the pad
      chord.comp.forEach((midi, k) => piano(pos(at(0) + 0.03 + k * 0.04 + jitter(4)), midi, vary(0.031) * phrase, step * pedal, -0.15 + k * 0.1));
      piano(pos(at(6) + jitter(5)), chord.comp[3], vary(0.026), step * 5, 0.1); piano(pos(at(9) + jitter(5)), chord.comp[2], vary(0.022), step * 4, 0.08);
      chord.comp.forEach((midi, k) => pad(pos(at(0) + k * 0.02), midi, 0.011, step * 12.5));
    } else { // the A parts: a flowing broken chord up and back down, in eighth notes (the hand moves like a real waltz accompaniment, not blocks)
      [[2, 1, 0.036], [4, 2, 0.04], [6, 3, 0.046], [8, 2, 0.038], [10, 1, 0.032]].forEach(([i, k, g]) => piano(pos(at(i) + jitter(6)), chord.comp[k], vary(g) * boost * phrase * (i === 10 ? 0.79 : 1), step * Math.min(pedal - i, 5.8 + 0.35 * breath), -0.12 + k * 0.08));
      if (opening) chord.comp.forEach((midi, k) => pad(pos(at(0) + k * 0.02), midi, 0.012, step * 12.5)); // a soft pad under the opening bars
    }
    // brushes: a touch on every beat, lighter between (half strength on the very first bar so the start builds)
    if (!last) { const f = barIndex === 0 ? 0.4 : 0.84 * phrase; shaker(pos(at(0) + jitter(3)), 0.04 * f); shaker(pos(at(4) + jitter(3)), 0.03 * f); shaker(pos(at(8) + jitter(3)), 0.032 * f); for (const i of [2, 6, 10]) shaker(pos(at(i) + jitter(3)), 0.012 * f); }
    // the melody: phrase-shaped (higher notes a little louder, an answering bar settles at its end), a hair behind the left hand, notes overlapping a little like a held pedal
    const gain = GAIN[section] * (opening ? 1.12 : 1), row = MELODY[section];
    if (GRACE[section]) piano(pos(at(0) - 0.05 + jitter(3)), GRACE[section], vary(0.05) * gain, 0.12, 0.2);
    row.forEach(([i, midi, length], k) => {
      const contour = 1 + clamp((midi - 72) * 0.012, -0.1, 0.14), settle = k === row.length - 1 && section % 2 === 1 && !last ? 0.92 : 1;
      const t = pos(at(i) + 0.012 + (k === 0 ? 0.006 : 0) + jitter(6)), hold = section >= 16 && section < 24 ? 2.2 : 1.6;
      piano(t, midi, vary(0.1) * gain * contour * settle, step * (length + hold) * (last ? 1.3 : 1), 0.2);
      if (section >= 8 && section < 16 && i === 0) bell(t, midi + 12, 0.013 * gain); // the lifted A gets a small bell on each downbeat
      if (opening && i === 0 && section % 2 === 0) bell(t, midi + 12, 0.012 * gain); // and so do the first two phrases of the opening
    });
    barIndex += 1; nextTime += BAR_STEPS * step;
    timer = setTimeout(scheduleBar, Math.max(50, (nextTime - ctx.currentTime - 0.6) * 1000));
  };
  return {
    // Call from inside a tap. Returns true if it started.
    start() {
      if (playing) return true;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext; if (!AudioContextClass) return false;
      try {
        ctx ??= new AudioContextClass(); ctx.resume?.(); seed = 31;
        master = ctx.createGain(); master.gain.setValueAtTime(0.0001, ctx.currentTime); master.gain.exponentialRampToValueAtTime(0.72, ctx.currentTime + 0.35); master.connect(ctx.destination);
        const air = ctx.createBiquadFilter(); air.type = "lowpass"; air.frequency.value = 7600;
        const compressor = ctx.createDynamicsCompressor(); compressor.threshold.value = -18; compressor.knee.value = 8; compressor.ratio.value = 3.5; compressor.attack.value = 0.005; compressor.release.value = 0.18;
        bus = ctx.createGain(); bus.connect(air); air.connect(compressor); compressor.connect(master);
        const room = ctx.createConvolver(), send = ctx.createGain(), wet = ctx.createGain(); reverbBuffer ??= reverb(); room.buffer = reverbBuffer; send.gain.value = 0.22; wet.gain.value = 0.85;
        const early = ctx.createDelay(0.2), floor = ctx.createBiquadFilter(), top = ctx.createBiquadFilter();
        early.delayTime.value = 0.019;
        floor.type = "highpass"; floor.frequency.value = 168; floor.Q.value = 0.61;
        top.type = "lowpass"; top.frequency.value = 4000; top.Q.value = 0.6;
        bus.connect(send); send.connect(early); early.connect(floor); floor.connect(room);
        room.connect(top); top.connect(wet); wet.connect(compressor);
        playing = true; barIndex = 0; noteCount = 0; const run = ++runId;
        realPiano.load(ctx).then(() => { if (!playing || run !== runId) return; nextTime = scheduleIntro(); scheduleBar(); }); // the piano samples load on the first tap (about 1 MB, once); the first bar waits for them
        return true;
      } catch { playing = false; return false; }
    },
    stop() {
      if (!playing) return;
      playing = false; clearTimeout(timer); timer = 0;
      const old = master;
      try { old.gain.cancelScheduledValues(ctx.currentTime); old.gain.setValueAtTime(Math.max(0.0001, old.gain.value), ctx.currentTime); old.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7); } catch { /* the graph may already be gone */ }
      setTimeout(() => { try { old?.disconnect(); } catch { /* already stopped */ } }, 1500);
    },
    state: () => ({ playing, context: ctx ? ctx.state : "none", bars: barIndex, notes: noteCount, title: WALTZ_TITLE.zh, titleEn: WALTZ_TITLE.en, piano: realPiano.ready() }),
  };
}
