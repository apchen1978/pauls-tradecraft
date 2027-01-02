# ROOMVERSE 05 — Helsi Ceramic Refinement QA

## Summary
Refined Helsi (`public/prototype/roomverse-3d/helsinki/floor-companion.js`) on an isolated branch off `origin/main` (`223c49d1`). Preserved original silhouette, proportions, placement (`[0.48, 0, 0.08]`, yaw `0.34`, scale `0.72`), tap/drag/keyboard greeting interactions, grounding, and `prefers-reduced-motion` behaviour.

No furniture, lighting rig, music, other robots, shared `robot-detail.js`, or CC files were modified.

## Material & Detail Changes
- **Warm matte-white porcelain shell**: `MeshPhysicalMaterial` (`#f0ebe2`) with subtle procedural stoneware roughness (`0.34–0.44`) & micro-bump maps, gentle clearcoat (`0.40`, roughness `0.36`), and a single lightweight equirectangular Nordic reflection map (`256×128`) tuned per mood.
- **Glacier grey-blue accent**: 9-row rounded-bevel waist belt (`#5f7d94`) matched to the Helsinki lounge chair and winter harbour.
- **Deep graphite joints & seams**: dark anodized graphite (`#2c333c`) for bezel, ear housings, antenna stem, slim waist seam grooves, neck joint collar, and rear-crown parting seam.
- **Minimal brushed metal**: single merged brushed-titanium mesh (`#c6cbd2`, `metalness: 0.85`, horizontal brushed roughness map) for belt lip piping, ear centre caps & rings, antenna base/tip ferrules, and visor outer chamfer trim.
- **Soft warm-gold micro-glow & smoked visor**: `512×256` face canvas on deep smoked obsidian glass (`#171d24 → #04060a`) with soft warm-gold eyes (`#ffebd0` idle / `#fff4dc` greeting) and restrained bezel light (`#dcb16f` / `#ffd58f`), replacing bright cyan neon.
- **Mood tuning**: differentiated lighting & `envMapIntensity` across Snowy Morning (`day`), Blue Hour (`blue`), and Snowy Night (`snow`).

## Metrics (1440×900 desktop / 390×844 mobile)

| Metric | Before (`origin/main`) | After (`feat/room05-helsi-ceramic`) | Delta |
|---|---:|---:|---:|
| Meshes | 14 | 15 | +1 |
| Draw calls (desktop `entry`) | 15 | 16 | +1 |
| Draw calls (mobile `joinery`) | 13 | 14 | +1 |
| Vertices | 205,405 | 213,305 | +7,900 (+3.8%) |
| Triangles (desktop `entry`) | 255,428 | 258,380 | +2,952 (+1.16%) |
| Triangles (mobile `joinery`) | 246,108 | 249,060 | +2,952 (+1.20%) |
| Textures | 17 | 23 | +6 (small procedural maps + PMREM) |
| Console / page errors | 0 | 0 | — |

## Physics Audit (`window.__room05.physicsAudit()`)
- `floor companion sole left`: `0 mm` (pass)
- `floor companion sole right`: `0 mm` (pass)
- `floor companion ground`: `0 mm` (pass)
- `floor companion clear of desk`: `51.4 mm` (pass)
- `floor companion clear of rug`: `37.8 mm` (pass)
- `floor companion clear of desk chair`: `557.6 mm` (pass)

## Screenshots
- `helsi-before-after.png` — same-camera 2×2 comparison (Snowy Morning, Blue Hour, Snowy Night, Greeting pose)
- `before-entry-blue.png` / `after-entry-blue.png` — full room context (`entry`, Blue Hour)
- `after-middle-blue.png` — central 360° pivot (`middle`, Blue Hour)
- `after-mobile-joinery-blue.png` — mobile close-up (`390×844`, Blue Hour)
