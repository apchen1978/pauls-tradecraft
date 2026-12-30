# Room 04 | cat corner reading lamp throw

Scope: only the existing floor lamp's distance in dim moods, 2.40 m to 2.70 m; the mood's existing eased glow drives the range. Morning, noon and golden restore 2.40 m. Existing lamp intensity, RGB, decay, location, exposure, cats, geometry, textures, props, music and controls are unchanged. No added light, shader or material.

## Real scene evidence
- comparison-cat-desktop.webp: fixed 1440×810 film poses 18 and 34, closing.
- comparison-surroundings-mobile.webp: pose 17 surroundings and pose 18 in actual 390×844 browser viewport (374×440 canvas).
- qa.json: original and candidate renderer measurements. Separate pages load the actual base and built candidate; same camera, fixed exposure 1.166 and same-renderer before/after. The base image from independently loaded original is byte-identical to the candidate's temporary 2.40m control image.
- Intel Arc 130V / D3D11 hardware Chrome, no software rendering. Golden opening both 299,948 vertices, 159 meshes, 81 draw calls, 268,286 triangles, 152 geometries, 68 textures, 61 programs, 13 lights. After loading rain and closing, the first pose-18 capture shows identical 299,632→335,520 vertices / 159→186 meshes in both independent original and candidate sessions (deferred hidden geometry, not caused by the new range). Both have 56 calls, 206,618 triangles, 156 geometries, 83 textures, 66 programs and 13 lights throughout. Subsequent four comparisons have equal geometry totals before/after. These late hidden totals are not the golden opening ledger. All five matched candidate before/after renderer stats are identical; no added draw/mesh/shader/light or physics failure.
- Matched comparisons show more legible fur, basket/rug and feeder while retaining the warm shadow and lamp shade. Wide test variants that reduced track or counter light intensity were not selected or integrated.
- Browser device emulation only; no claim of actual phone GPU/FPS.

## Regression
npm test 250/250; npm run build; 58/58 export, 197 language, 19 OnePager and document parity checks. Nine targeted hardware Playwright tests: new lamp audit 2/2 (all six moods plus actual eased restore, controls, cat/espresso/rail), counter rail 2/2, espresso 2/2, six-mood blockout, cat position/fit and native media. Initial new test indexed the clock steel batch as machine and failed; fixed lookup by batch name, both repeated tests passed. Existing seven regression tests all passed. No JavaScript/WebGL errors or missing Room04 assets observed.