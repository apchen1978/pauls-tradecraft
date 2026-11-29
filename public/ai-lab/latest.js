// AI Lab "latest observations": a few new AI capabilities from time to time, what they do, what we took from them.
// Source of truth for the notes: digital-garage/observations/AI能力觀察筆記.md. Only verified or clearly labelled reports;
// links only, no copied images or code. Add new entries at the top; keep about six on the page.
// tag: "inUse" = we already use it or its method; "watching" = observing, not adopted.

export const LATEST = [
  {
    date: "2026-11-29",
    tag: "inUse",
    zh: {
      title: "瀏覽器自主驗收（Browser-Native Agents）：AI 直接看截圖、量像素、查 Console",
      what: "新一代開發與測試工作流不再只靠人工點檢，而是讓 agent 自己開啟桌面（1440px）與手機（390px）視窗，直接量測卡片對齊、檢查橫向捲軸與 Console 錯誤，並實際審視渲染後的截圖。",
      took: "我們的實戰做法：這個網站近期的作品集與 2030+ 視覺改版，都先經過 agent 自動雙尺寸截圖驗收、修正對齊與對比後，才交給人做最終 Merge 決定（見第 07 章）。",
    },
    en: {
      title: "Browser-native agents: AI inspects screenshots, measures pixels, and audits the console",
      what: "Modern verification no longer relies only on manual spot checks. Agents open desktop (1440px) and mobile (390px) viewports themselves, measure card alignment, check horizontal overflow and console errors, and inspect rendered screenshots directly.",
      took: "How we use it: recent portfolio and visual upgrades on this site went through automated dual-viewport screenshot checks and layout fixes before human merge sign-off (see chapter 07).",
    },
    source: "#c7",
    sourceLabel: { zh: "見本頁第 07 章：驗證", en: "See chapter 07: Verification" },
  },
  {
    date: "2026-11-28",
    tag: "inUse",
    zh: {
      title: "多模型分流（Model Routing）：從單一模型崇拜轉向成本與品質紀律",
      what: "實務團隊越來越少把所有任務都丟給最貴的單一旗艦模型，而是依任務難度分流：架構規劃、規格與審查交給高階推理模型，批次整理、UI 巡檢與重複轉換交給輕量高速模型。",
      took: "我們的判斷：把 AI 算力當成營運預算管理，而不是玩具。選對模型層級，既能守住品質底線，又能大幅縮短交付週期（見第 04 章）。",
    },
    en: {
      title: "Model routing: moving from single-model worship to cost-and-quality discipline",
      what: "Practical teams no longer throw every task at the most expensive frontier model. Instead, they route by complexity: heavy reasoning models for architecture, specs and review; fast lightweight models for batch cleanup and UI sweeps.",
      took: "Our call: treat AI compute like an operating budget, not a toy. Matching model tier to task preserves quality while cutting cycle time (see chapter 04).",
    },
    source: "#c4",
    sourceLabel: { zh: "見本頁第 04 章：多 agent 分工", en: "See chapter 04: Multi-agent workflow" },
  },
  {
    date: "2026-11-25",
    tag: "inUse",
    zh: {
      title: "企業導入的真正瓶頸：不再是模型夠不夠聰明，而是權限治理與稽核軌跡",
      what: "在跨國企業與受監管團隊中，導入 AI agent 卡關的主因往往不是回答品質，而是最小權限（Least Privilege）如何切分、哪些高風險動作必須人工簽核，以及事後是否留有可追蹤的稽核軌跡（Audit Trail）。",
      took: "我們的觀察：模型能力越強，「判斷力溢價」與治理邊界越值錢——這也是本頁第二部企業篇把「權限台」放在最前面的原因（見第 13 章）。",
    },
    en: {
      title: "The real enterprise bottleneck: permission governance and audit trails, not raw model IQ",
      what: "In multinational and regulated teams, AI adoption rarely stalls because models aren't smart enough. It stalls on least-privilege boundaries, human sign-off gates for high-risk actions, and traceable audit logs.",
      took: "Our take: as models get stronger, human judgment and governance boundaries carry an even higher premium—which is why Part II opens with the Access Desk (see chapter 13).",
    },
    source: "#c13",
    sourceLabel: { zh: "見本頁第 13 章：企業權限台", en: "See chapter 13: Access desk" },
  },
  {
    date: "2026-11-20",
    tag: "watching",
    zh: {
      title: "AI 與數學家合作的黎曼猜想證明：電腦驗證通過，數學界仍在審",
      what: "Anthropic 的數學家 Levent Alpöge 在 11 月 20 日宣布，他與 Claude 合作做出黎曼猜想的證明，並用 Lean（能逐步檢查推理的證明語言）公開，原版約 1,740 萬行。Lean 社群次日確認形式上正確，MIT 與滑鐵盧大學的數學家各自獨立驗證，之後有人把它精簡了九成九以上。但 Clay 數學研究所尚未視為解決：還需正式發表、公開接受審視至少兩年，並獲數學界廣泛接受；也有人批評書面說明冗長難讀。宣稱者是 AI 的開發公司，請連同這一點一起讀。",
      took: "這是我們的判斷，不是報導：能用電腦逐步驗證的領域，AI 的成果最容易被確認；這類結果若經得起審查，千禧年大獎難題成為下一批目標並不意外，但目前只有這一題有人宣稱，也都還沒有定論。AI 原生的能力越來越重要，所以我們把「誰來檢查、怎麼檢查」放在前面。",
    },
    en: {
      title: "A Riemann hypothesis proof built by an AI and a mathematician: machine-checked, still under review",
      what: "Levent Alpöge, a mathematician at Anthropic, announced on 20 November that he and Claude had produced a proof of the Riemann hypothesis, published as Lean code (a language that checks reasoning step by step), about 17.4 million lines in its first version. The Lean community confirmed its formal correctness the next day, mathematicians at MIT and Waterloo verified it independently, and a later version was cut by more than 99%. The Clay Mathematics Institute does not yet count the problem as solved: it requires publication, at least two years of public scrutiny and broad acceptance, and critics call the written explanation unreadably long. The claim comes from the AI's maker; read it with that in mind.",
      took: "Our view, not a news item: fields where results can be checked by machine are where AI work is easiest to confirm. If results like this survive scrutiny, other Millennium Prize problems becoming targets would not be surprising, but only this one has been claimed so far and none is settled. AI-native ability matters more and more, so we put who checks it, and how, first.",
    },
    source: "https://www.heise.de/en/news/Riemann-hypothesis-Claude-cuts-AI-proof-by-more-than-99-11539304.html",
    more: { url: "https://www.theregister.com/ai-and-ml/2026/11/24/anthropic-says-claude-solved-an-age-old-math-problem-but-the-written-proof-is-250000-pages-of-slop/5311775", zh: "另一種看法：Clay 的標準與批評", en: "Another view: Clay's bar and the criticism" },
  },
  {
    date: "2026-10-13",
    tag: "watching",
    zh: {
      title: "一個人用 AI 協作，做出可在瀏覽器裡走進去的 3D 世界",
      what: "創作者 Sac 把《小王子》做成網頁 3D 遊戲：參考圖、3D 模型、程式、審查分給不同的 AI 工具。官方頁寫明目前只支援電腦。",
      took: "我們學到：先做參考圖再做素材、一個 agent 一件事、多角度盲審。已寫進我們的美術流程；先當標竿觀察，不急著做。",
    },
    en: {
      title: "One person, AI collaboration, a 3D world you can walk into in a browser",
      what: "Creator Sac turned The Little Prince into a web 3D game, with reference art, 3D models, code and review split across AI tools. The official page says desktop only for now.",
      took: "What we took: reference art before assets, one agent per job, blind multi-angle review. Now part of our art workflow; a benchmark to watch, not a rush to build.",
    },
    source: "https://littleprince.dev/",
  },
  {
    date: "2026-10",
    tag: "inUse",
    zh: {
      title: "Karpathy 的四層漏斗：多數人還沒真的用過 AI",
      what: "他估計：幾乎沒碰過的人最多，偶爾聊聊的其次，交給它做專業工作的只是少數。這是他的個人估計，沒有調查資料。",
      took: "我們拿來當本頁第 00 章的開場：先問你在哪一層。",
    },
    en: {
      title: "Karpathy's four-tier funnel: most people haven't really used AI yet",
      what: "His estimate: most people have barely touched it, fewer chat now and then, only a small group hand it real professional work. A personal estimate, no survey behind it.",
      took: "We use it to open chapter 00 of this page: which tier are you in?",
    },
    source: "https://the-decoder.com/anthropics-andrej-karpathy-says-the-external-world-has-seen-the-preview-of-what-ai-can-actually-do/",
  },
  {
    date: "2026-10-07",
    tag: "watching",
    zh: {
      title: "能在筆電上跑 AI agent 的新一代電腦",
      what: "NVIDIA 與微軟推出 RTX Spark 筆電平台，最高 128GB 統一記憶體，主打在本機跑 AI。微軟 Surface Laptop Ultra 是其中一款。",
      took: "我們的判斷：現在拖慢工作的是記憶體不夠，不是缺顯卡；先換記憶體夠的商務筆電，重的 3D 工作需要時再租雲端算力。",
    },
    en: {
      title: "A new class of laptops built to run AI agents locally",
      what: "NVIDIA and Microsoft launched the RTX Spark laptop platform, up to 128GB of unified memory, aimed at running AI on the device. Microsoft's Surface Laptop Ultra is one of them.",
      took: "Our call: what slows our work today is memory, not a missing GPU. A business laptop with enough memory first; rent cloud compute for heavy 3D when it's needed.",
    },
    source: "https://nvidianews.nvidia.com/news/nvidia-microsoft-windows-pcs-agents-rtx-spark",
  },
  {
    date: "2026-09-29",
    tag: "watching",
    zh: {
      title: "有自己雲端電腦、會一直工作的 AI agent",
      what: "OpenAI 推出 dots：每個 agent 有自己的雲端電腦和瀏覽器，對話結束後還能繼續做事，重要操作可以設定要人確認。目前只開放給部分付費方案。",
      took: "我們的觀察：agent 越能自己做事，「哪些事要停下來問人」就越重要（本頁第 09 章）。",
    },
    en: {
      title: "Always-on AI agents with their own cloud computer",
      what: "OpenAI launched dots: each agent has its own cloud computer and browser, keeps working after the chat ends, and critical actions can require a person's confirmation. Limited to some paid plans for now.",
      took: "Our take: the more an agent can do on its own, the more \"what must stop and ask a person\" matters (chapter 09).",
    },
    source: "https://thenextweb.com/news/openai-dots-always-on-ai-agents-cloud-computers-devday",
  },
];

export const LATEST_TEXT = {
  zh: { kicker: "LATEST · 不定期更新", title: "最新觀察", lead: "不定期記下幾則新的 AI 能力：它做到了什麼、我們學到什麼、要不要用。只寫查得到的，附來源。", tags: { inUse: "我們在用", watching: "觀察中" }, source: "來源", took: "我們怎麼看" },
  en: { kicker: "LATEST · Updated from time to time", title: "Latest observations", lead: "From time to time, a few new AI capabilities: what they do, what we took from them, and whether we use them. Only what can be checked, with sources.", tags: { inUse: "We use this", watching: "Watching" }, source: "Source", took: "Our take" },
};
