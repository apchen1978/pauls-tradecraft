import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { withDemoLang } from "../demoLinks.js";

// Digital Garage, on the page: a sticker wall. Every experiment is a hard-edged card,
// tilted a few degrees, with a highlighter-marked spark. The light-tech toy row
// shows first; three experiments follow on every screen size; the rest, and the
// wide card, sit under one toggle. Palette stays inside the site
// tokens (bone / white / soft, ink borders). The highlighter band and the headline mark use
// the coral "pop" accent; the "featured" and "latest" badges stay gold.
const TILT = ["-rotate-[1.2deg]", "rotate-[0.8deg]", "-rotate-[0.5deg]", "rotate-[1.1deg]", "-rotate-[0.9deg]", "rotate-[0.4deg]"];
const FILL = ["bg-white", "bg-paper", "bg-white", "bg-white", "bg-paper", "bg-white"];
// Each card's one-line spark is marked with a highlighter, and no two strokes are quite alike: the angle, the thickness, the height and the colour change from card to card
// (six marker styles in index.css, #garage .mark-a to .mark-f), picked from the title so a card keeps its own stroke. It should feel like creative thinking caught on paper, a little casual. (Paul, 2026-12-03)
const MARKS = ["mark-a", "mark-b", "mark-c", "mark-d", "mark-e", "mark-f"];
const markFor = (item) => MARKS[[...String(item.title)].reduce((sum, ch) => sum + ch.codePointAt(0), 0) % MARKS.length];
const SHADOW = "shadow-[5px_5px_0_var(--color-ink)] hover:shadow-[8px_10px_0_var(--color-ink)]";

function Card({ item, g, index, titleAs: Title = "h3" }) {
  return (
    <article
      className={`flex w-full flex-col rounded-[1.25rem] border-[2.5px] border-ink p-5 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:rotate-0 md:p-6 ${TILT[index % TILT.length]} ${FILL[index % FILL.length]} ${SHADOW}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p className="rounded-full border-2 border-ink bg-bone px-2.5 py-1 text-xs font-semibold text-ink">{item.tag}</p>
        {item.featured || item.latest ? (
          <div className="flex flex-wrap gap-2">
            {item.featured ? (
              <p className="rounded-full border-2 border-ink bg-gold px-2.5 py-1 text-xs font-semibold text-pine">{g.featuredMark}</p>
            ) : null}
            {item.latest ? (
              <p className="rounded-full border-2 border-ink bg-gold px-2.5 py-1 text-xs font-semibold text-pine">{g.latestMark}</p>
            ) : null}
          </div>
        ) : null}
      </div>
      {item.cover ? (
        <img
          src={`${item.cover}hero-800.webp`}
          srcSet={`${item.cover}hero-800.webp 800w, ${item.cover}hero.webp 1600w`}
          sizes="(min-width: 768px) 40vw, 90vw"
          width="800"
          height="400"
          alt=""
          loading="lazy"
          decoding="async"
          className="mt-4 aspect-[2/1] w-full rounded-xl border-2 border-ink object-cover"
        />
      ) : null}
      {item.image ? (
        // A character picture (Paul 2026-12-07: the cute MG goes on top of its card), shown whole on a warm paper panel.
        <img
          src={item.image.src}
          width={item.image.width}
          height={item.image.height}
          alt={item.image.alt}
          loading="lazy"
          decoding="async"
          className="mt-4 aspect-[4/3] w-full rounded-xl border-2 border-ink bg-[#fbeedf] object-contain p-2"
        />
      ) : null}
      <Title className="mt-5 text-[1.375rem] font-semibold leading-[1.2] tracking-[-0.02em] text-ink md:text-[1.5rem]">{item.title}</Title>
      {item.lens ? (
        <p data-lens className="mt-3 text-sm leading-snug text-moss">
          <span className="mark mark-c box-decoration-clone font-semibold text-ink">{g.lensLabel}</span> {item.lens}
        </p>
      ) : null}
      <p className="mt-4 text-base font-semibold leading-[1.55] text-ink">
        <span className={`mark box-decoration-clone ${markFor(item)}`}>{item.spark}</span>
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
        <p className="mt-4 border-t-2 border-dashed border-ink/25 pt-3 text-xs leading-relaxed text-moss">{item.boundary}</p>
      </div>
    </article>
  );
}

function WideCard({ item, g }) {
  return (
    <article className="flex w-full flex-col rounded-[1.25rem] border-[2.5px] border-ink bg-white p-5 shadow-[5px_5px_0_var(--color-ink)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[8px_10px_0_var(--color-ink)] md:p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="rounded-full border-2 border-ink bg-bone px-2.5 py-1 text-xs font-semibold text-ink">{item.tag}</p>
            {item.latest ? (
              <p className="rounded-full border-2 border-ink bg-gold px-2.5 py-1 text-xs font-semibold text-pine">{g.latestMark}</p>
            ) : null}
          </div>
          <h3 className="mt-5 text-[1.375rem] font-semibold leading-[1.2] tracking-[-0.02em] text-ink md:text-[1.75rem]">{item.title}</h3>
          <p className="mt-4 text-base font-semibold leading-[1.55] text-ink">
            <span className={`mark box-decoration-clone ${markFor(item)}`}>{item.spark}</span>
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
              className="link-pill text-sm font-semibold text-moss transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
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
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-6 md:py-32">
        <p className="inline-block -rotate-2 rounded-2xl bg-ink px-4 py-1.5 text-xs font-semibold tracking-[0.06em] text-bone md:text-sm">{g.eyebrow}</p>
        <h2 id="garage-heading" className="mt-6 max-w-[12ch] text-[2.25rem] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[4rem]">
          <Headline text={g.headline} mark={g.headlineMark} />
        </h2>
        <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-moss md:text-lg">{g.intro}</p>

        {/* Light-tech toys stay in their own group, and that group is the first row. Then three experiments, then the hands-on stories. Everything else, the wide card included, sits under one toggle. */}
        {branches.map((branch) => (
          <div key={branch.id} id={`garage-branch-${branch.id}`} className="mt-10 md:mt-14">
            <h3 className="inline-block -rotate-1 rounded-2xl border-[2.5px] border-ink bg-white px-4 py-1.5 text-sm font-semibold text-ink shadow-[3px_3px_0_var(--color-ink)]">{branch.label}</h3>
            {branch.note ? <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-moss">{branch.note}</p> : null}
            <ol className="mt-6 grid gap-6 md:grid-cols-3 md:gap-7">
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
            <p className="inline-block -rotate-1 rounded-2xl border-[2.5px] border-ink bg-white px-4 py-1.5 text-xs font-semibold tracking-[0.04em] text-ink md:text-sm">{g.storyLabel}</p>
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
            <summary className="inline-flex cursor-pointer list-none items-center gap-3 rounded-full border-[2.5px] border-ink bg-white px-5 py-3 text-sm font-semibold text-ink shadow-[4px_4px_0_var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber [&::-webkit-details-marker]:hidden">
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

// Creative games, shown as its own band right after the Garage: one spotlight card (WordForge, typing that doubles as English practice),
// then the other playable pieces. It reuses the Garage card look and the same paper palette (see #gaming-world in index.css).
export function GamingWorld() {
  const { lang, t } = useLang();
  const g = t.gamingWorld;
  const items = g.items.map((item) => ({ ...item, href: withDemoLang(item.href, lang) }));
  const [lead, ...others] = items;
  return (
    <section id="gaming-world" aria-labelledby="gaming-world-heading" className="scroll-mt-24 overflow-x-clip border-b border-line bg-bone">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-6 md:py-24">
        <p className="inline-block -rotate-2 rounded-2xl bg-ink px-4 py-1.5 text-xs font-semibold tracking-[0.06em] text-bone md:text-sm">{g.eyebrow}</p>
        <h2 id="gaming-world-heading" className="mt-6 max-w-3xl text-[2.25rem] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[3.5rem]">
          <Headline text={g.headline} mark={g.headlineMark} />
        </h2>
        <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-moss md:text-lg">{g.intro}</p>
        <div className="mt-10 md:mt-14">
          <WideCard item={lead} g={g} />
        </div>
        <ol className="mt-8 grid gap-6 md:grid-cols-2 md:gap-7 xl:grid-cols-4">
          {others.map((item, index) => (
            <li key={item.href} className="flex">
              <Card item={item} g={g} index={index + 1} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// Everyday Workshop: small life tools that explain themselves. Cards side by side (two by two on tablets, four across on wide screens), same sticker look and paper palette as the Garage;
// a line at the end invites people who want to build one themselves to get in touch.
export function EverydayWorkshop() {
  const { lang, t } = useLang();
  const g = t.everydayWorkshop;
  const items = g.items.map((item) => ({ ...item, cover: item.href, href: withDemoLang(item.href, lang) }));
  return (
    <section id="everyday-workshop" aria-labelledby="everyday-workshop-heading" className="scroll-mt-24 overflow-x-clip border-b border-line bg-bone">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-6 md:py-24">
        <p className="inline-block -rotate-2 rounded-2xl bg-ink px-4 py-1.5 text-xs font-semibold tracking-[0.06em] text-bone md:text-sm">{g.eyebrow}</p>
        <h2 id="everyday-workshop-heading" className="mt-6 max-w-3xl text-[2.25rem] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[3.5rem]">
          <Headline text={g.headline} mark={g.headlineMark} />
        </h2>
        <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-moss md:text-lg">{g.intro}</p>
        <ol className="mt-10 grid gap-6 md:mt-12 md:grid-cols-2 md:gap-7 xl:grid-cols-4">
          {items.map((item, index) => (
            <li key={item.href} className="flex">
              <Card item={item} g={g} index={index} />
            </li>
          ))}
        </ol>
        <p className="mt-8 text-base font-semibold text-ink md:text-lg">
          {g.ask}{" "}
          <a href={`/?lang=${lang}#contact`} className="link-pill underline decoration-2 underline-offset-4">{g.askLink}</a>
        </p>
      </div>
    </section>
  );
}
