// Room 04's records. 2026-11-17: the keyboard is now a real piano (sampled) and the wind-like lead is gone; the second piece is in brighter major harmony; the crackle is 70 percent of what it was. (Paul, 2026-11-16: the record player turns but plays nothing; the room is called Shanghai, Slowly). Three short jazz loops made entirely with the browser's own audio
// synthesis: no sound files. Track 1 "慢板" is a slow ii-V-I in C (Dm9, G13, Cmaj9, Am9, about 58 beats a minute, a lazy swing); track 2 "午後弄堂" is a lighter bossa-style loop in F (Fmaj9, Dm9,
// Gm9, C13, about 74 beats a minute). Each has an electric-piano chord on the bar, a soft bass, a few sparse melody notes, brushed hi-hat, and the faint crackle and hiss of vinyl (turned
// down by 30% at Paul's ear). In the rain mood a soft rain sits under the music. Nothing plays until the visitor taps the record player (browsers allow sound only after a tap); a second tap,
// the 30 s limit or hiding the page stops it. start() must be called from inside that tap; each new start plays the next track. Track 3, 夜色外灘, is an old-Shanghai night piece (C minor, 66 beats a
// minute, a heavy swing, a muted-trumpet-like lead over the piano); the first start after closing or on series night plays it.
// Track 4, 十里洋場 (Bund Swing; Paul 2026-11-18: an old-Shanghai 1930s dance-hall swing, much more joyful): F major, 152 beats a minute, a bouncy swing. A written 8-bar tune
// (F6 D7 Gm7 C7 F6 F7 Bb6 C7) on a clarinet-like reed, then a muted-trumpet-like chorus, a piano chorus, and a last chorus with reed and trumpet together; a walking bass on every
// beat, a soft kick, swing brushes, and short Charleston piano stabs.
import { createPiano } from "../piano.js?v=auto"; // a real piano (Salamander Grand Piano, CC BY 3.0, credited on the page): the synthesised keyboard sounded like MIDI
import { createStrings } from "../strings.js?v=auto"; // VSCO 2 CE violin section (CC0): very light sustained pad on Adagio extension bars 16-19 only
import { createHorn } from "../horn.js?v=auto"; // VSCO 2 CE Harmon muted trumpet (CC0): Bund at Night & Bund Swing
import { createReed } from "../reed.js?v=auto"; // VSCO 2 CE Clarinet (CC0): Bund Swing reed lead
const realPiano = createPiano(), realStrings = createStrings(), realHorn = createHorn(), realReed = createReed(), PIANO_K = 3.2, HORN_K = 4.2, SWING_HORN_K = 3.8, SWING_REED_K = 3.6; // scale old synth levels to the louder samples
const CLASSIC = typeof location !== "undefined" && new URLSearchParams(location.search).get("take") === "classic";
const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12); const BARS_PER_TRACK = 12; // playlist fallback: three times through a four-chord loop, used only when a track has no written length
const copyBar = (bar, extra = {}) => ({ chord: bar.chord.slice(), bass: bar.bass, melody: bar.melody.slice(), ...(bar.soft != null ? { soft: bar.soft } : {}), ...(bar.pad ? { pad: bar.pad.slice() } : {}), ...(bar.tune ? { ending: true, tune: bar.tune.map((note) => note.slice()) } : {}), ...extra });
// One pass is the four-chord phrase twice, a bridge that starts on the last chord of that phrase, the phrase again, an optional extension, then a two-bar cadence. Gains stay at the old levels.
const pass = (chords, bridge, cadence, extra = []) => [...chords, ...chords, ...bridge, ...chords, ...extra, ...cadence].map((bar) => copyBar(bar));
// Four bars of left-hand voicing, followed by the two written cadence bars.
// Milliseconds from the beat, relative weight and sustain as a fraction of a bar.
// Keep the seed and the choice of melody notes independent of the accompaniment.
const ADAGIO_TOUCH = [
  { roll: [0, 48, 71, 119, 163], weight: 0.91, hold: 0.86 },
  { roll: [0, 34, 57,  85, 117], weight: 0.84, hold: 0.77 },
  { roll: [0, 55, 93, 137, 192], weight: 0.95, hold: 0.90 },
  { roll: [0, 39, 65, 103, 141], weight: 0.78, hold: 0.69 },
  { roll: [0, 33, 59,  90, 123], weight: 0.80, hold: 0.75 },
  { roll: [0, 60, 96, 145, 201], weight: 0.72, hold: 0.81 },
];
const ADAGIO_VOICING = [0.94, 0.8, 0.74, 0.78, 0.92];
const ADAGIO = [
  { chord: [50, 57, 60, 64, 65], bass: 38, melody: [69, 72, 74, 76, 77] },   // Dm9
  { chord: [43, 53, 59, 64, 69], bass: 43, melody: [71, 74, 76, 79, 81] },   // G13
  { chord: [48, 55, 59, 62, 64], bass: 36, melody: [72, 74, 76, 79, 83] },   // Cmaj9
  { chord: [45, 55, 60, 64, 67], bass: 45, melody: [72, 76, 79, 81, 84] },   // Am9
];
// 8-bar C-major stepwise descending extension (IV-iii-ii-V softer with 2-voice violin pad, then ii-V-I-vi back at full level) inserted before the 2-bar cadence.
const ADAGIO_EXT = [
  { chord: [53, 57, 60, 64, 67], bass: 41, melody: [69, 72, 76, 77, 79], soft: 0.86, pad: [57, 64] }, // Fmaj9 (IV): A3 + E4
  { chord: [52, 55, 59, 62, 64], bass: 40, melody: [71, 74, 76, 79, 83], soft: 0.86, pad: [59, 62] }, // Em7 (iii): B3 + D4
  copyBar(ADAGIO[0], { soft: 0.86, pad: [57, 60] }), // Dm9 (ii): A3 + C4
  copyBar(ADAGIO[1], { soft: 0.86, pad: [55, 59] }), // G13 (V): G3 + B3
  ...ADAGIO,
];
const ALLEY = [
  { chord: [53, 57, 60, 64, 67], bass: 41, melody: [69, 72, 74, 77, 79] },   // Fmaj9
  { chord: [58, 62, 65, 69, 72], bass: 46, melody: [70, 72, 74, 77, 81] },   // Bbmaj9
  { chord: [53, 57, 60, 64, 67], bass: 45, melody: [69, 72, 74, 76, 79] },   // Fmaj9/A
  { chord: [52, 58, 62, 64, 69], bass: 36, melody: [69, 72, 74, 76, 77] },   // C13
];
// 8-bar bossa chromatic-descending bass & tritone-sub extension (iii9-bIII13-ii9-bII13 softer, then I-IV-I6-V13 back at full level).
const ALLEY_EXT = [
  { chord: [57, 60, 64, 67, 71], bass: 45, melody: [69, 71, 72, 76, 79], soft: 0.88 }, // Am9 (iii9)
  { chord: [54, 56, 60, 63, 65], bass: 44, melody: [68, 70, 72, 75, 77], soft: 0.88 }, // Ab13 (bIII13)
  { chord: [55, 58, 62, 65, 69], bass: 43, melody: [69, 70, 74, 77, 79], soft: 0.88 }, // Gm9 (ii9)
  { chord: [52, 54, 58, 61, 63], bass: 42, melody: [66, 68, 70, 73, 75], soft: 0.88 }, // Gb13 (bII13)
  ...ALLEY,
];
const BUND_NIGHT = [
  { chord: [48, 55, 60, 63, 69], bass: 36, melody: [72, 75, 77, 79, 81] },   // Cm6
  { chord: [53, 56, 60, 62, 65], bass: 41, melody: [68, 72, 75, 77, 80] },   // Fm6
  { chord: [48, 55, 59, 63, 67], bass: 36, melody: [72, 74, 75, 79, 83] },   // Cm(maj7)
  { chord: [43, 53, 59, 62, 68], bass: 43, melody: [71, 74, 77, 79, 80] },   // G7b9
];
// 8-bar C-minor deceptive-cadence & relative-major extension (bVI-bIII-iiø7-V7b9 softer, then i6-iv6-i(maj7)-V7b9 back at full level).
const BUND_NIGHT_EXT = [
  { chord: [48, 51, 55, 60, 68], bass: 44, melody: [72, 75, 79, 80, 82], soft: 0.88 }, // Abmaj7 (bVI)
  { chord: [50, 55, 58, 63, 67], bass: 39, melody: [70, 74, 75, 79, 82], soft: 0.88 }, // Ebmaj7 (bIII)
  { chord: [50, 56, 60, 65, 67], bass: 38, melody: [72, 74, 77, 79, 80], soft: 0.88 }, // Dm7b5 (iiø7)
  copyBar(BUND_NIGHT[3], { soft: 0.88 }),                                               // G7b9 (V7b9)
  ...BUND_NIGHT,
];
// Short muted-trumpet responses for Bund at Night (phrase tails 3/7/15/23, bridge 8-11, extension pull-back 18-19, and final cadence 25); [beat, midi, beats]
const BUND_NIGHT_HORN = {
  3: [[2, 74, 0.9], [3, 71, 0.9]],
  7: [[1.5, 77, 0.9], [2.5, 74, 0.7], [3.25, 71, 0.7]],
  8: [[0.5, 72, 1.2], [2, 75, 1.6]],
  9: [[1, 74, 1.2], [2.5, 71, 1.2]],
  10: [[0.5, 72, 1.4], [2.5, 75, 1.2]],
  11: [[1.5, 77, 0.8], [2.5, 74, 0.8], [3.5, 71, 0.6]],
  15: [[2, 74, 0.9], [3, 71, 0.9]],
  18: [[1.5, 77, 1.1], [3, 74, 0.9]],
  19: [[2, 74, 0.9], [3, 71, 0.9]],
  23: [[2, 74, 0.9], [3, 71, 0.9]],
  25: [[2.5, 72, 1.5]],
};
// Bund at Night, take 6 (Paul 2026-12-19: rework it the way 追劇夜 is built). One story: a walk along the Bund at night,
// a quiet tune, a warmer turn, one full swell, then home. Every bar's piano tune is written (no random notes), the
// opening sigh (G F Eb C) comes back unchanged at bars 12 and 20, the piano leaves room where the muted trumpet answers,
// each bar has its own level (softest 0.45, loudest 1.4), the band comes in by sections, the trumpet joins the tune
// only once (bars 20-22) and the piece ends on a held low C. ?take=bund-v5 keeps the previous take for comparison.
const BUND_V5 = typeof location !== "undefined" && new URLSearchParams(location.search).get("take") === "bund-v5";
const BUND_THEME = [
  [[0, 79, 1.5], [1.5, 77, 0.5], [2, 75, 1], [3, 72, 1]],                 // Cm6: the sigh, G F Eb C
  [[0.5, 77, 1], [1.5, 80, 1], [2.5, 77, 0.5], [3, 74, 1]],               // Fm6: F Ab F D
  [[0, 75, 1.5], [1.5, 74, 0.5], [2, 71, 2]],                              // Cm(maj7): Eb D, down to B
  [[0, 74, 0.5], [0.5, 77, 0.5], [1, 80, 1]],                              // G7b9: D F Ab, then the trumpet answers
];
const BUND_THEME_B = [
  [[0, 79, 1.5], [1.5, 77, 0.5], [2, 75, 0.5], [2.5, 79, 0.5], [3, 81, 1]], // Cm6: the sigh turns up to A
  [[0, 80, 1.5], [1.5, 77, 0.5], [2, 74, 1], [3, 72, 1]],                   // Fm6: Ab F D C
  [[0, 75, 1], [1, 79, 1], [2, 83, 1.5], [3.5, 79, 0.5]],                   // Cm(maj7): reaches up to B
  [[0, 80, 1.5]],                                                            // G7b9: one held Ab, the trumpet answers
];
const BUND_SCORE = {
  tune: [
    ...BUND_THEME,                                                            // 0-3 the tune, quietly
    ...BUND_THEME_B,                                                          // 4-7 the tune answered
    [[3.5, 80, 0.5]],                                                         // 8 Fm6: the trumpet leads the bridge
    [[0, 79, 1], [1, 77, 0.5], [1.5, 74, 0.5], [2, 71, 1], [3, 74, 1]],      // 9 G7b9
    [[2.1, 81, 0.6]],                                                         // 10 Cm6: the trumpet again
    BUND_THEME[3],                                                            // 11 G7b9: the same call as bar 3
    ...BUND_THEME,                                                            // 12-15 the tune comes back unchanged
    [[0, 79, 2], [2, 75, 1], [3, 72, 1]],                                     // 16 Abmaj7: the warmer turn
    [[0, 74, 1.5], [1.5, 75, 0.5], [2, 79, 1], [3, 82, 1]],                   // 17 Ebmaj7: up to Bb
    [[0, 80, 1.5]],                                                           // 18 Dm7b5: the trumpet pulls back
    [[0, 71, 0.5], [0.5, 74, 0.5], [1, 77, 0.5], [1.5, 80, 0.5], [2, 83, 1], [3, 80, 0.5], [3.5, 79, 0.5]], // 19 G7b9: climbs into the swell
    BUND_THEME[0], BUND_THEME_B[1], BUND_THEME_B[2], BUND_THEME[3],           // 20-23 the swell: the sigh, unchanged, in octaves
    [[0, 71, 1], [1.5, 74, 1], [3, 77, 1]],                                   // 24 G7b9: B D F
    [[0, 75, 1], [1.5, 72, 1], [2.5, 60, 3]],                                 // 25 Cm6: Eb C, and the low C held
  ],
  level: [0.45, 0.5, 0.55, 0.6, 0.66, 0.72, 0.8, 0.78, 0.9, 0.95, 1, 0.95, 0.9, 0.92, 0.96, 0.9,
    0.58, 0.62, 0.68, 0.95, 1.36, 1.3, 1.4, 1.15, 0.82, 0.6],
  octave: new Set([20, 21, 22]),                                               // piano doubles the tune an octave down
  // The trumpet sings the tune with the piano only in the swell; [beat, note, beats, weight] as in the answers.
  lead: {
    20: [[0, 79, 1.4, 0.9], [1.72, 77, 0.45, 0.78], [2, 75, 0.9, 0.86], [3, 72, 0.9, 0.8]],
    21: [[0, 80, 1.4, 0.92], [1.72, 77, 0.45, 0.8], [2, 74, 0.9, 0.86], [3, 72, 0.9, 0.82]],
    22: [[0, 75, 0.9, 0.86], [1, 79, 0.9, 0.9], [2, 83, 1.4, 1], [3.72, 79, 0.3, 0.7]],
  },
};
// Adagio, take 5 (Paul 2026-12-26: rework 慢板 the way 追劇夜 is built; Room 01's 晨曦 plays the same score at 100 bpm). One story: an
// afternoon in an old Shanghai cafe, someone remembers something, lets it rise once, and puts the cup down. Every bar's tune is written:
// the opening line (F E D C, B D E, G E D, C B A) comes back unchanged at bar 12 and the answered line carries the one swell at bars 20-22.
// The band comes in by sections: piano and one bass note first, brushes from bar 4, strings only in the quiet turn and the swell, and
// the last bar is one held chord with a long C on top. ?take=adagio-v4 keeps the previous take (random sparse notes) for comparison.
const ADAGIO_V4 = typeof location !== "undefined" && new URLSearchParams(location.search).get("take") === "adagio-v4";
const ADAGIO_THEME = [
  [[0, 77, 1], [1, 76, 0.5], [1.5, 74, 0.5], [2, 72, 2]],                  // Dm9: F E D, down to C
  [[0.5, 71, 0.5], [1, 74, 1], [2, 76, 1.5]],                              // G13: B D, up to E
  [[0, 79, 1.5], [1.5, 76, 0.5], [2, 74, 2]],                              // Cmaj9: G E, and D held
  [[1, 72, 1], [2, 71, 1], [3, 69, 1]],                                    // Am9: a breath, then C B A
];
const ADAGIO_THEME_B = [
  [[0, 77, 1], [1, 76, 0.5], [1.5, 74, 0.5], [2, 77, 1], [3, 81, 1]],      // Dm9: the same start turns up to A
  [[0, 79, 1.5], [1.5, 77, 0.5], [2, 76, 2]],                              // G13: G F, and E held
  [[0, 76, 1], [1, 74, 0.5], [1.5, 72, 0.5], [2, 71, 1], [3, 72, 1]],      // Cmaj9: E D C B C
  [[0.5, 76, 1.5]],                                                        // Am9: one E, and room to breathe
];
const ADAGIO_SCORE = {
  tune: [
    ...ADAGIO_THEME,                                                        // 0-3 the line, quietly
    ...ADAGIO_THEME_B,                                                      // 4-7 the line answered
    [[0, 72, 0.5], [0.5, 76, 0.5], [1, 79, 1], [2, 81, 1.5], [3.5, 79, 0.5]], // 8 Am9: C E G A G
    [[0, 77, 1.5], [1.5, 76, 0.5], [2, 74, 1], [3, 72, 1]],                // 9 Dm9: F E D C
    [[0, 71, 0.5], [0.5, 74, 0.5], [1, 77, 0.5], [1.5, 79, 0.5], [2, 83, 1.5], [3.5, 81, 0.5]], // 10 G13: climbs to B
    [[0, 79, 2], [2.5, 76, 1]],                                             // 11 Cmaj9: G held, E
    ...ADAGIO_THEME,                                                        // 12-15 the line comes back unchanged
    [[0, 76, 2], [2.5, 72, 1]],                                             // 16 Fmaj9: the quiet turn, E C
    [[0, 74, 2], [2.5, 71, 1]],                                             // 17 Em7: D B
    [[0, 72, 1.5], [1.5, 74, 0.5], [2, 77, 1.5]],                           // 18 Dm9: C D F, leaning up
    [[0, 74, 0.5], [0.5, 77, 0.5], [1, 79, 0.5], [1.5, 81, 0.5], [2, 83, 1], [3, 81, 1]], // 19 G13: climbs into the swell
    ADAGIO_THEME_B[0], ADAGIO_THEME_B[1], ADAGIO_THEME_B[2],                // 20-22 the swell: the answered line, in octaves
    [[0, 81, 1.5], [1.5, 79, 0.5], [2, 76, 2]],                             // 23 Am9: A G E, letting go
    [[0, 71, 1], [1.5, 74, 1], [3, 79, 1]],                                 // 24 G13: B D G
    [[0, 76, 1], [1.5, 74, 1], [2.5, 72, 3.5]],                             // 25 Cmaj9: E D, and a long C
  ],
  level: [0.49, 0.54, 0.58, 0.62, 0.68, 0.75, 0.81, 0.75, 0.86, 0.9, 0.96, 0.9, 0.83, 0.86, 0.9, 0.81,
    0.54, 0.58, 0.66, 0.98, 1.52, 1.6, 1.48, 1.18, 0.81, 0.64], // about 8 dB from the quietest bar to the swell; scaled so the whole piece is as loud as take 4
  octave: new Set([20, 21, 22]),                                             // piano doubles the tune an octave down
  pad: { 20: [57, 64], 21: [59, 65], 22: [55, 64], 23: [57, 64] },           // the strings come back under the swell
  lead: {},
};
export const CAFE_ALLEY_BARS = CLASSIC ? 18 : 26; // one pass of 午後弄堂; Room 03 advances its record on this count
const TRACKS = [
  { title: "慢板", bpm: 58, swing: 0.18, filter: 2100, length: CLASSIC ? 18 : 26, warm: true, score: CLASSIC || ADAGIO_V4 ? null : ADAGIO_SCORE, bass: [[0, 0, 1.8], [2.5, 7, 1.2]], brush: [[1, 0.05, true], [3, 0.05, true], [1.66, 0.022], [3.66, 0.022]], stabs: [[0, 0.085]],
    bars: pass(ADAGIO, [ADAGIO[3], ADAGIO[0], ADAGIO[1], ADAGIO[2]], [
      copyBar(ADAGIO[1], { ending: true, tune: [[0, 71, 1], [1.5, 74, 1], [3, 79, 1]] }), // G13: B, D, then G
      copyBar(ADAGIO[2], { ending: true, tune: [[0, 76, 1], [1.5, 79, 1], [2.5, 72, 1.5]] }), // Cmaj9: E, G, and C held
    ], CLASSIC ? [] : ADAGIO_EXT) },
  { title: "午後弄堂", bpm: 74, swing: 0.08, filter: 2600, length: CAFE_ALLEY_BARS, bossa: true, bass: [[0, 0, 1.0], [1.5, 7, 0.8], [2.5, 0, 1.0], [3.5, 7, 0.6]], brush: [[0.5, 0.03], [1, 0.045, true], [1.5, 0.03], [2.5, 0.03], [3, 0.045, true], [3.5, 0.03]], stabs: [[0, 0.08], [2.5, 0.05]],
    bars: pass(ALLEY, [ALLEY[1], ALLEY[3], ALLEY[0], ALLEY[3]], [
      copyBar(ALLEY[3], { ending: true, tune: [[0, 72, 1], [1.5, 74, 1], [3, 77, 1]] }), // C13: C, D, F
      copyBar(ALLEY[0], { ending: true, tune: [[0, 76, 1], [1.5, 77, 1], [2.5, 65, 1.5]] }), // Fmaj9: E, F, and the low F held
    ], CLASSIC ? [] : ALLEY_EXT) },
  { title: "夜色外灘", bpm: 66, swing: 0.22, filter: 2000, length: CLASSIC ? 18 : 26, horn: true, score: CLASSIC || BUND_V5 ? null : BUND_SCORE, bass: [[0, 0, 1.4], [1.5, 7, 0.8], [2.5, 0, 1.0], [3.5, -2, 0.5]], brush: [[1, 0.05, true], [3, 0.05, true], [1.66, 0.025], [3.66, 0.025]], stabs: [[0, 0.08], [2.5, 0.045]],
    bars: pass(BUND_NIGHT, [BUND_NIGHT[1], BUND_NIGHT[3], BUND_NIGHT[0], BUND_NIGHT[3]], [
      copyBar(BUND_NIGHT[3], { ending: true, tune: [[0, 71, 1], [1.5, 74, 1], [3, 77, 1]] }), // G7b9: B, D, F
      copyBar(BUND_NIGHT[0], { ending: true, tune: [[0, 75, 1], [1.5, 72, 1], [2.5, 60, 1.5]] }), // Cm6: Eb, C, and the low C held
    ], CLASSIC ? [] : BUND_NIGHT_EXT) },
  { title: "十里洋場", bpm: 152, swing: 0.16, filter: 3200, length: CLASSIC ? 32 : 48, strum: 0.012, short: 0.16, kick: 0.16, lead: true, sparse: false,
    bass: [], brush: [[0, 0.03], [1, 0.055], [1.5, 0.028, true], [2, 0.03], [3, 0.055], [3.5, 0.028, true]], stabs: [[0, 0.075], [1.5, 0.06]],
    bars: [ // walk: the bass's four quarter notes; tune: [beat, note, beats] (off-beat eighths are swung)
      { chord: [57, 60, 62, 65], bass: 41, walk: [41, 45, 48, 50], melody: [72, 74, 77, 81], tune: [[0, 72, .5], [.5, 74, .5], [1, 77, 1], [2, 81, .5], [2.5, 79, .5], [3, 77, 1]] },   // F6
      { chord: [54, 57, 60, 62], bass: 38, walk: [38, 42, 45, 48], melody: [74, 78, 81, 84], tune: [[0, 78, 1.5], [1.5, 81, .5], [2, 84, .5], [2.5, 81, .5], [3, 78, 1]] },             // D7
      { chord: [55, 58, 62, 65], bass: 43, walk: [43, 46, 50, 47], melody: [74, 77, 79, 82], tune: [[0, 79, .5], [.5, 82, .5], [1, 86, 1], [2, 84, .5], [2.5, 82, .5], [3, 79, 1]] },   // Gm7
      { chord: [52, 55, 58, 60], bass: 36, walk: [36, 40, 43, 40], melody: [72, 76, 79, 82], tune: [[0, 76, .5], [.5, 79, .5], [1, 82, .5], [1.5, 81, .5], [2, 79, 1.5], [3.5, 76, .5]] }, // C7
      { chord: [57, 60, 62, 65], bass: 41, walk: [41, 45, 48, 50], melody: [77, 81, 84, 86], tune: [[0, 77, .5], [.5, 81, .5], [1, 84, 1], [2, 86, .5], [2.5, 84, .5], [3, 81, 1]] },   // F6
      { chord: [53, 57, 60, 63], bass: 41, walk: [41, 45, 48, 51], melody: [75, 77, 81, 84], tune: [[0, 75, .5], [.5, 77, .5], [1, 81, .5], [1.5, 84, .5], [2, 87, 1], [3, 84, 1]] },  // F7
      { chord: [58, 62, 65, 67], bass: 46, walk: [46, 50, 53, 47], melody: [77, 79, 82, 86], tune: [[0, 77, .5], [.5, 79, .5], [1, 82, 1], [2, 86, .5], [2.5, 82, .5], [3, 79, 1]] },   // Bb6
      { chord: [52, 55, 58, 64], bass: 36, walk: [48, 46, 43, 40], melody: [72, 76, 79, 82], tune: [[0, 79, .5], [.5, 76, .5], [1, 72, 1], [2, 70, .5], [2.5, 76, .5], [3, 77, 1]] },   // C7
    ],
    bridge: [ // bars 32-39: dominant-seventh cycle (D7-D7-G7-G7 stop-time solo, C7-C7-F7-F7 walking push back to A')
      { chord: [54, 57, 60, 62], bass: 38, stopTime: true, tune: [[1, 78, .5], [1.5, 81, .5], [2, 84, 1], [3, 81, .5]] },                                                              // D7
      { chord: [54, 57, 60, 62], bass: 38, stopTime: true, punct: 78, tune: [[1.5, 81, .5], [2, 84, .5], [2.5, 86, 1]] },                                                              // D7
      { chord: [55, 59, 62, 65], bass: 43, stopTime: true, tune: [[1, 79, .5], [1.5, 83, .5], [2, 86, 1], [3, 83, .5]] },                                                              // G7
      { chord: [55, 59, 62, 65], bass: 43, stopTime: true, punct: 79, tune: [[1.5, 83, .5], [2, 86, .5], [2.5, 83, .5], [3, 79, 1]] },                                                 // G7
      { chord: [52, 55, 58, 60], bass: 36, walk: [36, 40, 43, 40], tune: [[0, 76, .5], [.5, 79, .5], [1, 82, 1], [2, 84, .5], [2.5, 82, .5], [3, 79, 1]] },                            // C7
      { chord: [52, 55, 58, 60], bass: 36, walk: [36, 40, 43, 40], reedGain: 0.032, tune: [[0, 79, .5], [.5, 82, .5], [1, 84, .5], [1.5, 82, .5], [2, 79, 1], [3, 76, 1]] },           // C7
      { chord: [53, 57, 60, 63], bass: 41, walk: [41, 45, 48, 51], reedGain: 0.045, tune: [[0, 77, .5], [.5, 81, .5], [1, 84, 1], [2, 87, .5], [2.5, 84, .5], [3, 81, 1]] },           // F7
      { chord: [53, 57, 60, 63], bass: 41, walk: [41, 45, 48, 51], reedGain: 0.055, tune: [[0, 81, .5], [.5, 84, .5], [1, 87, .5], [1.5, 84, .5], [2, 81, 1], [3, 77, .5], [3.5, 74, .5]] }, // F7
    ],
    finaleEnd: { chord: [57, 60, 62, 65], bass: 41, tune: [[0, 77, 3.6]] }, // bar 47: resolves to F6 with sustained F5
  },
];

export function createRoomSound() {
  let ctx = null, master = null, warmBus = null, warmReverbBuffer = null, timer = 0, playing = false, nextTime = 0, barIndex = 0, noteCount = 0, crackle = null, seed = 7, nseed = 11, trackIndex = 0, rainNode = null, rainBuffer = null, playlist = false, onTrack = null, runId = 0, tempo = 0, playOrder = null;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // fixed seed: the same melody every time, like a record
  const nrnd = () => (nseed = (nseed * 16807) % 2147483647) / 2147483647; // the noise has its own seed so it never shifts the melody
  const outFor = (warm) => (warm && warmBus ? (TRACKS[trackIndex].horn && kit ? bundRoom : warmBus) : master);
  const makeWarmReverb = () => { // 1.0 s small warm room for Adagio only, using its own seed so rnd/nrnd never shift
    let rseed = 29; const rrnd = () => (rseed = (rseed * 16807) % 2147483647) / 2147483647;
    const length = Math.floor(ctx.sampleRate * 1.0), buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch); let last = 0;
      for (let i = 0; i < length; i++) { last = last * 0.65 + (rrnd() * 2 - 1) * 0.35; data[i] = last * Math.pow(1 - i / length, 2.8); }
    }
    return buffer;
  };
  const noiseBuffer = (seconds, kind) => {
    const length = Math.floor(ctx.sampleRate * seconds), buffer = ctx.createBuffer(1, length, ctx.sampleRate), data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      if (kind === "crackle") data[i] = (nrnd() < 0.0007 ? (nrnd() * 2 - 1) * 0.9 : 0) + (nrnd() * 2 - 1) * 0.006; // sparse pops and a little hiss
      else { last = last * 0.6 + (nrnd() * 2 - 1) * 0.4; data[i] = last; } // soft noise for the brush and the rain
    }
    return buffer;
  };
  const epiano = (time, midi, gain, length, filterHz, warm = false) => { // the fallback if the piano samples cannot load: a soft electric piano: a sine, a quiet octave above and a fast decay, through a low-pass filter
    const out = ctx.createGain(), filter = ctx.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.value = filterHz; filter.Q.value = 0.5;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(gain, time + 0.012); out.gain.exponentialRampToValueAtTime(0.0001, time + length);
    for (const [ratio, level, type] of [[1, 1, "sine"], [2, 0.26, "sine"], [4, 0.05, "triangle"]]) {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = type; osc.frequency.value = hz(midi) * ratio; osc.detune.value = (rnd() - 0.5) * 8; g.gain.value = level;
      osc.connect(g); g.connect(out); osc.start(time); osc.stop(time + length + 0.05);
    }
    out.connect(filter); filter.connect(outFor(warm)); noteCount += 1;
  };
  const piano = (time, midi, gain, length, filterHz, warm = false) => { if (realPiano.play(ctx, outFor(warm), time, midi, gain * PIANO_K, length)) { noteCount += 1; return; } epiano(time, midi, gain, length, filterHz, warm); }; // a real piano note, or the synth fallback
  const bass = (time, midi, length, mode = false, level = 1) => {
    if (!mode) {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = "sine"; osc.frequency.value = hz(midi);
      g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(0.34, time + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, time + length);
      osc.connect(g); g.connect(master); osc.start(time); osc.stop(time + length + 0.05); noteCount += 1;
      return;
    }
    if (mode === "warm" || mode === "bossa") { // warm bass: Adagio/Bund at Night (45 ms soft attack, 420 Hz) vs Afternoon Alley bossa (16 ms crisp attack, 480 Hz for rhythmic clarity)
      const isBossa = mode === "bossa", out = ctx.createGain(), low = ctx.createBiquadFilter();
      low.type = "lowpass"; low.frequency.value = isBossa ? 480 : 420; low.Q.value = isBossa ? 0.65 : 0.6;
      out.gain.setValueAtTime(0.0001, time);
      if (isBossa) {
        out.gain.exponentialRampToValueAtTime(0.32 * level, time + 0.016);
      } else {
        out.gain.exponentialRampToValueAtTime(0.3 * level, time + 0.045);
      }
      out.gain.exponentialRampToValueAtTime(0.0001, time + length);
      for (const [ratio, lv, type] of [[1, 1, "sine"], [2, isBossa ? 0.15 : 0.14, "triangle"]]) {
        const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = type; osc.frequency.value = hz(midi) * ratio; g.gain.value = lv;
        osc.connect(g); g.connect(out); osc.start(time); osc.stop(time + length + 0.05);
      }
      out.connect(low); low.connect(outFor(true)); noteCount += 1;
      return;
    }
    const out = ctx.createGain(), low = ctx.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 480; low.Q.value = 0.8;
    out.gain.setValueAtTime(0.0001, time); out.gain.exponentialRampToValueAtTime(0.28, time + 0.012); out.gain.exponentialRampToValueAtTime(0.085, time + Math.min(length * 0.38, 0.1)); out.gain.exponentialRampToValueAtTime(0.0001, time + length);
    for (const [ratio, level, type] of [[1, 1, "sine"], [2, 0.22, "triangle"]]) {
      const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = type; osc.frequency.value = hz(midi) * ratio; g.gain.value = level;
      osc.connect(g); g.connect(out); osc.start(time); osc.stop(time + length + 0.05);
    }
    const click = ctx.createBufferSource(), cf = ctx.createBiquadFilter(), cg = ctx.createGain();
    click.buffer = brush.buffer ??= noiseBuffer(0.4, "noise"); cf.type = "bandpass"; cf.frequency.value = 950; cf.Q.value = 1.4;
    cg.gain.setValueAtTime(0.0001, time); cg.gain.exponentialRampToValueAtTime(0.032, time + 0.003); cg.gain.exponentialRampToValueAtTime(0.0001, time + 0.022);
    click.connect(cf); cf.connect(cg); cg.connect(master); click.start(time); click.stop(time + 0.03);
    out.connect(low); low.connect(master); noteCount += 1;
  };
  const brush = (time, gain, polished = false, warm = false) => {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), g = ctx.createGain();
    const heavy = polished && gain >= 0.045;
    const freq = polished ? (heavy ? 5800 : 4600) : 5200;
    const decay = polished ? (heavy ? 0.22 : 0.14) : 0.18;
    src.buffer = brush.buffer ??= noiseBuffer(0.4, "noise"); filter.type = "bandpass"; filter.frequency.value = freq; filter.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(gain, time + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, time + decay);
    src.connect(filter); filter.connect(g); g.connect(outFor(warm)); src.start(time); src.stop(time + decay + 0.12);
  };
  const lead = (time, midi, gain, length, kind, polished = false, dyn = 1, toRoom = false) => { // a clarinet-like reed or muted trumpet; uses CC0 real samples on Bund Swing when loaded and falls back to synth otherwise
    if (!CLASSIC && TRACKS[trackIndex]?.lead) {
      if (kind === "trumpet" && realHorn.play(ctx, outFor(toRoom), time, midi, gain * SWING_HORN_K, length, dyn, true)) { noteCount += 1; return; }
      if (kind === "reed" && realReed.play(ctx, outFor(toRoom), time, midi, gain * SWING_REED_K, length, dyn)) { noteCount += 1; return; }
    }
    const osc = ctx.createOscillator(), osc2 = ctx.createOscillator(), filter = ctx.createBiquadFilter(), g = ctx.createGain(), vib = ctx.createOscillator(), vibDepth = ctx.createGain();
    const trumpet = kind === "trumpet", dest = outFor(toRoom);
    osc.type = trumpet ? "sawtooth" : "square"; osc2.type = "triangle"; osc.frequency.value = hz(midi); osc2.frequency.value = hz(midi) * 2;
    vib.frequency.value = 5.6; vibDepth.gain.setValueAtTime(0, time); vibDepth.gain.linearRampToValueAtTime(hz(midi) * 0.004, time + Math.min(length, 0.25)); vib.connect(vibDepth); vibDepth.connect(osc.frequency);
    filter.type = "lowpass"; filter.Q.value = trumpet ? 2.2 : 0.7;
    if (trumpet) {
      const topHz = polished ? 2000 + dyn * 650 : 2600;
      const restHz = polished ? 1300 + dyn * 200 : 1500;
      filter.frequency.setValueAtTime(700, time); filter.frequency.exponentialRampToValueAtTime(topHz, time + 0.05); filter.frequency.exponentialRampToValueAtTime(restHz, time + length);
    } else filter.frequency.value = 2300;
    const peak = gain * (trumpet ? 0.8 : 1);
    g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(peak, time + (trumpet ? 0.018 : 0.03)); g.gain.setValueAtTime(peak * 0.82, time + Math.max(0.04, length - 0.06)); g.gain.exponentialRampToValueAtTime(0.0001, time + length + 0.05);
    const g2 = ctx.createGain(); g2.gain.value = 0.12; osc2.connect(g2); g2.connect(filter); osc.connect(filter); filter.connect(g); g.connect(dest);
    if (polished) {
      const air = ctx.createBufferSource(), af = ctx.createBiquadFilter(), ag = ctx.createGain();
      air.buffer = brush.buffer ??= noiseBuffer(0.4, "noise"); af.type = "bandpass"; af.frequency.value = trumpet ? 3000 : 2500; af.Q.value = 1.0;
      ag.gain.setValueAtTime(0.0001, time); ag.gain.exponentialRampToValueAtTime(peak * 0.18, time + 0.008); ag.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);
      air.connect(af); af.connect(ag); ag.connect(dest); air.start(time); air.stop(time + 0.06);
    }
    for (const o of [osc, osc2, vib]) { o.start(time); o.stop(time + length + 0.1); } noteCount += 1;
  };
  const kick = (time, gain) => { // a soft feathered bass drum on every beat
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = "sine"; osc.frequency.setValueAtTime(110, time); osc.frequency.exponentialRampToValueAtTime(48, time + 0.12);
    g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(gain, time + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);
    osc.connect(g); g.connect(master); osc.start(time); osc.stop(time + 0.2);
  };
  // Bund at Night only. Reuse the site's CC0 cello, cajon, shaker and Harmon sustains.
  // A missing sample leaves the previous arrangement available, even on a cold start.
  let kit, kitLoading, bundRoom, bundDry;
  function loadBundKit() {
    const paths = ["sunset/cello_G2", "morning/cajon_ghost", "morning/shaker_dn", "morning/shaker_up", "horn/Bb4", "horn/D5", "horn/F5", "horn/A5"];
    kitLoading ??= Promise.all(paths.map(async name => {
      const response = await fetch(new URL("../audio/" + name + ".mp3", import.meta.url));
      if (!response.ok) throw Error(name);
      return ctx.decodeAudioData(await response.arrayBuffer());
    })).then(samples => { kit = samples; return true; }, () => {
      kitLoading = null;
      realHorn.load(ctx);
      return false;
    });
    return kitLoading;
  }
  // Match the approved mastering shelf and the other sides' playback level.
  // Only notes scheduled for this arrangement enter these buses, never rain or vinyl.
  function bundOutput(destination) {
    const trim = ctx.createGain(), shelf = ctx.createBiquadFilter();
    trim.gain.value = Math.pow(10, 5.4 / 20);
    shelf.type = "highshelf"; shelf.frequency.value = 2350; shelf.gain.value = -2.2;
    trim.connect(shelf); shelf.connect(destination);
    return trim;
  }
  function bundHit(index, time, rate, level, length, freq, offset = 0) {
    const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), env = ctx.createGain();
    src.buffer = kit[index]; src.playbackRate.value = rate;
    lp.type = "lowpass"; lp.frequency.value = freq; lp.Q.value = 0.55;
    const peak = time + (index === 0 ? 0.037 : 0.006);
    env.gain.setValueAtTime(0.0001, time); env.gain.linearRampToValueAtTime(level, peak);
    env.gain.exponentialRampToValueAtTime(level * 0.43, peak + length * 0.24);
    env.gain.exponentialRampToValueAtTime(0.0001, time + length);
    src.connect(lp); lp.connect(env); env.connect(index === 0 ? bundDry : outFor(true));
    src.start(time, offset); src.stop(time + length + 0.015); noteCount += 1;
  }
  // Take D leaves bars 10 and 20 to the piano and rhythm section.
  // Each row gives onset, note, breath length (beats) and accent. Hold space before/after replies.
  const answers = {
     3: [[2.055,74,.89,.87],[2.97,71,.67,.68]],
     7: [[1.64,77,.84,.75],[2.535,74,.56,.88],[3.135,71,.6,.67]],
     8: [[.63,72,1.26,.8],[2.015,75,1.49,.96]],
    10: [[.57,72,1.52,.86],[2.63,75,1.07,.82]],
    11: [[1.69,77,.74,.74],[2.485,74,.89,.85],[3.44,71,.39,.59]],
    15: [[2.03,74,.8,.76],[2.91,71,.84,.66]],
    18: [[1.68,77,1.13,.79],[2.975,74,.76,.9]],
    23: [[2.02,74,.94,.79],[3.015,71,.69,.6]],
    25: [[2.52,72,1.31,.73]]
  };
  // Take 6 trumpet (Paul 2026-12-19: the trumpet has never sounded good). What was wrong with the old voicing:
  // each sample opens with a loud blat, and F5 then sinks about 10 dB for a third of a second, so every note
  // honked and then went hollow; G5, Ab5 and B5 were F5 played up to six semitones fast (a thin, nasal tone); and
  // every note swelled, swept its filter and slid up to 31 cents flat at its end. Now each note starts past the
  // blat on the steady part of the nearest of four samples (A5 added), fades in on its own, holds a level tone
  // with a little late vibrato, keeps its pitch to the end and rings into a longer, softer room of its own.
  const HORN_SAMPLES = [[70, 4, 0.24, 1], [74, 5, 0.24, 1], [77, 6, 0.48, 1.3], [81, 7, 0.36, 1.18]]; // [note, kit index, steady offset s, level]
  let hornVerb;
  // Paul 2026-12-19 (second listen): more reverb and delay on the trumpet. A dark hall of about 2.6 s with a short
  // pre-delay, and a dotted-eighth echo that bounces left and right and darkens as it fades.
  function hornRoom(beat) {
    if (hornVerb) return hornVerb;
    let hseed = 53; const hrnd = () => (hseed = (hseed * 16807) % 2147483647) / 2147483647;
    const sr = ctx.sampleRate, pre = Math.floor(sr * 0.022), length = Math.floor(sr * 2.8), buffer = ctx.createBuffer(2, length, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch); let last = 0;
      for (let i = pre; i < length; i++) {
        const x = (i - pre) / sr; last = last * 0.42 + (hrnd() * 2 - 1) * 0.58;
        data[i] = last * Math.exp(-6.9 * x / 2.6) * Math.min(1, x / 0.012) * (1 - i / length);
      }
    }
    const node = (make, set) => { const n = make(); set(n); return n; };
    const out = outFor(true), input = ctx.createGain(), hall = ctx.createConvolver();
    hall.buffer = buffer;
    const hallIn = node(() => ctx.createBiquadFilter(), (n) => { n.type = "highpass"; n.frequency.value = 280; });
    const hallTone = node(() => ctx.createBiquadFilter(), (n) => { n.type = "lowpass"; n.frequency.value = 3600; });
    const hallOut = node(() => ctx.createGain(), (n) => { n.gain.value = 0.34; });
    hallIn.connect(hall); hall.connect(hallTone); hallTone.connect(hallOut); hallOut.connect(out);
    // Dotted-eighth ping-pong echo, kept below the dry note.
    const time = 0.75 * beat;
    const left = node(() => ctx.createDelay(2), (n) => { n.delayTime.value = time; });
    const right = node(() => ctx.createDelay(2), (n) => { n.delayTime.value = time; });
    const feedL = node(() => ctx.createGain(), (n) => { n.gain.value = 0.36; }), feedR = node(() => ctx.createGain(), (n) => { n.gain.value = 0.36; });
    const darkL = node(() => ctx.createBiquadFilter(), (n) => { n.type = "lowpass"; n.frequency.value = 2300; });
    const darkR = node(() => ctx.createBiquadFilter(), (n) => { n.type = "lowpass"; n.frequency.value = 2300; });
    const echoIn = node(() => ctx.createBiquadFilter(), (n) => { n.type = "highpass"; n.frequency.value = 380; });
    const panL = node(() => ctx.createStereoPanner(), (n) => { n.pan.value = -0.65; }), panR = node(() => ctx.createStereoPanner(), (n) => { n.pan.value = 0.65; });
    const echoOut = node(() => ctx.createGain(), (n) => { n.gain.value = 0.26; });
    echoIn.connect(left); left.connect(feedL); feedL.connect(darkL); darkL.connect(right); right.connect(feedR); feedR.connect(darkR); darkR.connect(left);
    left.connect(panL); right.connect(panR); panL.connect(echoOut); panR.connect(echoOut); echoOut.connect(out);
    const echoToHall = node(() => ctx.createGain(), (n) => { n.gain.value = 0.5; }); echoOut.connect(echoToHall); echoToHall.connect(hallIn);
    input.connect(out);
    const toHall = node(() => ctx.createGain(), (n) => { n.gain.value = 1; }); input.connect(toHall); toHall.connect(hallIn);
    const toEcho = node(() => ctx.createGain(), (n) => { n.gain.value = 1; }); input.connect(toEcho); toEcho.connect(echoIn);
    return (hornVerb = input);
  }
  function playLine(bar, start, beat, level, notes) {
    const pan = ctx.createStereoPanner(); pan.pan.value = -0.12;
    pan.connect(hornRoom(beat));
    notes.forEach(([at, key, beats, weight], i) => {
      let pick = HORN_SAMPLES[0];
      for (const item of HORN_SAMPLES) if (Math.abs(item[0] - key) < Math.abs(pick[0] - key)) pick = item;
      const [root, index, offset, trim] = pick, rate = Math.pow(2, (key - root) / 12);
      const first = i === 0, last = i === notes.length - 1;
      const connected = !first && at - notes[i - 1][0] - notes[i - 1][2] < 0.15;
      const t = start + at * beat, length = Math.min(beats * beat, (2.35 - offset) / rate - 0.25);
      const amount = 0.14 * level * weight * trim, release = last ? 0.32 : 0.16;
      const src = ctx.createBufferSource(), env = ctx.createGain(), lp = ctx.createBiquadFilter();
      src.buffer = kit[index]; src.playbackRate.value = rate;
      const cents = src.detune, drift = Math.sin(2.7 * bar + 1.8 * i);
      cents.setValueAtTime(connected ? 0 : -6, t); cents.linearRampToValueAtTime(drift, t + 0.06);
      if (length > 0.75) for (let x = 0.42; x < length; x += 0.02) { // late, narrow vibrato on long notes only
        const depth = Math.min(4, (x - 0.42) * 9);
        cents.linearRampToValueAtTime(drift + depth * Math.sin(6.283 * 5.1 * x + bar), t + x);
      }
      const attack = connected ? 0.03 : 0.055;
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(amount * 0.9, t + attack);
      env.gain.linearRampToValueAtTime(amount, t + Math.max(attack + 0.01, length * 0.3));
      env.gain.setValueAtTime(amount, t + length * 0.8);
      env.gain.linearRampToValueAtTime(amount * 0.82, t + length);
      env.gain.exponentialRampToValueAtTime(0.00003, t + length + release);
      lp.type = "lowpass"; lp.Q.value = 0.5; lp.frequency.value = 2500 + weight * 700;
      src.connect(lp); lp.connect(env); env.connect(pan);
      src.start(t, offset + (connected ? 0.05 : 0)); src.stop(t + length + release + 0.02); noteCount += 1;
    });
  }
  function playAnswer(bar, start, beat, level) {
    const score = TRACKS[trackIndex].score, notes = score?.lead[bar] ?? answers[bar];
    if (!notes) return;
    if (score) return playLine(bar, start, beat, level, notes);
    const pan = ctx.createStereoPanner(); pan.pan.value = -0.12;
    pan.connect(outFor(true));
    notes.forEach(([at,key,beats,weight], i) => {
      const root = key <= 72 ? 70 : key <= 75 ? 74 : 77;
      const sample = kit[root === 70 ? 4 : root === 74 ? 5 : 6];
      const first = i === 0, last = i === notes.length - 1;
      const connected = !first && at - notes[i-1][0] - notes[i-1][2] < 0.15;
      const t = start + at * beat, length = beats * beat;
      const amount = 0.152 * level * weight * (root === 74 ? 1 : 1.12);
      const src = ctx.createBufferSource(), env = ctx.createGain(), lp = ctx.createBiquadFilter();
      src.buffer = sample; src.playbackRate.value = Math.pow(2, (key - root)/12);
      const cents = src.detune, drift = Math.sin(2.7*bar + 1.8*i);
      const scoop = connected ? 2 : (bar === 8 || bar === 18 ? -17 : -4);
      cents.setValueAtTime(scoop + drift*3, t);
      cents.linearRampToValueAtTime(1 + 1.5*drift, t + 0.09);
      // Late, narrow lip vibrato on long notes only. The final release relaxes in pitch.
      if(length > 0.8) for(let x=0.36; x<length-0.11; x+=0.018) {
        const depth = Math.min(5.5, (x-0.36)*12);
        cents.linearRampToValueAtTime(drift + depth*Math.sin(6.283*(4.85*x+0.18*x*x)+bar), t+x);
      }
      cents.linearRampToValueAtTime(last ? -10 : 0, t+length);
      cents.linearRampToValueAtTime(last ? -31 + 7*drift : -2, t+length+0.094);
      const attack = connected ? 0.039 : 0.083 + 0.018*drift;
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(amount*(connected ? 0.72 : 0.88), t+attack);
      env.gain.linearRampToValueAtTime(amount, t+length*(first ? 0.39 : 0.32));
      env.gain.linearRampToValueAtTime(amount*(last ? 0.67 : 0.81), t+length*0.72);
      env.gain.linearRampToValueAtTime(amount*(last ? 0.13 : 0.38), t+length);
      env.gain.exponentialRampToValueAtTime(0.00003, t+length+(last ? 0.22 : 0.125));
      lp.type="lowpass"; lp.Q.value = 0.48;
      lp.frequency.setValueAtTime(1720 + weight*500,t);
      lp.frequency.linearRampToValueAtTime(2330 + weight*1160,t+length*.38);
      lp.frequency.exponentialRampToValueAtTime(last ? 1390 : 2090,t+length);
      src.connect(lp);lp.connect(env);env.connect(pan);
      src.start(t,connected ? 0.114+0.045*drift : 0);
      src.stop(t + length + 0.235); noteCount += 1;
    });
  }
  const writeBar = () => {
    const track = TRACKS[trackIndex], beat = 60 / (tempo || track.bpm), barLength = beat * 4, t0 = nextTime, polish = Boolean(track.lead) && !CLASSIC, warm = Boolean(track.warm) && !CLASSIC, horn = Boolean(track.horn) && !CLASSIC, bossa = Boolean(track.bossa) && !CLASSIC, room = warm || horn || bossa;
    const totalChoruses = track.bridge && !CLASSIC ? 6 : 4;
    const chorus = Math.floor(barIndex / track.bars.length) % totalChoruses; // 0 reed, 1 horn, 2 piano, 3 reed+horn; (48-bar default) 4 bridge, 5 finale
    const inBar = barIndex % track.bars.length;
    const isBridge = chorus === 4 && Boolean(track.bridge), isFinale = chorus === 5 && Boolean(track.bridge), isFinaleEnd = isFinale && inBar === track.bars.length - 1;
    const bar = isBridge ? track.bridge[inBar] : isFinaleEnd ? track.finaleEnd : track.bars[inBar];
    const stopTime = Boolean(bar.stopTime), finaleBoost = isFinale ? 1.12 : 1, score = horn || warm ? track.score : null, barGain = score ? score.level[inBar] : bar.soft ?? 1; // finale <= +15% louder than chorus 3; bar.soft softens Adagio/Bund at Night extension turns
    if (isFinaleEnd) {
      bar.chord.forEach((note, i) => piano(t0 + i * (track.strum ?? 0.012), note, 0.08 * finaleBoost, barLength * 0.92, track.filter));
      bass(t0, bar.bass, beat * 2.8, polish);
      if (track.kick) kick(t0, track.kick * finaleBoost);
    } else if (stopTime) {
      bar.chord.forEach((note, i) => piano(t0 + i * (track.strum ?? 0.012), note, 0.08, barLength * (track.short ?? 0.16), track.filter));
      bass(t0, bar.bass, beat * 0.92, polish);
      if (track.kick) kick(t0, track.kick);
      if (bar.punct) piano(t0 + 3.5 * beat + track.swing * beat, bar.punct, 0.042, beat * 0.6, track.filter); // light piano punctuation at phrase tail
    } else if (horn && kit) {
      bundRoom ??= bundOutput(warmBus || master);
      bundDry ??= bundOutput(master);
      const breathe = [0.96, 0.82, 1, 0.78][inBar % 4], sway = Math.sin(inBar * 2.26);
      const focus = BUND_NIGHT_HORN[inBar] ? 0.85 : 1;
      // Take 6 brings the band in by sections: bars 0-3 piano, one bass note and a soft shaker; the cajon joins at bar 4,
      // steps out for the warmer turn (16-18), rolls in under bar 19 and leaves the last bar to the held chord.
      const intro = score && inBar < 4, hush = score && inBar >= 16 && inBar < 19, last = score && inBar === track.bars.length - 1;
      const low = score ? Math.sqrt(barGain) : barGain; // the bass and the trumpet follow the swell more gently than the piano
      for (const [at, level] of track.stabs) {
        if ((intro || last) && at) continue;
        const roll = (at ? 0.69 : 1) * (1 + sway * 0.13);
        bar.chord.forEach((note, i) => piano(t0 + at * beat + (at ? 0.067 : 0.01) +
          [0, 0.046, 0.082, 0.126, 0.17, 0.2][i] * roll, note,
          level * barGain * breathe * focus * (i === 0 ? 0.94 : 0.81),
          beat * (last ? 4.2 : at ? 1.16 : 2.65), track.filter, true));
      }
      for (const [at, shift, length] of track.bass) {
        if ((intro || last) && at && at !== 2.5) continue;
        const t = t0 + at * beat + (at ? 0.048 + sway * 0.013 : 0);
        bundHit(0, t, Math.pow(2, (bar.bass + shift - 43)/12),
          low * (at ? 0.155 : 0.216) * (at === 3.5 ? 0.74 : 1),
          (last && !at ? 3.6 : length) * beat * 0.92, 530, 0.195 + 0.04 * sway);
      }
      for (const [at, level, back] of track.brush) {
        if (last && at > 1) continue;
        const t = t0 + beat * at + (back ? 0.033 : 0.016) + 0.009 * Math.sin(inBar * 2.1 + at);
        if (back && !intro && !hush) bundHit(1, t, 0.86 + sway * 0.027, 0.039 * breathe * barGain, 0.21, 2450);
        bundHit(back ? 2 : 3, t + 0.005, 0.82 - sway * 0.05, level * 1.2 * barGain * breathe * (intro || hush ? 0.7 : 1), 0.2, 6050);
      }
      if (score && inBar === 19) [2, 2.5, 2.75, 3, 3.25, 3.5, 3.75].forEach((at, i) => // a cajon roll that leans into the swell
        bundHit(1, t0 + at * beat + 0.02, 0.86 + i * 0.01, 0.024 + i * 0.006, 0.2, 2450));
    } else {
      // Room 01 borrows the score at 100 bpm. Leave that take and the classic arrangement alone.
      // Adagio take 5: piano and one bass note for the first four bars, brushes from bar 4, no brushes in the quiet turn (16-18), and the last bar held.
      const intro = score && inBar < 4, hush = score && inBar >= 16 && inBar < 19, last = score && inBar === track.bars.length - 1;
      if (trackIndex === 0 && warm && !tempo) {
        const touch = bar.ending ? ADAGIO_TOUCH.at(inBar - track.bars.length) : ADAGIO_TOUCH[inBar % 4];
        bar.chord.forEach((note, i) => piano(t0 + touch.roll[i] / 1000, note,
          track.stabs[0][1] * barGain * touch.weight * ADAGIO_VOICING[i], barLength * (last ? 1.4 : touch.hold), track.filter, room));
      } else for (const [at, level] of track.stabs) bar.chord.forEach((note, i) => piano(Math.max(0, t0 + at * beat + (track.lead && at % 1 ? track.swing * beat : 0) + i * (track.strum ?? 0.045)), note, level * finaleBoost * barGain, barLength * (last ? 1.4 : track.short ?? (at ? 0.4 : 0.95)), track.filter, room)); // the strum, and a stab where the loop has one
      for (const [at, shift, length] of track.bass) {
        if ((intro || last) && at) continue;
        bass(Math.max(0, t0 + at * beat), bar.bass + shift, beat * (last ? 3.6 : length), bossa ? "bossa" : room ? "warm" : false, score ? Math.sqrt(barGain) : barGain);
      }
      if (bar.walk) bar.walk.forEach((note, i) => bass(t0 + i * beat, note, beat * 0.92, polish)); // a walking bass: one note on every beat
      if (track.kick) for (let i = 0; i < 4; i++) kick(t0 + i * beat, track.kick * (i % 2 ? 0.7 : 1) * finaleBoost);
      if (!intro && !hush && !last) for (const [at, level, swung] of track.brush) brush(Math.max(0, t0 + at * beat + (swung ? track.swing * beat : 0)), level * finaleBoost * barGain, polish || room, room);
    }
    const pad = warm ? (score?.pad?.[inBar] ?? bar.pad) : null, padGain = score?.pad?.[inBar] ? 0.015 * barGain : 0.015;
    if (pad && realStrings.ready()) pad.forEach((midi, idx) => { // very light CC0 violin pad on Adagio bars 16-19 (and, in take 5, under the swell, 20-23); skips silently if not loaded
      const micro = Math.sin(barIndex * 4.3 + idx * 1.9) * 0.008;
      if (realStrings.play(ctx, outFor(true), Math.max(0, t0 + micro), midi, padGain, barLength * 1.02, idx ? 3 : -3)) noteCount += 1;
    });
    if (horn && kit) playAnswer(inBar, t0, beat, score ? Math.sqrt(barGain) : barGain);
    else if (horn && BUND_NIGHT_HORN[inBar]) BUND_NIGHT_HORN[inBar].forEach(([at, midi, beats], idx) => { // smoky muted-trumpet echoes on Bund at Night phrase tails, bridge, and cadence
      const micro = Math.sin(barIndex * 6.1 + idx * 2.7) * 0.006;
      const dyn = 0.92 + 0.12 * Math.sin(barIndex * 2.9 + idx * 1.5);
      const t = Math.max(0, t0 + at * beat + (at % 1 ? track.swing * beat : 0) + micro);
      if (realHorn.play(ctx, outFor(true), t, midi, 0.04 * dyn * barGain * HORN_K, beats * beat * 0.92, dyn)) { noteCount += 1; } else { lead(t, midi, 0.04 * dyn * barGain, beats * beat * 0.92, "trumpet", true, dyn, true); }
    });
    if (track.lead && bar.tune && chorus !== 2) bar.tune.forEach(([at, note, beats], idx) => {
      const micro = polish ? Math.sin(barIndex * 7.3 + idx * 2.1) * 0.004 : 0; // deterministic +/-4 ms phrasing micro-timing
      const beatBias = at % 1 ? 0.9 : (at === 0 || at === 2 ? 1.08 : 1.0);
      const dyn = polish ? Math.max(0.85, Math.min(1.15, beatBias * (0.94 + 0.12 * Math.sin((barIndex * 3 + idx) * 0.85)))) : 1;
      const t = t0 + at * beat + (at % 1 ? track.swing * beat : 0) + micro, len = beats * beat * 0.9;
      if (isBridge) {
        lead(t, note, (stopTime ? 0.064 : 0.058) * dyn, len, "trumpet", polish, stopTime ? Math.min(1.25, dyn * 1.12) : dyn);
        if (bar.reedGain) lead(t, note, bar.reedGain * dyn, len, "reed", polish, dyn);
      } else if (isFinale) {
        lead(t, note, 0.06 * dyn * finaleBoost, len, "reed", polish, dyn);
        lead(t, note - 12, 0.04 * dyn * finaleBoost, len, "trumpet", polish, dyn);
        piano(t, note, 0.055 * dyn * finaleBoost, beats * beat * 0.95, track.filter);
      } else {
        if (chorus !== 1) lead(t, note, 0.06 * dyn, len, "reed", polish, dyn);
        if (chorus !== 0) lead(t, chorus === 3 ? note - 12 : note, (chorus === 3 ? 0.04 : 0.055) * dyn, len, "trumpet", polish, dyn);
      }
    });
    if (score) score.tune[inBar].forEach(([at, note, beats], idx) => { // take 6: every bar's tune is written
      const micro = Math.sin(barIndex * 5.7 + idx * 2.3) * 0.006;
      const dyn = (at % 1 ? 0.88 : at === 0 ? 1.06 : 1) * (1 + 0.05 * Math.sin(barIndex * 3.1 + idx * 1.7));
      const t = Math.max(0, t0 + at * beat + (at % 1 ? track.swing * beat : 0) + micro);
      piano(t, note, 0.078 * dyn * barGain, beats * beat * 1.05, track.filter, room);
      if (score.octave.has(inBar)) piano(t + 0.012, note - 12, 0.05 * dyn * barGain, beats * beat, track.filter, room);
    });
    else if (bar.ending && bar.tune) bar.tune.forEach(([at, note, beats], idx) => {
      const micro = room ? Math.sin(barIndex * 5.7 + idx * 2.3) * 0.006 : 0;
      const dyn = room ? 1 + 0.1 * Math.sin(barIndex * 3.1 + idx * 1.7) : 1;
      piano(Math.max(0, t0 + at * beat + (at % 1 ? track.swing * beat : 0) + micro), note, 0.075 * dyn * barGain, beats * beat, track.filter, room);
    }); // the cadence is written; it uses the same piano level as the sparse line
    else {
      let at = 0.5 + rnd() * 0.5, idx = 0; // a few sparse melody notes, in the gaps
      while ((track.sparse !== false || chorus === 2) && at < 3.7) {
        const note = bar.melody[Math.floor(rnd() * bar.melody.length)];
        const micro = room ? Math.sin(barIndex * 5.7 + idx * 2.3) * 0.006 : 0; // deterministic +/-6 ms
        const dyn = room ? 1 + 0.1 * Math.sin(barIndex * 3.1 + idx * 1.7) : 1; // deterministic +/-10%
        piano(Math.max(0, t0 + at * beat + micro), note, 0.07 * dyn * barGain, beat * (1.6 + rnd()), track.filter, room);
        at += 0.9 + rnd() * 1.6; idx += 1;
      }
    }
    barIndex += 1; nextTime += barLength;
  };
  const scheduleBar = () => {
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05; // after a background pause (a throttled timer or a suspended context) pick up from now instead of piling the missed notes on top of one another
    if (playlist && barIndex >= (TRACKS[trackIndex].length || BARS_PER_TRACK)) {
      trackIndex = playOrder ? playOrder[(playOrder.indexOf(trackIndex) + 1) % playOrder.length] : (trackIndex + 1) % TRACKS.length; seed = 7 + trackIndex * 31; barIndex = 0;
      if (!CLASSIC && TRACKS[trackIndex].warm) realStrings.load(ctx);
      if (!CLASSIC && TRACKS[trackIndex].horn) loadBundKit();
      if (!CLASSIC && TRACKS[trackIndex].lead) { realHorn.load(ctx); realReed.load(ctx); }
      const changed = trackIndex;
      setTimeout(() => { if (playing) onTrack?.(changed); }, Math.max(0, (nextTime - ctx.currentTime) * 1000));
    }
    writeBar();
    timer = setTimeout(scheduleBar, Math.max(50, (nextTime - ctx.currentTime - 0.6) * 1000));
  };
  const startRain = (ambience = false) => { // a soft, steady rain under the music (band-passed noise)
    if (!ctx || (!playing && !ambience) || rainNode) return;
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), high = ctx.createBiquadFilter(), g = ctx.createGain();
    rainBuffer ??= noiseBuffer(4, "noise"); src.buffer = rainBuffer; src.loop = true;
    band.type = "bandpass"; band.frequency.value = 1500; band.Q.value = 0.35; high.type = "highpass"; high.frequency.value = 500;
    g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 1.5);
    src.connect(band); band.connect(high); high.connect(g); g.connect(master); src.start(); rainNode = { src, g };
  };
  const stopRain = () => {
    if (!rainNode) return;
    const { src, g } = rainNode; rainNode = null;
    try { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1); } catch { /* gone */ }
    setTimeout(() => { try { src.stop(); } catch { /* already stopped */ } }, 1200);
  };
  // The small-room send for Adagio (and Morning Light). Live playback and the offline render both call this,
  // so the files made for Room 04 carry the same room as the music played in the browser.
  const buildWarmBus = () => {
    bundRoom = bundDry = warmBus = hornVerb = null;
    if (CLASSIC || !ctx.createConvolver) return;
    warmBus = ctx.createGain(); warmBus.connect(master);
    const room = ctx.createConvolver(), send = ctx.createGain();
    warmReverbBuffer ??= makeWarmReverb(); room.buffer = warmReverbBuffer; send.gain.value = 0.12;
    warmBus.connect(send); send.connect(room); room.connect(master);
  };
  return {
    // Render short sections so offline processing has a bounded number of
    // live nodes. Mix their releases into the next section, including the loop.
    async renderTrack(index, sampleRate = 44100, passes = 2, bpm = 0) { // bpm: render at another tempo, as Room 01 plays 慢板 (晨曦) at 100
      if (ctx) throw new Error("Offline rendering needs a fresh Room 04 sound engine.");
      const track = TRACKS[index];
      const bars = (track.length ?? BARS_PER_TRACK) * passes;
      const frameAt = (bar) => Math.round(bar * 240 / (bpm || track.bpm) * sampleRate);
      const frames = frameAt(bars) + (track.horn && !CLASSIC ? Math.round(1.4 * sampleRate) : track.score && !CLASSIC ? Math.round(2.4 * sampleRate) : 0); // Let the last answer (Bund at Night) or the held last chord (Adagio take 5) release into silence in the web master.
      // Every section starts a little after time zero: a note placed slightly early (a micro-timing of a few
      // milliseconds) would otherwise get a negative time, which an offline context refuses.
      const pre = Math.round(sampleRate * 0.05);
      ctx = new OfflineAudioContext(2, 1, sampleRate);
      if (!await realPiano.load(ctx)) throw new Error("Room 04 piano samples could not be loaded.");
      if (!CLASSIC && track.warm && !await realStrings.load(ctx)) throw new Error("Room 04 violin samples could not be loaded.");
      if (!CLASSIC && track.horn && !await loadBundKit()) throw new Error("Room 04 Bund samples could not be loaded.");
      if (!CLASSIC && track.lead && (!await realHorn.load(ctx) || !await realReed.load(ctx))) throw new Error("Room 04 Bund Swing wind samples could not be loaded.");
      const buffer = ctx.createBuffer(2, frames, sampleRate);
      trackIndex = index; tempo = bpm || 0;
      seed = 7 + index * 31;
      while (barIndex < bars) {
        const start = frameAt(barIndex);
        const end = Math.min(bars, barIndex + 4);
        ctx = new OfflineAudioContext(2, frameAt(end) - start + sampleRate * 4 + pre, sampleRate);
        master = ctx.createGain();
        master.gain.value = 0.9;
        master.connect(ctx.destination);
        buildWarmBus();
        nextTime = pre / sampleRate;
        while (barIndex < end) writeBar();
        const section = await ctx.startRendering();
        for (let channel = 0; channel < 2; channel++) {
          const output = buffer.getChannelData(channel);
          const input = section.getChannelData(channel);
          for (let i = 0; i < input.length; i++) output[(start + i - pre + frames) % frames] += input[i];
        }
      }
      return buffer;
    },
    // Call from inside a tap. track: 0 or 1; rain: true in the rain mood. Returns true if it started. options.level scales the volume (default 1; Room 03 asks for more so this softer piece sits beside Room 02's).
    start(track = 0, rain = false, options = {}) {
      if (playing) return true;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext; if (!AudioContextClass) return false;
      try {
        ctx ??= new AudioContextClass(); ctx.resume?.();
        master = ctx.createGain(); master.gain.setValueAtTime(0.0001, ctx.currentTime); master.gain.exponentialRampToValueAtTime(0.9 * (options.level ?? 1), ctx.currentTime + (options.fade ?? 1.2)); master.connect(ctx.destination);
        buildWarmBus();
        crackle = options.vinyl === false ? null : ctx.createBufferSource(); if (crackle) { crackle.buffer = noiseBuffer(3, "crackle"); crackle.loop = true; } // vinyl: false (Room 01 borrows this piece) leaves the record crackle out
        if (crackle) { const crackleFilter = ctx.createBiquadFilter(), crackleGain = ctx.createGain(); crackleFilter.type = "highpass"; crackleFilter.frequency.value = 1400; crackleGain.gain.value = 0.126; // 0.55 x 0.7
        crackle.connect(crackleFilter); crackleFilter.connect(crackleGain); crackleGain.connect(master); crackle.start(); }
        trackIndex = ((track % TRACKS.length) + TRACKS.length) % TRACKS.length; seed = 7 + trackIndex * 31; playlist = Boolean(options.playlist); onTrack = options.onTrack ?? null; tempo = options.bpm ?? 0; playOrder = options.order ?? null; // options.order: the sides in the order they follow one another (Room 04 plays Bund Swing second); without it the pieces follow their own numbers
        if (!CLASSIC && TRACKS[trackIndex].warm) realStrings.load(ctx); // background-load CC0 violin samples for Adagio/Morning Light only; never blocks bar 0
        const instruments = !CLASSIC && TRACKS[trackIndex].horn ? loadBundKit() : null;
        if (!CLASSIC && TRACKS[trackIndex].lead) { realHorn.load(ctx); realReed.load(ctx); }
        playing = true; barIndex = 0; noteCount = 0; const run = ++runId; Promise.all([realPiano.load(ctx), instruments]).then(() => { if (!playing || run !== runId) return; nextTime = ctx.currentTime + 0.25; scheduleBar(); }); // the piano samples load on the first tap (about 1 MB, once); the first bar waits for them
        if (rain) startRain();
        return true;
      } catch { playing = false; return false; }
    },
    stop() {
      if (!playing) return;
      playing = false; clearTimeout(timer); timer = 0; stopRain();
      const old = master, oldCrackle = crackle;
      try { old.gain.cancelScheduledValues(ctx.currentTime); old.gain.setValueAtTime(Math.max(0.0001, old.gain.value), ctx.currentTime); old.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6); } catch { /* the graph may already be gone */ }
      setTimeout(() => { try { oldCrackle?.stop(); old?.disconnect(); } catch { /* already stopped */ } }, 1400);
    },
    setRain(on) { if (on) startRain(); else stopRain(); },
    // The native media element never enters this graph. A separate engine
    // supplies just the foreground rain while the site is visible.
    setRainAmbience(on) {
      if (!on) { stopRain(); return; }
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass || rainNode) return;
      try {
        if (!ctx) {
          ctx = new AudioContextClass();
          master = ctx.createGain();
          master.gain.value = 0.9;
          master.connect(ctx.destination);
        }
        ctx.resume().catch(() => {});
        startRain(true);
      } catch { /* Music still plays if the browser declines the ambience. */ }
    },
    next() { if (playing) { playlist = true; barIndex = 9999; } }, // QA: jump to the next piece at the next bar
    tracks: () => TRACKS.map((t) => t.title),
    state: () => ({ playing, context: ctx ? ctx.state : "none", bars: barIndex, notes: noteCount, track: trackIndex, title: TRACKS[trackIndex].title, rain: Boolean(rainNode), playlist, strings: realStrings.ready() }),
  };
}
