# Room 04 Lounge: seat light (afternoon and after closing)

Same camera (the Lounge view), same mood, same viewport; `before-*` is the last main (#1615), `after-*` is this branch. Rendered with a software-GL browser, so light may differ on a real GPU.

- `*-noon-*`: 午後. `*-closing-*`: 打烊後. 1440 = desktop, 390 = phone (DPR 2).

Change: only the existing right-wall sconce point light (`sconceLight`) moves, a little lower and further into the room, with a longer, softer reach; the afternoon keeps a small level of it. No new light, no new shadow, no new mesh: draw calls, vertices and meshes are identical before and after.
