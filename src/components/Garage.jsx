import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { withDemoLang } from "../demoLinks.js";

// Digital Garage, on the page: a sticker wall. Every experiment is a hard-edged card,
// tilted a few degrees, with a highlighter-marked spark. The light-tech toy row
// shows first; three experiments follow on every screen size; the rest, and the
// wide card, sit under one toggle. Palette stays inside the site
// tokens (bone / white / soft, ink borders). The highlighter band and the headline mark use
// the coral "pop" accent; the "featured" and "latest" badges stay gold.
const TILT = ["", "", ""];
const FILL = ["glass-card hairline-gradient", "glass-card hairline-gradient", "glass-card hairline-gradient"];
const SHADOW = "hover:-translate-y-1 hover:shadow-[0_20px_44px_-18px_rgba(56,189,248,0.22)]";

function Card({ item, g, index, titleAs: Title = "h3" }) {
  return (
    <article
      className={`flex w-full flex-col rounded-card p-5 transition-all duration-300 md:p-6 ${TILT[index % 3]} ${FILL[index % 3]} ${SHADOW}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p className="rounded-pill border border-white/15 bg-white/[0.05] px-2.5 py-1 font-mono text-xs font-semibold text-cyan">{item.tag}</p>
        {item.featured || item.latest ? (
          <div className="flex flex-wrap gap-2">
            {item.featured ? (
              <p className="rounded-pill border border-amber/40 bg-amber/15 px-2.5 py-1 font-mono text-xs font-semibold text-gold">{g.featuredMark}</p>
            ) : null}
            {item.latest ? (
              <p className="rounded-pill border border-amber/40 bg-amber/15 px-2.5 py-1 font-mono text-xs font-semibold text-gold">{g.latestMark}</p>
            ) : null}
          </div>
        ) : null}
      </div>
      <Title className="mt-5 text-[1.375rem] font-semibold leading-[1.2] tracking-[-0.02em] text-ink md:text-[1.5rem]">{item.title}</Title>
      <p className="mt-4 text-base font-semibold leading-[1.55] text-ink">
        <span className="border-b-2 border-cyan/50 pb-0.5">{item.spark}</span>
      </p>
      <p className="mt-4 hidden text-base leading-relaxed text-moss md:block">{item.note}</p>
      <div className="mt-auto pt-6">
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-bone transition-[filter] hover:brightness-125 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          <span>{item.cta}</span>
          <ArrowUpRight size={16} weight="bold" aria-hidden="true" className="shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
        <p className="mt-4 border-t border-dashed border-white/15 pt-3 text-xs leading-relaxed text-moss">{item.boundary}</p>
      </div>
    </article>
  );
}

function WideCard({ item, g }) {
  return (
    <article className="glass-card hairline-gradient flex w-full flex-col rounded-card p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_-18px_rgba(56,189,248,0.22)] md:p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="rounded-pill border border-white/15 bg-white/[0.05] px-2.5 py-1 font-mono text-xs font-semibold text-cyan">{item.tag}</p>
            {item.latest ? (
              <p className="rounded-pill border border-amber/40 bg-amber/15 px-2.5 py-1 font-mono text-xs font-semibold text-gold">{g.latestMark}</p>
            ) : null}
          </div>
          <h3 className="mt-5 text-[1.375rem] font-semibold leading-[1.2] tracking-[-0.02em] text-ink md:text-[1.75rem]">{item.title}</h3>
          <p className="mt-4 text-base font-semibold leading-[1.55] text-ink">
            <span className="border-b-2 border-cyan/50 pb-0.5">{item.spark}</span>
          </p>
          <p className="mt-4 text-base leading-relaxed text-moss">{item.note}</p>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-3 self-start md:items-end md:self-end">
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-bone transition-[filter] hover:brightness-125 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <span>{item.cta}</span>
            <ArrowUpRight size={16} weight="bold" aria-hidden="true" className="shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
          {item.caseHref ? (
            <a
              href={item.caseHref}
              className="text-sm font-semibold text-moss underline decoration-ink/30 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              {item.caseLabel}
            </a>
          ) : null}
        </div>
      </div>
      <p className="mt-6 border-t-2 border-dashed border-ink/25 pt-3 text-xs leading-relaxed text-moss">{item.boundary}</p>
    </article>
  );
}

function Headline({ text, mark }) {
  const at = mark ? text.indexOf(mark) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="whitespace-nowrap rounded-[0.18em] bg-pop px-[0.12em] text-pine">{mark}</mark>
      {text.slice(at + mark.length)}
    </>
  );
}

export default function Garage() {
  const { lang, t } = useLang();
  const g = t.garage;
  const items = g.items.map((item) => ({ ...item, href: withDemoLang(item.href, lang) }));
  const regular = items.filter((item) => !item.wide && !item.branch);
  const wideItem = items.find((item) => item.wide && !item.branch);
  const branches = (g.branches || [])
    .map((branch) => ({ ...branch, items: items.filter((item) => item.branch === branch.id) }))
    .filter((branch) => branch.items.length);
  const storyItems = regular.filter((item) => item.story);
  const others = regular.filter((item) => !item.story);
  const firstThree = others.slice(0, 3);
  const rest = others.slice(3);

  return (
    <section id="garage" aria-labelledby="garage-heading" className="scroll-mt-24 overflow-x-clip border-b border-line bg-bone">
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-6 md:py-20">
        <p className="inline-block rounded-pill border border-cyan/40 bg-cyan/15 px-4 py-1.5 font-mono text-xs font-semibold tracking-[0.06em] text-cyan md:text-sm">{g.eyebrow}</p>
        <h2 id="garage-heading" className="headline-metallic mt-4 max-w-[14ch] text-[2rem] font-semibold leading-[1.12] tracking-[-0.03em] md:text-[3.25rem]">
          <Headline text={g.headline} mark={g.headlineMark} />
        </h2>
        <p className="mt-3.5 max-w-[60ch] text-base leading-relaxed text-ondark">{g.intro}</p>

        {/* Light-tech toys stay in their own group, and that group is the first row. Then three experiments, then the hands-on stories. Everything else, the wide card included, sits under one toggle. */}
        {branches.map((branch) => (
          <div key={branch.id} id={`garage-branch-${branch.id}`} className="mt-8 md:mt-10">
            <h3 className="inline-block rounded-pill border border-white/15 bg-white/[0.05] px-4 py-1.5 font-mono text-sm font-semibold text-ink">{branch.label}</h3>
            {branch.note ? <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-ondark md:text-base">{branch.note}</p> : null}
            <ol className="mt-5 grid gap-5 md:grid-cols-3">
              {branch.items.map((item, index) => (
                <li key={item.href} className="flex">
                  <Card item={item} g={g} index={index} titleAs="h4" />
                </li>
              ))}
            </ol>
          </div>
        ))}
        <ol className="mt-10 grid gap-6 md:mt-14 md:grid-cols-3 md:gap-7">
          {firstThree.map((item, index) => (
            <li key={item.href} className="flex">
              <Card item={item} g={g} index={index} />
            </li>
          ))}
        </ol>
        {storyItems.length ? (
          <div className="mt-14 md:mt-20">
            <p className="inline-block rounded-pill border border-white/15 bg-white/[0.05] px-4 py-1.5 font-mono text-xs font-semibold tracking-[0.04em] text-ink md:text-sm">{g.storyLabel}</p>
            <ol className="mt-6 grid gap-6 md:mt-8 md:grid-cols-2 md:gap-7 xl:grid-cols-4">
              {storyItems.map((item, index) => (
                <li key={item.href} className="flex">
                  <Card item={item} g={g} index={index + 3} />
                </li>
              ))}
            </ol>
          </div>
        ) : null}
        {rest.length || wideItem ? (
          <details id="garage-more" className="group/more mt-6">
            <summary className="inline-flex cursor-pointer list-none items-center gap-3 rounded-full border border-cyan/40 bg-cyan/10 px-5 py-3 text-sm font-semibold text-cyan backdrop-blur-md transition-colors hover:bg-cyan/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan [&::-webkit-details-marker]:hidden">
              <span>{g.moreLabel}</span>
              <span aria-hidden="true" className="text-lg leading-none transition-transform duration-200 group-open/more:rotate-45">+</span>
            </summary>
            <ol className="mt-6 grid gap-6 md:mt-8 md:grid-cols-3 md:gap-7">
              {rest.map((item, index) => (
                <li key={item.href} className="flex">
                  <Card item={item} g={g} index={index + 3} />
                </li>
              ))}
              {wideItem ? (
                <li key={wideItem.href} className="flex md:col-span-3">
                  <WideCard item={wideItem} g={g} />
                </li>
              ) : null}
            </ol>
          </details>
        ) : null}
      </div>
    </section>
  );
}
