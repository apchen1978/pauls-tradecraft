import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { withDemoLang } from "../demoLinks.js";

const CONTENT = {
  zh: {
    eyebrow: "PRACTICAL BUSINESS WORKS · 實用商業作品",
    headline: "商戶今天就能看懂、明天就能套用的五套實作",
    lead: "從客人看到（品牌官網）、來問（AI 客服）、來談（報價單），到把商品發出去（團購圖冊）、把約好的時間留住（預約提醒）：一間小生意會用到的五個環節，每一件都能親手試。",
    items: [
      {
        id: "practical-mori",
        index: "01",
        category: "品牌官網交付",
        title: "MORI 窗簾軟裝品牌官網",
        subtitle: "品牌氛圍 → 日照與遮光對比 → 客戶空間詢價 Brief",
        description:
          "為軟裝與窗簾商戶設計的品牌示範官網：先用實景畫面建立信任，再讓客人親手切換日照與遮光效果，最後把需求整理成可直接報價的空間 Brief。示範頁，成效未驗證。",
        tags: ["品牌官網", "實景對比", "空間詢價 Brief"],
        coverSrc: "/images/cover-mori-soft-furnishing.webp?v=3",
        coverSrcSet: undefined,
        coverAlt: "MORI 軟裝品牌官網的窗簾、白紗與單椅實景畫面",
        href: "https://apchen1978.github.io/mori-soft-furnishing-v2/",
        external: true,
        cta: "開啟品牌官網示範",
      },
      {
        id: "practical-tea-concierge",
        index: "02",
        category: "AI 自動客服 × 小生意實作課",
        title: "雲霧茶室｜阿里山茶行 AI 客服",
        subtitle: "6 款茶葉資料庫 → 5 情境對話 Demo → 接 Gemini API 三步教學",
        description:
          "前台先玩送禮推薦、冷泡沖泡、運費庫存與批發議價防呆；每則回覆都能掀開看背後資料庫與商戶規則，最後三步看懂怎麼接上 Gemini API 與 LINE／官網共用。示範商戶，範例價格。",
        tags: ["茶葉資料庫", "防呆不亂報價", "Gemini API 教學"],
        coverSrc: "/prototype/alishan-tea-concierge/hero.webp",
        coverSrcSet:
          "/prototype/alishan-tea-concierge/hero-800.webp 800w, /prototype/alishan-tea-concierge/hero.webp 1400w",
        coverAlt: "雲霧茶室窗邊阿里山茶席與霧中茶園",
        href: "/prototype/alishan-tea-concierge/",
        external: false,
        cta: "進入茶室試玩客服",
      },
      {
        id: "practical-quote-builder",
        index: "03",
        category: "小生意報價單 × 跟進訊息",
        title: "小生意報價單產生器",
        subtitle: "填項目與數量 → 一張可列印的報價單 → 溫和的跟進訊息",
        description:
          "接案、修繕、花藝、設計工作室都能試：換一個行業範本，看報價單怎麼跟著變；旁邊附上送出當天與三天後的兩則跟進訊息，可直接複製。全在你的瀏覽器內計算，示範數字，成效未驗證。",
        tags: ["行業範本", "可存成 PDF", "跟進訊息"],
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
        category: "商品圖冊 × 照片整理",
        title: "團購圖冊產生器",
        subtitle: "丟進商品照片 → 整批整理成一致 → 一本可存成 PDF 的圖冊",
        description:
          "團主、社群賣家與小店都能試：照片大小、亮度、色調不一，整批自動整理成同一個樣子，再排成封面、商品頁與訂購清單，存成 PDF 或每頁一張圖。照片只在你的瀏覽器裡處理、不會上傳。示範商品與數字，成效未驗證。",
        tags: ["整批修圖", "存成 PDF", "照片不上傳"],
        coverSrc: "/prototype/group-buy-catalog/hero.webp",
        coverSrcSet:
          "/prototype/group-buy-catalog/hero-800.webp 800w, /prototype/group-buy-catalog/hero.webp 1400w",
        coverAlt: "桌上攤開的商品圖冊，旁邊有蠟燭、乾燥花、馬克杯與手機",
        href: "/prototype/group-buy-catalog/",
        external: false,
        cta: "試做一本圖冊",
      },
      {
        id: "practical-booking-reminders",
        index: "05",
        category: "預約排程 × 提醒訊息",
        title: "預約與提醒小幫手",
        subtitle: "排出可約時段 → 寫好提醒訊息 → 存進行事曆",
        description:
          "美容美甲、家教、到府丈量都能試：換一個行業範本，看可約時段怎麼跟著變；每筆預約附上前一天與當天的提醒訊息，可直接複製，也能存成行事曆檔。這是示範頁，不會替你發訊息，成效未驗證。",
        tags: ["可約時段", "提醒訊息", "行事曆檔"],
        coverSrc: "/prototype/booking-reminders/hero.webp",
        coverSrcSet:
          "/prototype/booking-reminders/hero-800.webp 800w, /prototype/booking-reminders/hero.webp 1400w",
        coverAlt: "桌上攤開的預約簿，旁邊有手機提醒鈴鐺、沙漏、乾燥花與熱茶",
        href: "/prototype/booking-reminders/",
        external: false,
        cta: "試排一個預約",
      },
    ],
  },
  en: {
    eyebrow: "PRACTICAL BUSINESS WORKS",
    headline: "Five Practical Builds Any Shop Can Understand and Adapt",
    lead: "A brand site where customers look, an AI concierge where they ask, a quote builder where they talk it through, a catalog maker to send the products out, and a booking helper to keep the agreed time: five steps a small business uses, each one you can try yourself.",
    items: [
      {
        id: "practical-mori",
        index: "01",
        category: "Brand Website Delivery",
        title: "MORI Soft-Furnishing Brand Site",
        subtitle: "Room atmosphere → daylight & blackout toggle → space inquiry brief",
        description:
          "A residential soft-furnishing demo website: calm room framing builds trust, visitors test daylight versus blackout drapes interactively, and their room notes turn into a structured inquiry brief. Demo; outcomes not verified.",
        tags: ["Brand Website", "Daylight Toggle", "Inquiry Brief"],
        coverSrc: "/images/cover-mori-soft-furnishing.webp?v=3",
        coverSrcSet: undefined,
        coverAlt: "MORI soft-furnishing site featuring deep green drapes, sheer curtains, and an armchair",
        href: "https://apchen1978.github.io/mori-soft-furnishing-v2/",
        external: true,
        cta: "Open Brand Site Demo",
      },
      {
        id: "practical-tea-concierge",
        index: "02",
        category: "AI Concierge × Small-Business Guide",
        title: "Cloud Mist Tea House · Alishan AI Concierge",
        subtitle: "6-tea product database → 5 live shop scenarios → 3-step Gemini API guide",
        description:
          "Try gifting recommendations, cold-brew ratios, shipping math, and wholesale discount guardrails—then lift the hood on every reply to see the underlying catalog, store rules, and Gemini API blueprint. Demo storefront; sample prices.",
        tags: ["Tea Database", "Price Guardrails", "Gemini API Guide"],
        coverSrc: "/prototype/alishan-tea-concierge/hero.webp",
        coverSrcSet:
          "/prototype/alishan-tea-concierge/hero-800.webp 800w, /prototype/alishan-tea-concierge/hero.webp 1400w",
        coverAlt: "Cloud Mist Tea House wooden tea table overlooking misty Alishan tea terraces",
        href: "/prototype/alishan-tea-concierge/",
        external: false,
        cta: "Try the Tea Concierge",
      },
      {
        id: "practical-quote-builder",
        index: "03",
        category: "Small-Business Quote × Follow-up",
        title: "Small-Business Quote Builder",
        subtitle: "Items and quantities → a printable quote → a gentle follow-up message",
        description:
          "Try it as a freelancer, repair crew, florist or design studio: switch the industry template and watch the quote change, with two copy-ready follow-up messages beside it, one for the day you send and one three days later. Everything is calculated in your browser; sample numbers, outcomes not verified.",
        tags: ["Industry Templates", "Save as PDF", "Follow-up Messages"],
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
        category: "Product Catalog × Photo Tidy-Up",
        title: "Group-Buy Catalog Maker",
        subtitle: "Drop in product photos → tidy them as a batch → a catalog you can save as PDF",
        description:
          "For group-buy hosts, social sellers and small shops: photos in mixed sizes, brightness and colour are tidied into one consistent look, then laid out as a cover, product pages and an order list, saved as a PDF or one image per page. Photos stay in your browser and are never uploaded. Sample products and numbers; outcomes not verified.",
        tags: ["Batch Photo Tidy", "Save as PDF", "Photos Stay Local"],
        coverSrc: "/prototype/group-buy-catalog/hero.webp",
        coverSrcSet:
          "/prototype/group-buy-catalog/hero-800.webp 800w, /prototype/group-buy-catalog/hero.webp 1400w",
        coverAlt: "An open product catalog on a desk beside a candle, dried flowers, a mug and a phone",
        href: "/prototype/group-buy-catalog/",
        external: false,
        cta: "Make a sample catalog",
      },
      {
        id: "practical-booking-reminders",
        index: "05",
        category: "Booking × Reminders",
        title: "Booking & Reminder Helper",
        subtitle: "Open slots → draft reminders → save to your calendar",
        description:
          "Try it as a beauty studio, a tutor or a home-measure visit: switch the template and watch the open slots change. Every booking comes with a day-before and a same-day reminder you can copy, plus a calendar file. A demo page that never sends messages; outcomes not verified.",
        tags: ["Open Slots", "Reminder Drafts", "Calendar File"],
        coverSrc: "/prototype/booking-reminders/hero.webp",
        coverSrcSet:
          "/prototype/booking-reminders/hero-800.webp 800w, /prototype/booking-reminders/hero.webp 1400w",
        coverAlt: "An open appointment book on a desk beside a phone with a bell icon, an hourglass, dried flowers and tea",
        href: "/prototype/booking-reminders/",
        external: false,
        cta: "Try a booking",
      },
    ],
  },
};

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
        </div>

        <ul className="mt-7 flex flex-wrap justify-center gap-5 lg:gap-6">
          {c.items.map((item) => {
            const href = item.external ? item.href : withDemoLang(item.href, lang);
            const linkProps = item.external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {};

            return (
              <li key={item.id} className="flex w-full md:w-[calc(50%-0.625rem)] lg:w-[calc(50%-0.75rem)] xl:w-[calc(33.333%-1rem)]">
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
                        loading="eager"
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
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-amber">
                        {item.category}
                      </span>
                      <span className="font-mono text-xs text-moss">{item.index}</span>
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
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold transition-colors hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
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
