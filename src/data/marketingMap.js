// The marketing capability map (Paul, 2026-12-03): six things marketing asks of a person, and the work in this portfolio that shows each one.
// Honest on purpose: a row says "Built" only when a work really shows it, "Partly built" when part of it does, and "Concept stage" when nothing does yet.
// The demos use fictional products and situations; they are not client cases.

export const EVIDENCE = {
  handback: { zh: "The Handback Sheet · 交接單", en: "The Handback Sheet", path: "/prototype/handback-sheet/" },
  launch: { zh: "Ninety Days · 90 天，先開哪個管道", en: "Ninety Days", path: "/prototype/launch-plan/" },
  numbers: { zh: "Read the Numbers · 同一份數字，兩種讀法", en: "Read the Numbers", path: "/prototype/read-the-numbers/" },
  pitches: { zh: "Four Pitches · 四種說法", en: "Four Pitches", path: "/prototype/four-pitches/" },
  buyer: { zh: "The Project Buyer · 專案型貿易商", en: "The Project Buyer", path: "/prototype/project-buyer/" },
  wellSaid: { zh: "Well Said · 商務英文", en: "Well Said · business English", path: "https://apchen1978.github.io/well-said/codex/", external: true },
  worth: { zh: "Worth Reading · 哪一封值得讀下去", en: "Worth Reading", path: "/prototype/worth-reading/" },
  gallery: { zh: "想像入框 · 人機協作畫廊", en: "Imagination, Framed · the Gallery", path: "/gallery/" },
  lounge: { zh: "AI Music Lounge", en: "AI Music Lounge", path: "/music-lounge/" },
  roomverse: { zh: "ROOMVERSE · 空間幻境", en: "ROOMVERSE", path: "/prototype/roomverse-3d/" },
  feeling: { zh: "先有 fu，再有家", en: "Feeling First", path: "/prototype/feeling-to-room/" },
  claims: { zh: "AI Lab 第 19 章 · 宣稱台", en: "AI Lab chapter 19 · the claim desk", path: "/ai-lab/", hash: "#c19" },
  desk: { zh: "AI Lab 第 18 章 · 資料台", en: "AI Lab chapter 18 · the data desk", path: "/ai-lab/", hash: "#c18" },
};

export const MARKETING_MAP = {
  zh: {
    eyebrow: "行銷能力地圖",
    title: "我能做哪些行銷，哪個作品證明它",
    intro: "行銷不只是一張海報。這張表把行銷的六個面向，對到這個作品集裡看得到、點得進去的東西；還沒有作品的，直接寫「概念階段」。",
    cols: { skill: "能力", ask: "它在問什麼", proof: "作品", status: "狀況" },
    status: { built: "有作品", partial: "部分有作品", concept: "概念階段" },
    none: "還沒有作品。",
    note: "示範作品使用虛構商品與情境，不是客戶案例，也沒有成效數字。",
    rows: [
      { id: "positioning", name: "定位", ask: "這個產品，對誰、為什麼不一樣？", status: "built", proof: ["handback", "pitches"], remark: "兩個都是虛構情境的示範。" },
      { id: "audience", name: "客群與訊息", ask: "對不同的買家，先講哪一條？", status: "built", proof: ["pitches", "buyer"], remark: "" },
      { id: "channels", name: "通路與內容", ask: "訊息放在哪裡、做成什麼形式？", status: "built", proof: ["wellSaid", "worth", "launch"], remark: "內容有作品；通路怎麼配（哪個管道、什麼順序），在 90 天計畫裡排。" },
      { id: "brand", name: "品牌與氛圍", ask: "怎麼讓人記住這個地方的味道？", status: "built", proof: ["gallery", "lounge", "roomverse"], remark: "" },
      { id: "measure", name: "衡量與判斷", ask: "怎麼知道有沒有效，不被虛榮數字騙？", status: "built", proof: ["numbers"], remark: "示範用虛構數據：同一份數字，看最大的數字與沿著鏈子看，結論相反。" },
      { id: "ai", name: "AI 協作流程", ask: "AI 做什麼，人定什麼？", status: "built", proof: ["feeling", "desk", "claims"], remark: "文案、影片、做帳號都有：AI 起草，對照事實表，人簽核。" },
    ],
  },
  en: {
    eyebrow: "Marketing capability map",
    title: "What I can do in marketing, and which work shows it",
    intro: "Marketing is more than a poster. This table lines up six sides of marketing with work in this portfolio that you can open; where there is no work yet, it says \"Concept stage\".",
    cols: { skill: "Skill", ask: "What it asks", proof: "Work", status: "Status" },
    status: { built: "Built", partial: "Partly built", concept: "Concept stage" },
    none: "No work yet.",
    note: "The demos use fictional products and situations; they are not client cases and carry no results figures.",
    rows: [
      { id: "positioning", name: "Positioning", ask: "Who is this product for, and why is it different?", status: "built", proof: ["handback", "pitches"], remark: "Both are demos on fictional situations." },
      { id: "audience", name: "Audience and message", ask: "To different buyers, which fact goes first?", status: "built", proof: ["pitches", "buyer"], remark: "" },
      { id: "channels", name: "Channels and content", ask: "Where does the message go, and in what form?", status: "built", proof: ["wellSaid", "worth", "launch"], remark: "Content is built; how to combine channels (which one, in what order) is worked out in the 90-day plan." },
      { id: "brand", name: "Brand and atmosphere", ask: "How do people remember the feel of a place?", status: "built", proof: ["gallery", "lounge", "roomverse"], remark: "" },
      { id: "measure", name: "Measurement and judgment", ask: "How do you know it worked, without being fooled by vanity numbers?", status: "built", proof: ["numbers"], remark: "A demo on fictional data: the same numbers read two ways, by the biggest number and by following the chain, give opposite verdicts." },
      { id: "ai", name: "AI collaboration", ask: "What does AI do, and what does a person decide?", status: "built", proof: ["feeling", "desk", "claims"], remark: "Copy, video and account running are all covered: AI drafts, the fact sheet is checked, a person signs off." },
    ],
  },
};
