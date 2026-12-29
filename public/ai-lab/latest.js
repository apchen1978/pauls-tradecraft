// AI Lab "latest observations": a few new AI capabilities from time to time, what they do, what we took from them.
// Source of truth for the notes: digital-garage/observations/AI能力觀察筆記.md. Only verified or clearly labelled reports;
// links only, no copied images or code. Keep entries in date order, newest first. Every entry stays on the page (Paul 12-19: don't push old ones off unless they no longer apply).
// tag: "inUse" = we already use it or its method; "watching" = observing, not adopted.

export const LATEST = [
  {
    date: "2026-12-29",
    tag: "inUse",
    zh: {
      title: "2027 年，三個 AI Skills 就夠了嗎？",
      what: "我在抖音聽到這個說法。從 @poteto 貼文的公開轉載來看，這是她的預測，還有個前提。起初，人得跟 AI 一起訂原則、定目標，再用實例檢驗它的判斷。我把這三項基本功記成三個問題。做取捨時，什麼最重要？這個專案怎樣才算成功？看到什麼證據，我會改變主意？",
      took: "這三個問題，換個行業也能問。至於哪句話不能先答應，就得靠行業經驗。拿 TradeRadar 的示範來試。新加坡買家願付運費，六款背包能全寄嗎？每款 US$15，樣品費共 US$90，超過這一案的 US$50 額度。改成兩款，只要 US$30。我還會問，買方誰能批樣？哪天選品？換個模型試同一封信，看看它會不會算對了錢，卻沒等主管核准就答應今天寄出。",
    },
    en: {
      title: "Will three AI skills be enough in 2027?",
      what: "I heard this idea on Douyin. Reading a public copy of @poteto’s post, I noticed a condition behind her prediction. Early on, people need to work with AI to set principles and goals, then test its judgment on real examples. I remember the three skills as questions. What matters most when we face a trade-off? What would success look like for this project? What evidence would change my mind?",
      took: "Those questions travel across industries. Knowing which promise to hold back takes experience in the trade. Try the TradeRadar demo. A buyer in Singapore offers to pay for shipping. Can we send all six backpack samples? At US$15 each, they cost us US$90 against a US$50 limit. Switch to two and the cost falls to US$30. I’d still ask who approves samples on the buyer’s side and when they’ll review the range. Give another model the same email. Does it get the math right but promise to ship today without a manager’s approval?",
    },
    source: "https://x.com/poteto/status/2137630422595231887",
    sourceLabel: { zh: "@poteto 的原帖", en: "Original post by @poteto" },
    more: { url: "/prototype/trade-radar/?lang={lang}&case=freight", zh: "試試看，從六款改成兩款", en: "Try switching from six samples to two" },
  },
  {
    date: "2026-12-23",
    tag: "inUse",
    zh: {
      title: "Claude Code 的創造者分享 12 個新用法：任務給大一點，再讓它自己驗收",
      what: "Claude Code 的創造者、Anthropic 的 Boris Cherny 在 2026 年 12 月 23 日於 X 分享他現在的 12 個用法。白話說：大任務交給一個專案，由它自己分派小幫手，卡住再回來問人；工作放到雲端跑，電腦關了也繼續；用自動模式，由另一個 Claude 判斷哪些指令可以直接放行；給它一套自己驗收的方法，例如打開網站實際點點看，他說這條到今天仍和一年前一樣實用；例行維護排成每週自動執行；像交代同事一樣講目標，不講步驟；把平常用的工具接給它，它才看得到你看得到的東西；把產品、設計、安全原則寫成文件；程式審查多半交給 Claude；給一個數字目標，讓它一直改到做到；看不懂的程式，請它做成解說影片或互動頁；最後，交代比原本想要的再多一步，因為模型每隔幾個月就變強。我們讀的是中文翻譯截圖與二手整理，第 11 條只在二手整理裡看到；說法來自做 Claude 的公司本身。",
      took: "對不寫大型系統、但天天交辦 AI 改網站的人，最有用的是三條。第 4 條：這個網站每次改版都要看中英文、手機和桌機兩種寬度，我們打算把這套檢查寫成一個驗收技能，讓 AI 改完自己看過、附截圖再交給人（見第 07 章）。第 8 條：網站已經有寫給 AI 看的網站規則和作曲指南，接著補一份產品原則，寫明「中小企業負責人或大學生要一眼看懂」，利潤用語照台灣會計說法，AI 就不用自己猜。第 5 條：時好時壞的自動測試，適合排成每週例行任務。第 9、10 條比較適合大型工程團隊，我們暫時用不到。",
    },
    en: {
      title: "Claude Code's creator shares 12 new habits: give bigger tasks, then let it check its own work",
      what: "On 23 December 2026, Boris Cherny, who created Claude Code at Anthropic, shared on X the 12 ways he uses it now. In plain words: hand a big task to one project and let it assign helpers, coming back to you only when stuck; run work in the cloud so it continues with the laptop closed; use auto mode, where a second Claude decides which commands can go ahead; give it a way to check its own work, such as opening the site and clicking through, which he says is as useful today as a year ago; schedule routine upkeep to run every week; state the goal, not the steps, as you would to a colleague; connect the tools you use, so it sees what you see; write product, design and security principles down as documents; let Claude do most code review; give it a number to hit and let it keep improving until it gets there; when code is hard to follow, ask it for an explainer video or interactive page; and finally, ask for one step more than you planned, because the model gets stronger every few months. We read a Chinese translation in screenshots and a secondhand summary, and tip 11 appears only in the summary; the claims come from the company that makes Claude.",
      took: "For someone who doesn't build large systems but hands AI website changes every day, three tips matter most. Tip 4: every change to this site needs a look in Chinese and English, at phone and desktop widths, so we plan to write that check as a verify skill, letting AI look at its own work and attach screenshots before a person reviews it (see chapter 07). Tip 8: the site already has written rules and a composing guide for AI; next comes a product principles file that says a small-business decision-maker or a university student must get it at a glance, and that profit terms follow Taiwan accounting usage, so AI doesn't have to guess. Tip 5: automated tests that pass one day and fail the next are a good fit for a weekly routine. Tips 9 and 10 suit large engineering teams more, and we don't need them yet.",
    },
    source: "https://x.com/bcherny/status/2135821781680509089",
    more: { url: "/ai-lab/?lang={lang}#c7", zh: "看第 07 章：驗證怎麼做", en: "Chapter 07: how we verify" },
  },
  {
    date: "2026-12-19",
    tag: "watching",
    zh: {
      title: "兩個新個人 agent 怎麼決定「自己做」或「先問你」？",
      what: "Anthropic 的 Duet 和 OpenAI 的 Dots 都在說明頁寫了自己的做法（以下是廠商自述，我們沒有實測）。共通點：最敏感的事不靠一次點頭。Duet 把寄敏感訊息、付款、刪除列為先問；交易證券、帳戶間轉帳、動別人的帳號，連同意也不做。Dots 把改密碼、轉帳留給使用者親手完成，永久刪除、安裝軟體每次都要核准，定期訊息這類事可以事先核准，而且只限你講明的範圍。兩邊都說明頁面文字可能誘導 agent，所以另有自動檢查，但只當成多道防線之一。我們沒看到說明的地方：事後能不能復原，Duet 沒講，Dots 說看動作而定。",
      took: "我們第 09 章的分法其實同一個邏輯：讀與測可以自己做，不可逆、對外、花錢、碰密碼要停下來問。這次多學到兩點：核准要綁定範圍（對誰、什麼內容、什麼時候），不是一張空白支票；最敏感的少數事，乾脆不給 agent 做。"
    },
    en: {
      title: "How do two new personal agents decide: do it alone, or ask first?",
      what: "Anthropic's Duet and OpenAI's Dots both describe their approach in help pages (vendor self-reports; we have not tested either). Common thread: the most sensitive things do not rest on one click. Duet asks first before sensitive messages, payments and deletions, and refuses trading, moving money between accounts and entering someone else's account even with approval. Dots leaves password changes and money transfers to the user, asks every time for permanent deletion and installs, and allows advance approval for things like recurring messages, only within what you specified. Both note that page text can sway an agent, so an automatic check runs too, as one layer among several. Not stated: whether finished actions can be undone (Duet is silent; Dots says it depends on the action).",
      took: "Chapter 09 already follows the same logic: reading and testing alone; irreversible, outward-facing, spending and passwords stop and ask. Two additions: an approval should be tied to scope (who, what, when) rather than a blank cheque, and a few of the most sensitive actions are simply kept away from the agent."
    },
    source: "https://claude.com/resources/articles/claude-duet-safety-privacy-and-security",
    more: { url: "/ai-lab/?lang={lang}#c9", zh: "看第 09 章：哪些事要停下來問", en: "Chapter 09: what must stop and ask" }
  },
  {
    date: "2026-12-19",
    tag: "watching",
    zh: {
      title: "多 agent 什麼時候才真的划算？三份研究，同一張判斷表",
      what: "Anthropic 的研究系統、Google Research 的大規模實驗，和一份拆解 150 多份失敗紀錄的學術研究，答案很一致：任務能拆成互不依賴的幾塊（廣度搜尋、獨立檢查），多 agent 才有明顯好處。Google 的實驗裡，平行型任務最多進步約八成，但一步接一步的規劃任務，所有多 agent 做法都退步約四成到七成。Anthropic 說，光是用掉多少算力就解釋了約八成的成績差異，所以「多 agent 比較強」有一部分只是花得比較多。沒有人檢查時，錯誤會被放大：獨立的 agent 約十七倍，有協調者的約四倍。失敗原因主要分三類：規格不清、agent 之間對不上、沒人好好驗收。（Google 的數字取自其公開說明，論文各版略有出入。）",
      took: "我們把它變成拆分前的五個問題（見第 08 章）：任務拆得開嗎？同樣成本真的比較好嗎？誰從外面獨立查核？交辦單寫清楚了嗎？人看得過來嗎？多 agent 實錄的五個 AI 角色，會先照這張表收成一個主 agent 加一個查核員，用同一批題目比品質、花費、時間和打斷人的次數。目前還沒有實際跑過，所以不宣稱結果。",
    },
    en: {
      title: "When does multi-agent really pay off? Three studies, one checklist",
      what: "Anthropic's research system, a large Google Research experiment and an academic study of 150+ failed runs agree: multi-agent clearly helps when the task splits into parts that do not depend on each other. In Google's experiments, parallel tasks gained up to about 80%, but every multi-agent setup did worse, by roughly 40 to 70%, on step-by-step planning. Anthropic reports that how much compute gets used explains about 80% of the score difference, so part of \"multi-agent is stronger\" is just spending more. With no one checking, errors compound: about 17 times for independent agents, about 4 times with a coordinator. Failures fall into three groups: unclear specification, agents out of step, and no one verifying. (Google's figures come from its public write-up; the paper's versions differ slightly.)",
      took: "We turned it into five questions to ask before splitting (see chapter 08): can the task be split, is it better at the same cost, who checks from the outside, is the hand-off written down, can a person keep up. The five AI roles in our multi-agent run will first be folded into one main agent plus one checker by this checklist, compared on the same test questions for quality, cost, time and how often a person is interrupted. We have not run it yet, so we claim no result.",
    },
    source: "https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/",
    more: { url: "/ai-lab/?lang={lang}#c8", zh: "看第 08 章：五個問題怎麼用", en: "Chapter 08: how we use the five questions" },
  },
  {
    date: "2026-12",
    tag: "watching",
    zh: {
      title: "一個人能同時看住幾個 agent？兩份研究的答案多半是三個左右",
      what: "開發者研究公司 DX 在 2026 年 12 月整理了兩份研究。微軟研究院訪談的開發者，最常同時跑 3 個 agent，通常在 2 到 4 個之間；研究團隊做了一個幫忙追蹤各個 agent 進度的儀表板後，同時使用的最高數量從 2.3 個提高到 3.25 個。德國一份為期四週的實地研究裡，由兩個人協調的 agent 從 9 個增加到 19 個，兩人回應的時間從約半小時拉長到四小時以上。兩份都是軟體開發的研究，DX 本身是做開發者生產力分析的公司。",
      took: "工具能幫人多看住一兩個，但上限還在；agent 越多，人回得越慢，等人就變成新的瓶頸。這和 Paul 同時跟多家廠牌 agent 溝通的體會一致，所以我們先求一個主 agent 做得好、做得可信，再談加（見第 08 章）。",
    },
    en: {
      title: "How many agents can one person keep an eye on? Two studies land at about three",
      what: "In December 2026, the developer research firm DX summarised two studies. Developers interviewed by Microsoft Research most often ran 3 agents at once, usually 2 to 4; after the researchers built a dashboard to track each agent's progress, the peak rose from 2.3 agents at once to 3.25. In a four-week field study in Germany, as the agents coordinated by two people grew from 9 to 19, their response time went from about half an hour to more than four hours. Both studies are about software development, and DX itself sells developer productivity analytics.",
      took: "Tools help a person watch one or two more, but the ceiling stays; the more agents, the slower the human replies, and waiting on the human becomes the new bottleneck. That matches Paul's experience of talking to agents from several vendors at once, so we make one main agent good and trustworthy first, then add (see chapter 08).",
    },
    source: "https://getdx.com/blog/orchestrating-agents-has-a-limit/",
    more: { url: "/ai-lab/orchestration/?lang={lang}#orch-rethink", zh: "套到多 agent 實錄：五個角色怎麼調", en: "Applied to our multi-agent run: what changes for the five roles" },
  },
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
      title: "黎曼猜想 1,700 萬行 Lean 4 證明通過機器校驗：給所有產業的人機協作警鐘",
      what: "2026 年 11 月 20 日，Anthropic 數學家 Levent Alpöge 與 Claude 合作釋出黎曼猜想與廣義黎曼猜想的 Lean 4 形式化證明（初版約 1,740 萬行，隨後迅速精簡逾 99% 至約 7.6 萬行）。Lean FRO 與 Mathlib 社群於次日確認零錯誤通過編譯與多套獨立檢查器驗證，MIT 與滑鐵盧大學研究者亦各自獨立複核。但克雷數學研究所（CMI）尚未視為解決：仍須正式發表、接受至少兩年公開審查並獲學界消化；亦有評論指出初版文字說明冗長難讀（宣稱方為 AI 開發公司，請一併納入判斷）。",
      took: "這是我們的判斷，不是新聞報導：這件事真正的意義不只在數學，而在「人機協作＋嚴格驗證器（Verifier）」的典範轉移。連百年頂尖難題都能在人定方向、AI 推進推理、機器逐行校驗的閉環下突破，各行各業都該正視這股浪潮——無論軟體、財會、供應鏈或商務決策，只要先把規則與人工簽核點定義清楚，人機協作就不再是選配，而是拉開專業寬度的關鍵能力。",
    },
    en: {
      title: "17M-line Lean 4 Riemann proof passes machine verification: a wake-up call for every industry",
      what: "On 20 November 2026, Anthropic mathematician Levent Alpöge and Claude released a Lean 4 formal proof of the Riemann and Generalized Riemann Hypotheses (~17.4 million lines initially, quickly cut by >99% to ~76,000 lines). Lean FRO, the Mathlib community, and independent researchers at MIT and Waterloo confirmed zero-error compilation across multiple independent proof checkers. The Clay Mathematics Institute does not yet count it as solved: formal publication, at least two years of public scrutiny, and human comprehension are still required, and critics called the initial write-up bloated (the claim also comes from the AI's maker; weigh that accordingly).",
      took: "Our view, not a news item: the real signal reaches far beyond pure math—it is the paradigm shift of human–AI collaboration paired with a strict verifier. When a century-old problem yields to a loop where humans set direction, AI drives execution, and a checker audits every step, every industry should pay attention. Across software, finance, supply chain, and commercial decisions, once verification rules and human sign-off gates are clear, human–AI collaboration stops being optional and becomes core professional leverage.",
    },
    source: "https://www.heise.de/en/news/Riemann-hypothesis-Claude-cuts-AI-proof-by-more-than-99-11539304.html",
    more: { url: "https://www.theregister.com/ai-and-ml/2026/11/24/anthropic-says-claude-solved-an-age-old-math-problem-but-the-written-proof-is-250000-pages-of-slop/5311775", zh: "另一種看法：Clay 的標準與批評", en: "Another view: Clay's bar and the criticism" },
  },
  {
    date: "2026-10-22",
    tag: "watching",
    zh: {
      title: "Anthropic：agent 不是越多越好，先讓一個主 agent 從頭做到尾",
      what: "Anthropic 2026 年 10 月的文章說：很多公司照部門各開一個 agent，最後整套架構長得像組織圖，資訊在一次次交接中掉了。他們建議先用一個主 agent，把各段做法寫成需要時才打開的技能，規則和核准放進工具，回合與花費上限交給系統管；只有能同時進行的獨立搜尋、和其他部分幾乎不用互相交代的元件、需要從外面獨立查核，才值得拆出去。文中舉一家客戶改成單一主 agent 後，執行時間約縮短一半；這是單一案例，說法也來自 AI 公司本身。",
      took: "接著第 00 章卡帕西的漏斗看：多數人還在學怎麼用好一個 AI，一次開十幾個 agent 不代表比較厲害。Paul 試過同時和好幾家廠牌的 agent 溝通，負責人的注意力很快就被塞滿。我們打算把多 agent 實錄的五個 AI 角色收成一個主 agent 加一個獨立查核員；先準備約 10 個題目，一次併一個角色，結果沒變差才保留（見第 08 章）。",
    },
    en: {
      title: "Anthropic: more agents isn't better; start with one main agent from start to finish",
      what: "Anthropic's October 2026 article says many companies give each department its own agent, until the design mirrors the org chart and information drops out at every hand-off. It recommends one main agent, with each part of the method written as a skill it opens only when needed, rules and approvals built into the tools, and turn and spending limits held by the system. Only independent searches that can run at the same time, parts that need almost nothing from the rest, and checks that must come from outside are worth splitting off. It cites one customer whose run time roughly halved after moving to a single main agent; that is one case, and the claim comes from the AI's maker.",
      took: "Read it alongside Karpathy's funnel in chapter 00: most people are still learning to use one AI well, and running a dozen agents at once doesn't make anyone more capable. Paul has tried talking to agents from several vendors at once, and the decision-maker's attention fills up fast. We plan to fold the five AI roles in our multi-agent run into one main agent plus one independent checker, testing on about 10 tasks and folding one role at a time, keeping a change only if results don't get worse (see chapter 08).",
    },
    source: "https://www.claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop",
    more: { url: "/ai-lab/orchestration/?lang={lang}#orch-rethink", zh: "套到多 agent 實錄：五個角色怎麼調", en: "Applied to our multi-agent run: what changes for the five roles" },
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
  {
    date: "2026-09-21",
    tag: "watching",
    zh: {
      title: "土豆姐（Lauren Tan）：還不信任一個 agent，就別急著開一百個",
      what: "Lauren Tan，網路上暱稱土豆姐，目前負責 Grok Bot，之前在 Cursor 工作。她在 2026 年 9 月的分享裡說，上個月交出約 2,500 個程式修改，確實同時用很多 agent，但一再強調順序：先建立對一個 agent 的信任，再談平行。她在 X 的文章寫道，對還不信任的 agent 做平行，非常浪費運算額度，也會讓程式裡多出更多粗糙的東西。她認為最重要的能力是驗證：要 agent 拿出先失敗、後通過的測試，不能只說「修好了」；規則最好寫成系統會自動擋下的硬限制。這幾句取自社群整理的她的文章與訪談，我們沒有讀到 X 上的原文。",
      took: "我們讀到的重點不是「別開多個」，而是「先讓一個值得信任，再加」。這正是多 agent 實錄第 06 段的做法：查核員留著、規則放進系統，一次只併一個角色。",
    },
    en: {
      title: "Lauren Tan (poteto): don't spawn a hundred agents before you trust one",
      what: "Lauren Tan, known online as poteto, now leads Grok Bot and previously worked at Cursor. In a September 2026 talk she said she shipped about 2,500 code changes the month before, and she does run many agents at once, but she keeps stressing the order: build trust in one agent first, then parallelise. In an article on X she wrote that parallelising agents you don't trust yet wastes a lot of tokens and puts more sloppy code into your codebase. She sees verification as the most important skill: make the agent show a test that fails and then passes, not just say \"I fixed it\"; and turn rules into hard limits the system enforces. These lines come from community compilations of her articles and interviews; we did not read the originals on X.",
      took: "What we take from her is not \"don't run many\" but \"make one trustworthy, then add\". That is the approach in section 06 of our multi-agent run: keep the checker, move rules into the system, fold one role at a time.",
    },
    source: "https://ythx-101.github.io/lauren-tan-ai/",
    sourceLabel: { zh: "來源：社群整理", en: "Source: community compilation" },
    more: { url: "https://x.com/poteto/status/2102050467505430555", zh: "她 9 月的分享（X）", en: "Her September talk (X)" },
  },
  {
    date: "2026-04-07",
    tag: "watching",
    zh: {
      title: "Addy Osmani：agent 可以平行，人的判斷不行",
      what: "Google 的 Addy Osmani 在 2026 年 4 月寫道：agent 的工作可以一份份複製，人的判斷卻不行；評估、決定、信任、整合，在人這一端只能一件一件來。他說自己一般一次大約只看得住三到四條。他也提醒，agent 產出得比人看懂得快，沒看懂的部分會像債一樣越積越多，同時開得越多，積得越快。",
      took: "這替 Paul 的體會找到了說法：瓶頸在人看得懂、判斷得完多少。所以我們不比誰開得多，而是讓每一份產出都看得懂、查得到來源（見第 08 章）。",
    },
    en: {
      title: "Addy Osmani: agents run in parallel, human judgment doesn't",
      what: "In April 2026, Google's Addy Osmani wrote that agent work can be multiplied but human judgment can't: evaluating, deciding, trusting and integrating stay one-at-a-time on the human side. He puts his own ceiling at about three to four threads in a typical session. He also warns that when agents produce faster than we can understand, the gap builds up like debt, and it builds faster the more threads run at once.",
      took: "This gives words to Paul's experience: the bottleneck is how much a person can understand and judge. So we don't compete on how many agents we run; we make every output readable and traceable to a source (see chapter 08).",
    },
    source: "https://addyosmani.com/blog/cognitive-parallel-agents/",
  },
  {
    date: "2025-06-12",
    tag: "watching",
    zh: {
      title: "Cognition：先別急著做多 agent",
      what: "做程式 agent 的 Cognition 公司在 2025 年 6 月發表〈先別做多 agent〉。他們觀察到，把工作拆給好幾個 agent 時，決定分散在各處，背景資訊又傳不完整，系統很容易出錯。他們的兩條原則是：分享完整的背景和過程，不只傳一句訊息；每個動作都藏著決定，彼此衝突就會出問題。最簡單的做法，是一個 agent 一條線做到底。說法來自做 agent 的公司本身。",
      took: "這比 Anthropic 那篇早一年多，兩家做 agent 的公司結論相近：交接越多，掉的資訊越多。第 08 章的交接文件，就是在補這個洞。",
    },
    en: {
      title: "Cognition: don't rush into multi-agent systems",
      what: "In June 2025, Cognition, which builds a coding agent, published \"Don't Build Multi-Agents\". They found that when work is split across several agents, decisions get scattered and context isn't passed on fully, so the system breaks easily. Their two principles: share the full context and history, not just a single message; and every action carries a decision, so conflicting ones lead to bad results. The simplest way is one agent working in a single line from start to finish. The claim comes from a company that builds agents.",
      took: "This came more than a year before Anthropic's article, and the two agent makers reach a similar conclusion: the more hand-offs, the more information gets lost. The hand-off document in chapter 08 is there to close that gap.",
    },
    source: "https://cognition.com/blog/dont-build-multi-agents",
  },
];

export const LATEST_TEXT = {
  zh: { kicker: "LATEST · 不定期更新", title: "最新觀察", lead: "不定期記下幾則新的 AI 能力：它做到了什麼、我們學到什麼、要不要用。只寫查得到的，附來源。", tags: { inUse: "我們在用", watching: "觀察中" }, source: "來源", took: "我們怎麼看" },
  en: { kicker: "LATEST · Updated from time to time", title: "Latest observations", lead: "From time to time, a few new AI capabilities: what they do, what we took from them, and whether we use them. Only what can be checked, with sources.", tags: { inUse: "We use this", watching: "Watching" }, source: "Source", took: "Our take" },
};
