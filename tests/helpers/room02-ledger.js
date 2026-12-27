// Room 02 budget ledger: the ONE place that holds the scene-size baselines the Room 02 specs check.
// Before this file the numbers were typed into tests/roomverse-bedroom.spec.js (a "< 66000" vertex ceiling in seven tests, 64,291 / 304 in one,
// 64,014 / 302 in another, and a "158 +2" draw-call line), so every change meant hunting for them. Same rules as room01-ledger.js / room03-ledger.js.
//
// HOW TO UPDATE after you add or remove something in Room 02:
//   1. Measure:  ROOM02_LEDGER_MEASURE=1 npx playwright test tests/roomverse-room02-ledger.spec.js -g measure   (prints a ready-to-paste block)
//   2. Edit ONLY this file: the numbers in `scene`, `pocket`, `sceneWithoutPocket`, `openingDrawCalls`, `moodDrawCalls`, and add one line to `history`.
//   3. Do not raise `headroom` to make a test pass; a headroom is room for a later small change, not a way around a budget.
// Budgets are QA tools, measured first and never cut to fit: if a change is worth its cost, record it here with a history line.
// The measured numbers below are a RECORD (they must match the newest history line); only the caps (measured + headroom) can fail a run.

export const LEDGER = Object.freeze({
  // Measured settled (everything loaded), desktop 1440 px; the phone shares the same geometry.
  scene: Object.freeze({ vertices: 102588, meshes: 349 }),
  // The bedside pocket set (glasses case, cable, charge puck) is checked on its own in the bedroom spec; the rest of the room is the difference.
  pocket: Object.freeze({ vertices: 653, meshes: 2 }),
  sceneWithoutPocket: Object.freeze({ vertices: 101935, meshes: 347 }),
  // Draw calls of the last rendered frame after settling, default (focus) mood: desktop 1440 px and phone 390 px.
  openingDrawCalls: Object.freeze({ desktop: 175, phone: 172 }),
  // Draw calls after switching to each mood.
  moodDrawCalls: Object.freeze({
    desktop: Object.freeze({ focus: 175, weekend: 175, golden: 175, night: 176, sunday: 175, series: 177 }),
    phone: Object.freeze({ focus: 172, weekend: 172, golden: 172, night: 173, sunday: 172, series: 174 }),
  }),
  // Polish comes first (Paul, 2026-11-06): the caps are only a "still runs smoothly" guard, about 15% above what is measured, so adding detail
  // does not turn tests red. Going past a cap means: measure FPS and memory first, then raise the numbers here with a history line. Never trim a visual to fit.
  headroom: Object.freeze({ vertices: 15000, meshes: 45, drawCalls: 24 }), // vertices 9,600 -> 15,000 (Paul 2026-11-28: the vertex limit may be relaxed)
  history: Object.freeze([
    { date: "2026-11-05", change: "(reconstructed from spec comments) premium turntable and printed record wall (#730) and later merges: 64,291 / 312 settled", vertices: 64291, meshes: 312, desktopCalls: 162, phoneCalls: 0 },
    { date: "2026-11-06", change: "first ledger: the nine floor/console footprints are one merged mesh (312 to 304, 162 to 158 draw calls); measured on main fcf4025, nothing changed", vertices: 64291, meshes: 304, desktopCalls: 158, phoneCalls: 157 },
    { date: "2026-11-11", change: "series-night phone (Paul): the bedside phone flips face up in series night and its screen and a soft glow pulse a notification about every 16 s. The screen plane and the glow plane are drawn only in series night (+2 draw calls there, nothing in other moods; the settled vertex and mesh counts are unchanged because the two meshes are hidden). Phone draw calls re-measured at 156 on current main (the ledger said 157).", vertices: 64291, meshes: 304, desktopCalls: 158, phoneCalls: 156 },
    { date: "2026-11-11", change: "note 2/3 of the three-room note set (Paul): a yellow sticky note on the monitor's upper-left bezel, turned to follow the curve of the glass, tappable (4 vertices, +1 mesh, +1 desktop draw call; phone 156 unchanged because the note is off-screen at 390 px in the default look)", vertices: 64295, meshes: 305, desktopCalls: 159, phoneCalls: 156 },
    { date: "2026-11-18", change: "Card I record motion: the tonearm swings on its pivot from a new rest post onto the record while the music plays and the record turns; a short stub now joins the counterweight to the pivot. +116 vertices, +2 meshes (rest post, stub), +2 draw calls desktop and phone (both on screen in the opening look). Headroom unchanged.", vertices: 64411, meshes: 307, desktopCalls: 161, phoneCalls: 158 },
    { date: "2026-11-18", change: "nightstand (Paul): the two-book stack that ran into the lamp base is gone, the glasses case lies on the walnut top, two vitamin bottles (Room 01's pair, vertex coloured) stand at the back left and the beige pouch becomes a matchbox, all in the pocket set; the backpack stands upright on the floor with its front toward the turntable corner; the floor plant's pot gets soil and six pebbles (one mesh)", vertices: 65540, meshes: 306, desktopCalls: 159, phoneCalls: 156 },
    { date: "2026-11-19", change: "a second recessed downlight on the bed side, the desk downlight mirrored (shared trim geometry and material, the track lens material), with one shadowless SpotLight on the bed switch. Measured unchanged: its two meshes sit on the scene outside the counted room group, like the desk downlight, and are above the opening view", vertices: 65540, meshes: 306, desktopCalls: 159, phoneCalls: 156 },
    { date: "2026-11-28", change: "the sofa area (Paul): a deeper sofa frame, a stone pedestal table (Room 04's lounge table) with two hardbacks, a pen, Room 04's brick-red mug and steam, and Room 01's slippers in charcoal. The ledger had drifted from its record (the caps passed at about 75,000); this line re-measures the scene at 81,237 vertices and 332 meshes, and the vertex headroom goes from 9,600 to 15,000 on Paul's word", vertices: 81237, meshes: 332, desktopCalls: 160, phoneCalls: 157 },
    { date: "2026-12-02", change: "Room 02 pillows (Paul): a softer sewn silhouette (rounded plan, pinched corners, a short pillowcase flange, subtler wrinkles and a cotton sheen), the two sleeping pillows lean on the headboard and are pressed into the mattress, and a smaller accent pillow sits in front on the turned-back duvet. Light quilting and a fuller head fold on the duvet. The record also picks up #1319's pillow piping, which had not been written here. Headroom unchanged.", vertices: 84181, meshes: 337, desktopCalls: 165, phoneCalls: 162 },
    { date: "2026-12-02", change: "Room 02 sofa throw cushions (Paul): the diamond and lumbar GLBs are replaced with the same sewn-pillow construction as the bed pillows (rounded plan, pinched corners, flange and piping, soft wrinkles and a cotton sheen), leaning in the seat/back corner and pressed into the seat. Anchors and the oat lumbar colour stay put. Vertices fall slightly (the GLBs were heavier); two piping meshes are added. Draw calls and headroom unchanged.", vertices: 84121, meshes: 339, desktopCalls: 165, phoneCalls: 162 },
    { date: "2026-12-02", change: "Room 02 pillow flap and sofa cushions (Paul): the sewn flange on the bed pillows read as a flat slab from the record-player view looking right, so it is off (piping stays) and the underside is rounder with no forward tilt. The sofa cushions go back to the original diamond and lumbar GLBs on the same anchors; only the right oat lumbar is a little puffier around its centre, still in the seat. Vertices fall (no flange, no sofa piping meshes; the GLBs return). Draw calls and headroom unchanged.", vertices: 83773, meshes: 337, desktopCalls: 165, phoneCalls: 162 },
    { date: "2026-12-14", change: "the TV unit gets a small cream pot with a twelve-blade snake-plant clump and two plain books on its left half, one vertex-coloured mesh each (+673 vertices and +2 meshes measured on the same method against 83,773 and 337; the opening draw calls do not change); the phone work and TV looks tip down a little (work pitch .1 to 0, TV .01 to -.03) so the ceiling takes less of the picture and the coffee table is whole", vertices: 84446, meshes: 339, desktopCalls: 165, phoneCalls: 162 },
    { date: "2026-12-14", change: "the little robot, finer (the same parts as Room 01, shared in robot-detail.js): a curved face screen with a graphite bezel and a lit edge, ear modules, an antenna, a clean dusk-blue belt band and a glossy coat; three new meshes on the robot (details, lit parts, belt) = +3 meshes and +3,469 vertices measured with the same flow against 84,446 and 339; the opening draw calls do not change (the robot stands outside the default view)", vertices: 87915, meshes: 342, desktopCalls: 165, phoneCalls: 162 },
    { date: "2026-12-15", change: "Room 02 sofa: lofted upholstery and integral welts save 8,780 vertices versus the post-pillow room (88,075 vertices, 341 meshes). No extra meshes or draw calls.", vertices: 79295, meshes: 341, desktopCalls: 165, phoneCalls: 162 },
    { date: "2026-12-15", change: "Brooklyn Windowsill: turned lamp, curved monitor, keycaps and mouse (+3,811 vertices). Existing draw calls and headroom unchanged.", vertices: 83106, meshes: 341, desktopCalls: 165, phoneCalls: 162 },
    { date: "2026-12-15", change: "EP02 finishes: swept chair replaces the oak GLB and seat marker, merged EVA shadows, stitched linen and one cup wisp (+3,162 vertices, no net new meshes or opening draws).", vertices: 86268, meshes: 341, desktopCalls: 165, phoneCalls: 162 },
    { date: "2026-12-15", change: "Olive listening corner, desk supplies, shaped case, visible cup wisp and night music display (+400 vertices, +1 mesh, +2 opening draws).", vertices: 86668, meshes: 342, desktopCalls: 167, phoneCalls: 164 },
    { date: "2026-12-15", change: "a second small throw on the bed, muted sage beside the terracotta accent (same sewn pillow, its own weave). +1,116 vertices and +2 meshes (the pillow and its piping); opening draws +2 on desktop and phone because the pair sits in the centre view. Headroom unchanged.", vertices: 87784, meshes: 344, desktopCalls: 169, phoneCalls: 166 },
    { date: "2026-12-15", change: "the bed duvet is lofted: a soft crown, a turned-back ridge, creases in the open field and quilt shading. The sheet, the pillows and the foot throw are the same meshes moved or displaced, so vertices, meshes and draw calls stay 87,784 / 344 / 169 and 166.", vertices: 87784, meshes: 344, desktopCalls: 169, phoneCalls: 166 },
    { date: "2026-12-15", change: "the foot strip is a straight solid band again: the torn fringe is gone and the cloth follows the duvet crown. +459 vertices for the hidden underside, −1 mesh and −1 draw (desktop 168, phone 165) because the fringe mesh is gone.", vertices: 88243, meshes: 343, desktopCalls: 168, phoneCalls: 165 },
    { date: "2026-12-15", change: "the foot runner is one continuous cloth that wraps the foot and the sides. +221 vertices, no new mesh or draw (desktop 168, phone 165).", vertices: 88464, meshes: 343, desktopCalls: 168, phoneCalls: 165 },
    { date: "2026-12-22", change: "Room 02 bed pillows restyled as a three-tier layer: oat and muted slate-chambray sleeping pillows, a wider olive-sage middle throw, and a lower ochre-camel lumbar. Same sewn meshes, so vertices, meshes and opening draws stay 88,464 / 343 / 168 and 165. Headroom unchanged.", vertices: 88464, meshes: 343, desktopCalls: 168, phoneCalls: 165 },
    { date: "2026-12-23", change: "the sage throw and the lumbar are knife-edge cushions now: drawn-out corners, sides pulled in, a soft chop and creases from the corners, self-coloured piping; the sage is greyer and the camel lumbar wider and softer. +5,160 vertices, no new mesh or draw.", vertices: 93624, meshes: 343, desktopCalls: 168, phoneCalls: 165 },
    { date: "2026-12-23", change: "the books and the small plant left of the TV, finer: two cloth hardbacks with overhanging boards, page blocks, rounded spines, gilt and a ribbon; a snake plant with folded, banded blades in a stoneware pot with a saucer and pebbles. The same two meshes, +4,688 vertices, no new draw.", vertices: 98312, meshes: 343, desktopCalls: 168, phoneCalls: 165 },
    { date: "2026-12-23", change: "window-sill story cluster: a terracotta succulent with saucer, a linen notebook and leaning postcard, and a half-full glass of water whose glint follows the mood. +3,476 vertices, +6 meshes, opening draws +7 desktop and +7 phone. Headroom unchanged.", vertices: 101788, meshes: 349, desktopCalls: 175, phoneCalls: 172 },
    { date: "2026-12-27", change: "Reshaped companion with coloured shell and articulated cuffs. Same mesh and draw count.", vertices: 102588, meshes: 349, desktopCalls: 175, phoneCalls: 172 },
  ]),
});

export const CAPS = Object.freeze({
  vertices: LEDGER.scene.vertices + LEDGER.headroom.vertices,
  meshes: LEDGER.scene.meshes + LEDGER.headroom.meshes,
  desktopCalls: LEDGER.openingDrawCalls.desktop + LEDGER.headroom.drawCalls,
  phoneCalls: LEDGER.openingDrawCalls.phone + LEDGER.headroom.drawCalls,
});

// [vertices, meshes, drawCalls] for one viewport width and mood.
export function budgetFor(width, mood) {
  const calls = (width === 390 ? LEDGER.moodDrawCalls.phone : LEDGER.moodDrawCalls.desktop)[mood];
  return [LEDGER.scene.vertices, LEDGER.scene.meshes, calls];
}
