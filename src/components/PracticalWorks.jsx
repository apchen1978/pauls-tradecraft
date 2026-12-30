import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { withDemoLang } from "../demoLinks.js";

const CONTENT = {
  zh: {
    eyebrow: "PRACTICAL BUSINESS WORKS · 實用商業作品",
    headline: "客人從看到你，到再回來：六個環節都能親手試",
    lead: "六件實作接成一段完整的旅程：客人看到、來問、來談，你把商品發出去、留住約好的時間，最後讓客人再回來。每件都是可試玩的示範，資料不上傳、成效未驗證。",
    items: [
      {
        id: "practical-mori",
        index: "01",
        category: "第 1 步 · 客人看到",
        title: "MORI 窗簾軟裝品牌官網",
        subtitle: "實景氛圍 → 日照與遮光對比 → 整理成需求單",
        description:
          "你得到：一個讓客人先信任、再說出需求的品牌官網。客人可親手切換日照與遮光，最後把空間需求整理成一份能直接傳給店家的 Brief。示範頁。",
        tags: ["品牌官網", "日照遮光對比", "空間詢價 Brief"],
        coverSrc: "/images/cover-mori-soft-furnishing.webp?v=4",
        coverSrcSet: undefined,
        coverAlt: "MORI 軟裝品牌官網的窗簾、白紗與單椅實景畫面",
        href: "https://apchen1978.github.io/mori-soft-furnishing-v2/",
        external: true,
        cta: "開啟品牌官網示範",
      },
      {
        id: "practical-tea-concierge",
        index: "02",
        category: "第 2 步 · 客人來問",
        title: "雲霧茶室｜阿里山茶行 AI 客服",
        subtitle: "免金鑰試用：把冬片改成售完，看客服改推哪款、何時轉人工",
        description:
          "你得到：一位先接住客人提問的 AI 客服。把冬片切成售完，立刻看客服怎麼避開缺貨商品、改推現貨並把議價與大宗訂單轉交人工。示範店家，範例價格。",
        tags: ["免金鑰試用", "庫存與報價紅線", "人工交接"],
        coverSrc: "/prototype/alishan-tea-concierge/hero.webp",
        coverSrcSet:
          "/prototype/alishan-tea-concierge/hero-800.webp 800w, /prototype/alishan-tea-concierge/hero.webp 1400w",
        coverAlt: "雲霧茶室窗邊阿里山茶席與霧中茶園",
        href: "/prototype/alishan-tea-concierge/",
        external: false,
        cta: "進入茶室試問客服",
      },
      {
        id: "practical-quote-builder",
        index: "03",
        category: "第 3 步 · 客人來談",
        title: "小生意報價單產生器",
        subtitle: "填項目與數量 → 一張可列印的報價單 → 跟進訊息",
        description:
          "你得到：一張清楚的報價單，加上送出當天與三天後的兩則跟進訊息。換個行業範本就是一份新的，可存成 PDF 或圖片，數字都在瀏覽器內計算。示範數字。",
        tags: ["行業範本", "存成 PDF／圖片", "跟進訊息"],
        coverSrc: "/prototype/quote-builder/hero.webp",
        coverSrcSet:
          "/prototype/quote-builder/hero-800.webp 800w, /prototype/quote-builder/hero.webp 1400w",
        coverAlt: "溫暖光線下的工作桌，攤開的紙本報價單旁有鉛筆、計算機、膠帶、花剪與色票卡",
        href: "/prototype/quote-builder/",
        external: false,
        cta: "試填一張報價單",
      },
      {
        id: "practical-group-buy-catalog",
        index: "04",
        category: "第 4 步 · 把商品發出去",
        title: "團購圖冊產生器",
        subtitle: "丟進商品照片 → 整理成一致 → LINE／IG 圖與接龍文字",
        description:
          "你得到：能直接發到 LINE 群組或 IG 的方形商品圖（1080×1080）、一本可存成 PDF 的圖冊，和一段接龍「+1」文字。照片只在你的瀏覽器裡處理、不會上傳。示範商品與數字。",
        tags: ["整批修圖", "LINE／IG 方形圖", "接龍文字"],
        coverSrc: "/prototype/group-buy-catalog/hero.webp",
        coverSrcSet:
          "/prototype/group-buy-catalog/hero-800.webp 800w, /prototype/group-buy-catalog/hero.webp 1400w",
        coverAlt: "桌上攤開的商品圖冊，旁邊有蠟燭、乾燥花、馬克杯與手機",
        href: "/prototype/group-buy-catalog/",
        external: false,
        cta: "試做一份商品圖",
      },
      {
        id: "practical-booking-reminders",
        index: "05",
        category: "第 5 步 · 留住約好的時間",
        title: "預約與提醒小幫手",
        subtitle: "排出可約時段 → 提醒訊息 → 改期與未到處理",
        description:
          "你得到：可約時段、每筆預約前一天與當天的提醒，以及改期、取消、未到時的訊息；可複製或分享到 LINE，也能存成行事曆檔。不會替你發訊息。",
        tags: ["可約時段", "提醒訊息", "行事曆檔"],
        coverSrc: "/prototype/booking-reminders/hero.webp",
        coverSrcSet:
          "/prototype/booking-reminders/hero-800.webp 800w, /prototype/booking-reminders/hero.webp 1400w",
        coverAlt: "桌上攤開的預約簿，旁邊有手機提醒鈴鐺、沙漏、乾燥花與熱茶",
        href: "/prototype/booking-reminders/",
        external: false,
        cta: "試排一個預約",
      },
      {
        id: "practical-repeat-customers",
        index: "06",
        category: "第 6 步 · 讓客人再回來",
        title: "售後回購小幫手",
        subtitle: "誰買過什麼 → 多久該聯絡 → 一則關心訊息",
        description:
          "你得到：一份「今天該聯絡誰」的名單，每位附一則可複製、可分享到 LINE 的關心訊息；回訪週期依商品或服務自行設定。示範資料，不會自動發訊息。",
        tags: ["回訪週期", "到期名單", "分享到 LINE"],
        coverSrc: "/prototype/repeat-customers/hero.webp",
        coverSrcSet:
          "/prototype/repeat-customers/hero-800.webp 800w, /prototype/repeat-customers/hero.webp 1400w",
        coverAlt: "桌上攤開的客人名冊，旁邊有熱茶、包好的小禮盒、乾燥花與顯示愛心對話框的手機",
        href: "/prototype/repeat-customers/",
        external: false,
        cta: "試排回訪名單",
      },
    ],
  },
  en: {
    eyebrow: "PRACTICAL BUSINESS WORKS",
    headline: "From First Look to Coming Back: Six Steps You Can Try",
    lead: "Six tools make one journey: customers look, ask and talk it through; you send the products out, hold the booked time, and bring them back. Each is a demo you can try; nothing is uploaded and outcomes are unverified.",
    items: [
      {
        id: "practical-mori",
        index: "01",
        category: "Step 1 · Customers look",
        title: "MORI Soft-Furnishing Brand Site",
        subtitle: "Room atmosphere → daylight & blackout toggle → a ready inquiry brief",
        description:
          "You get: a brand site that earns trust first, then helps visitors say what they need. They test daylight versus blackout drapes and end with a room brief they can send straight to the shop. Demo.",
        tags: ["Brand Website", "Daylight Toggle", "Inquiry Brief"],
        coverSrc: "/images/cover-mori-soft-furnishing.webp?v=4",
        coverSrcSet: undefined,
        coverAlt: "MORI soft-furnishing site featuring deep green drapes, sheer curtains, and an armchair",
        href: "https://apchen1978.github.io/mori-soft-furnishing-v2/",
        external: true,
        cta: "Open Brand Site Demo",
      },
      {
        id: "practical-tea-concierge",
        index: "02",
        category: "Step 2 · Customers ask",
        title: "Cloud Mist Tea House · Alishan AI Concierge",
        subtitle: "No API key needed: mark Winter Sprout sold out and see what it recommends",
        description:
          "You get: an AI concierge that picks up customer questions first. Mark Winter Sprout sold out to watch it steer away from out-of-stock tea, suggest live alternatives, and hand pricing or bulk requests to a human. Demo shop, sample prices.",
        tags: ["No API Key Needed", "Stock & Price Guardrails", "Human Handoff"],
        coverSrc: "/prototype/alishan-tea-concierge/hero.webp",
        coverSrcSet:
          "/prototype/alishan-tea-concierge/hero-800.webp 800w, /prototype/alishan-tea-concierge/hero.webp 1400w",
        coverAlt: "Cloud Mist Tea House wooden tea table overlooking misty Alishan tea terraces",
        href: "/prototype/alishan-tea-concierge/",
        external: false,
        cta: "Ask the Tea Concierge",
      },
      {
        id: "practical-quote-builder",
        index: "03",
        category: "Step 3 · Customers talk it through",
        title: "Small-Business Quote Builder",
        subtitle: "Items and quantities → a printable quote → follow-up messages",
        description:
          "You get: a clear quote plus two follow-up messages, one for the day you send it and one three days later. Switch the industry template for a new quote; save as PDF or image, all calculated in your browser. Sample numbers.",
        tags: ["Industry Templates", "PDF / Image", "Follow-up Messages"],
        coverSrc: "/prototype/quote-builder/hero.webp",
        coverSrcSet:
          "/prototype/quote-builder/hero-800.webp 800w, /prototype/quote-builder/hero.webp 1400w",
        coverAlt: "A workshop desk in warm window light: an open paper quote beside a pencil, calculator, masking tape, flower shears and a colour swatch card",
        href: "/prototype/quote-builder/",
        external: false,
        cta: "Fill in a sample quote",
      },
      {
        id: "practical-group-buy-catalog",
        index: "04",
        category: "Step 4 · Send the products out",
        title: "Group-Buy Catalog Maker",
        subtitle: "Drop in photos → tidy them → a LINE / IG image and order text",
        description:
          "You get: a square product image (1080×1080) ready for a LINE group or IG, a catalog you can save as PDF, and a paste-ready “+1” order text. Photos stay in your browser and are never uploaded. Sample products and numbers.",
        tags: ["Batch Photo Tidy", "LINE / IG Square", "Order Text"],
        coverSrc: "/prototype/group-buy-catalog/hero.webp",
        coverSrcSet:
          "/prototype/group-buy-catalog/hero-800.webp 800w, /prototype/group-buy-catalog/hero.webp 1400w",
        coverAlt: "An open product catalog on a desk beside a candle, dried flowers, a mug and a phone",
        href: "/prototype/group-buy-catalog/",
        external: false,
        cta: "Make a sample product image",
      },
      {
        id: "practical-booking-reminders",
        index: "05",
        category: "Step 5 · Hold the booked time",
        title: "Booking & Reminder Helper",
        subtitle: "Open slots → reminder messages → reschedule and no-show handling",
        description:
          "You get: open slots, a day-before and a same-day reminder for each booking, and messages for reschedules, cancellations and no-shows; copy them or share to LINE, or save a calendar file. It never sends messages.",
        tags: ["Open Slots", "Reminder Drafts", "Calendar File"],
        coverSrc: "/prototype/booking-reminders/hero.webp",
        coverSrcSet:
          "/prototype/booking-reminders/hero-800.webp 800w, /prototype/booking-reminders/hero.webp 1400w",
        coverAlt: "An open appointment book on a desk beside a phone with a bell icon, an hourglass, dried flowers and tea",
        href: "/prototype/booking-reminders/",
        external: false,
        cta: "Try a booking",
      },
      {
        id: "practical-repeat-customers",
        index: "06",
        category: "Step 6 · Bring them back",
        title: "Repeat-Customer Helper",
        subtitle: "Who bought what → when to reach out → a caring message",
        description:
          "You get: a “who to contact today” list, each with a caring message you can copy or share to LINE; set the follow-up cycle per product or service. Sample data, never sends automatically.",
        tags: ["Follow-up Cycles", "Due List", "Share to LINE"],
        coverSrc: "/prototype/repeat-customers/hero.webp",
        coverSrcSet:
          "/prototype/repeat-customers/hero-800.webp 800w, /prototype/repeat-customers/hero.webp 1400w",
        coverAlt: "An open customer notebook on a desk beside tea, a small wrapped gift box, dried flowers and a phone showing a heart chat bubble",
        href: "/prototype/repeat-customers/",
        external: false,
        cta: "Plan a follow-up list",
      },
    ],
  },
};

const FEATURED_COPY = {
  zh: {
    label: "實用人機協作",
    title: "給小店的兩個 AI 實作",
    intro: "先讓客人看懂你的產品，再接住他們的問題。兩個可親手操作的示範，看看人與 AI 怎麼分工。",
    copy: {
      "practical-mori": {
        role: "品牌官網 · 把需求說清楚",
        body: "切換日照與遮光，看同一個空間的差別，再把想要的效果整理成店家能接手的需求單。",
        cta: "走進 MORI 官網",
      },
      "practical-tea-concierge": {
        role: "AI 客服 · 該轉人工就轉",
        body: "先用店家資料與規則試問，再用自己的金鑰接上 Gemini，讓 AI 理解送禮需求。折扣與交期由店主確認。",
        cta: "到雲霧茶室問一句",
      },
    },
    note: "示範作品，非實際營運成果。",
  },
  en: {
    label: "Practical human–AI collaboration",
    title: "Two ways a small shop can use AI",
    intro: "Help shoppers understand what you offer, then answer their questions. Try two demos that show where AI helps and where people take over.",
    copy: {
      "practical-mori": {
        role: "Brand website · Clarify what the shopper needs",
        body: "Compare daylight and shade in the same room, then turn what you like into a brief a shop can work from.",
        cta: "Explore the MORI website",
      },
      "practical-tea-concierge": {
        role: "AI customer service · Hand off the exceptions",
        body: "Try the shop rules first. Connect Gemini with your key to discuss a gift in your own words. The shop approves discounts and delivery dates.",
        cta: "Ask the tea concierge a question",
      },
    },
    note: "Demos, not verified business results.",
  },
};

export function PracticalSpotlight() {
  const { lang } = useLang();
  const source = CONTENT[lang] || CONTENT.zh;
  const copy = FEATURED_COPY[lang] || FEATURED_COPY.zh;
  const cards = source.items.filter((item) => Object.hasOwn(copy.copy, item.id));

  return (
    <section id="practical-featured" aria-labelledby="practical-featured-title" className="scroll-mt-24 border-b border-line bg-[#0B101B] text-bone">
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-14">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-cyan">{copy.label}</p>
        <h2 id="practical-featured-title" className="mt-2 text-[1.65rem] font-semibold leading-tight tracking-[-0.03em] text-gold md:text-[2.25rem]">{copy.title}</h2>
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-moss md:text-base">{copy.intro}</p>
        <ul className="mt-6 grid min-w-0 gap-4 md:grid-cols-2 md:gap-6">
          {cards.map((item) => {
            const card = copy.copy[item.id];
            return (
              <li key={item.id} id={item.id} className="scroll-mt-24 min-w-0" data-practical-spotlight={item.id}>
                <a
                  id={item.id === "practical-mori" ? "mori-soft-furnishing-website" : undefined}
                  href={item.external ? item.href : withDemoLang(item.href, lang)}
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex h-full min-w-0 flex-col overflow-hidden rounded-card border border-white/15 bg-white/[0.04] hover:border-gold/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                >
                  <img
                    src={item.coverSrc}
                    srcSet={item.coverSrcSet}
                    sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1280px) 46vw, 600px"
                    alt=""
                    width="800"
                    height="450"
                    loading="lazy"
                    decoding="async"
                    className="aspect-video w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col p-4 md:p-5">
                    <p className="text-xs font-semibold text-cyan">{card.role}</p>
                    <h3 className="mt-1.5 text-lg font-semibold leading-snug text-gold md:text-xl">{item.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-moss">{card.body}</p>
                    <span className="mt-4 inline-flex items-center gap-2 self-start text-sm font-semibold text-gold underline decoration-gold/45 underline-offset-4 group-hover:decoration-gold">
                      {card.cta}<ArrowUpRight size={15} weight="bold" aria-hidden="true" className="shrink-0" />
                    </span>
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-xs text-moss">{copy.note}</p>
      </div>
    </section>
  );
}

export default function PracticalWorks() {
  const { lang } = useLang();
  const c = CONTENT[lang] || CONTENT.zh;

  return (
    <section
      id="practical-works"
      aria-labelledby="practical-works-heading"
      className="relative scroll-mt-24 border-b border-line bg-bone text-ink"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-16">
        <div className="max-w-[66ch]">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-cyan">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
            {c.eyebrow}
          </p>
          <h2
            id="practical-works-heading"
            className="headline-metallic mt-2.5 text-[1.65rem] font-semibold leading-[1.18] tracking-[-0.03em] md:text-[2.25rem]"
          >
            {c.headline}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-ondark md:text-base">
            {c.lead}
          </p>
          <a href="#practical-featured" className="mt-3 inline-flex min-h-11 items-center rounded-field text-sm font-semibold text-gold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
            {lang === "en" ? "See steps 1–2: MORI and the Alishan Tea Concierge" : "看第 1、2 步：MORI 與雲霧茶室"}
          </a>
        </div>

        <ul className="mt-7 grid min-w-0 grid-cols-1 gap-5 md:auto-rows-fr md:grid-cols-2 lg:gap-6">
          {c.items.slice(2).map((item) => {
            const href = item.external ? item.href : withDemoLang(item.href, lang);
            const linkProps = item.external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {};

            return (
              <li key={item.id} id={item.id} className="scroll-mt-24 flex min-w-0">
                <article className="glass-card hairline-gradient group flex w-full flex-col overflow-hidden rounded-card transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_42px_-18px_rgba(56,189,248,0.22)]">
                  <a
                    href={href}
                    {...linkProps}
                    aria-label={`${item.title} — ${item.cta}`}
                    className="relative block aspect-video w-full overflow-hidden border-b border-white/10 bg-[#070B14] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan"
                  >
                    {item.coverSrc ? (
                      <img
                        src={item.coverSrc}
                        srcSet={item.coverSrcSet}
                        sizes="(max-width: 768px) 94vw, 600px"
                        alt={item.coverAlt}
                        width="800"
                        height="450"
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0d1f1c] to-[#14302b] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      >
                        <div className="w-[46%] min-w-[150px] rotate-[-2deg] rounded-[3px] bg-[#f6f3ed] px-4 py-4 shadow-[0_18px_30px_-12px_rgba(0,0,0,0.55)]">
                          <div className="h-2 w-1/2 rounded-sm bg-[#193a35]" />
                          <div className="mt-2 h-px w-full bg-[#193a35]/60" />
                          <div className="mt-3 space-y-2">
                            <div className="flex justify-between gap-3"><span className="h-1.5 w-2/5 rounded-sm bg-[#193a35]/25" /><span className="h-1.5 w-1/5 rounded-sm bg-[#193a35]/25" /></div>
                            <div className="flex justify-between gap-3"><span className="h-1.5 w-1/3 rounded-sm bg-[#193a35]/25" /><span className="h-1.5 w-1/5 rounded-sm bg-[#193a35]/25" /></div>
                            <div className="flex justify-between gap-3"><span className="h-1.5 w-2/5 rounded-sm bg-[#193a35]/25" /><span className="h-1.5 w-1/5 rounded-sm bg-[#193a35]/25" /></div>
                          </div>
                          <div className="mt-3 h-px w-full bg-[#193a35]/60" />
                          <div className="mt-2 flex justify-end"><span className="h-2.5 w-1/3 rounded-sm bg-[#f2cb4f]" /></div>
                        </div>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090E]/75 via-transparent to-[#07090E]/20"
                    />
                    <span className="pointer-events-none absolute right-3 top-3 rounded-pill border border-white/15 bg-[#07090E]/75 px-2.5 py-0.5 font-mono text-xs font-semibold text-gold backdrop-blur-md">
                      //{item.index}
                    </span>
                  </a>

                  <div className="flex flex-1 flex-col p-5 md:p-6">
                    <div>
                      <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-amber">
                        {item.category}
                      </span>
                    </div>

                    <h3 className="mt-2 text-lg font-semibold leading-snug text-gold md:text-xl">
                      <a
                        href={href}
                        {...linkProps}
                        className="hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
                      >
                        {item.title}
                      </a>
                    </h3>
                    <p className="mt-1 text-sm font-medium text-cyan">{item.subtitle}</p>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-ondark">
                      {item.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-xs font-medium text-ondark"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 pt-4 border-t border-white/10">
                      <a
                        href={href}
                        {...linkProps}
                        className="tap-target inline-flex items-center gap-1.5 text-sm font-semibold text-gold transition-colors hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                      >
                        <span>{item.cta}</span>
                        <ArrowUpRight
                          size={16}
                          weight="bold"
                          aria-hidden="true"
                          className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </a>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
