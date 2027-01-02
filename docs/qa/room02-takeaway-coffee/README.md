# ROOMVERSE 02 — Takeaway Coffee Refinement QA

Refined `takeaway-coffee` inside `public/prototype/roomverse-3d/bedroom/bedroom.js` based on latest `origin/main` (`13287d23`). Only this single prop was modified; cup position, white paper cup body, kraft sleeve palette, turntable, desk sets, and all other room geometry/music stay intact.

## Root Cause Found
The previous `lidProfile` passed to `THREE.LatheGeometry` was ordered **top-to-bottom**, which inverted all face normals so the entire lid top plateau was back-face culled. Seen from above or 3/4, visitors looked straight through to the white paper cup top disc framed by two floating black back-faced rims ("雙圓環"), topped by a blocky rectangular `BoxGeometry` sip nub. The kraft sleeve was also an open-ended single sheet flaring ~1.04 mm off the cup at its upper edge.

## Changes
- **Matte-black snap-on plastic lid**: reordered `lidProfile` **bottom → up → inward** so all normals face outward; rounded outer skirt wraps over the cup rim (`r = 0.0462 m`), stepped fillet rises gently into a softly domed plateau (`total height = 12.60 cm`), eliminating the double-ring defect.
- **Recognizable sip opening & steam vent**: replaced the boxy nub with a beveled stadium sip-lip collar (`ExtrudeGeometry`), deep recessed cavity (`#060607`, roughness `0.95`), and opposite `1.8 mm` steam vent pinhole hugging the dome slope.
- **Snug closed-thickness kraft sleeve**: replaced the flared open cylinder with a closed 6-point `LatheGeometry` hugging the exact cup taper (`rCup(y) = 0.0315 + 0.011 * y / 0.112`), `+1.2 mm` thick with beveled top/bottom lips — zero floating and zero clipping.
- **Material response (`1` material / `1` mesh)**: added linear `takeawayRoughMap` (`64×256`) so the sip cavity (`~0.95`), paper cup (`~0.88`), and kraft sleeve (`~0.91`) stay matte while the molded polypropylene lid (`~0.44`) catches soft satin highlights.

## Metrics (Before vs After)

| Metric | Before (`13287d23`) | After (`feat/room02-takeaway-coffee`) |
|---|---|---|
| `takeawayCoffee.meshes` | `1` | **`1`** (single mesh / draw call) |
| Scene `meshes` | `343` | **`343`** (+0 draw calls) |
| Scene `vertices` | `137,987` | `139,410` (+1,423, +1.03%) |
| `baseY` / `deskTop` | `0.750` / `0.750` | **`0.750` / `0.750`** (0.0 mm grounded) |
| Total height | `12.80 cm` | **`12.60 cm`** (within `11–14 cm`) |
| `clearsKeyboard` / `clearsMouse` | `true` / `true` | **`true` / `true`** |
| Desk configs (`minimal`, `coffee`, `gamer`, `creative`) | `true`, `false`, `true`, `true` | **`true`, `false`, `true`, `true`** |
| Console / page errors | `0` | **`0`** |

## Screenshots
- `takeaway-coffee-before-after.png` — same-camera before/after sheet (3/4 hero close-up, top-down close-up, side sleeve fit, desktop `work` view)
- `after-work-en-1440.png`, `after-work-zh-390.png`, `after-work-en-390.png` — bilingual desktop & mobile checks
- `after-record-zh-1440.png` — turntable unaffected check
