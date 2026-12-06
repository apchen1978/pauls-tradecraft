import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { withDemoLang } from "../demoLinks.js";

const CONTENT = {
  zh: {
    eyebrow: "PRACTICAL BUSINESS WORKS · 實用商業作品",
    headline: "商戶今天就能看懂、明天就能套用的兩套實作",
    lead: "一組是讓客人從第一眼走到詢價的品牌官網；一組是以阿里山茶行為例、把商品資料庫與規則做成可試玩的 AI 自動客服與 Gemini API 上線課。",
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
    ],
  },
  en: {
    eyebrow: "PRACTICAL BUSINESS WORKS",
    headline: "Two Practical Builds Any Shop Can Understand and Adapt",
    lead: "One is a live soft-furnishing brand website that guides visitors to a clean inquiry brief; the other is an Alishan tea house AI concierge with a product database, store guardrails, and a 3-step Gemini API guide.",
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

        <ul className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
          {c.items.map((item) => {
            const href = item.external ? item.href : withDemoLang(item.href, lang);
            const linkProps = item.external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {};

            return (
              <li key={item.id} className="flex">
                <article className="glass-card hairline-gradient group flex w-full flex-col overflow-hidden rounded-card transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_42px_-18px_rgba(56,189,248,0.22)]">
                  <a
                    href={href}
                    {...linkProps}
                    aria-label={`${item.title} — ${item.cta}`}
                    className="relative block aspect-video w-full overflow-hidden border-b border-white/10 bg-[#070B14] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan"
                  >
                    <img
                      src={item.coverSrc}
                      srcSet={item.coverSrcSet}
                      sizes="(max-width: 768px) 94vw, 600px"
                      alt={item.coverAlt}
                      loading="eager"
                      decoding="async"
                      className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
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
