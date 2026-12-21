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

const CREATIVE_IMAGES = [
  ["signal-rift-typing-demo/wordforge", "/images/creative-wordforge.webp?v=2"],
  ["signal-rift-typing-demo/jumpverse", "/images/creative-jumpverse.webp?v=2"],
  ["wastetime", "/images/creative-waste-time.webp?v=2"],
  ["/prototype/code-words/", "/images/creative-code-words.webp?v=3", 600],
  ["one-listen", "/images/creative-one-listen.webp?v=3", 600],
  ["/prototype/rfq-90-seconds/", "/images/creative-rfq-90s.webp?v=3", 600],
  ["/prototype/launch-plan/", "/images/creative-launch-plan.webp?v=3", 600],
  ["/prototype/read-the-numbers/", "/images/creative-read-numbers.webp?v=3", 600],
  ["/prototype/project-buyer/", "/images/creative-project-buyer.webp?v=3", 600],
  ["/prototype/trade-show-samples/", "/images/creative-trade-show.webp?v=3", 600],
  ["/prototype/concession-map/", "/images/creative-concession-map.webp?v=3", 600],
  ["/prototype/handback-sheet/", "/images/creative-handback-sheet.webp?v=3", 600],
  ["/prototype/decision-adversary/", "/images/creative-decision.webp?v=3", 400],
  ["/prototype/three-days-of-quiet/", "/images/creative-quiet-days.webp?v=3", 400],
  ["/prototype/four-pitches/", "/images/creative-four-pitches.webp?v=3", 600],
  ["/prototype/bring-paul-into-room/", "/images/creative-bring-paul.webp?v=3", 600],
  ["ai-trade-deal-desk-demo", "/images/creative-trade-deal-desk.webp?v=3", 600],
  ["/prototype/second-source-light-lesson/", "/images/creative-second-source.webp?v=3", 600],
  ["/prototype/the-witness-tag/", "/images/creative-witness-tag.webp?v=3", 600],
  ["/prototype/worth-reading/", "/images/creative-worth-reading.webp?v=3", 600],
  ["the-sample", "/images/creative-the-sample.webp?v=3", 600],
  ["coincidence-detector", "/images/creative-coincidence.webp?v=3", 600],
  ["/prototype/one-container-12-steps/", "/images/creative-12-steps.webp?v=3", 600],
  ["quiet-window", "/images/creative-quiet-window.webp?v=3", 600],
  ["the-box", "/images/creative-the-box.webp?v=3", 600],
  ["/prototype/same-factory-different-buyer/", "/images/creative-same-factory.webp?v=3", 600],
  ["/prototype/garage-opportunity-reframing-002/", "/images/creative-reframing.webp?v=3", 600],
  ["/prototype/factory-secret-menu/", "/images/creative-factory-menu.webp?v=3", 600],
  ["/prototype/one-send/", "/images/creative-one-send.webp?v=3", 400],
];

function resolveCardImage(item) {
  if (item.image) return { fit: "contain", ...item.image };
  if (item.cover) return null;
  const hit = CREATIVE_IMAGES.find(([needle]) => item.href?.includes(needle));
  if (!hit) return null;
  const [, src, height] = hit;
  return {
    src,
    width: height ? 800 : 640,
    height: height ?? 480,
    alt: "",
    fit: height === 400 ? "wide" : height ? "art" : "contain",
  };
}

// Card anchors are stable across translations and product reordering.
function returnId(item) {
  if (!item.href?.startsWith("/")) return undefined;
  const slug = item.href.split("?")[0].split("/").filter(Boolean).at(-1);
  return item.cover ? `workshop-${slug}` : `garage-${slug.replace(/^garage-/, "")}`;
}

function Card({ item, g, index, titleAs: Title = "h3" }) {
  const cardImage = resolveCardImage(item);
  return (
    <article
      id={returnId(item)}
      className={`scroll-mt-24 flex w-full flex-col rounded-[1.25rem] border-[2.5px] border-ink p-5 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:rotate-0 md:p-6 ${TILT[index % TILT.length]} ${FILL[index % FILL.length]} ${SHADOW}`}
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
      {cardImage ? (
        // Keep the original game stickers inset and show the painted covers edge to edge.
        <img
          src={cardImage.src}
          width={cardImage.width}
          height={cardImage.height}
          alt={cardImage.alt}
          loading="lazy"
          decoding="async"
          className={cardImage.fit === "portrait" ? "mt-4 aspect-square w-full rounded-xl border-2 border-ink object-contain" : `mt-4 w-full rounded-xl border-2 border-ink bg-[#fbeedf] ${cardImage.fit === "wide" ? "aspect-[2/1] object-cover" : cardImage.fit === "art" ? "aspect-[4/3] object-cover" : "aspect-[4/3] object-contain p-1.5"}`}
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
  const wideImage = resolveCardImage(item);
  return (
    <article id={returnId(item)} className="scroll-mt-24 flex w-full flex-col rounded-[1.25rem] border-[2.5px] border-ink bg-white p-5 shadow-[5px_5px_0_var(--color-ink)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[8px_10px_0_var(--color-ink)] md:p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        {wideImage ? (
          <img
            src={wideImage.src}
            width={wideImage.width}
            height={wideImage.height}
            alt={wideImage.alt}
            loading="lazy"
            decoding="async"
            className="aspect-[2/1] w-full shrink-0 rounded-xl border-2 border-ink object-cover md:w-[34%]"
          />
        ) : null}
        <div className="min-w-0 max-w-2xl flex-1">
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

        {/* Light-tech toys stay in their own group, and that group is the first row: the four games (MG, Waste Time, WordForge, then Jumpverse) come first, then the rest. Then three experiments, then the hands-on stories. Everything else, the wide card included, sits under one toggle. */}
        {branches.map((branch) => (
          <div key={branch.id} id={`garage-branch-${branch.id}`} className="mt-10 md:mt-14">
            <h3 className="inline-block -rotate-1 rounded-2xl border-[2.5px] border-ink bg-white px-4 py-1.5 text-sm font-semibold text-ink shadow-[3px_3px_0_var(--color-ink)]">{branch.label}</h3>
            {branch.note ? <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-moss">{branch.note}</p> : null}
            {/* Paul 2026-12-17 / 12-19: on phones the compact MG card is the MG entry of this row (the big MG card below is hidden there), so MG shows once, under its label. */}
            {branch.id === "light-tech" ? <MgSpotlight lang={lang} /> : null}
            <ol className="mt-6 grid gap-6 md:grid-cols-3 md:gap-7">
              {branch.items.map((item, index) => (
                <li key={item.href} className={`flex${branch.id === "light-tech" && item.href.startsWith("/mg-mini-demo/") ? " max-md:hidden" : ""}`}>
                  <Card item={item} g={g} index={index} titleAs="h4" />
                </li>
              ))}
            </ol>
            {branch.id === "light-tech" ? (
              <a href="#gaming-world" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-ink underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
                {lang === "en" ? "Open Lyrics Generator 3.0" : "進入歌詞創作工作室 3.0"}
              </a>
            ) : null}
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

// Paul 2026-12-16: on phones the shelf tag 「桌寵 MG」 is hidden, so the games area opens with a big MG card instead.
// Paul 2026-12-17: the playable games now live in the Garage's light-tech row, so this promo sits there, at the start of the games.
// Desktop keeps the tag and the Garage card; this one is phone and small-tablet only.
function MgSpotlight({ lang }) {
  const en = lang === "en";
  return (
    <a
      id="mg-spotlight"
      href={en ? "/mg-mini-demo/?lang=en" : "/mg-mini-demo/"}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-8 scroll-mt-24 flex items-center gap-4 rounded-[1.25rem] border-[2.5px] border-ink bg-[#fbeedf] p-4 text-ink shadow-[5px_5px_0_var(--color-ink)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[8px_10px_0_var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink md:hidden"
    >
      <img src="/images/mg-harbour-320.webp" alt="" width="320" height="320" loading="lazy" decoding="async" className="size-28 shrink-0 rounded-xl border-2 border-ink bg-[#f8e8d3] object-contain" />
      <span className="min-w-0 flex-1">
        <span className="inline-block -rotate-2 rounded-full border-2 border-ink bg-gold px-2.5 py-0.5 text-xs font-semibold text-pine">{en ? "Desk pet · MG" : "桌寵 MG"}</span>
        <span className="mt-2 block text-[1.375rem] font-semibold leading-tight tracking-[-0.02em]">{en ? "Play with MG" : "和 MG 玩一下"}</span>
        <span className="mt-1 block text-sm leading-snug text-moss">{en ? "Dress-up, a 15-second fish game, a small surprise every day." : "換裝、15 秒接小魚乾，每天一個小驚喜。"}</span>
        <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4">{en ? "Open MG" : "開始玩"} <ArrowUpRight size={14} aria-hidden="true" /></span>
      </span>
    </a>
  );
}

// Keep the legacy anchor for return links from the lyrics studio.
export function GamingWorld() {
  const { lang, t } = useLang();
  const g = t.gamingWorld;
  // Thumbnails only (no game links here, by design): the four light-tech games, in the order of the Garage row.
  const toyThumbs = (t.garage.items || [])
    .filter((item) => item.branch === "light-tech")
    .slice(0, 4)
    .map((item) => resolveCardImage(item))
    .filter(Boolean);
  const url = "https://apchen1978.github.io/ai-lyrics-generator-demo/";
  return (
    <section id="gaming-world" aria-labelledby="gaming-world-heading" className="scroll-mt-24 border-b border-line bg-[#091722] px-4 py-6 md:px-6">
      <article className="mx-auto max-w-6xl">
        <a href={lang === "en" ? url + "?lang=en" : url} target="_blank" rel="noopener noreferrer"
          className="group grid overflow-hidden rounded-2xl border border-amber/30 bg-[linear-gradient(120deg,#243750,#101e31_62%,#27232a)] transition-colors hover:border-amber/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber md:grid-cols-[38%_1fr]">
          <img src="/images/creative-lyrics.webp?v=4" alt="" width="800" height="400" loading="lazy" decoding="async"
            className="aspect-[2/1] h-full w-full object-cover" />
          <div className="flex flex-col justify-center gap-4 p-5 lg:flex-row lg:items-center lg:gap-7 lg:p-7">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold tracking-wide text-gold">{g.title}</p>
              <h2 id="gaming-world-heading" className="mt-2 text-balance font-serif text-2xl leading-tight text-bone lg:text-[1.85rem]">{g.spark}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#d1dbe6] md:text-base">{g.note}</p>
              <p className="mt-3 text-xs leading-relaxed text-[#afbecf]">{g.boundary}</p>
            </div>
            <span className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-lg border border-amber/40 px-4 text-sm font-semibold text-gold group-hover:bg-amber/10 lg:self-center">
              {g.cta} <ArrowUpRight size={16} aria-hidden />
            </span>
          </div>
        </a>
      </article>
      <div className="mx-auto max-w-6xl">
        <a href="#garage-branch-light-tech" className="games-strip mt-3 flex min-h-11 max-w-full flex-wrap overflow-hidden items-center gap-x-4 gap-y-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-[#c3d3df] transition-colors hover:border-amber/40 hover:text-gold focus-visible:outline focus-visible:outline-amber">
          <span className="flex shrink-0 -space-x-2" aria-hidden="true">
            {toyThumbs.map((img, index) => (
              <img key={index} src={img.src} alt="" width="64" height="48" loading="lazy" decoding="async" className="h-10 w-12 rounded-lg border-2 border-[#091722] bg-[#f8e8d3] object-cover" />
            ))}
          </span>
          <span className="min-w-0 flex-1">
            {lang === "en" ? "More to play · MG, Waste Time, WordForge and Jumpverse ↓" : "更多輕科技玩具 · MG、《浪費時間》、WordForge 和 Jumpverse ↓"}
          </span>
        </a>
      </div>
    </section>
  );
}

// Everyday Workshop: small life tools that explain themselves. Cards side by side (two by two on tablets, four across on wide screens), same sticker look and paper palette as the Garage;
// (the closing "want to build one yourself?" line was removed at Paul's request, 2026-12-08).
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
      </div>
    </section>
  );
}
