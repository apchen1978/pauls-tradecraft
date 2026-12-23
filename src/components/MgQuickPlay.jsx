import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

const PET_URL = "/mg-mini-demo/";

export default function MgQuickPlay({ titleAs: Title = "h2" } = {}) {
  const { lang, t } = useLang();
  const en = lang === "en";
  const mg = t.garage.items.find(item => item.href.startsWith(PET_URL));
  // Keep both historical return destinations on the single visible featured card.
  return (
    <section id="mg-quick-play" className="scroll-mt-24" aria-labelledby="mg-feature-heading">
      <article id="garage-mg-mini-demo" className="h-full scroll-mt-24">
        <a
          id="mg-spotlight"
          href={en ? PET_URL + "?lang=en" : PET_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="more-feature-card group flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-amber/30 bg-[linear-gradient(120deg,#342b24,#172429)] transition-colors hover:border-amber/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber"
        >
          <div className="aspect-[2/1] overflow-hidden bg-[#302820]">
            <img
              src="/images/mg-harbour-320.webp"
              srcSet="/images/mg-harbour-320.webp 320w, /images/mg-harbour-800.webp 800w"
              sizes="(min-width: 768px) 46vw, 92vw"
              alt=""
              width="800"
              height="800"
              decoding="async"
              loading="lazy"
              className="h-full w-full object-cover object-[center_40%]"
            />
          </div>
          <div className="flex flex-1 flex-col gap-3 p-5 md:p-6">
            <p className="text-sm font-semibold tracking-wide text-gold">{en ? "Take a break · MG" : "放鬆一下 · 桌寵 MG"}</p>
            <Title id="mg-feature-heading" className="text-balance font-serif text-2xl leading-tight text-bone">{en ? "Meet MG, the desk pet" : "來跟桌寵 MG 一起玩"}</Title>
            <p className="text-sm leading-relaxed text-[#d1dbe6] md:text-base">{en ? "Dress up MG, catch fish in 15 seconds and discover a little surprise each day." : "替 MG 換裝，挑戰 15 秒接小魚乾，每天還有一個小驚喜。"} {mg.note}</p>
            <p className="text-xs leading-relaxed text-[#afbecf]">{mg.boundary}</p>
            <span className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 rounded-lg border border-amber/40 px-4 text-sm font-semibold text-gold group-hover:bg-amber/10">
              {mg.cta} <ArrowUpRight size={16} aria-hidden />
            </span>
          </div>
        </a>
      </article>
    </section>
  );
}
