# Room 03 first-screen weight audit (2026-12-02)

Measured from clean `origin/main` (`ee39991fe5a06cfc4bcb17a61bdfe7f82d1bf925`) and the proposed branch, using `measureFirstScreen` with one Playwright process at a time. Desktop viewport: 1440×900. Phone viewport: 390×844, DPR 2. Each JSON file records the full request list and byte calculation.

| Viewport | Before | After | Saved |
| --- | ---: | ---: | ---: |
| Desktop | 2,879,754 B | 2,175,394 B | 704,360 B (24.5%) |
| Phone | 2,879,754 B | 2,026,150 B | 853,604 B (29.6%) |

These are single local measurements, not a claim of exact repeatability. The Room 03 ledger limits were lowered from 2,235,922 to 2,175,394 B (desktop) and from 2,256,615 to 2,026,150 B (phone); no limit was raised.

The screenshots compare the production page before the change with the local build after the change. Each pair uses the same viewport and camera yaw. The screenshot contexts use DPR 2; desktop is 1280×800, phone is 390×844. The lemon pair shows the tree; the print pair shows the Golden Gate mist picture. The cropped leaf patches retain their original 260×260 source regions, while the new WebP encoding is lossy, so decoded pixel values are not guaranteed identical.

| Subject | Desktop before / after | Phone before / after |
| --- | --- | --- |
| Lemon tree | [before](before-1280-lemon.png) / [after](after-1280-lemon.png) | [before](before-390-lemon.png) / [after](after-390-lemon.png) |
| Golden Gate mist print | [before](before-1280-print.png) / [after](after-1280-print.png) | [before](before-390-print.png) / [after](after-390-print.png) |

The full Room 03 suite ran on both clean main and this branch: 16 passed, 1 skipped, and the same 3 failed (two cup-portal distance checks and the phone draw-call cap). The focused Room 03 first-screen ledger tests passed 2/2.
