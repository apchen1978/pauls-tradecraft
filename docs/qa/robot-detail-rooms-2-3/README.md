# The little robot, finer, in Rooms 02 and 03 (and Room 01 now shares the same code)

The parts added to Room 01's robot in #1549 (curved screen with a graphite bezel and a lit edge, ear modules, an antenna with a lit tip, a clean belt band, a glossy coat) now live in one shared module, `robot-detail.js`, used by all three rooms.

- `room02-*`: dusk-blue belt. Before, the face was a flat grey plank and the belt had faded edges.
- `room03-*`: lemon belt. The whole robot is baked into one merged mesh, so the new parts are baked in too.
- `room01-after-front-...`: Room 01 after switching to the shared module (its vertex, mesh and draw-call numbers are identical to before: 255,274 / 419 / 139 / 109).

Same camera for before (production) and after (this branch), via the rooms' QA hooks. Software GL browser; light may differ on a real GPU.
