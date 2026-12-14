# 離港之前 · Before Sailing

這個資料夾提供可離線開啟的談判原型、設計素材、計算測試和網站整合規格。所有範例均使用合成資料。示範／成效未驗證。

[閱讀 Codex 完整任務](./CODEX_PROMPT.md) · [檢查試算規則](./reference/economics.js) · [查看回歸測試](./tests/check.mjs)

![離港之前首頁橫幅構圖提案](./Before-Sailing-Concept.png)

## 給 Codex

請從 `apchen1978/pauls-tradecraft` 的 `handoff/before-sailing` 分支讀取此資料夾。已經展開，無需尋找附件。將資料保留在本機網站工作樹之外，例如用 Git 把交接資料夾匯出到新建的暫存目錄。不要合併交接分支。先讀網站最新的 `AGENTS.md`、`docs/SITE_RULES.md`，以及本資料夾的 `CODEX_PROMPT.md`。以最新的 `origin/main` 為基礎另開實作分支，保留使用者尚未提交的變更。

在本資料夾執行 `node --test tests/check.mjs`，再用瀏覽器開啟 `reference/index.html`。完整走過兩通電話、報價、採購單、收款日回放與同一染批加演。以這份原型為基準完成網站整合，保留四件旗艦作品的順序，在「一筆訂單，四個決定」之後加獨立橫幅。先交付本機預覽與測試紀錄，等 Paul 審閱後再決定是否上線。

## 檔案索引

| 內容 | 用途 |
|---|---|
| [CODEX_PROMPT.md](./CODEX_PROMPT.md) | 作品定位、站點整合、文案、驗收數字 |
| [Before-Sailing-Concept.png](./Before-Sailing-Concept.png) | 含標題與按鈕的構圖提案 |
| [桌機港景](./assets/harbor-1600.webp) · [手機港景](./assets/harbor-800.webp) | 可搭配雙語文字的無字圖片 |
| [reference/index.html](./reference/index.html) | 本機試玩入口，需保留相鄰的 CSS 與 JS |
| [game.css](./reference/game.css) · [game.js](./reference/game.js) | 港景、介面、談判流程與結局 |
| [economics.js](./reference/economics.js) · [afterword.js](./reference/afterword.js) | 現金流、條款比較、同一染批加演 |
| [tests/check.mjs](./tests/check.mjs) | 可直接以 Node.js 執行的七項測試 |

本分支用途為交接。完整雙語介面、網站入口整合、正式瀏覽器驗收和部署仍待後續處理。
