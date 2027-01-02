# ROOMVERSE 04 → 02 → 01 — Visitor UX Polish QA

Minimal UI-only fixes synced with `origin/main` (`930ed0c1`, preserving `#2340 Prayer Beneath the Stars` / 《星空下的禱告》 across Room 01 / 02 / 05 and `#2338 The Tabernacle`). Preserves each room's aesthetics, lighting, and music.

## Changes

### 1. Room 04 — Mobile entry framing & clipped view bar (`cafe/index.html`, `cafe/cafe.js`)
- Refined mobile (`@media (max-width: 768px)`) `.view-buttons`: inset `left: 10px; right: 10px; padding-right: 28px; border-radius: 999px`. Replaced the opaque `›` overlay block over clipped button text (`看›` / `Lo›`) with a soft `mask-image` right-edge fade and subtle `::after` `linear-gradient` (keeping the `.has-more` class and `linear-gradient` contract required by `tests/roomverse-room04-blockout.spec.js`).
- Moved `.view-scroll-hint` (`左滑看更多 →` / `Swipe for more →`) off the top-right framed artwork (`top: 62px; right: 10px`) to the empty bottom-left floor (`bottom: 12px; left: 10px`).
- Tuned compact mobile `middle` station camera (`[0.42, 1.48, 1.72]`, `yaw: 1.52π`, `pitch: -0.14`, `fov: 84`) so it stands near the room center turning slightly toward the oak bar counter while keeping the sleeping cat basket, gallery wall, street window, rattan pendants, and bistro seating all in frame. `DEFAULT_STATION` stays `"middle"` and desktop `middle` is untouched.
- Built asset hashes (`vite build`): `cafe/index.html -> page.js?v=81c1cdb1c4`, `cafe/page.js -> cafe.js?v=2398fc6124`.

### 2. Room 02 — Turntable gold hint ring offset & size (`bedroom/bedroom.js`)
- Updated `vinylScreen()` and `vinylPoint()` to target `turntable-record` (falling back to `turntable-plinth` / `vinyl-corner`) instead of the whole rectangular plinth box, centering the pulsing gold ring directly over the spinning vinyl platter (`deltaPx: { dx: 0, dy: 0 }`).
- Refined `#vinylRing` size from `64px` (pulsing up to `1.35×` = `86px`) to `48px` desktop (`0.82–1.18×`) / `40px` mobile (`<= 640px`), slimmer border (`3px` / `2.5px`), and softer glow.

### 3. Room 01 — Expanded style panel vs fullscreen button (`index.html`)
- Changed desktop `.panel` `max-height` from `calc(100% - 28px)` to `calc(100% - 82px)`, giving a clean `12px` vertical gap above `#immersiveEnter` (`bottom: 12px; height: 44px`). Mobile (`<= 768px`) keeps `position: static; max-height: none`.

## Measurements (Before vs After)

| Check | Before | After |
|---|---|---|
| Room 01 desktop ZH (`panel.bottom` vs `fsBtn.top`) | `777` vs `735` (overlap: `true`, hit: `why`) | `723` vs `735` (overlap: `false`, **12 px gap**, hit: `immersiveEnter`) |
| Room 01 desktop EN (`panel.bottom` vs `fsBtn.top`) | `806` vs `764` (overlap: `true`, hit: `why`) | `752` vs `764` (overlap: `false`, **12 px gap**, hit: `immersiveEnter`) |
| Room 02 desktop ring center & size | `(750, 527)` on plinth edge, `64×64` | `(720, 480)` centered on vinyl platter, `48×48` |
| Room 02 mobile ring center & size | `(208, 536)` on plinth edge, `64×64` | `(195, 516)` centered on vinyl platter, `40×40` |
| Room 04 mobile scroll hint position | `top: 446px; right: 18px` (over coffee print) | `top: 700px; left: 18px` (clear bottom-left floor) |

## Comparison Sheets
- `room04-mobile-before-after.png` — ZH & EN mobile (`390×844`)
- `room02-vinyl-ring-before-after.png` — ZH & EN desktop (`1440×900`) and mobile (`390×844`)
- `room01-panel-fullscreen-before-after.png` — ZH & EN desktop (`1440×900`)
- `after-r04-zh-desktop.png`, `after-r01-zh-mobile.png`, `after-r01-en-mobile.png` — regression confirmation captures
