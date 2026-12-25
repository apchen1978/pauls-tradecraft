import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

// A light early pointer to the Immersive Collection (Paul 2026-12-07: "many visitors will not scroll through all the business
// first; show early that the immersive part is business, packaged so people can see it"). It reuses the four room covers
// from the Showcase data, so no new pictures are added; the full Showcase stays where it is.
const copy = {
  zh: {
    eyebrow: "AI 藝文特區 · ROOMVERSE",
    headline: "商業，也可以被走進去。",
    body: "我把待過的行業的底層思維，做成工具鏈和展示。ROOMVERSE 四間房是其中一個例子：它來自我做過的家居行業，也展示 AI 人機協作能畫、能作曲，把腦中的想法具象化。這就是 AI+：「+」後面，可以是各行各業、各種不同的能力。看的時候可以想想：換成你的行業，這套思維會長成什麼樣子？",
    open: "走進 ROOMVERSE",
    all: "看完整 AI 藝文特區",
    note: "插畫示意 · 人機協作，非實際販售商品。",
  },
  en: {
    eyebrow: "AI ARTS · ROOMVERSE",
    headline: "Business you can walk into.",
    body: "I turned how I think in the trades I worked in into a toolchain and showcases. The four ROOMVERSE rooms are one example: they come from the home-decor trade, and they also show what human-AI collaboration can paint and compose, making an idea in my head something you can see. That is AI+: whatever comes after the “+” can be any industry, any skill. As you look, ask yourself: in your industry, what would this way of thinking turn into?",
    open: "Step into ROOMVERSE",
    all: "See all of AI Arts",
    note: "Illustrated study · human-AI build; not products for sale.",
  },
};

export default function ImmersiveTeaser() {
  const { lang, t } = useLang();
  const c = copy[lang];
  const rooms = t.showcase.items.find((item) => item.rooms)?.rooms || [];
  return (
    <section id="immersive-teaser" aria-labelledby="immersive-teaser-heading" className="relative scroll-mt-24 border-b border-line bg-bone text-ink">
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-14">
        <p className="eyebrow text-gold">{c.eyebrow}</p>
        <h2 id="immersive-teaser-heading" className="mt-2.5 max-w-3xl text-2xl font-semibold leading-[1.18] tracking-[-0.025em] text-ink md:text-[2.25rem]">{c.headline}</h2>
        <p className="mt-3 max-w-[70ch] text-sm leading-relaxed text-ondark md:text-base">{c.body}</p>
        <ul className="relative mt-6 grid grid-cols-4 gap-3 max-md:-mx-4 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:scroll-px-4 max-md:overflow-x-auto max-md:px-4 max-md:pb-2 max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden">
          {rooms.map((room) => (
            <li key={room.no} className="max-md:w-[58%] max-md:shrink-0 max-md:snap-start">
              <a href={room.href.replace("from=home", `from=brand&lang=${lang}`)} className="group block overflow-hidden rounded-card border border-line bg-card/90 transition-colors hover:border-gold/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
                <div className="aspect-[4/3] overflow-hidden bg-[#070B14]">
                  <img src={room.image} alt={room.imageAlt} width="800" height="600" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" style={{ objectPosition: room.objectPosition }} />
                </div>
                <div className="px-3.5 py-3">
                  <p className="font-mono text-xs font-semibold text-gold">{room.no}</p>
                  <p className="mt-0.5 text-sm font-semibold leading-snug text-ink">{room.name}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a href={`/prototype/roomverse-3d/?from=brand${lang === "en" ? "&lang=en" : ""}`} className="inline-flex items-center gap-2 rounded-field bg-gold px-5 py-3 text-sm font-semibold text-pine transition-colors hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
            {c.open}
            <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
          </a>
          <a href="#showcase" className="link-pill gap-1.5 text-sm font-semibold text-cyan">
            <span>{c.all}</span>
            <ArrowDown size={15} weight="bold" aria-hidden="true" />
          </a>
        </div>
        <p className="mt-3 text-xs text-moss">{c.note}</p>
      </div>
    </section>
  );
}
