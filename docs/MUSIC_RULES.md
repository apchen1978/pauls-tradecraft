# 作曲規範（音樂廳與 RoomVerse 房間音樂）

給為這個網站寫曲、改曲的人與 agent。改程式、開 PR 的通用規則照 [`SITE_RULES.md`](SITE_RULES.md)；這份只管曲子本身。最終判斷是 Paul 的耳朵，數字只用來輔助。

來由：Paul 2026-12-19 說「目前所有曲子這個（追劇夜）我個人認為最完整」。同一天照追劇夜的做法改寫夜色外灘（PR #1749），下面七點就是那次實際有效的做法。

## 一、寫曲前

1. **先寫一句話的故事。** 例如「夜裡沿外灘走一趟，最後回家」。起伏、高潮和結尾都從這句來；寫不出這句就先不要動手。
2. **旋律寫死，不用隨機音。** 每一小節的音都寫在譜裡（見 `BUND_SCORE.tune`）。開頭那句要在中段原樣回來至少一次，聽的人才記得住。不要用亂數挑旋律音，隨機只能用在極小的時間和力度變化。

## 二、結構

3. **全曲只有一個高潮。** 先寫好每小節的音量（見 `BUND_SCORE.level`），最安靜和最大聲大約差 8 dB。高潮前先收一下，才推得上去。夜色外灘改版前起伏只有約 2.5 dB，聽起來一路平。
4. **樂器分段進場。** 開頭少（鋼琴、一個低音、輕沙鈴），中段加入節奏，高潮全上，最後一小節只留一個長音收住，不要突然停。

## 三、音色

5. **主奏樂器先單獨錄一軌聽。** Paul 2026-12-19：「小號之前至今一直沒有很好聽」。單獨聽才找出原因：取樣開頭的爆音和之後的音量凹陷、高音被硬拉好幾個半音、每個音尾巴往下滑。改法：從取樣穩定的地方開始播、用最接近的取樣（不要拉超過約兩個半音）、音高到尾都穩、顫音只放在長音後段而且很窄。
6. **殘響和回音最後才加。** Paul 2026-12-19 要求加 reverb 和 delay，加上後說「非常好」。目前做法（見 `hornRoom`）：主奏樂器送進約 2.6 秒的大廳殘響，加跟拍子走的附點八分音符左右回音，回音要比原音小、越回越暗。效果讓好旋律更有空間，但救不了寫得不好的旋律，所以排在旋律和結構之後。

## 四、試聽與交付

7. **每版都新舊對照聽。** 新舊版用同樣的整體音量（LUFS）比，給 Paul 兩個 mp3（整首各一、必要時主奏單獨一軌），放在 Paul 電腦桌面的「<曲名>_對聽」資料夾；碰不到這台電腦的 agent，直接把檔案傳給 Paul。舊版要能用網址參數聽到（例如夜色外灘的 `?take=bund-v5`）。
- 換掉預錄音檔時，網址一定要跟著變，否則訪客會繼續聽到舊檔。分兩種情況：
  - **Room 04 的唱片**：換新檔名（例如 `room04-track-2-v6`），同時更新 `cafe.js` 的 `ROOM04_TRACK_VERSIONS` 和 `scripts/render-room04-music.mjs`。
  - **音樂廳的錄音**：檔名不變，把網址後面的 `?v=` 換成新檔的版本碼（檔案 SHA-256 的前 10 碼）。網址寫在 `public/music-lounge/tracks.js` 或該曲自己的 `.js`；改了之後，也要更新 `app.js` 裡的 `tracks.js?v=` 和 `index.html` 裡的 `app.js?v=`。
- 音樂廳卡片的「製作筆記」中英文要跟著改，寫成一般人看得懂的話。
- 照 `SITE_RULES.md` 開草稿 PR；Paul 沒說 merge 就不 merge；上線後到網站實際按播放確認。

## 五、檔案地圖

| 用途 | 路徑 |
| --- | --- |
| 追劇夜（參考標準） | `public/prototype/roomverse-3d/night-score.js` |
| Room 04 四首（慢板、午後弄堂、夜色外灘、十里洋場） | `public/prototype/roomverse-3d/cafe/sound.js` |
| Room 04 預錄音檔與版本 | `public/prototype/roomverse-3d/cafe/audio/`、`cafe/cafe.js` 的 `ROOM04_TRACK_VERSIONS` |
| 錄 Room 04 音檔 | `scripts/render-room04-music.mjs` |
| 取樣樂器 | `public/prototype/roomverse-3d/piano.js`、`horn.js`、`reed.js`、`strings.js` |
| 音樂廳曲目與卡片文字 | `public/music-lounge/tracks.js` |
| 取樣授權 | 鋼琴 Salamander Grand Piano（CC BY 3.0，頁面上要署名）；其他 VSCO 2 CE／VCSL（CC0） |
