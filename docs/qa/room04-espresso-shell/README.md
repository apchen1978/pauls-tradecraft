# Room 04 espresso shell tone

Approved local sample: only the **outer rounded-box shell** receives a neutral .90 sRGB tint, converted to linear vertex colour. Other steel is white; the tech clock explicitly receives white. Brushed map, .35 roughness, .008 bump, .85 metalness; rails, group heads, actual 93°C screen, all six irregularly positioned warming cups, warm lip (#2239), and newer armchair (#2228) preserved.

Hardware WebGL evidence (Intel Arc 130V, D3D11, base f5932656):

- A fully loaded source-vs-candidate fixed golden shot 12 matches 25 art files, 71 uploaded textures, 121 draws, 336,592 triangles, 153 renderer geometries, 299,948 scene vertices and 159 meshes. Shader programs 60 → 61 (+1 actual, no zero-cost claim). One existing steel batch plus original separate clock get 131,076 bytes of RGB vertex attribute, no geometry/material batches or new textures.
- Candidate A/B toggles just the 1,284 marked shell vertices, rendered in the same callback. Five camera/view cases: golden wide, rain shell close, desktop en, mobile en/zh; all before/after scene and rendering counts identical. No new physical, JS, GL or missing-asset findings. Mobile simulated, not physical FPS. Rendered close-up shows a subtle tonal improvement, not a texture redesign.
- See `comparison-desktop.webp`, `comparison-views.webp`, `qa.json`. Original full PNG pairs stored separately.
- Local standard checks all pass (npm test 250/250, npm build, export58/58, language197, OnePager sync19, document parity). Hardware Playwright 8/8: two new espresso tests (1440 zh/390 en), two prior counter warmth tests, mood/robot/note, native media, physics audit, asset version-chain. No full suite (room-only material patch). No changes to other rooms or controls.
