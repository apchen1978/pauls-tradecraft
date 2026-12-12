# Room 03 dining table grain

Before: the table texture had an even 24-cycle stripe that read as corduroy up close (it is the texture, not a shadow: the stripes stay with the sun shadow switched off).
After: a softer, wandering oak grain (`oak_texture_soft` in `build_models.py`), same mean colour. Table only; chairs keep the original texture.

- `before-closeup-table.png` production, 1440x900, daylight, camera (0.3, 1.35, 1.9) looking at (0, 0.76, 0.5)
- `after-closeup-table.png` this branch built locally, same camera
- `after-390.png` this branch, phone width

Rendered with a software GL browser, so light and shadow may differ slightly on a real GPU.
