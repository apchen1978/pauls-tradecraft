import { prayer } from "/music-lounge/prayer-beneath-the-stars.js?v=auto";
import { morningAvenue } from "/music-lounge/morning-light-on-the-avenue.js?v=auto";
import { firstLamps } from "/music-lounge/first-lamps-of-dusk.js?v=auto";
import { bayWindows } from "/music-lounge/windows-at-the-bay.js?v=auto";
import { landing } from "/music-lounge/lights-at-the-landing.js?v=auto";
import { createFirstTrain, createRecording } from "/music-lounge/first-train.js?v=auto";
import { createLightLeftOn } from "/music-lounge/a-light-left-on.js?v=auto";
// Room 01's music (Paul, 2026-11-16: the living room has speakers but plays nothing; light music is welcome, it need not be jazz, and it must be original. 2026-11-17: make it richer, bright and
// major, livelier with a vibraphone layer, a cinematic piece for series night with more bass, and a real piano instead of the MIDI-like keyboard; two pieces are enough).
// 2026-11-17 (later): the day piece is now Room 04's first record, 慢板, played faster by Room 04's own engine (see createRoomMusic at the end); this file's own engine plays the series-night piece. (Earlier: two pieces made with the browser's own audio synthesis plus a real sampled piano (piano.js: Salamander Grand Piano, CC BY 3.0, credited on the page). No song, melody or arrangement is borrowed:
// everything is written here note by note.
//   Day (the "day" group): Track 1 "晨曦": C major, 96 beats a minute, a light bounce. A sixteen-bar form, all major chords. First half: Cmaj9, Fmaj9, Cadd9, G6/9, Fmaj9, Cadd9, D9, G7.
//   Second half, a lift: Fmaj9, G6/9, Cmaj9, Cadd9, Fmaj9, Bbmaj9, D9, G7. Syncopated piano chord hits, a bouncing walking bass, a bright vibraphone layer that sparkles on the off-beats and doubles the
//   melody an octave up in the second half, a whisper of ride and brushes.
//   Series night (the "night" group): Track 2 "追劇夜" (rewritten 2026-11-22, see TRACKS): an epic D-minor piece at 84 beats a minute, sixteen bars: a hush of low piano and tremolo strings, a build with timpani and horns,
//   a full-orchestra climax (pounding piano octaves, horns and trombones, double timpani, a cymbal crash), then a fall back to the opening. Original melody; no vibraphone.
// Chords are rolled low to high; there are small random differences in timing and loudness; the band goes through a soft compressor and a synthetic room reverb, with a very faint vinyl hiss.
// Nothing plays until the visitor taps (browsers allow sound only after a tap); a second tap, hiding the page or leaving stops it. start() must be called from inside that tap. In playlist
// mode a piece goes round again, with no gap, until the visitor stops it or leaves.
import { createPiano } from "./piano.js?v=auto";
import { createRoomSound } from "./cafe/sound.js?v=auto"; // Room 04's music engine plays the day piece
import { createNightMusic } from "./night-score.js?v=auto"; // the series-night engine is shared with Rooms 02, 03 and 04
import { createMorningMusic } from "./morning-score.js?v=auto"; // Morning Pour (早安咖啡), shared across all four rooms
import { createSundayWaltz } from "/music-lounge/sunday-waltz.js?v=auto"; // Sunday Waltz (週日華爾滋), shared with Rooms 01, 03 and 04
import { createGoldenTideMusic } from "./golden-tide-score.js?v=auto"; // Golden Tide (金色潮汐), shared across all four rooms

// Room 01's music: fourteen pieces, with the seven recorded sides last.
export function createRoomMusic() {
  const night = createNightMusic(), day = createRoomSound(), rainBed = createRoomSound(), morning = createMorningMusic(), waltz = createSundayWaltz(), golden = createGoldenTideMusic(), piano = createPiano();
  const train = createFirstTrain(), light = createLightLeftOn(), ferry = createRecording(landing), bayRecording = createRecording(bayWindows), duskRecording = createRecording(firstLamps), avenueRecording = createRecording(morningAvenue), prayerRecording = createRecording(prayer);
  let active = "day", rainWanted = false;
  const rawState = () => {
    if (active === "prayer") return { ...prayerRecording.state(), track: 13, group: "day", playlist: false };
    if (active === "morningAvenue") return { ...avenueRecording.state(), track: 12, group: "day", playlist: false };
    if (active === "firstLamps") return { ...duskRecording.state(), track: 11, group: "day", playlist: false };
    if (active === "bayWindows") return { ...bayRecording.state(), track: 10, group: "day", playlist: false };
    if (active === "ferry") return { ...ferry.state(), track: 9, group: "day", playlist: false };
    if (active === "light") return { ...light.state(), track: 8, group: "day", playlist: false };
    if (active === "train") return { ...train.state(), track: 7, group: "day", playlist: false };
    if (active === "golden") return { ...golden.state(), track: 6, group: "day", playlist: false, piano: piano.ready() };
    if (active === "waltz") return { ...waltz.state(), track: 5, group: "day", playlist: false, piano: piano.ready() };
    if (active === "morning") return { ...morning.state(), track: 4, group: "day", playlist: false, piano: piano.ready() };
    if (active === "night" || active === "groove") return { ...night.state(), ...(active === "groove" ? { track: 3, group: "day" } : { group: "night" }), piano: piano.ready() };
    const d = day.state(), swing = active === "swing"; return { playing: d.playing, context: d.context, bars: d.bars, notes: d.notes, track: swing ? 2 : 0, title: swing ? "十里洋場" : "晨曦", group: "day", playlist: false, piano: piano.ready() };
  };
  const syncRain = () => rainBed.setRainAmbience(rainWanted && Boolean(rawState().playing));
  return {
    start(track = 0, options = {}) {
      night.stop(); day.stop(); morning.stop(); waltz.stop(); golden.stop(); train.stop(); light.stop(); ferry.stop(); bayRecording.stop(); duskRecording.stop(); avenueRecording.stop(); prayerRecording.stop();
      rainWanted = Boolean(options.rain);
      let started = false;
      if (track === 13) { active = "prayer"; started = prayerRecording.start(); }
      else if (track === 12) { active = "morningAvenue"; started = avenueRecording.start(); }
      else if (track === 11) { active = "firstLamps"; started = duskRecording.start(); }
      else if (track === 10) { active = "bayWindows"; started = bayRecording.start(); }
      else if (track === 9) { active = "ferry"; started = ferry.start(); }
      else if (track === 8) { active = "light"; started = light.start(); }
      else if (track === 7) { active = "train"; started = train.start(); }
      else if (track === 6) { active = "golden"; started = golden.start(0, { fade: options.fade }); }
      else if (track === 5) { active = "waltz"; started = waltz.start(); }
      else if (track === 0) { active = "day"; started = day.start(0, false, { vinyl: false, bpm: 100, fade: options.fade }); }
      else if (track === 4) { active = "morning"; started = morning.start(0, { fade: options.fade }); }
      else if (track === 3) { active = "groove"; started = night.start(1, { playlist: true, fade: options.fade }); }
      else if (track === 2) { active = "swing"; started = day.start(3, false, { vinyl: false, fade: options.fade }); }
      else { active = "night"; started = night.start(0, options); }
      rainBed.setRainAmbience(rainWanted && Boolean(started));
      return started;
    },
    setRain(on) { rainWanted = Boolean(on); syncRain(); },
    stop() { day.stop(); night.stop(); morning.stop(); waltz.stop(); golden.stop(); train.stop(); light.stop(); ferry.stop(); bayRecording.stop(); duskRecording.stop(); avenueRecording.stop(); prayerRecording.stop(); rainBed.setRainAmbience(false); },
    next() { if (active === "night" || active === "groove") night.next(); },
    tracks: () => ["晨曦", "追劇夜", "十里洋場", "午後上行", "早安咖啡", "週日華爾滋", "金色潮汐", "雨霽首班車", "留燈的人", landing.title, bayWindows.title, firstLamps.title, morningAvenue.title, prayer.title],
    state: () => ({ ...rawState(), rain: Boolean(rainBed.state().rain) }),
  };
}
