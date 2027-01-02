# Room 05 — Aurora Night / 極光之夜

A fourth, optional, clear winter-night view of the imagined Helsinki harbour, not a replacement for the existing Snow night. The underlying scene remains warm and unchanged; the original three mood textures and camera poses are kept. Aurora Night has a matching image-generated panorama derived from the original Snow night illustration (2172×724 desktop, 800×267 mobile); the modest green arc, faint violet rays and reflections are intentional rather than the more frequent Lapland spectacle. There is no falling snow, as clear skies offer the best chance to see auroras.

Helsinki is on Finland's southern coast. The Finnish Meteorological Institute's estimate for a dark, cloudless night is about one sighting night per month; geomagnetic storms can bring the auroral oval further south. The optional illustrated view is not a live forecast. Source: [Finnish Meteorological Institute — Auroras in Finland](https://en.ilmatieteenlaitos.fi/auroras-in-finland).

Audio order is unchanged. Aurora Night only reuses the existing quiet snowy-night ambience level and indoor light levels. Room 05 physics and central 360° stay intact.

The animation is intentionally restrained: a 54-second periodic shift only to green/violet chroma above the skyline, without moving the static texture or architecture. Aurora-only redraws are capped at about 11 frames per second and stop when the relevant upper window is off camera, the canvas is outside the viewport, the tab is hidden, another mood is selected, or reduced motion is active. The texture itself is shown unchanged with reduced motion.

Native Chrome time-sample verification (390 and 1440px, ~7 seconds): phase advanced 7.10/7.20 seconds, 71/72 full redraws (~10 fps), pixels below the sky band were byte-identical (max channel delta 0), and reduced-motion still samples were byte-identical. The changed sky pixels had max channel delta 31/32 of 255 across the seven seconds and no moved architecture. Off-camera, off-viewport, another mood and reduced-motion state froze the phase; no page/GL/network errors. These viewport results do not establish real-device iPhone/Safari thermal performance.
