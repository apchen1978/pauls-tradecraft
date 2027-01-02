# ROOMVERSE 05 — Batch A: Story Parity & Quiet Details

Independent Draft PR based on `origin/main` (`2e67c8fe`). Modifies only `harbour.js`, `scene.js`, `atelier.js`, and the updated audit count in `tests/roomverse-room05.spec.js` (`233` → `237`).

## Changes
1. **Snow morning gentle snowfall (`harbour.js`, `scene.js`)**:
   - Enables sparse, slower, warm-white daylight snowflakes in `mood === 0` (`day`, ~42% density, `0.105` fall speed, `alpha 0.46`, `1..3.6 px`) so the scene matches `story.js` ("雪還在下" / "Still snowing").
   - Renders at the gentle `90 ms` cadence when visible and motion is allowed; respects `reduced-motion` and `document.hidden`.
   - `snow` (`mode === 2`) stays identical; `blue` (`1`) and `aurora` (`3`) stay snow-free.
2. **Tangible "letter from Taipei" on the drafting desk (`atelier.js`)**:
   - Opened C6 matte cream cotton envelope (`16.2 × 11.4 cm`) seated flush behind the notebook (`x = 0.42, z = -0.205, yaw = 0.24`), echoing `story.js` ("台北來信… 看三遍了").
   - Open triangular flap behind the seam (indexed `ExtrudeGeometry` preserving crisp flat normals), folded inner sheet peeking cleanly out with muted ink lines, framed terracotta postage stamp, slate-blue postmark ring, and address rules. Zero new textures, zero extra draw calls.
3. **Two distinct coffee mugs (`atelier.js`)**:
   - Desk working mug retains warm cream ceramic (`0xebe1ce`).
   - Reading-chair guest mug ("留給客人的") uses a Nordic slate-blue glaze (`0x6e8494`) over a warm stoneware foot (`0xcab99f`) with cream rim/interior. Outer height and coffee surface stay identical so steam anchor parity holds.

## Metrics & Physics Audit
- `meshes`: `15` (unchanged)
- `drawCalls`: `17` (entry day)
- `vertices`: `213,946` (+641 vs `#2337`)
- `triangles`: `259,008`
- `textures`: `22` (unchanged)
- `physicsAudit`: **`237/237` passed (`0` failures)**
  - `taipei letter on desk`: `0.00001 mm`
  - `taipei letter inside desk`: `125.55 mm`
  - `taipei letter clear of notebook`: `67.30 mm`
  - `taipei letter clear of mug`: `257.55 mm`
  - `steam from the coffee` (both cups): `0.00002 mm`, `0.00003 mm`
  - `cup` (both cups): `0.00001 mm`, `0.000001 mm`
- Console / page errors: `0`

## Screenshots
- `harbour-day-1440.png` — gentle daylight snow over the frozen harbour
- `harbour-snow-1440.png` — night snow unchanged
- `entry-day-1440.png`, `desk-day-1440.png`, `desk-day-390.png` — overall views
- `letter-zoom-day.png`, `letter-zoom-blue.png` — 1:1 close-ups of the Taipei letter
- `guest-mug-zoom-day.png`, `guest-mug-zoom-blue.png` — 1:1 close-ups of the slate-blue guest mug
