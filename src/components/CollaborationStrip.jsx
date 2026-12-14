import { useState } from "react";
import { ArrowUpRight, Play } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

// Human × AI collaboration strip (Paul 2026-12-07, replaces the old three-pillar "Built With AI" block).
// Every role line is taken from AI Lab chapter 04 ("How I build this site with a team of AI agents", public/ai-lab/content.js c4);
// do not write a second description of the roles here. On phones the seven cards form one sideways row; the row is its own
// positioning context so nothing inside it can widen the page.
// Tapping a card moves the gold frame to it (Paul 2026-12-08: more of a feeling that you are choosing who to look at); Paul's card starts selected.
export default function CollaborationStrip() {
  const { lang, t } = useLang();
  const s = t.collabStrip;
  const [picked, setPicked] = useState("Paul");
  const pick = (name, el) => {
    setPicked(name);
    // in the sideways row on phones, bring the chosen card fully into view
    if (el && window.matchMedia("(max-width: 1023px)").matches) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: calm ? "auto" : "smooth", inline: "center", block: "nearest" });
    }
  };
  return (
    <section id="human-ai-model" aria-labelledby="human-ai-model-heading" className="relative scroll-mt-24 border-b border-line bg-bone text-ink">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-16">
        <p className="eyebrow text-cyan">{s.eyebrow}</p>
        <h2 id="human-ai-model-heading" className="mt-3 max-w-3xl text-2xl font-semibold leading-[1.18] tracking-[-0.025em] text-ink md:text-[2.25rem]">
          {s.headline}
        </h2>
        <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-ondark md:text-base">{s.lead}</p>
        <ol className="relative mt-8 grid grid-cols-12 gap-3 max-lg:-mx-4 max-lg:flex max-lg:snap-x max-lg:snap-mandatory max-lg:scroll-px-4 max-lg:overflow-x-auto max-lg:px-4 max-lg:pb-2 max-lg:[scrollbar-width:none] max-lg:[&::-webkit-scrollbar]:hidden">
          {s.members.map((m, index) => {
            const on = picked === m.name;
            return (
              <li key={m.name} className={`flex max-lg:w-[68%] max-lg:shrink-0 max-lg:snap-start sm:max-lg:w-[40%] ${index < 3 ? "lg:col-span-4" : "lg:col-span-3"}`}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={(e) => pick(m.name, e.currentTarget.parentElement)}
                  className={`flex w-full flex-col rounded-card border p-4 text-left transition-[border-color,background-color,transform,box-shadow] duration-200 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${on ? "border-amber/70 bg-amber/10 shadow-[0_0_0_1px_rgba(245,158,11,0.35)] lg:-translate-y-0.5" : "border-line bg-card/90 hover:border-amber/40"}`}
                >
                  <span className={`font-mono text-sm font-semibold tracking-[0.04em] ${on ? "text-gold" : "text-cyan"}`}>{m.name}</span>
                  {m.full ? <span className="mt-0.5 text-xs text-moss">{m.full}</span> : null}
                  {m.position ? <span className="mt-0.5 text-xs font-semibold text-gold">{m.position}</span> : null}
                  <span className="mt-3 text-sm leading-relaxed text-ondark">{m.role}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-6 flex flex-col gap-4 rounded-field border border-line bg-paper/50 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-xs leading-relaxed text-moss">{s.boundary}</p>
          <div className="flex shrink-0 flex-wrap gap-3">
            <a href={`/prototype/collab-story/?from=home&lang=${lang}`} className="inline-flex items-center gap-2 rounded-field bg-gold px-5 py-2.5 text-sm font-semibold text-pine transition-colors hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
              <Play size={15} weight="fill" aria-hidden="true" />
              <span>{s.ctaStory}</span>
            </a>
            <a href={`/ai-lab/?lang=${lang}#c4`} className="link-pill gap-1.5 text-sm font-semibold text-cyan">
              <span>{s.ctaTeam}</span>
              <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
            </a>
            <a href={`/ai-lab/how-made/?lang=${lang}`} className="link-pill gap-1.5 text-sm font-semibold text-cyan">
              <span>{s.ctaHowMade}</span>
              <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
