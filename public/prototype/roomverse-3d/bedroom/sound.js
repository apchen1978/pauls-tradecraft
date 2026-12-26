// Room 02's record (Paul, 2026-11-17: the bedroom is a New York room with a record player by the window; give it one piece with a Brooklyn feel, a simple rhythm, a real piano and no MIDI sound).
// "布魯克林窗台" / "Brooklyn Windowsill": a boom-bap beat at 84 beats a minute with swung sixteenths (a dusty kick and snare and a closed hat made from noise and sine sweeps, no samples), a round
// sub bass, a rolled jazz-chord comp and a laid-back pentatonic melody on a real piano (piano.js: Salamander Grand Piano, CC BY 3.0, credited on the page), over a faint record crackle. The four
// chords are Dm9, G13, Cmaj9 and Am7 (a ii-V-I-vi turn); the form is sixteen bars: two bars of beat and comp, then the melody comes in, a second melody a little higher, and a breakdown with no kick
// before it goes round again. Everything is written here note by note; nothing is borrowed. Nothing plays until the visitor taps the record corner (browsers allow sound only after a tap);
// start() must be called from inside that tap. It plays until stopped or the visitor leaves.
// Side B (Paul, 2026-11-17: a second piece for the same record): "防火梯的雨" / "Fire Escape Rain", a slow late-night turn at 68 beats a minute: a brushed backbeat, a
// soft round bass, a rolled Fmaj9 - Em7 - Dm9 - G13 comp and a sparse major-pentatonic melody on the same real piano, with a little rain on the window instead of record dust.
// Nothing is borrowed here either. next() walks the record: stopped -> side A -> flip to side B -> stopped.
import { createPiano } from "../piano.js?v=auto";
import { createStrings } from "../strings.js?v=auto"; // Paul 2026-11-28: real strings (CC0 violin section) under the orchestral lead
const realStrings = createStrings(), STRINGS_K = 1.0; // STRINGS_K levels the sampled strings against the synthesised ones they replace
const realPiano = createPiano(), PIANO_K = 3.0; // PIANO_K scales the synth-era levels to the louder piano samples
const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
const BPM = 84, STEP = 60 / BPM / 4, SWING = 0.2, BAR_STEPS = 16, FORM_BARS = 32; // sixteen steps a bar; the form is the old sixteen bars, then that shape again, then a two-bar cadence
export const RECORD_A_BARS = FORM_BARS; // Room 03 plays side A once through and then moves on
const CHORDS = [
  { bass: 38, comp: [53, 57, 60, 64] },   // Dm9
  { bass: 43, comp: [53, 59, 62, 64] },   // G13
  { bass: 36, comp: [52, 55, 59, 62] },   // Cmaj9
  { bass: 45, comp: [55, 60, 64, 67] },   // Am7
];
// melodies: [step, midi, length in steps] per bar (a pentatonic line over the chords)
const MELODY_A = [
  [[2, 69, 6], [10, 72, 2], [12, 69, 4]],   // Dm9: A C A
  [[0, 67, 4], [6, 65, 2], [8, 64, 8]],     // G13: G F E
  [[2, 64, 4], [8, 67, 6], [14, 69, 2]],    // Cmaj9: E G A
  [[0, 72, 6], [8, 69, 4], [12, 67, 4]],    // Am7: C A G
];
const MELODY_B = [
  [[0, 72, 4], [4, 74, 2], [8, 72, 4], [12, 69, 4]],   // Dm9: C D C A
  [[2, 71, 4], [8, 67, 4], [12, 65, 2], [14, 67, 2]],  // G13: B G F G
  [[0, 76, 4], [6, 74, 2], [8, 72, 4], [14, 71, 2]],   // Cmaj9: E D C B
  [[0, 69, 8], [10, 72, 4], [14, 76, 2]],              // Am7: A, C, then up to E
];

// Side B. Same shape as side A: [step, midi, length in steps] per bar, four chords, sixteen bars.
const BPM_B = 68, SWING_B = 0.12;
const CHORDS_B = [
  { bass: 41, comp: [55, 57, 60, 64] },   // Fmaj9
  { bass: 40, comp: [55, 59, 62, 64] },   // Em7
  { bass: 38, comp: [53, 57, 60, 64] },   // Dm9
  { bass: 43, comp: [53, 59, 62, 64] },   // G13
];
const MELODY_B_A = [
  [[0, 76, 6], [8, 72, 4], [12, 69, 4]],    // Fmaj9: E C A
  [[2, 71, 4], [8, 67, 6]],                 // Em7: B G
  [[0, 69, 4], [6, 72, 2], [8, 76, 6]],     // Dm9: A C E
  [[2, 74, 4], [8, 71, 4], [12, 67, 4]],    // G13: D B G
];
const MELODY_B_B = [
  [[0, 79, 4], [6, 76, 2], [8, 72, 8]],     // Fmaj9: G E C
  [[0, 76, 6], [8, 74, 2], [10, 71, 6]],    // Em7: E D B
  [[2, 72, 4], [8, 69, 4], [12, 72, 4]],    // Dm9: C A C
  [[0, 71, 6], [8, 74, 4], [14, 76, 2]],    // G13: B D, then up to E
];
// Opt-in 32-bar hand-written melody for Side B (?take=v2-melody only; MELODY_B_A/B above are untouched).
// Range F4 (65) to A5 (81) = 16 semitones (octave + major 3rd). Every note is a chord tone or diatonic extension of its bar.
// Form: 0-3 intro -> 4-11 verse call/response -> 12-15 breakdown breath & climb -> 16-19 Hook statement (16-17 spotlight, 18-19 lift)
// -> 20-23 Hook varied repeat & A5 peak -> 24-27 memory echo -> 28-31 breath & F cadence.
const FIRE_ESCAPE_V2_MELODY = {
  0: [],                                                             // Fmaj9: rain and rolled comp alone
  1: [[10, 71, 6]],                                                  // Em7: soft B4 sigh before drums enter
  2: [[0, 72, 4], [6, 69, 4], [12, 67, 4]],                          // Dm9: intro motif C5 A4 G4
  3: [[2, 69, 6], [10, 67, 5]],                                      // G13: settles A4 G4
  4: [[2, 69, 4], [8, 72, 4], [14, 74, 2]],                          // Fmaj9: Verse call 1 (A4 C5 + pickup D5)
  5: [[0, 76, 6], [8, 74, 4], [12, 71, 4]],                          // Em7: Verse answer 1 (E5 D5 B4)
  6: [[2, 72, 4], [8, 69, 4], [14, 67, 2]],                          // Dm9: Verse call 2 (C5 A4 + pickup G4)
  7: [[0, 69, 6], [10, 71, 4]],                                      // G13: Verse answer 2 (A4 B4), open breath
  8: [[0, 72, 4], [6, 74, 2], [8, 76, 6]],                           // Fmaj9: Verse call 3 (C5 D5 E5)
  9: [[2, 74, 4], [8, 71, 4], [14, 74, 2]],                          // Em7: Verse answer 3 (D5 B4 + pickup D5)
  10: [[0, 76, 4], [6, 74, 2], [8, 72, 6]],                          // Dm9: Verse call 4 (E5 D5 C5)
  11: [[2, 71, 6], [12, 69, 4]],                                     // G13: Verse answer 4 (B4 A4)
  12: [[4, 69, 8]],                                                  // Fmaj9: breakdown, single held A4
  13: [],                                                            // Em7: pure breath (hats, comp, rain)
  14: [[4, 72, 4], [10, 74, 4], [14, 76, 2]],                        // Dm9: drums return, climb C5 D5 E5
  15: [[0, 74, 6], [10, 76, 4], [14, 79, 2]],                        // G13: cresting pickup D5 E5 G5 into Hook
  16: [[0, 79, 4], [6, 76, 2], [8, 77, 4], [12, 72, 4]],             // Fmaj9: Hook statement bar 1 (G5 E5 F5 C5, spotlight)
  17: [[0, 74, 6], [8, 71, 4], [14, 76, 2]],                         // Em7: Hook statement bar 2 (D5 B4 + pickup E5)
  18: [[0, 77, 4], [6, 76, 2], [8, 74, 4], [12, 72, 4]],             // Dm9: Hook statement bar 3 (F5 E5 D5 C5, drums re-enter)
  19: [[0, 74, 6], [10, 76, 4], [14, 79, 2]],                        // G13: Hook statement bar 4 (D5 E5 + pickup G5)
  20: [[0, 81, 4], [6, 79, 2], [8, 76, 4], [12, 72, 4]],             // Fmaj9: Hook variation bar 1 (peak A5 G5 E5 C5)
  21: [[0, 76, 4], [6, 74, 2], [8, 71, 6]],                          // Em7: Hook variation bar 2 (E5 D5 B4)
  22: [[2, 72, 4], [8, 74, 4], [12, 76, 4]],                         // Dm9: Hook variation bar 3 (syncopated C5 D5 E5)
  23: [[0, 77, 4], [6, 76, 2], [8, 74, 6]],                          // G13: Hook variation bar 4 (F5 E5 D5)
  24: [[2, 76, 4], [8, 72, 6]],                                      // Fmaj9: memory echo (E5 C5)
  25: [[4, 71, 4], [10, 67, 6]],                                     // Em7: memory answer (B4 G4)
  26: [[2, 69, 4], [8, 72, 4], [14, 74, 2]],                         // Dm9: memory lift (A4 C5 + pickup D5)
  27: [[0, 71, 6], [10, 69, 4]],                                     // G13: memory settle (B4 A4)
  28: [[4, 72, 6], [12, 69, 4]],                                     // Fmaj9: outro breakdown (C5 A4)
  29: [],                                                            // Em7: final breath before cadence
  30: [[2, 72, 4], [8, 69, 4], [14, 67, 2]],                         // Dm9: cadence approach echoing bar 2 (C5 A4 G4)
  31: [[0, 69, 4], [6, 65, 10]],                                     // Fmaj7: home resolution (A4 -> F4)
};
const FIRE_ESCAPE_V2_STRENGTH = {
  1: 0.78, 2: 0.84, 3: 0.82,
  4: 0.88, 5: 0.9, 6: 0.88, 7: 0.86, 8: 0.94, 9: 0.92, 10: 0.94, 11: 0.86,
  12: 0.78, 14: 0.9, 15: 0.96,
  16: 1.0, 17: 0.96, 18: 1.02, 19: 1.0,
  20: 1.08, 21: 1.02, 22: 0.98, 23: 0.96,
  24: 0.88, 25: 0.84, 26: 0.86, 27: 0.82,
  28: 0.78, 30: 0.82, 31: 0.78,
};
const TITLES = [{ zh: "布魯克林窗台", en: "Brooklyn Windowsill" }, { zh: "防火梯的雨", en: "Fire Escape Rain" }];

// Side A, richer (Paul, 2026-11-26: the beat and comp are good, the melody is thin and plain). The old A-B-A pentatonic loop stays below as the "classic" take
// (add ?take=classic to the page address to hear it). The new line is written bar by bar over the same four chords, all inside the C major scale:
// one motif, E-G-A (rising, then held), is asked, answered, moved up a step, and turned into a rhythm shift; the B phrase climbs to the one high G of the piece
// (bar 9) and falls back; the breakdown bars quote the old calm line; the second pass adds a third below, a soft electric piano, a bell on the peaks and a pad.
// [step, midi, length in steps] per bar; the key is the bar's place in the sixteen (bars 0 and 1 are the beat alone).
// R&B atmosphere (Paul, 2026-11-26: the first piece of Room 02 should feel like R&B). The beat and the sub bass keep their skeleton. What changes is the colour and the singing:
// a warm electric piano rolls every chord with the piano, the melody slides into its phrases and in the second pass some notes land a sixteenth early, a wordless "ooh" sits under the climb,
// and the bass glides to the next root at the end of every fourth bar.
// The melody voice (Paul, 2026-11-26: the piano on top does not blend with the low, dark beat and comp; try other instruments). ?lead=rhodes (the default), organ, sax, guitar or piano on the page
// address picks it, so the voices can be compared on the same link. LEAD_K evens the levels out against the piano. On the synthesized voices the first note of a phrase slides up into pitch
// from a semitone below, the way a singer or a horn does (the old semitone grace note on the piano clashed with the chord and is gone).
const TAKE = typeof location !== "undefined" ? new URLSearchParams(location.search).get("take") : null;
const CLASSIC = TAKE === "classic";
const VARIANT = CLASSIC ? null : (TAKE === "v2-rnb" || TAKE === "v2-hook" || TAKE === "v2-melody" ? TAKE : null);
const RNB = VARIANT === "v2-rnb";
const HOOK_V2 = VARIANT === "v2-hook";
const MELODY_B_V2 = VARIANT === "v2-melody";
// Side A take 2 (Paul 2026-12-26, the music rewrite after Series Night): the default from now on. ?take=brooklyn-v1 plays the take before it, ?take=classic the first one; v2-rnb and v2-hook keep the old line.
const BROOKLYN_V1 = TAKE === "brooklyn-v1";
const NEW_A = !CLASSIC && !RNB && !HOOK_V2 && !BROOKLYN_V1;
let LEAD = (() => { const v = typeof location !== "undefined" ? new URLSearchParams(location.search).get("lead") : null; return ["orchestra", "rhodes", "sax", "guitar", "piano"].includes(v) ? v : (RNB ? "rhodes" : "orchestra"); })(); // the organ voice below is kept in the code but not offered for now (Paul, 2026-11-27)
let SECTION_NOW = 0; // the bar of the form being scheduled, so the orchestral voice can bring in the horns at the answer
const LEAD_K = { orchestra: 0.7, orchestraHorn: 0.4, rhodes: 0.53, organ: 0.7, sax: 0.47, guitar: 1.3 };
// The story of the 32 bars (Paul 2026-11-27: it needs a strong sense of narrative and feeling; the organ should come in after the middle; lay a light sustained layer under the melody to glue it to the chords).
// Bars 0 to 7: the room alone, just the groove and the chords, with one faint bell at bar 7 as a hint. 8 to 11: the organ comes in softly (the question). 12 to 15: the breath, the drums thin out, one long note.
// 16 to 23: the answer, fuller, climbing to the one high A at bar 20 and then falling. 24 to 29: the memory, the first motif (E G) comes back quietly. 30 and 31 land on D.
// [step, midi, length in steps], keyed by the bar's place in the 32. The kick sits on steps 0 and 10 and the snare on 4 and 12, so the licks come in after the snare (6), on the half bar (8) and as pickups (14).
// Every note is a chord tone or an extension of the chord of its bar (bars cycle Dm9, G13, Cmaj9, Am7, starting with Dm9 at bar 0).
const LICKS = {
  8: [[8, 69, 7]],                                 // Dm9: the organ enters on one long A, swelling in
  9: [[6, 71, 2], [9, 67, 6]],                     // G13: B, then G
  10: [[6, 64, 2], [8, 67, 5]],                    // Cmaj9: the motif, E G
  11: [[6, 69, 2], [8, 72, 4], [14, 76, 2]],       // Am7: A C, and a pickup E
  12: [],                                          // Dm9: the breath, nothing but the layer
  13: [[8, 67, 8]],                                // G13: one long G
  14: [],                                          // Cmaj9: silence again
  15: [[12, 72, 2], [14, 76, 2]],                  // Am7: C E, breathing in
  16: [[6, 77, 4], [12, 74, 3]],                   // Dm9: the answer begins, F then D
  17: [[6, 79, 6], [12, 76, 3]],                   // G13: G, then E
  18: [[8, 76, 6]],                                // Cmaj9: E held
  19: [[6, 73, 2], [8, 76, 4], [14, 79, 2]],       // A7(b9): C# E, and a pickup G (the 7th): the climb, pulled up to the peak
  20: [[8, 81, 8]],                                // Dm9: the one high A, the peak of the piece
  21: [[6, 79, 3], [9, 77, 3], [12, 74, 3]],       // Bbmaj7 (borrowed): G F D, the 6th, the 5th and the 3rd, falling away
  22: [[8, 74, 3], [11, 72, 5]],                   // Cmaj9: D C
  23: [[6, 72, 2], [8, 69, 6]],                    // Am7: C A, settling
  24: [[8, 65, 8]],                                // Dm9: the memory begins on a held F
  25: [[6, 67, 2], [9, 64, 6]],                    // G13: G then E
  26: [[6, 64, 2], [8, 67, 6]],                    // Cmaj9: the first motif comes back, E G
  27: [[8, 69, 8]],                                // Am7: A held
  28: [[8, 69, 4], [12, 65, 3]],                   // Dm9: A F
  29: [[6, 67, 2], [8, 64, 6]],                    // G13: G E, then the last two bars land on D
};
const STRENGTH = { 8: .7, 9: .75, 10: .8, 11: .85, 13: .75, 15: .8, 16: .9, 17: 1, 18: .95, 19: 1, 20: 1.3, 21: 1.1, 22: .95, 23: .85, 24: .75, 25: .7, 26: .8, 27: .7, 28: .65, 29: .6 }; // how hard each bar is played: a shape with one peak
// Opt-in vocal-style pop/R&B melody (?take=v2-hook only; mutually exclusive with ?take=v2-rnb; LICKS above is untouched).
// Range E4 (64) to A5 (81) = 17 semitones (octave + 4th). Every note is a chord tone or diatonic/borrowed extension of its bar.
// Form: 2-3 motif hint -> 4-11 verse call/response -> 12-15 pre-chorus build + bar-15 breath -> 16-23 chorus (16-17 hook, 18-19 varied repeat, 20 peak A5, 21-23 descent) -> 24-29 memory -> 30-31 cadence to D5.
const HOOK_V2_LICKS = {
  2: [[6, 64, 3], [10, 67, 5]],                                       // Cmaj9: short intro motif seed (E4 -> G4)
  3: [[8, 69, 6]],                                                    // Am7: warm A4 answer
  4: [[2, 65, 3], [6, 69, 2], [9, 67, 3]],                            // Dm9: Verse call 1 (F4 A4 G4), tail breath
  5: [[4, 67, 2], [7, 64, 4], [14, 67, 2]],                           // G13: Verse answer 1 (G4 E4) + pickup G4
  6: [[0, 69, 3], [4, 67, 2], [7, 64, 4]],                            // Cmaj9: Verse call 2 (A4 G4 E4)
  7: [[4, 67, 2], [7, 69, 4], [14, 72, 2]],                           // Am7: Verse answer 2 (G4 A4) + pickup C5
  8: [[0, 74, 3], [4, 72, 2], [7, 69, 4]],                            // Dm9: Verse call 3 (D5 C5 A4)
  9: [[2, 67, 3], [6, 69, 2], [9, 71, 4]],                            // G13: Verse answer 3 (G4 A4 B4)
  10: [[2, 72, 3], [6, 71, 2], [9, 67, 4]],                           // Cmaj9: Verse call 4 (C5 B4 G4)
  11: [[4, 69, 4], [14, 69, 2]],                                      // Am7: Verse answer 4 (A4) + pickup A4
  12: [[0, 72, 2], [3, 74, 3], [8, 72, 2], [11, 69, 3]],              // Dm9: Pre-chorus climb (C5 D5 C5 A4)
  13: [[0, 71, 2], [3, 74, 2], [6, 76, 4], [12, 74, 2]],              // G13: Pre-chorus lift (B4 D5 E5 D5)
  14: [[0, 76, 2], [3, 74, 2], [6, 76, 3], [10, 79, 4]],              // Cmaj9: Pre-chorus crest (E5 D5 E5 G5)
  15: [[14, 76, 2]],                                                  // Am7: breath with riser, single pickup E5 into chorus
  16: [[0, 77, 3], [4, 76, 2], [7, 74, 3], [12, 72, 3]],              // Dm9: Chorus Core Hook bar 1 (F5 E5 D5 C5)
  17: [[0, 74, 2], [3, 76, 3], [8, 79, 5], [14, 76, 2]],              // G13: Chorus Core Hook bar 2 (D5 E5 G5) + pickup E5
  18: [[0, 76, 2], [3, 79, 3], [7, 76, 2], [10, 74, 3], [14, 72, 2]], // Cmaj9: Hook variation bar 1 (E5 G5 E5 D5 C5)
  19: [[0, 73, 3], [4, 76, 2], [7, 79, 4], [14, 79, 2]],              // A7(b9): Hook variation bar 2 (C#5 E5 G5) + pickup G5
  20: [[0, 81, 6], [8, 79, 3], [12, 77, 3]],                          // Dm9: Chorus peak A5 (81), gentle fall G5 F5
  21: [[2, 77, 3], [6, 74, 3], [10, 72, 4]],                          // Bbmaj7: borrowed descent (F5 D5 C5)
  22: [[0, 74, 3], [4, 72, 3], [8, 71, 4]],                           // Cmaj9: stepwise settle (D5 C5 B4)
  23: [[2, 72, 2], [6, 69, 6]],                                       // Am7: chorus close (C5 -> A4)
  24: [[2, 77, 3], [6, 76, 2], [9, 74, 5]],                           // Dm9: Memory echo of hook (F5 E5 D5)
  25: [[6, 74, 3], [10, 71, 4]],                                      // G13: sparse answer (D5 B4)
  26: [[4, 67, 3], [8, 69, 6]],                                       // Cmaj9: opening motif echo (G4 A4)
  27: [[8, 72, 6]],                                                   // Am7: soft held C5
  28: [[4, 74, 4], [10, 72, 4]],                                      // Dm9: D5 C5
  29: [[6, 71, 3], [10, 69, 4]],                                      // G13: B4 A4 into cadence
};
const HOOK_V2_STRENGTH = {
  2: .55, 3: .6, 4: .72, 5: .74, 6: .76, 7: .78, 8: .8, 9: .78, 10: .8, 11: .76,
  12: .84, 13: .88, 14: .94, 15: .82, 16: 1.0, 17: 1.02, 18: 1.04, 19: 1.06, 20: 1.18, 21: 1.0, 22: .9, 23: .84,
  24: .76, 25: .7, 26: .72, 27: .68, 28: .64, 29: .6,
};
// The harmony at the peak (Paul 2026-11-27: borrow a chord there, or add a turnaround). Bar 19 turns Am7 into A7(b9), the dominant that pulls the line up to the high A over Dm9 at bar 20 (the same chord Series Night uses before its wave);
// bar 21 turns G13 into Bbmaj7, a chord borrowed from the minor key, which falls to C on the next bar and gives the descent a bitter-sweet colour. The beat, the bass pattern and the comp rhythm stay as they were.
const CLIMAX_CHORDS = { 19: { bass: 45, comp: [55, 58, 61, 64] }, 21: { bass: 46, comp: [58, 62, 65, 69] } }; // A7(b9): G Bb C# E over A; Bbmaj7: Bb D F A
// Take 2 of side A. The story in one sentence: in the morning you sit on a Brooklyn windowsill and watch the sunlight climb the brick wall across the street; when the whole street is lit
// it is at its brightest, and then the light moves on and the room goes quiet. The instruments come in one after another (the piano chords and the bass, then the hats and the electric piano, then the drums with the tune at bar 4,
// a soft pad at bar 8, then at bar 16 the light comes on: sub, strings and horns), and leave the same way. The tune is written note by note. Its opening phrase (bars 4 to 7, three notes rising like
// the light climbing: A C D, then E G B) comes back unchanged at bar 16 and its first bar once more at bar 24. The one high note of the piece is the A at bar 20; bars 14 and 15 hold back before it.
// The last bar is one long low D. [step, midi, length in steps], keyed by the bar's place in the 32 (bars cycle Dm9, G13, Cmaj9, Am7; bar 19 is A7(b9) and bar 21 Bbmaj7).
const WINDOW_THEME = [
  [[2, 69, 2], [4, 72, 2], [6, 74, 6], [13, 72, 3]],   // Dm9: A C D, then C (the first light)
  [[0, 71, 4], [6, 67, 2], [8, 69, 8]],                // G13: B, G A
  [[2, 64, 2], [4, 67, 2], [6, 71, 6], [13, 69, 3]],   // Cmaj9: E G B, then A (the same rising shape one step on)
  [[0, 69, 4], [6, 67, 2], [8, 64, 8]],                // Am7 (A7 at bar 19): A G E, no C so it sits on both chords
];
const WINDOW_TUNE = {
  4: WINDOW_THEME[0], 5: WINDOW_THEME[1], 6: WINDOW_THEME[2], 7: WINDOW_THEME[3],
  8: [[2, 69, 2], [4, 72, 2], [6, 74, 4], [10, 76, 2], [12, 77, 4]],   // Dm9: the same start, and it keeps climbing: A C D E F
  9: [[0, 79, 6], [8, 76, 2], [10, 74, 6]],                            // G13: G E D
  10: [[2, 72, 2], [4, 74, 2], [6, 76, 6], [13, 74, 3]],               // Cmaj9: C D E, then D
  11: [[0, 72, 4], [6, 71, 2], [8, 69, 8]],                            // Am7: C B A
  12: [[4, 77, 4], [10, 76, 2], [12, 74, 4]],                          // Dm9: F E D, a sigh
  13: [[4, 76, 4], [10, 74, 2], [12, 71, 4]],                          // G13: E D B, the sigh a step lower
  14: [[4, 67, 10]],                                                   // Cmaj9: holding back, one long G
  15: [[12, 64, 2], [14, 67, 2]],                                      // Am7: only piano and bass, then E G lead into the return
  16: WINDOW_THEME[0], 17: WINDOW_THEME[1], 18: WINDOW_THEME[2], 19: WINDOW_THEME[3], // the light comes on: the opening phrase, unchanged, with the whole band
  20: [[0, 74, 2], [2, 77, 2], [4, 81, 8], [13, 79, 3]],               // Dm9: D F and up to the one high A, then G
  21: [[0, 77, 6], [8, 74, 4], [12, 70, 4]],                           // Bbmaj7: F D Bb, falling away
  22: [[2, 72, 2], [4, 71, 2], [6, 67, 6], [13, 69, 3]],               // Cmaj9: C B G, then A
  23: [[0, 69, 8], [10, 64, 6]],                                       // Am7: A, E
  24: WINDOW_THEME[0],                                                 // Dm9: the first light once more, quietly
  25: [[0, 71, 6], [8, 67, 8]],                                        // G13: B G
  26: [[4, 64, 2], [6, 67, 8]],                                        // Cmaj9: E G
  27: [[8, 69, 8]],                                                    // Am7: A
  28: [[4, 69, 4], [10, 65, 6]],                                       // Dm9: A F, the drums have gone
  29: [[4, 67, 4], [10, 64, 6]],                                       // G13: G E
  30: [[2, 69, 6], [10, 67, 4]],                                       // Dm9: A G
  31: [[0, 62, 30]],                                                   // Dm: one long low D
};
// How loud each bar is (the whole mix, after the compressor): one rise to bar 20 and down again, about 8 dB from the quiet start to the peak. Bars 14 and 15 hold back before the light comes on.
const WINDOW_LEVEL = [.62, .64, .7, .74, .8, .82, .84, .84, .88, .9, .92, .94, .98, 1, .82, .66, 1.1, 1.12, 1.15, 1.2, 1.42, 1.16, 1.08, 1, .9, .84, .78, .74, .68, .64, .6, .56];
export const windowTake = { theme: WINDOW_THEME, tune: WINDOW_TUNE, level: WINDOW_LEVEL }; // read by tests/roomverse-room02-brooklyn-bars16-17.spec.js
const SCALE = [0, 2, 4, 5, 7, 9, 11]; // C major, the key of all four chords
const thirdBelow = (midi) => { const pc = ((midi % 12) + 12) % 12, i = SCALE.indexOf(pc); if (i < 0) return midi - 4; const j = i - 2, octave = Math.floor(midi / 12) + (j < 0 ? -1 : 0); return octave * 12 + SCALE[(j + 7) % 7]; };

export function createRoomRecord() {
  let side = 0, ctx = null, bus = null, master = null, crackle = null, timer = 0, playing = false, nextTime = 0, barIndex = 0, noteCount = 0, seed = 11, rseed = 53, noise = null, reverbBuffer = null, hallBuffer = null, hallSend = null, runId = 0, shape = null;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // fixed seed: the same small variations every time, like a record
  const rrnd = () => (rseed = (rseed * 16807) % 2147483647) / 2147483647; // independent seed for ?take=v2-rnb so default rnd() never shifts
  const jitter = (ms) => (rnd() - 0.5) * 2 * ms / 1000;
  const vary = (gain) => gain * (0.9 + rnd() * 0.2);
  const rjitter = (ms) => (rrnd() - 0.5) * 2 * ms / 1000;
  const rvary = (gain) => gain * (0.9 + rrnd() * 0.2);
  const pos = (t) => Math.max(0, t);
  const noiseBuffer = () => { // soft noise for the drums
    if (!noise) { const length = Math.floor(ctx.sampleRate * 0.5); noise = ctx.createBuffer(1, length, ctx.sampleRate); const data = noise.getChannelData(0); for (let i = 0; i < length; i++) data[i] = rnd() * 2 - 1; }
    return noise;
  };
  const kick = (time, gain) => { // a sine that drops fast in pitch, with a short click
    const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = "sine"; osc.frequency.setValueAtTime(150, time); osc.frequency.exponentialRampToValueAtTime(46, time + 0.13);
    g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(gain, time + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.42); osc.connect(g); g.connect(bus); osc.start(time); osc.stop(time + 0.45); noteCount += 1;
  };
  const snare = (time, gain) => {
    if (!side) gain *= 0.39 + 0.045 * Math.sin(barIndex + time); // band-passed noise with a little tone underneath
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = noiseBuffer(); band.type = "bandpass"; band.frequency.value = side ? 2100 : 1510 + 155 * Math.sin(time * 3.2); band.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(gain, time + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.2); src.connect(band); band.connect(g); g.connect(bus); src.start(time); src.stop(time + 0.25);
    const osc = ctx.createOscillator(), og = ctx.createGain(); osc.type = "triangle"; osc.frequency.value = 188; og.gain.setValueAtTime(gain * (side ? 0.5 : 0.32), time); og.gain.exponentialRampToValueAtTime(0.0001, time + 0.11); osc.connect(og); og.connect(bus); osc.start(time); osc.stop(time + 0.14); noteCount += 1;
  };
  const hat = (time, gain, open) => {
    const src = ctx.createBufferSource(), high = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = noiseBuffer(); high.type = "highpass"; high.frequency.value = 7200;
    g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(gain, time + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, time + (open ? 0.24 : 0.05)); src.connect(high); high.connect(g); g.connect(bus); src.start(time); src.stop(time + 0.3);
  };
  const bass = (time, midi, gain, length, duck = false) => { // a round sub bass: a sine with a quiet octave; under ?take=v2-rnb high-passed above 60 Hz with kick ducking
    const t = pos(duck ? time + 0.032 : time), out = ctx.createGain(), low = ctx.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 320;
    out.gain.setValueAtTime(0.0001, t);
    if (duck) { out.gain.exponentialRampToValueAtTime(gain * 0.32, t + 0.025); out.gain.exponentialRampToValueAtTime(gain * 0.9, t + Math.min(0.135, length * 0.5)); out.gain.exponentialRampToValueAtTime(0.0001, t + length); }
    else { out.gain.exponentialRampToValueAtTime(gain, t + 0.02); out.gain.exponentialRampToValueAtTime(0.0001, t + length); }
    for (const [ratio, level, type] of [[1, 1, "sine"], [2, 0.2, "triangle"]]) { const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = type; osc.frequency.value = hz(midi) * ratio; g.gain.value = level; osc.connect(g); g.connect(out); osc.start(t); osc.stop(t + length + 0.05); }
    if (RNB && side === 0) { const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 68; hp.Q.value = 0.7; out.connect(hp); hp.connect(low); }
    else out.connect(low);
    low.connect(bus); noteCount += 1;
  };
  const piano = (time, midi, gain, length, pan = 0) => { // a real piano note, or a simple synth if the samples could not load
    if (realPiano.play(ctx, bus, time, midi, gain * PIANO_K, length, pan)) { noteCount += 1; return; }
    const out = ctx.createGain(), osc = ctx.createOscillator(), osc2 = ctx.createOscillator(); osc.type = "triangle"; osc2.type = "sine"; osc.frequency.value = hz(midi); osc2.frequency.value = hz(midi) * 2;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + 0.01); out.gain.exponentialRampToValueAtTime(0.0001, time + length); osc.connect(out); osc2.connect(out); out.connect(bus); osc.start(time); osc2.start(time); osc.stop(time + length + 0.05); osc2.stop(time + length + 0.05); noteCount += 1;
  };
  const reverb = () => { // a small, dark room
    const length = Math.floor(ctx.sampleRate * 1.4), buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) { const data = buffer.getChannelData(channel); let last = 0; for (let i = 0; i < length; i++) { last = last * 0.55 + (rnd() * 2 - 1) * 0.45; data[i] = last * Math.pow(1 - i / length, 2.6); } }
    return buffer;
  };
  const hall = () => { // a longer, softer, darker tail only the melody sings into, so it floats above the groove
    const length = Math.floor(ctx.sampleRate * 2.8), buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) { const data = buffer.getChannelData(channel); let a = 0, b = 0; for (let i = 0; i < length; i++) { a = a * 0.86 + (rnd() * 2 - 1) * 0.14; b = b * 0.6 + a * 0.4; data[i] = b * 2.2 * Math.pow(1 - i / length, 2.2) * Math.min(1, i / (ctx.sampleRate * 0.05)); } }
    return buffer;
  };
  const keys = (time, midi, gain, length, pan = 0) => { // a soft electric piano: a round sine with a short bell-like overtone
    const out = ctx.createGain(); out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + 0.01); out.gain.exponentialRampToValueAtTime(0.0001, time + length);
    for (const [ratio, level, type, share] of [[1, 1, "sine", 1], [2, 0.22, "triangle", 0.6], [4, 0.1, "sine", 0.2]]) { const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = type; osc.frequency.value = hz(midi) * ratio; g.gain.setValueAtTime(level, time); g.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.12, length * share)); osc.connect(g); g.connect(out); osc.start(time); osc.stop(time + length + 0.05); }
    const place = ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (place) { place.pan.value = pan; out.connect(place); place.connect(bus); } else out.connect(bus); noteCount += 1;
  };
  const bell = (time, midi, gain, length, pan = 0) => { // a small bell on the peaks: three sine partials that die away at different speeds
    const out = ctx.createGain(); out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + 0.004); out.gain.exponentialRampToValueAtTime(0.0001, time + length);
    for (const [ratio, level, share] of [[1, 1, 1], [2.76, 0.3, 0.4], [5.4, 0.08, 0.18]]) { const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = "sine"; osc.frequency.value = hz(midi) * ratio; g.gain.setValueAtTime(level, time); g.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.1, length * share)); osc.connect(g); g.connect(out); osc.start(time); osc.stop(time + length + 0.05); }
    const place = ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (place) { place.pan.value = pan; out.connect(place); place.connect(bus); } else out.connect(bus); noteCount += 1;
  };
  const pad = (time, midis, gain, length, pan = 0) => { // a slow swell of the chord under the breakdown: two softly detuned triangles a note, a low-pass, a long attack and release
    const out = ctx.createGain(), low = ctx.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 900;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + length * 0.45); out.gain.exponentialRampToValueAtTime(0.0001, time + length);
    for (const midi of midis) for (const cents of [-5, 5]) { const osc = ctx.createOscillator(); osc.type = "triangle"; osc.frequency.value = hz(midi) * Math.pow(2, cents / 1200); osc.connect(out); osc.start(time); osc.stop(time + length + 0.05); }
    out.connect(low);
    if (pan && ctx.createStereoPanner) { const place = ctx.createStereoPanner(); place.pan.value = pan; low.connect(place); place.connect(bus); } else low.connect(bus);
    noteCount += 1;
  };
  const ooh = (time, midi, gain, length) => { // a wordless backing vocal: two softly detuned triangles through a vowel-like band, a slow attack, a little vibrato
    const out = ctx.createGain(), vowel = ctx.createBiquadFilter(); vowel.type = "bandpass"; vowel.frequency.value = 650; vowel.Q.value = 1.1;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + 0.25); out.gain.exponentialRampToValueAtTime(0.0001, time + length);
    const lfo = ctx.createOscillator(), depth = ctx.createGain(); lfo.frequency.value = 5.2; depth.gain.value = 3; lfo.connect(depth); lfo.start(time); lfo.stop(time + length + 0.05);
    for (const cents of [-6, 6]) { const osc = ctx.createOscillator(); osc.type = "triangle"; osc.frequency.value = hz(midi) * Math.pow(2, cents / 1200); depth.connect(osc.detune); osc.connect(out); osc.start(time); osc.stop(time + length + 0.05); }
    out.connect(vowel); vowel.connect(bus); noteCount += 1;
  };
  const slide = (time, fromMidi, toMidi, gain, length) => { // the bass glides from one root to the next
    const out = ctx.createGain(), low = ctx.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 300;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + 0.02); out.gain.exponentialRampToValueAtTime(0.0001, time + length);
    const osc = ctx.createOscillator(); osc.type = "sine"; osc.frequency.setValueAtTime(hz(fromMidi), time); osc.frequency.exponentialRampToValueAtTime(hz(toMidi), time + length * 0.8); osc.connect(out); osc.start(time); osc.stop(time + length + 0.05);
    out.connect(low); low.connect(bus); noteCount += 1;
  };
  const leadOut = (node, pan) => { const place = ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (place) { place.pan.value = pan; node.connect(place); place.connect(bus); } else node.connect(bus); if (hallSend && !CLASSIC) node.connect(hallSend); noteCount += 1; };
  const bend = (osc, time, midi, scoop, ratio = 1) => { if (scoop) { osc.frequency.setValueAtTime(hz(midi - 1) * ratio, time); osc.frequency.exponentialRampToValueAtTime(hz(midi) * ratio, time + 0.07); } else osc.frequency.setValueAtTime(hz(midi) * ratio, time); };
  const vib = (osc, time, length, cents, rate, delay) => { const lfo = ctx.createOscillator(), amount = ctx.createGain(); lfo.frequency.value = rate; amount.gain.setValueAtTime(0, time); amount.gain.linearRampToValueAtTime(cents, time + delay + 0.3); lfo.connect(amount); amount.connect(osc.detune); lfo.start(time); lfo.stop(time + length + 0.3); };
  const rhodes = (time, midi, g, length, pan, scoop) => { // a Rhodes-style electric piano: an FM tine that barks at the attack and then rounds off, with a light vibrato
    const out = ctx.createGain(), tone = ctx.createBiquadFilter(), end = time + Math.max(0.3, length); tone.type = "lowpass"; tone.frequency.value = 3000;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(g, time + 0.006); out.gain.exponentialRampToValueAtTime(g * 0.55, time + 0.45); out.gain.setValueAtTime(g * 0.55, Math.max(time + 0.46, end - 0.1)); out.gain.exponentialRampToValueAtTime(0.0001, end + 0.25);
    const car = ctx.createOscillator(), mod = ctx.createOscillator(), index = ctx.createGain(); car.type = "sine"; mod.type = "sine"; bend(car, time, midi, scoop); mod.frequency.value = hz(midi);
    index.gain.setValueAtTime(hz(midi) * 1.6, time); index.gain.exponentialRampToValueAtTime(hz(midi) * 0.12, time + 0.55); mod.connect(index); index.connect(car.frequency); vib(car, time, length, 5, 5.2, 0.35);
    const tine = ctx.createOscillator(), tineGain = ctx.createGain(); tine.type = "sine"; tine.frequency.value = hz(midi) * 4; tineGain.gain.setValueAtTime(g * 0.22, time); tineGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.16); tine.connect(tineGain); tineGain.connect(out);
    car.connect(out); out.connect(tone); for (const o of [car, mod, tine]) { o.start(time); o.stop(end + 0.35); } leadOut(tone, pan);
  };
  const organ = (time, midi, g, length, pan, scoop) => { // a drawbar organ: the 16', 5 1/3' and 8' bars full (the soul and gospel "888" setting), a third-harmonic percussion that dies away, a short key click,
    // a chorus-vibrato, a slow Leslie-like sway, and a long note swells a little after the attack
    const out = ctx.createGain(), sway = ctx.createGain(), tone = ctx.createBiquadFilter(), end = time + Math.max(0.3, length); tone.type = "lowpass"; tone.frequency.value = 5200;
    const peak = length > 0.7 ? g * 1.12 : g;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(g * 0.9, time + 0.012); out.gain.exponentialRampToValueAtTime(peak, time + Math.min(0.5, length * 0.5)); out.gain.setValueAtTime(peak, end); out.gain.exponentialRampToValueAtTime(0.0001, end + 0.1);
    const lfo = ctx.createOscillator(), depth = ctx.createGain(); lfo.frequency.value = 6.1; depth.gain.value = 0.06; sway.gain.value = 0.94; lfo.connect(depth); depth.connect(sway.gain); lfo.start(time); lfo.stop(end + 0.3);
    const vibrato = ctx.createOscillator(), vibratoDepth = ctx.createGain(); vibrato.frequency.value = 6.8; vibratoDepth.gain.value = 5; vibrato.connect(vibratoDepth); vibrato.start(time); vibrato.stop(end + 0.3);
    for (const [ratio, level] of [[0.5, 0.9], [1.5, 0.75], [1, 1], [2, 0.18], [3, 0.12]]) for (const cents of [-4, 4]) { const osc = ctx.createOscillator(), pg = ctx.createGain(); osc.type = "sine"; bend(osc, time, midi, scoop, ratio); osc.detune.value = cents; vibratoDepth.connect(osc.detune); pg.gain.value = level / 5.5; osc.connect(pg); pg.connect(out); osc.start(time); osc.stop(end + 0.3); }
    const perc = ctx.createOscillator(), percGain = ctx.createGain(); perc.type = "sine"; perc.frequency.value = hz(midi) * 3; percGain.gain.setValueAtTime(g * 0.35, time); percGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.2); perc.connect(percGain); percGain.connect(out); perc.start(time); perc.stop(time + 0.25);
    const click = ctx.createBufferSource(), clickBand = ctx.createBiquadFilter(), clickGain = ctx.createGain(); click.buffer = noiseBuffer(); clickBand.type = "bandpass"; clickBand.frequency.value = 2800; clickBand.Q.value = 0.9; clickGain.gain.setValueAtTime(g * 0.1, time); clickGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.012); click.connect(clickBand); clickBand.connect(clickGain); clickGain.connect(out); click.start(time); click.stop(time + 0.03);
    out.connect(sway); sway.connect(tone); leadOut(tone, pan);
  };
  const sax = (time, midi, g, length, pan, scoop) => { // a breathy synthesized saxophone: saw and square through two vowel-like bands, a late vibrato, a puff of breath, a scoop up into the pitch
    const out = ctx.createGain(), mix = ctx.createGain(), low = ctx.createBiquadFilter(), band1 = ctx.createBiquadFilter(), band2 = ctx.createBiquadFilter(), gain1 = ctx.createGain(), gain2 = ctx.createGain(), end = time + Math.max(0.3, length);
    low.type = "lowpass"; low.frequency.value = 2400; band1.type = "bandpass"; band1.frequency.value = 700; band1.Q.value = 2; band2.type = "bandpass"; band2.frequency.value = 1150; band2.Q.value = 3; gain1.gain.value = 1; gain2.gain.value = 0.7;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(g, time + 0.045); out.gain.setValueAtTime(g * 0.9, Math.max(time + 0.05, end - 0.08)); out.gain.exponentialRampToValueAtTime(0.0001, end + 0.08);
    for (const [type, level] of [["sawtooth", 1], ["square", 0.4]]) { const osc = ctx.createOscillator(), og = ctx.createGain(); osc.type = type; bend(osc, time, midi, scoop); vib(osc, time, length, 14, 5.3, 0.2); og.gain.value = level; osc.connect(og); og.connect(mix); osc.start(time); osc.stop(end + 0.3); }
    mix.connect(band1); mix.connect(band2); band1.connect(gain1); band2.connect(gain2); gain1.connect(low); gain2.connect(low); low.connect(out);
    const breath = ctx.createBufferSource(), air = ctx.createBiquadFilter(), airGain = ctx.createGain(); breath.buffer = noiseBuffer(); air.type = "bandpass"; air.frequency.value = 2600; air.Q.value = 0.8; airGain.gain.setValueAtTime(g * 0.12, time); airGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14); breath.connect(air); air.connect(airGain); airGain.connect(out); breath.start(time); breath.stop(time + 0.2);
    leadOut(out, pan);
  };
  const guitar = (time, midi, g, length, pan) => { // a clean plucked string (Karplus-Strong): a short burst of noise circling a delay line that loses a little energy each time round
    const rate = ctx.sampleRate, size = Math.max(2, Math.round(rate / hz(midi))), seconds = Math.min(2.4, length + 0.5), total = Math.floor(rate * seconds), buffer = ctx.createBuffer(1, total, rate), data = buffer.getChannelData(0), line = new Float32Array(size);
    let prev = 0; for (let i = 0; i < size; i++) { prev = prev * 0.5 + (rnd() * 2 - 1) * 0.5; line[i] = prev; }
    for (let i = 0, k = 0; i < total; i++) { const a = line[k], b = line[(k + 1) % size]; data[i] = a; line[k] = (a + b) * 0.5 * 0.998; k = (k + 1) % size; }
    const src = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), out = ctx.createGain(); src.buffer = buffer; tone.type = "lowpass"; tone.frequency.value = 2400;
    out.gain.setValueAtTime(g, time); out.gain.setValueAtTime(g, time + Math.max(0.2, length)); out.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.25, length) + 0.25);
    src.connect(tone); tone.connect(out); src.start(time); leadOut(out, pan);
  };
  const bowed = (recipe) => (time, midi, g, length, pan, scoop) => { // a bowed or blown sustain: detuned saws through a low-pass with a slow attack and a late vibrato
    const out = ctx.createGain(), low = ctx.createBiquadFilter(), end = time + Math.max(0.35, length); low.type = "lowpass"; low.frequency.value = recipe.lowpass;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(g, time + recipe.attack); out.gain.setValueAtTime(g, Math.max(time + recipe.attack + 0.01, end - 0.12)); out.gain.exponentialRampToValueAtTime(0.0001, end + 0.25);
    for (const [ratio, level, type] of recipe.partials) { const osc = ctx.createOscillator(), og = ctx.createGain(); osc.type = type; bend(osc, time, midi, scoop, ratio); vib(osc, time, length, recipe.vibrato, 5.2, 0.3); og.gain.value = level; osc.connect(og); og.connect(out); osc.start(time); osc.stop(end + 0.4); }
    out.connect(low); leadOut(low, pan);
  };
  const stringsSynth = bowed({ partials: [[1, 0.6, "sawtooth"], [1.005, 0.4, "sawtooth"]], lowpass: 1300, attack: 0.25, vibrato: 9 }); // the string lead of Series Night
  const strings = (time, midi, g, length, pan, scoop) => { // the real strings when they have loaded, the synthesised ones until then or if they could not
    if (realStrings.ready()) { const dest = ctx.createGain(); dest.gain.value = 1; if (realStrings.play(ctx, dest, time, midi, g * STRINGS_K, Math.max(0.4, length))) { leadOut(dest, pan); return; } }
    stringsSynth(time, midi, g, length, pan, scoop);
  };
  const horn = bowed({ partials: [[1, 0.55, "sawtooth"], [1.004, 0.4, "sawtooth"], [0.5, 0.18, "square"]], lowpass: 1700, attack: 0.1, vibrato: 5 }); // its horn
  const leadVoices = { rhodes, organ, sax, guitar };
  const lead = (time, midi, gain, length, pan, scoop) => {
    if (LEAD === "orchestra") { // the way Series Night plays its melody: piano for the attack, strings for the sustain, and horns an octave below at the answer
      piano(time, midi, gain * 0.8, length, pan);
      strings(time, midi, gain * LEAD_K.orchestra, length + 0.3, pan * 0.6, scoop);
      if (SECTION_NOW >= 16 && SECTION_NOW <= 23) horn(time + 0.01, midi - 12, gain * LEAD_K.orchestraHorn, length, pan * 0.4, false);
      return;
    }
    const voice = leadVoices[LEAD]; if (!voice) { piano(time, midi, gain, length, pan); return; } voice(time, midi, gain * LEAD_K[LEAD], length, pan, scoop); };
  const sub808 = (time, midi, gain, length) => { // an 808-style kick: a sine that drops fast in pitch to the note and then rings on as a sub bass
    const t = pos(time), out = ctx.createGain(), low = ctx.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 220;
    const attack = RNB ? 0.014 : 0.006;
    out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(gain, t + attack); out.gain.exponentialRampToValueAtTime(gain * 0.6, t + 0.12); out.gain.exponentialRampToValueAtTime(0.0001, t + length);
    const osc = ctx.createOscillator(); osc.type = "sine"; osc.frequency.setValueAtTime(hz(midi) * 3, t); osc.frequency.exponentialRampToValueAtTime(hz(midi), t + 0.05); osc.connect(out); osc.start(t); osc.stop(t + length + 0.05);
    out.connect(low); low.connect(bus); noteCount += 1;
  };
  const riser = (time, length, gain) => { // a rising wash of noise: the room breathing in before the drop
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), out = ctx.createGain(); src.buffer = noiseBuffer(); src.loop = true; band.type = "bandpass"; band.Q.value = 0.8;
    band.frequency.setValueAtTime(500, time); band.frequency.exponentialRampToValueAtTime(7000, time + length);
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + length); out.gain.exponentialRampToValueAtTime(0.0001, time + length + 0.04);
    src.connect(band); band.connect(out); out.connect(bus); src.start(time); src.stop(time + length + 0.1); noteCount += 1;
  };
  const impact = (time, gain) => { // the light switching on: a soft burst of air and a deep sub that rings
    const src = ctx.createBufferSource(), high = ctx.createBiquadFilter(), out = ctx.createGain(); src.buffer = noiseBuffer(); src.loop = true; high.type = "highpass"; high.frequency.value = 3000;
    out.gain.setValueAtTime(gain, time); out.gain.exponentialRampToValueAtTime(0.0001, time + 1.6); src.connect(high); high.connect(out); out.connect(bus); src.start(time); src.stop(time + 1.7); noteCount += 1;
  };
  const scheduleBarA = () => {
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05; // after a background pause (a throttled timer or a suspended context) pick up from now instead of piling the missed notes on top of one another
    const section = barIndex % FORM_BARS, local = section < 16 ? section : Math.min(section - 16, 15), ending = section >= FORM_BARS - 2, chord = (!CLASSIC && CLIMAX_CHORDS[section]) || CHORDS[barIndex % 4], t0 = nextTime, at = (i) => t0 + i * STEP + (i % 2 ? SWING * STEP : 0);
    // the beat: a dusty boom-bap, the kick drops out in the breakdown and on the final two bars
    const pull = !CLASSIC && section === 15; // the one bar before the answer: only the piano and the bass, then the drums and strings arrive together
    const arc = [0.96, 0.86, 1.02, 0.78][section % 4];
    const lean = Math.sin(section * 2.18);
    const intro = NEW_A && section < 4; // take 2: the piano and the bass alone for two bars, the hats from bar 2, the drums from bar 4
    if (NEW_A && shape) shape.gain.setTargetAtTime(WINDOW_LEVEL[section], Math.max(t0 - 0.05, ctx.currentTime), 0.35);
    const hasKick = !ending && !pull && !intro && local !== 12 && local !== 13;
    if (hasKick) for (const i of (barIndex % 4 === 3 ? [0, 7, 10, 14] : [0, 10])) kick(pos(at(i) + jitter(6)), (i === 0 ? 0.46 : 0.29) * (RNB && section >= 16 && section <= 27 && i === 0 ? 0.84 : 1));
    if (!CLASSIC && !ending && section >= 16 && local !== 12 && local !== 13 && !(NEW_A && section > 23)) for (const i of (barIndex % 4 === 3 ? [0, 7, 10, 14] : [0, 10])) sub808(pos(at(i) + jitter(3)), chord.bass, (i === 0 ? 0.074 : 0.042) * (section === 20 ? (RNB ? 1.18 : 1.35) : 1), STEP * (i === 0 ? 6 : 3)); // the second half hits harder: an 808-style sub rings under every kick
    const snareLag = RNB ? 0.01 : 0.014 + 0.005 * lean; // ?take=v2-rnb: laid-back 10 ms R&B snare pocket
    if (!ending && !pull && !intro) {
      snare(pos(at(4) + snareLag + jitter(5)), 0.5); snare(pos(at(12) + snareLag + jitter(5)), 0.55);
      if (barIndex % 2) {
        const ghostStep = RNB && barIndex % 4 === 1 ? 9 : 15;
        const ghostGain = RNB ? 0.11 + 0.025 * Math.sin(barIndex * 1.9) : 0.12;
        snare(pos(at(ghostStep) + (RNB ? snareLag * 0.6 : 0)), ghostGain);
      }
    } // the backbeat, with a ghost note
    if (RNB && (section === 7 || section === 15 || section === 23)) { // soft 2-3 hit R&B turnaround fills at section boundaries
      if (section === 15) hat(pos(at(13.5) + rjitter(3)), 0.07, false);
      if (section === 23) hat(pos(at(14.5) + rjitter(3)), 0.08, false);
      else snare(pos(at(14.5) + snareLag + rjitter(3)), 0.16);
      snare(pos(at(15.5) + snareLag + rjitter(3)), section === 15 ? 0.22 : 0.19);
    }
    const lift = section >= 16 && section < FORM_BARS - 4; // the second pass is the fuller chorus: same hat level, sixteenths instead of eighths, then the cadence thins out
    const hatStep = !ending && (lift || (local >= 8 && local <= 11)) ? 1 : 2;
    for (let i = 0; i < BAR_STEPS; i += hatStep) if (!pull && !(NEW_A && section < 2)) {
      const hatExtraSwing = RNB && i % 2 ? 0.03 * STEP : 0;
      const hatGain = (0.51 + lean * 0.064) * (i % 4 === 0 ? 0.13 : 0.075) * (RNB ? 1 + 0.12 * Math.sin(barIndex * 2.3 + i * 1.1) : 1);
      hat(pos(at(i) + hatExtraSwing + jitter(4)), hatGain, false);
    }
    if (!ending && !pull && !intro && barIndex % 4 === 3) hat(pos(at(14)), 0.12, true);
    // the sub bass (under ?take=v2-rnb on bars 16-27 beat 1, ducks behind kick+sub808 for cleaner low-end headroom)
    const rnbDuckBeat1 = RNB && hasKick && section >= 16 && section <= 27;
    bass(pos(at(0)), ending && section === FORM_BARS - 1 ? 38 : chord.bass, 0.245, STEP * (ending ? 11 : 5), rnbDuckBeat1); if (!ending && !pull) { bass(pos(at(7)), chord.bass + (barIndex % 2 ? 7 : 0), 0.142, STEP * 2); bass(pos(at(10)), chord.bass, 0.182, STEP * 3.5); }
    if (!CLASSIC && !ending && barIndex % 4 === 1) slide(pos(at(13)), chord.bass, CHORDS[(barIndex + 1) % 4].bass, 0.085, STEP * 3); // the end-of-phrase glide, an 808-style slide to the next root
    // the piano comp: a rolled chord on the one, then two short stabs
    const comp = ending && section === FORM_BARS - 1 ? [50, 53, 57, 62] : chord.comp; // the last bar is a plain D minor
    comp.forEach((midi, i) => piano(pos(at(0) + i * (0.031 + 0.006 * lean) + (i === 1 ? 0.009 : 0) + jitter(5)), midi, vary(0.068) * arc * (i === 1 ? 0.78 : 1), STEP * (ending ? 14 : 8.6 + lean), -0.15 + i * 0.1));
    if (!ending && !pull) for (const [i, gain, length] of [[6, 0.04, 2], [10, 0.045, 3]]) chord.comp.slice(1).forEach((midi, k) => piano(pos(at(i) + 0.016 + k * 0.019), midi, vary(gain) * arc * 0.76, STEP * (length + 0.5), 0.1 - k * 0.08));
    if (!CLASSIC && !ending && section >= 2) chord.comp.forEach((midi, k) => keys(pos(at(0) + k * 0.03 + jitter(5)), midi, vary(0.017), STEP * 8, RNB ? -0.28 + k * 0.04 : 0.25 - k * 0.1)); // a warm electric piano rolls the chord with the piano: the Rhodes colour of R&B
    // the melody, a little behind the beat: absent for the first two bars of each sixteen, then phrase A, phrase B, then A again; the last two bars cadence on D
    if (ending) {
      const line = NEW_A ? WINDOW_TUNE[section] : HOOK_V2
        ? (section === FORM_BARS - 2 ? [[2, 76, 4], [8, 72, 5]] : [[0, 74, 14]])
        : (section === FORM_BARS - 2 ? [[2, 69, 6], [10, 67, 4]] : [[0, 62, 14]]);
      for (const [i, midi, length] of line) {
        if (CLASSIC) piano(pos(at(i) + 0.014 + jitter(8)), midi, vary(0.09), STEP * (length + 1), 0.2);
        else if (HOOK_V2) lead(pos(at(i) + 0.028 + rjitter(5)), midi, rvary(0.082), STEP * (length + 1), 0.2, false);
        else if (NEW_A) lead(pos(at(i) + 0.03 + jitter(6)), midi, vary(0.085), STEP * (length + 1), 0.2, false);
        else lead(pos(at(i) + 0.03 + jitter(6)), midi, vary(0.09), STEP * (length + 1), 0.2, false);
      }
    } // the last two bars land on D, in the chosen voice
    else if (local >= 2 && CLASSIC) { const phrase = local >= 8 && local <= 11 ? MELODY_B : MELODY_A; for (const [i, midi, length] of phrase[local % 4]) piano(pos(at(i) + 0.014 + jitter(8)), midi, vary(0.09), STEP * (length + 1), 0.2); }
    else if (!CLASSIC && section >= 2) {
      // The organ (or the chosen voice) tells the story above; before bar 8 the room is alone with a faint hint, and a light sustained layer of the chord glues the melody to the harmony.
      SECTION_NOW = section;
      const second = section >= 16;
      if (HOOK_V2) {
        const strength = HOOK_V2_STRENGTH[section] ?? 0.75;
        const lag = (section >= 4 && section <= 11 ? 0.028 : 0.022) + 0.008 * Math.sin(barIndex * 0.7); // 20-36 ms vocal pocket in verse
        (HOOK_V2_LICKS[section] || []).forEach(([i, midi, length], n) => {
          const accent = n === 0 ? 1.06 : 1, time = pos(at(i) + lag + rjitter(3)), gain = rvary(0.08) * strength * accent;
          lead(time, midi, gain, STEP * (length + 0.8), 0.2, n === 0);
          if (section >= 16 && section <= 23 && length >= 5) lead(pos(time + 0.012), thirdBelow(midi), gain * 0.5, STEP * (length + 0.8), -0.1, false);
          if (n === 0 && (section === 20 || section === 24)) bell(pos(time + 0.02), midi + 12, 0.025 * strength, STEP * 10, 0.35);
        });
      } else if (NEW_A) {
        const strength = Math.min(1.2, 0.5 + 0.5 * WINDOW_LEVEL[section]), lag = 0.03 + 0.01 * Math.sin(barIndex * 0.7);
        (WINDOW_TUNE[section] || []).forEach(([i, midi, length], n, notes) => {
          const last = n === notes.length - 1;
          const time = pos(at(i) + lag + jitter(3) + (last ? 0.012 : 0));
          const gain = vary(0.09) * strength * (n === 0 ? 1.04 : last ? 0.9 : 1);
          lead(time, midi, gain, STEP * (length + (last ? 1.4 : 0.8)), 0.2, n === 0);
          if ([17, 18, 20, 21, 22, 23].includes(section) && length >= 6) lead(time + 0.012, thirdBelow(midi), gain * 0.5, STEP * (length + 1), -0.1, false); // a third below on the long notes of the full band (not over A7 at bar 19)
          if (n === 0 && (section === 16 || section === 20)) bell(time + 0.02, midi + 12, 0.028 * strength, STEP * 10, 0.35); // a bell when the light comes on and on the peak
        });
      } else {
        const strength = STRENGTH[section] ?? 0.8, lag = 0.032 + 0.012 * Math.sin(barIndex * 0.7);
        (LICKS[section] || []).forEach(([i, midi, length], n) => {
          const last = n === LICKS[section].length - 1;
          const accent = n === 0 ? 1.04 : last ? 0.85 : 0.98;
          const time = pos(at(i) + lag + jitter(3) + (last ? 0.014 : 0.003 * lean));
          const gain = vary(0.09) * strength * accent;
          lead(time, midi, gain, STEP * (length + (last ? 1.45 : 0.84)), 0.2, n === 0); // the melody voice; on a synth voice the first note of a phrase slides up into pitch
          if (section >= 16 && section <= 23 && length >= 6) lead(time + 0.012, thirdBelow(midi), gain * 0.55, STEP * (length + 1), -0.1, false); // on the long notes of the answer, a third below
          if (n === 0 && (section === 17 || section === 20 || section === 26)) bell(time + 0.02, midi + 12, 0.03 * strength, STEP * 10, 0.35); // a bell an octave up on the peak and its echoes
        });
      }
      if (!HOOK_V2 && !NEW_A && section === 7) bell(pos(at(8) + 0.03), 76, 0.02, STEP * 8, 0.3); // the faint hint of what is coming
      if (!CLASSIC && !HOOK_V2 && !NEW_A && (section === 12 || section === 14)) piano(pos(at(8) + 0.02), chord.comp[3] + 12, 0.06, STEP * 10, 0.25); // the breath: only the piano, one long high note
      else if (!CLASSIC && !HOOK_V2 && !NEW_A && section >= 8 && section <= 29 && section % 2 === 1 && !(LICKS[section] || []).some(([i]) => i >= 12)) { piano(pos(at(13) + 0.02), chord.comp[2] + 12, 0.05, STEP * 2, 0.25); piano(pos(at(15) + 0.02), chord.comp[3] + 12, 0.045, STEP * 3, 0.3); } // the piano as an ornament: two soft high notes at the end of every other bar
      if (second && section >= 18 && section <= (NEW_A ? 23 : 27)) chord.comp.slice(1).forEach((midi, k) => { keys(pos(at(6) + k * 0.018), midi, vary(0.026), STEP * 3, RNB ? 0.22 + k * 0.04 : -0.25 + k * 0.12); keys(pos(at(10) + k * 0.018), midi, vary(0.03), STEP * 4, RNB ? 0.22 + k * 0.04 : -0.25 + k * 0.12); }); // a soft electric piano doubles the comp stabs
      if (section >= 19 && section <= 22) { ooh(pos(at(0) + 0.02), chord.comp[2], 0.022, STEP * 15); ooh(pos(at(0) + 0.03), chord.comp[3], 0.018, STEP * 15); } // a wordless "ooh" under the climb and the peak
      if (NEW_A ? section >= 8 && section <= 29 : section >= 6 && section <= 29) pad(pos(at(0)), chord.comp, NEW_A ? (section < 16 ? 0.015 : section < 24 ? 0.024 : 0.014) : section < 8 ? 0.008 : section < 12 ? 0.013 : section < 16 ? 0.022 : section === 16 ? 0.03 : section < 20 ? 0.017 : section < 24 ? 0.024 : 0.014, STEP * 15, RNB ? 0.25 : 0); // the light sustained layer, swelling in each bar and fullest at the peak
    }
    if (!CLASSIC && section === 15) riser(pos(at(4)), STEP * 12, 0.014); // the breath in, rising through the bar
    if (!CLASSIC && section === 16) { // the light comes on: air, a deep sub, and the strings swell in on the chord
      impact(pos(at(0) + 0.005), 0.018); sub808(pos(at(0) + (RNB ? 0.018 : 0)), chord.bass - 12, RNB ? 0.28 : 0.055, STEP * 6);
      chord.comp.forEach((midi, k) => strings(pos(at(0) + k * 0.02), midi + 12, 0.021, STEP * 24, -0.3 + k * 0.2, false));
    }
    if (!CLASSIC && !NEW_A && section === FORM_BARS - 1) { // the fade out: one soft high D rings on in the hall, a bell far above it, and the groove has left
      lead(pos(at(6)), 74, 0.04, STEP * 40, 0.2, false); bell(pos(at(8)), 86, 0.016, STEP * 40, 0.3);
    }
    barIndex += 1; nextTime += BAR_STEPS * STEP;
    timer = setTimeout(scheduleBar, Math.max(50, (nextTime - ctx.currentTime - 0.6) * 1000));
  };
  // Two brush directions, softer at the end of a four-bar answer. Keep score RNG independent.
  const rainSweep = (time, back) => {
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), env = ctx.createGain();
    const drift = Math.sin(barIndex * 1.37 + (back ? 1.6 : 0));
    const t = time + 0.012 + drift * 0.004;
    const peak = (back ? 0.093 : 0.081) * (1 + drift * 0.11) * (barIndex % 4 === 3 ? 0.82 : 1);
    src.buffer = noiseBuffer(); band.type = "bandpass"; band.Q.value = 0.64;
    band.frequency.setValueAtTime(back ? 2000 : 1580, t);
    band.frequency.exponentialRampToValueAtTime(back ? 1320 : 2260, t + 0.18);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + (back ? 0.022 : 0.014));
    env.gain.exponentialRampToValueAtTime(peak * 0.37, t + 0.074);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    src.connect(band); band.connect(env); env.connect(bus);
    src.start(t, 0.09 + drift * 0.076); src.stop(t + 0.29); noteCount += 1;
  };
  const scheduleBarB = () => { // side B: slower, softer, more space
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05; // after a background pause (a throttled timer or a suspended context) pick up from now instead of piling the missed notes on top of one another
    const STEPB = 60 / BPM_B / 4, section = barIndex % FORM_BARS, local = section < 16 ? section : Math.min(section - 16, 15), ending = section >= FORM_BARS - 2, chord = CHORDS_B[barIndex % 4], t0 = nextTime, at = (i) => t0 + i * STEPB + (i % 2 ? SWING_B * STEPB : 0);
    // a brushed backbeat from bar 2: a soft kick on the one (and the "and" of three on odd bars), a light snare on two and four, quiet eighth-note hats; bars 12 and 13 of each half thin out to hats
    if (!ending && local >= 2 && local !== 12 && local !== 13) { kick(at(0) + jitter(6), 0.29); if (barIndex % 2) kick(at(10) + jitter(6), 0.16); rainSweep(at(4) + jitter(6), false); rainSweep(at(12) + jitter(6), true); }
    if (local >= 2 || ending) for (let i = 0; i < BAR_STEPS; i += 2) hat(at(i) + jitter(5), (i % 4 === 0 ? 0.046 : 0.023) * (1 + 0.12 * Math.sin(i + section)), false);
    // the bass: the root on the one, the fifth on beat three; the last bar holds F
    bass(at(0), ending && section === FORM_BARS - 1 ? 41 : chord.bass, 0.214, STEPB * (ending ? 12 : 5.5)); if (!ending) bass(at(8), chord.bass + 7, 0.125, STEPB * 4);
    // the piano comp: one long rolled chord, a quieter answer on beat three
    const comp = ending && section === FORM_BARS - 1 ? [53, 57, 60, 65] : chord.comp; // Fmaj7, the home chord
    const breadth = [1, 0.79, 1.13, 0.93][section % 4] * (1 + 0.048 * Math.sin(section));
    const breathe = ending ? 0.74 : [0.94, 0.82, 0.99, 0.76][section % 4];
    comp.forEach((midi, i) => piano(at(0) + [0, 0.044, 0.071, 0.124][i] * breadth + jitter(6), midi, vary(0.058) * breathe * [0.94, 0.74, 0.8, 0.98][i], STEPB * (ending ? 14 : 8 + 2 * breadth), -0.15 + i * 0.1));
    if (!ending) chord.comp.slice(1).forEach((midi, k) => piano(at(8) + 0.019 + k * 0.032 * breadth, midi, vary(0.023) * breathe, STEPB * (section % 4 === 3 ? 3.4 : 5.5), 0.1 - k * 0.08));
    // the melody, high and slow: absent for the first two bars of each half, phrase A, then the higher phrase B, then A again; the last two bars cadence on F
    if (MELODY_B_V2) {
      // Preserve rnd() consumption of replaced default melody notes so accompaniment jitter/vary stay locked to default
      const replaced = ending ? (section === FORM_BARS - 2 ? 2 : 1) : (local >= 2 ? (local >= 8 && local <= 11 ? MELODY_B_B : MELODY_B_A)[local % 4].length : 0);
      for (let k = 0; k < replaced; k++) { rnd(); rnd(); }
      const strength = FIRE_ESCAPE_V2_STRENGTH[section] ?? 0.85;
      (FIRE_ESCAPE_V2_MELODY[section] || []).forEach(([i, midi, length], n) => {
        const accent = n === 0 ? 1.05 : 1;
        piano(pos(at(i) + 0.02 + rjitter(7)), midi, rvary(0.082) * strength * accent, STEPB * (length + 1), 0.2);
      });
    } else if (ending) { const line = section === FORM_BARS - 2 ? [[2, 72, 6], [10, 71, 4]] : [[0, 65, 14]]; for (const [i, midi, length] of line) piano(at(i) + 0.018 + 0.008 * Math.sin(section + i) + jitter(9), midi, vary(0.085) * (i >= 10 ? 0.90 : 1), STEPB * (length + 1), 0.2); }
    else if (local >= 2) { const phrase = local >= 8 && local <= 11 ? MELODY_B_B : MELODY_B_A; for (const [i, midi, length] of phrase[local % 4]) piano(at(i) + 0.018 + 0.008 * Math.sin(section + i) + jitter(9), midi, vary(0.085) * (i >= 10 ? 0.90 : 1), STEPB * (length + 1), 0.2); }
    barIndex += 1; nextTime += BAR_STEPS * STEPB;
    timer = setTimeout(scheduleBar, Math.max(50, (nextTime - ctx.currentTime - 0.6) * 1000));
  };
  const scheduleBar = () => (side === 1 ? scheduleBarB() : scheduleBarA());
  return {
    setLead(v) { if (["orchestra", "rhodes", "sax", "guitar", "piano"].includes(v)) LEAD = v; }, // the melody voice can be changed while the piece plays; it takes effect from the next notes
    lead() { return LEAD; },
    // Call from inside a tap. Returns true if it started.
    start(which = 0) {
      if (playing) return true;
      side = which === 1 ? 1 : 0;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext; if (!AudioContextClass) return false;
      try {
        ctx ??= new AudioContextClass(); ctx.resume?.(); seed = 11; rseed = 53;
        master = ctx.createGain(); master.gain.setValueAtTime(0.0001, ctx.currentTime); master.gain.exponentialRampToValueAtTime(side ? 0.8 : 0.56, ctx.currentTime + 0.6); if (side === 0 && NEW_A) { shape = ctx.createGain(); shape.gain.value = WINDOW_LEVEL[0]; master.connect(shape); shape.connect(ctx.destination); } else { shape = null; master.connect(ctx.destination); } // take 2: the bar-by-bar level rides on the whole mix
        const dusty = ctx.createBiquadFilter(); dusty.type = "lowpass"; dusty.frequency.value = 6500; // a little dust off the top
        const compressor = ctx.createDynamicsCompressor(); compressor.threshold.value = -18; compressor.knee.value = 8; compressor.ratio.value = 4; compressor.attack.value = 0.004; compressor.release.value = 0.14;
        bus = ctx.createGain(); bus.connect(dusty); dusty.connect(compressor); compressor.connect(master);
        const room = ctx.createConvolver(), send = ctx.createGain(), wet = ctx.createGain(); reverbBuffer ??= reverb(); room.buffer = reverbBuffer; send.gain.value = 0.16; wet.gain.value = 0.9; bus.connect(send); send.connect(room); room.connect(wet); wet.connect(master);
        if (!CLASSIC) { const hallRoom = ctx.createConvolver(), hallWet = ctx.createGain(); hallBuffer ??= hall(); hallRoom.buffer = hallBuffer; hallSend = ctx.createGain(); hallSend.gain.value = 0.34; hallWet.gain.value = 0.8; hallSend.connect(hallRoom); hallRoom.connect(hallWet); hallWet.connect(master); }
        crackle = ctx.createBufferSource(); const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (rnd() < (side ? 0.0002 : 0.0005) ? (rnd() * 2 - 1) * (side ? 0.054 : 0.047) : 0) + (rnd() * 2 - 1) * (side ? 0.02 : 0.004); // side A: a faint record crackle and a very little hiss; side B: fewer pops and a soft steady hush, like rain on the window
        crackle.buffer = buffer; crackle.loop = true; const high = ctx.createBiquadFilter(), crackleGain = ctx.createGain(); high.type = "highpass"; high.frequency.value = 1400; crackleGain.gain.value = 0.12; crackle.connect(high); high.connect(crackleGain); crackleGain.connect(master); crackle.start();
        playing = true; barIndex = 0; noteCount = 0; const run = ++runId;
        Promise.all([realPiano.load(ctx), LEAD === "orchestra" ? realStrings.load(ctx) : true]).then(() => { if (!playing || run !== runId) return; nextTime = ctx.currentTime + 0.25; scheduleBar(); }); // the piano samples load on the first tap (about 1 MB, once); the first bar waits for them
        return true;
      } catch { playing = false; return false; }
    },
    resume() { try { if (playing && ctx && ctx.state !== "running") ctx.resume(); } catch { /* ignore */ } },
    stop() {
      if (!playing) return;
      playing = false; clearTimeout(timer); timer = 0;
      const old = master, oldCrackle = crackle;
      try { old.gain.cancelScheduledValues(ctx.currentTime); old.gain.setValueAtTime(Math.max(0.0001, old.gain.value), ctx.currentTime); old.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7); } catch { /* the graph may already be gone */ }
      setTimeout(() => { try { oldCrackle?.stop(); old?.disconnect(); } catch { /* already stopped */ } }, 1500);
    },
    // One tap walks the record: stopped -> side A -> flip to side B -> stopped. Call from inside a tap. Returns what is now playing: 0 = side A, 1 = side B, -1 = stopped (or could not start).
    next() {
      if (!playing) return this.start(0) ? 0 : -1;
      if (side === 0) { this.stop(); return this.start(1) ? 1 : -1; }
      this.stop(); return -1;
    },
    state: () => ({ playing, side, context: ctx ? ctx.state : "none", bars: barIndex, notes: noteCount, title: TITLES[side].zh, titleEn: TITLES[side].en, piano: realPiano.ready(), strings: realStrings.ready() }),
  };
}
