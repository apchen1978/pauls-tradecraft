# Room 05 · Helsinki Blue Hour

From the repository root run `npm ci`, `npm test`, `npm run build` and `npm run preview -- --host 127.0.0.1 --port 4173`. Visit [the portfolio](http://127.0.0.1:4173/?lang=zh#home-immersive-collection) and choose Room 05, or open [the studio](http://127.0.0.1:4173/prototype/roomverse-3d/helsinki/?lang=en&mood=blue). The other mood keys are `day` and `snow`. Stop preview before running the repository Playwright config on the same port.

```sh
npx playwright test tests/roomverse-room05.spec.js tests/roomverse-travel-door.spec.js tests/home-immersive-preview.spec.js tests/living-collection.spec.js
```

The enclosed 6.4 × 5 × 3 m study uses metre units and a 4.66 m opening. Desk 1.86 × 0.81 × 0.74 m. Reading table Ø0.45 × 0.47 m. The camera cuts between unobstructed pivots. Drag or use arrows, pinch or use +/−, Home restores the current view. This is a seated/standing look-around, with no arbitrary walk-through path. Use `window.__room05.physicsAudit()` for signed support checks in mm, and `window.__room05.info()` for the current draw, mesh and vertex counts. The checks cover named joints and grounds, not every triangle intersection.

To reproduce the review, choose full screen. For each light, use Entry for the hero and Harbour for the waterline. Select Centre and call `window.__room05.look(degrees,-8)` at 0, 45, 90, 135, 180, 225, 270 and 315 degrees. Allow a frame before capturing. The handoff stills use reduced motion and hide #tools and #controls for unobstructed 1440 × 900 or 1060 × 680 frames. The visitor screenshots retain all controls.

## Art and audio

* The original blue-hour concept and two other room studies guided construction. Paul requested a specially drawn high-end cover after refining the actual room. The published entry poster, navigation cover and no-WebGL fallback use a new original AI-assisted architectural illustration derived from the refined room’s WebGL image at commit 1f7c766 and the initial concept, not a documentary photo or an actual 3D capture. The source 1672×941 PNG (SHA-256 c388c018789c02130e724e460f6c4ba1c5abe1d7390dc1078298a211f5f55858) is retained in the owner's Library; use wide desktop 1600×900, wide thumbnail 800×450, and portrait mobile 800×1112 cropped from that composition. Actual WebGL review stills remain separately in the review archive. Interior geometry, procedural finishes and lighting are local to this room.
* Three original 2172 × 724 ImageGen panoramas were made for the January 2027 review. The base prompt described a level winter blue-hour view over Helsinki-inspired South Harbour, one broadside passenger ferry, an illuminated domed cathedral behind snow-covered facades and floating ice. The daylight and snow night images are locked-frame relights of the blue-hour master. These are artistic interpretations. The three source PNGs and checksums are in the review archive.
* Exported with ImageMagick `convert harbour-MODE.png -quality 86 harbour-MODE.webp` and `convert harbour-MODE.png -resize 800x -quality 87 harbour-MODE-mobile.webp`. All three of the appropriate size load together only after Enter. One common distant environment sits beyond the continuous glazing. Snow is limited to the exterior and holds still for reduced motion. No duplicate scenery per pane.
* The shared media player opens with **Helsinki Blue Hour / 赫爾辛基的藍色時光**, then plays **Lights at the Landing / 渡口的燈**, **First Lamps of Dusk / 初燈時分** and **Windows at the Bay / 海灣傍晚的窗**, from their Music Lounge manifests. Playback needs user interaction and AAC support.

## Helsinki Blue Hour · V2 B speaker mix

Music Lounge and Room 05 share the same 88 BPM, 60-bar recording. The speaker mix brings out the bass harmonics and electric piano, with short reflections behind the piano. The final four-note reprise leads to the sustained last note. The 48 kHz stereo AAC runs 167.236 s and measures −16.5 LUFS integrated and −2.53 dBTP.

| File | SHA-256 |
| --- | --- |
| V2 B speaker master WAV | ab963f1d3788fbb30e6d7b2294755eb499e9b841794eef6bc3fa11128d9e1377 |
| public/music-lounge/helsinki-blue-hour.m4a | 1313f05c6c2b7f4f4cd522f2ad34fa2ae26301dce8b35f7c51934960639f3b49 |

For the original recording, use [Music Lounge V1](/music-lounge/?take=helsinki-v1#helsinki-blue-hour) or [Room 05 V1](/prototype/roomverse-3d/helsinki/?mood=blue&take=helsinki-v1).

## Helsinki Blue Hour · approved V1

Original Room 05 theme by Paul × AI. 88 BPM, 60 bars. The 48 kHz stereo master runs 167.236354 s. The unchanged AAC and 24-bit master both measured −15.4 LUFS integrated and −1.5 dBTP. The private source archive holds the score, MIDI, render script, sample licenses and checksums.

| File | SHA-256 |
| --- | --- |
| V1 source ZIP | 4ded36168ddd0dd02981d2f2f7e4a66f72211a47e166dc0cb1476481f8196eb4 |
| Master WAV | 677313e05e237773071d6afedc84db7ceb932f0e6ca492a8f9e8f9e86e2842d0 |
| public/music-lounge/helsinki-blue-hour-v1.m4a | 4d82c56d958cc8c0389ecfe4923bb9cec6c55d1c0df943378111fb9a245ead50 |

- [Salamander Grand Piano](https://github.com/sfzinstruments/SalamanderGrandPiano) by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), via Tonejs/audio. Trimmed, transposed, filtered and mixed with delay and reverb. See [piano credits](../../public/prototype/roomverse-3d/audio/piano/LICENSE.txt).
- Vibraphone and percussion from Versilian Studios and contributors, [VCSL](https://github.com/sgossner/VCSL), [CC0](https://creativecommons.org/publicdomain/zero/1.0/). See [individual hits](../../public/prototype/roomverse-3d/audio/morning/LICENSE.txt). Electric piano, bass, kick and rim resonances use original synthesis.
- Gallery and Lounge reuse the existing Room 05 entrance poster and its wide thumbnail byte for byte. The two earlier concept paintings retain their own entries.

## Nordic finish, second pass (January 2027)

Same plan, views, music, outdoor pictures, cover and Gallery. Everything below is inside `helsinki/`.

* **Cloth and clay.** Finishes 2 (open weave), 5 (clay), 12 (upholstery wool) and 13 (linen, felt, book cloth) pack their third local axis into the finish number, so a pattern wraps a curved side. Add a new cloth to `solid` in `workshop.js` and keep it out of the aluminium branch (`kind` 11) in `lighting.js`.
* **Brass** reflects the window, ceiling, floor and lamps. The lamp glint softens on rods a few pixels wide.
* **Joinery.** `sweep()` shapes tapered posts, paddle arms and the chair yoke; `cushion()` makes a crowned, corded pad; `stone()` a beach stone that always rests flat. The checks measure the new joints.
* **Coffee steam** (`steam.js`) is Room 04's `wispRig`: one shader point per cup, one extra draw call, no mesh. It starts at the coffee, shortens and fades as the eye climbs above the cup, and is tinted by the lamps after dark. While the view rests, only the small window over each cup is redrawn, 15 times a second, over a kept copy of the frame; with no cup in view, or with reduced motion, nothing is redrawn. Snow night redraws the whole room as before.
* **Floor at -8 degrees.** The black sliver from the centre was the underside of a 2.8 m board whose top triangle the software rasteriser had dropped; the base also overlapped the boards by 1 mm. Boards are now built in panels of half a metre or less, 2 mm above the base. The floor is fully drawn at every angle.

## Record player (January 2027)

* **Model.** Room 01's record player (`app.js`, `buildRoom01RecordPlayer`), same parts and sizes, in birch, matt black and brass: `record-player.js`. The platter and the tonearm are two small meshes of their own; while a tune plays the record turns at 33⅓ rpm when the eye is within 3.2 m, and the arm swings over in 0.65 s. From further off only the swing is drawn.
* **Soft light.** `#deck` is a real button laid over the player. A warm gold light around it pulses every 2.8 s while the player is silent, stops while it plays and returns after a pause. It is CSS, so it costs no 3D frames. With reduced motion it is a steady light and nothing turns. The tests compare real screenshots with and without it in all three lights. Taps and drags pass through it to the canvas, where the tap area is never under 48 px; the keyboard reaches it with Tab, then Enter or Space. Nothing plays until the visitor asks.
* **Two small things beside it,** reused and recoloured: Room 04's magazines and Room 01's mug on its coaster, in mist glaze. The mug is empty, so the desk and reading-table cups keep the only steam.

## Helsi and the last finish (January 2027)

* **Helsi** (小赫) is the small robot by the desk, `floor-companion.js`, from the shared `robot.glb` and `robot-detail.js`. The view keeps its key `joinery`; its label is 小赫的角落 / Meet Helsi. A tap or the `#companion` button starts a 1.9 s hello. The nearest thing under the finger takes a tap, so nothing answers through furniture, and a drag never counts. With reduced motion the hello is one still pose for 2.4 s. Changing that setting half way puts Helsi back at once.
* **One light.** Helsi casts real baked shadows and is lit like the room: by the window by day, by the pendant after dark, so the shell stays white and the belt grey-blue.
* **Curtains** (`curtain.js`) follow Room 01's sewn pair: two layers, uneven folds that loosen towards the floor, stitched heading and hem.
* **Shelf** (`library.js`). Design and art books on Room 01's hardcover binding: linen, satin case and uncoated paper, in grey-blue, warm white, olive and a little ochre, standing, lying and two leaning. Gilt rules, blind-pressed bands and 24 short invented titles, painted under the plaque on its texture. The checks measure every book's seat, the clearances and the air left: about a third of the shelf.

## A day of the chair designer (January 2027)

All words are in `story.js`; no object, texture or 3D cost was added. The sketchbook on the desk opens Room 01's story card (`../story-card.js`) with one page per light: turning the page changes the light, and changing the light turns the page. The laptop, the reading chair and the guest's coffee each have one line. Helsi has one per light, with buttons to the record player and to the other rooms; neither starts the music. The third page answers Room 01's second plant note. Each has a keyboard button, Escape closes, and a tip shows in the Desk, Chair and Helsi views until something there is tapped.

Full screen uses the fold-away dock of Rooms 01 to 03 (`../immersive-dock.js`), and remembers the choice with them.

## Harbour sound (January 2027)

`water-sound.js` makes slow water, small laps with a few drips, and a distant ferry horn about every one to two and a half minutes, all in Web Audio with no file to download. It lies under the record player's music: it fades in when a tune starts, fades out and sleeps when it pauses, and never starts by itself. Snow night is quieter and more muffled. The button beside the sleep timer switches it off and is remembered. `harbourGraph()` builds the same sound in an offline context, which is how the level is tested against the four recordings.
