import { ArrowUpRight, Play } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

// The four 35-second animated stories (public/prototype/*-story/). Their links used to sit inside the closed
// "AI Lab" and "One deal" folds, so most visitors never saw them (Paul 2026-12-14). This band keeps them in the
// open path: poster, a looping drift and sheen, a pulsing play badge, and one link per story.
const STORIES = [
  {
    id: "collab-story",
    poster: "/prototype/collab-story/og.jpg",
    zh: { tag: "01 · 人與 AI 怎麼分工", title: "一個人想得到，一群人做得更好", body: "我和 CC、ChatGPT 腦力激盪，按任務分工、交叉覆核，最後由我決定是否上線。" },
    en: { tag: "01 · How human and AI split the work", title: "One person can imagine it. A team does it better.", body: "I brainstorm with CC and ChatGPT, assign the work and arrange a cross-check. I decide when to publish." },
  },
  {
    id: "ai-learning-story",
    poster: "/prototype/ai-learning-story/og.jpg",
    zh: { tag: "02 · 怎麼開始學 AI", title: "從一件事開始學會 AI", body: "先挑一件最煩的小事；問「做錯了能不能復原」；只給剛好夠用的權限。" },
    en: { tag: "02 · How to start learning AI", title: "Start with one chore, not all of AI", body: "Pick the one messy chore; ask whether a mistake can be undone; grant only the access that is needed." },
  },
  {
    id: "one-deal-story",
    poster: "/prototype/one-deal-story/og.jpg",
    zh: { tag: "03 · 一筆生意走一遍", title: "一筆生意：開發 → 承諾 → 利潤", body: "12 個示範候選只有 4 個值得先談；一筆示範訂單在承諾閘門先被擋下，補齊確認才進入人工審核。" },
    en: { tag: "03 · One deal, start to finish", title: "One deal: develop → commit → profit", body: "Of 12 example prospects only 4 deserve sales time now; an example order is held at the commitment gate until it is confirmed." },
  },
  {
    id: "supplier-story",
    poster: "/prototype/supplier-story/og.jpg",
    zh: { tag: "04 · 報價最低，能當主力嗎", title: "供應商評級台：價格只是起點", body: "三家示範工廠，報價最低的新廠只看分數排第一；先判門檻、補上證據，名次才算數。" },
    en: { tag: "04 · Cheapest quote, main supplier?", title: "Supplier Scorecard: price is only the start", body: "Three example factories: the cheapest new plant tops a score-only ranking. Gates first, then evidence, and only then does the rank count." },
  },
];

// One playable piece sits with the stories: it is a negotiation you play, not a 35-second film.
const PLAYABLE = {
  id: "before-sailing",
  poster: "/prototype/before-sailing/harbor-800.webp",
  zh: { tag: "05 · 可以玩的一支", title: "離港之前：六點前，你先打給誰？", body: "不是看，是你來談。只夠打兩通電話，再回一張採購單，看付款起算日怎麼改變你要墊的錢。", badge: "可玩", cta: "開始談判" },
  en: { tag: "05 · The one you play", title: "Before Sailing: who do you call first?", body: "Not a film: you negotiate. Two calls, one purchase order, and a clause that changes how much cash you tie up.", badge: "PLAY", cta: "Start negotiating" },
};

const COPY = {
  zh: { eyebrow: "動畫故事 · ANIMATED STORIES", headline: "四個 35 秒，再加一場可以玩的談判。", intro: "不用讀說明，直接看它播。每一支都可以暫停、跳場景，音樂預設是關的。", play: "播放 · 35 秒", note: "示範資料，成效未驗證。" },
  en: { eyebrow: "ANIMATED STORIES", headline: "Four 35-second stories, plus one negotiation you can play.", intro: "No reading required: just watch. Each one can be paused or skipped by scene, and the music is off by default.", play: "Play · 35 s", note: "Example data; outcomes not verified." },
};

export default function AnimatedStories() {
  const { lang } = useLang();
  const c = COPY[lang] ?? COPY.zh;
  return (
    <section id="animated-stories" aria-labelledby="animated-stories-heading" className="relative scroll-mt-24 border-b border-line bg-bone">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
        <p className="eyebrow">{c.eyebrow}</p>
        <h2 id="animated-stories-heading" className="mt-3 max-w-3xl text-[1.6rem] font-semibold leading-[1.2] tracking-[-0.02em] text-bone md:text-[2.25rem]">{c.headline}</h2>
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-ondark md:text-base">{c.intro}</p>
        <ul className="mt-5 grid gap-3 md:mt-7 md:grid-cols-2 md:gap-6 xl:grid-cols-4">
          {STORIES.map((story) => {
            const s = story[lang] ?? story.zh;
            return (
              <li key={story.id} className="flex">
                <article className="story-card glass-card hairline-gradient group relative flex w-full flex-col overflow-hidden rounded-card max-md:grid max-md:grid-cols-[31%_1fr] max-md:gap-x-3 max-md:gap-y-1 max-md:p-3">
                  <a
                    href={`/prototype/${story.id}/?from=home&lang=${lang}`}
                    aria-label={`${s.title} — ${c.play}`}
                    className="story-card__poster relative block overflow-hidden max-md:row-span-2 max-md:aspect-auto! max-md:w-full max-md:min-w-0 max-md:min-h-20 max-md:rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan"
                  >
                    <img src={story.poster} width="1200" height="630" alt="" loading="lazy" decoding="async" className="story-card__img max-md:absolute max-md:inset-0 block h-full w-full object-cover" />
                    <span aria-hidden="true" className="story-card__sheen" />
                    <span aria-hidden="true" className="story-card__play">
                      <span className="story-card__ring" />
                      <Play size={20} weight="fill" />
                    </span>
                    <span className="story-card__time max-md:hidden">35 s</span>
                  </a>
                  <div className="flex flex-1 flex-col p-4 max-md:contents md:p-5">
                    <p className="font-mono text-xs font-semibold text-amber max-md:self-end">{s.tag}</p>
                    <h3 className="mt-2 text-lg font-semibold leading-snug tracking-[-0.02em] text-bone max-md:mt-0 max-md:text-base md:text-xl">{s.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ondark max-md:col-span-2 max-md:mt-1 max-md:leading-snug">{s.body}</p>
                    <a href={`/prototype/${story.id}/?from=home&lang=${lang}`} className="tap-target mt-4 inline-flex max-md:hidden items-center gap-1.5 self-start text-sm font-semibold text-gold transition-colors hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan">
                      <span>{c.play}</span>
                      <ArrowUpRight size={16} weight="bold" aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </div>
                </article>
              </li>
            );
          })}
          {(() => {
            const p = PLAYABLE[lang] ?? PLAYABLE.zh;
            const href = `/prototype/${PLAYABLE.id}/?lang=${lang}`;
            return (
              <li className="flex md:col-span-2 xl:col-span-4">
                <article data-playable className="story-card glass-card hairline-gradient group relative w-full overflow-hidden rounded-card max-md:grid max-md:grid-cols-[31%_1fr] max-md:gap-x-3 max-md:gap-y-1 max-md:p-3 md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                  <a href={href} aria-label={`${p.title} — ${p.cta}`} className="story-card__poster relative block overflow-hidden max-md:row-span-2 max-md:aspect-auto! max-md:min-h-20 max-md:rounded-lg md:aspect-auto! md:min-h-48 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan">
                    <img src={PLAYABLE.poster} width="800" height="400" alt="" loading="lazy" decoding="async" className="story-card__img absolute inset-0 block h-full w-full object-cover" />
                    <span aria-hidden="true" className="story-card__sheen" />
                    <span aria-hidden="true" className="story-card__play"><span className="story-card__ring" /><Play size={20} weight="fill" /></span>
                    <span className="story-card__time max-md:hidden">{p.badge}</span>
                  </a>
                  <div className="flex flex-col justify-center p-4 max-md:contents md:p-6">
                    <p className="font-mono text-xs font-semibold text-amber max-md:self-end">{p.tag}</p>
                    <h3 className="mt-2 text-lg font-semibold leading-snug tracking-[-0.02em] text-bone max-md:mt-0 max-md:text-base md:text-2xl">{p.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ondark max-md:col-span-2 max-md:mt-1 max-md:leading-snug md:max-w-[52ch]">{p.body}</p>
                    <a href={href} className="tap-target mt-4 inline-flex max-md:hidden items-center gap-1.5 self-start text-sm font-semibold text-gold transition-colors hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan">
                      <span>{p.cta}</span>
                      <ArrowUpRight size={16} weight="bold" aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </div>
                </article>
              </li>
            );
          })()}
        </ul>
        <p className="mt-5 text-xs text-ondark-meta">{c.note}</p>
      </div>
    </section>
  );
}
