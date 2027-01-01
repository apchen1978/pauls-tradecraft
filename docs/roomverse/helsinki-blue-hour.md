# Room 05 · Helsinki Blue Hour

From the repository root run `npm ci`, `npm test`, `npm run build` and `npm run preview -- --host 127.0.0.1 --port 4173`. Visit [the portfolio](http://127.0.0.1:4173/?lang=zh#home-immersive-collection) and choose Room 05, or open [the studio](http://127.0.0.1:4173/prototype/roomverse-3d/helsinki/?lang=en&mood=blue). The other mood keys are `day` and `snow`. Stop preview before running the repository Playwright config on the same port.

```sh
npx playwright test tests/roomverse-room05.spec.js tests/roomverse-travel-door.spec.js tests/home-immersive-preview.spec.js tests/living-collection.spec.js
```

The enclosed 6.4 × 5 × 3 m study uses metre units and a 4.66 m opening. Desk 1.86 × 0.81 × 0.74 m. Reading table Ø0.45 × 0.47 m. The camera cuts between unobstructed pivots. Drag or use arrows, pinch or use +/−, Home restores the current view. This is a seated/standing look-around, with no arbitrary walk-through path. Use `window.__room05.physicsAudit()` for signed support checks in mm, and `window.__room05.info()` for the current draw, mesh and vertex counts. The checks cover named joints and grounds, not every triangle intersection.

To reproduce the review, choose full screen. For each light, use Entry for the hero and Harbour for the waterline. Select Centre and call `window.__room05.look(degrees,-8)` at 0, 45, 90, 135, 180, 225, 270 and 315 degrees. Allow a frame before capturing. The handoff stills use reduced motion and hide #tools and #controls for unobstructed 1440 × 900 or 1060 × 680 frames. The visitor screenshots retain all controls.

## Art and audio

* The original blue-hour concept and two other room studies guided construction. The published entry poster, navigation cover and no-WebGL fallback instead use an actual WebGL render of the refined room at commit 1f7c766, with a wide desktop cover (1600×900), a wide thumbnail (800×450) and a portrait mobile cover (800×1112) cropped from the same 1920×1080 source. Source PNG SHA-256: d064c60edc4396d65cd4fd53ef580a3a6b15e76fa5773fa5160197d10a6f2229; retained in the delivery archive. Interior geometry, procedural finishes and lighting are local to this room.
* Three original 2172 × 724 ImageGen panoramas were made for the January 2027 review. The base prompt described a level winter blue-hour view over Helsinki-inspired South Harbour, one broadside passenger ferry, an illuminated domed cathedral behind snow-covered facades and floating ice. The daylight and snow night images are locked-frame relights of the blue-hour master. These are artistic interpretations. The three source PNGs and checksums are in the review archive.
* Exported with ImageMagick `convert harbour-MODE.png -quality 86 harbour-MODE.webp` and `convert harbour-MODE.png -resize 800x -quality 87 harbour-MODE-mobile.webp`. All three of the appropriate size load together only after Enter. One common distant environment sits beyond the continuous glazing. Snow is limited to the exterior and holds still for reduced motion. No duplicate scenery per pane.
* The shared media player streams three existing ROOMVERSE recordings, **Lights at the Landing / 渡口的燈**, **First Lamps of Dusk / 初燈時分** and **Windows at the Bay / 海灣傍晚的窗**, from their Music Lounge manifests. No new recording, film, catalogue change or gallery item. Playback needs user interaction and AAC support.
