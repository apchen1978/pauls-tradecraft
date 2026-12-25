// First-screen download ledger for the four ROOMVERSE rooms: the ONE place that holds how many bytes a visitor downloads
// before a room is usable. Added 2026-11-17 after the size measurement (Desktop\AI交接文件\2026-11-17\RoomVerse_體積量測報告.md).
//
// TWO RULES (Paul, 2026-11-17):
//   - HARD LIMIT: a room's first screen may never get bigger than its `baselineBytes` (desktop) or `baselineBytesPhone` (a 390 px phone window, added
//     2026-11-17), plus the small tolerance. A test fails if it does.
//   - TARGET: 3 MB. Going over the target only prints a warning; it never fails a run. Rooms 02 and 04 start above it on purpose.
//
// HOW TO UPDATE after a change that makes a room's first screen smaller (the good case):
//   1. Measure:  ROOM_WEIGHT_MEASURE=1 npx playwright test tests/roomverse-first-screen-weight.spec.js
//      (prints a block to paste here).
//   2. Lower that room's `baselineBytes` to the new number and add one line to `history` saying why.
//   3. Never RAISE a baseline to make a test pass. If a change is worth its weight, say so in the PR and let Paul decide.
//
// WHAT IS COUNTED: everything the page requests from its own origin, from the first request until nothing new arrives for 6 s after
// "enter the room" is clicked, on a 1440 x 900 desktop window. Text files (js, html, css, json) are counted gzip-compressed (level 6), the way a
// real host sends them; images and models are counted as-is. This is a local measure of the SAME files, not the live site's network bill.

export const TARGET_BYTES = 3 * 1024 * 1024;
export const TOLERANCE = 0.01; // 1% slack for timing noise (a deferred picture that lands a moment sooner or later)

export const ROOMS = Object.freeze([
  Object.freeze({ id: "room01", url: "/prototype/roomverse-3d/", hook: "__room" }),
  Object.freeze({ id: "room02", url: "/prototype/roomverse-3d/bedroom/", hook: "__bedroom" }),
  Object.freeze({ id: "room03", url: "/prototype/roomverse-3d/kitchen/", hook: "__room03" }),
  Object.freeze({ id: "room04", url: "/prototype/roomverse-3d/cafe/", hook: "__room04" }),
]);

export const LEDGER = Object.freeze({
  // Bytes at desktop 1440 px, after entering the room, default mood.
  baselineBytes: Object.freeze({ room01: 2655685, room02: 4595642, room03: 2266312, room04: 3838451 }),
  // Bytes at a 390 x 844 phone window, same rules. Room 02 starts lower than its desktop number because it loads phone-size pictures there.
  baselineBytesPhone: Object.freeze({ room01: 3031201, room02: 3618656, room03: 2117068, room04: 2650241 }),
  history: Object.freeze([
    Object.freeze({ date: "2026-11-17", note: "Ledger created from the first measurement (main a63f0af1, after #938)." }),
    Object.freeze({ date: "2026-11-17", note: "Room 02 phone-size pictures (19 smaller copies, about 70 percent of the width, same pictures) plus the striped rug and the night balcony picture fetched only when used: Room 02 phone 4.66 -> 3.44 MB, desktop 4.91 -> 4.55 MB. Phone baselines added for all four rooms (measured, no change to Rooms 01, 03, 04)." }),
    Object.freeze({ date: "2026-11-17", note: "Room 04 phone copies for red brick, oak panel, counter stone and menu board B: static first-screen measure 3.33 -> 2.85 MB (3494617 -> 2988705 bytes); desktop art remains original." }),
    Object.freeze({ date: "2026-12-02", note: "Room 03: crop the three used lemon-leaf source patches into one atlas; load Thanksgiving pictures only when chosen; use smaller Golden Gate mist and striped-rug images on phones; skip the cable-car picture superseded by the default art. Desktop 2879754 -> 2175394 bytes; phone 2879754 -> 2026150 bytes in local first-screen measurements." }),
    Object.freeze({ date: "2026-12-04", note: "Room 04 phone: phone-size copies of 11 more pictures (river-evening print, herringbone floor, six wall prints, clock dial, two TV stills; about 70 percent of the width) and the poster page no longer names the phone cover on a desktop. Phone 3245376 -> 2650241 bytes (baselineBytesPhone lowered to the new number). Desktop 3946828 -> 3838451 bytes from the poster change only; still above its baseline (new paintings from #1252): not raised." }),
    Object.freeze({ date: "2026-12-07", note: "Paul decided two baselines. Room 04 desktop: accept the weight of the new paintings (#1252) and raise the baseline to the measured 3838451 bytes (phone stays 2650241). Room 01: the TV wall, door and wall art must appear as fast as possible when the visitor turns, so they stay preloaded (1.8 s after the room is ready, then on idle) rather than loaded only on use. That preload lands inside or outside the 6 s window by chance (desktop 2.52 to 3.05 MB between runs), so the baselines are set to the full measured load: desktop 3048280, phone 2978676 bytes." }),
    Object.freeze({ date: "2026-12-07", note: "Room 02: Paul accepts the current weight (about 1.6 percent over on desktop, 2 percent on a phone, from features added since the phone-picture pass of 2026-11-17). Baselines raised to the measured values, the same in two runs: desktop 4623920, phone 3675532 bytes." }),
    Object.freeze({ date: "2026-12-07", note: "Room 03: the carved Shepherd plaque (#1415: picture 62 KB, bump map 12 KB, script 3 KB) and the terrazzo floor-option script (#1395, 2 KB) joined the first screen. Paul: craft and story come first, weight second. Baselines raised to the measured desktop 2266312, phone 2117068 bytes." }),
    Object.freeze({ date: "2026-12-07", note: "Room 01: the same plaque (#1415) is on Room 01's first screen too (77 KB). Same decision; baselines raised to the full measured load, desktop 3127633, phone 3058029 bytes." }),
    Object.freeze({ date: "2026-12-26", note: "Rooms 01 and 02 lighter, same pictures on arrival: Room 01's popcorn bowl (341 KB) is fetched with series night or a slow Sunday, Room 02's two blind pictures (99 KB) when a blind is chosen, and the house plaque (57 KB, both rooms) is no longer downloaded twice. Idle machine, three equal runs: Room 01 desktop 2.92 -> 2.53 MB, phone 3.28 -> 2.89 MB; Room 02 desktop 4.53 -> 4.38 MB, phone 3.60 -> 3.45 MB. Baselines lowered. Before this day Room 03 was measured without waiting for the room (0.26 MB), so its check meant nothing; it now reads desktop 2506470, phone 2357226 bytes, over its baseline. Room 04 reads up to 3960919 and 2826503 (the welcome paintings of #1683). Both baselines wait for Paul." }),
  ]),
});
