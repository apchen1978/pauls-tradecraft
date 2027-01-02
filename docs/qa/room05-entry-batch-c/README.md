# ROOMVERSE 05 — Batch C: Entry Hardware & Hook Rail Textiles

Independent Draft PR based on `origin/main` (`2e67c8fe`). Adds `public/prototype/roomverse-3d/helsinki/entry-props.js`, updates `atelier.js` (door hardware + hook props wiring), and updates the physics audit count in `tests/roomverse-room05.spec.js` (`233` → `240`).

## Changes
1. **Fjord-blue wool scarf on Hook #2 (`entry-props.js`)**:
   - Built with a closed-ring cross-section (`front -> right cap -> back -> left cap`, indexed watertight geometry) so oblique views show rounded sewn edges instead of flat sheets.
   - Gathered softly behind the birch peg knob (`x = 0.467, y = 1.656, z = 2.412`), two asymmetric draped tails (`54 cm` / `65 cm`) separated laterally with woven fringe tucked cleanly into both hems.
2. **Natural flax linen studio tote bag on Hook #4 (`entry-props.js`)**:
   - Softly slumped closed-volume gusseted body with darkened open mouth, rounded sewn upper hem, twin curved straps looping behind birch peg #4 (`x = 0.881`), and a rolled drafting sheet tied with slate-blue linen peeking out (echoes the drafting desk).
   - Hooks #1 and #3 remain empty for calm Nordic restraint.
3. **Door hardware refinement (`atelier.js`)**:
   - Replaced bare hinge discs with 3-knuckle brushed-brass barrel hinges, aged-bronze separation collars, and rounded acorn caps.
   - Upgraded the door handle to a stepped brushed-brass rose seated flush on the raised birch stile (`local z = 0.106`), ergonomic curved lever with return tip, and matching lower keyhole escutcheon with dark keyhole slot.

## Metrics & Physics Audit
- `meshes`: `15` (unchanged — merged into `Envelope and entry`)
- `drawCalls`: `16` (unchanged)
- `vertices`: `217,798`
- `triangles`: `264,080`
- `textures`: `22` (unchanged)
- `physicsAudit`: **`240/240` passed (`0` failures)**
  - `entry scarf clear of wall`: `68.12 mm`
  - `entry scarf clear of floor`: `1000.00 mm`
  - `entry scarf below print`: `110.00 mm`
  - `entry tote clear of wall`: `51.37 mm`
  - `entry tote clear of floor`: `1014.00 mm`
  - `entry tote clear of door trim`: `320.13 mm`
  - `entry scarf clear of tote`: `128.10 mm`
- Console / page errors: `0`

## Screenshots
- `rear-blue-1440.png`, `rear-blue-390.png` — rear desktop & mobile entry views
- `entry-155-blue-1440.png` — 155° oblique angle filling the quiet entry wall
- `hooks-zoom-blue.png`, `hooks-zoom-day.png` — 1:1 close-ups of the wool scarf & linen tote bag
- `door-handle-zoom-blue.png` — 1:1 close-up of the barrel hinges, stepped brass rose, lever & keyhole
