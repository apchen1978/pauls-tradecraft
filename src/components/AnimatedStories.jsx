import { ArrowUpRight, Play } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

// The three 35-second animated stories (public/prototype/*-story/). Their links used to sit inside the closed
// "AI Lab" and "One deal" folds, so most visitors never saw them (Paul 2026-12-14). This band keeps them in the
// open path: poster, a looping drift and sheen, a pulsing play badge, and one link per story.
const STORIES = [
  {
    id: "collab-story",
    poster: "/prototype/collab-story/og.jpg",
    zh: { tag: "01 · 人與 AI 怎麼分工", title: "一個人想得到，一群人做得更好", body: "先和 AI 腦力激盪，再分工、互相覆核；沒有我看過、說可以，就不會上線。" },
    en: { tag: "01 · How human and AI split the work", title: "One person can imagine it. A team does it better.", body: "Brainstorm with AI first, then split the work and cross-check it; nothing goes live until I have looked and said yes." },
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
];

const COPY = {
  zh: { eyebrow: "動畫故事 · ANIMATED STORIES", headline: "三個 35 秒，看人與 AI 怎麼一起做事。", intro: "不用讀說明，直接看它播。每一支都可以暫停、跳場景，音樂預設是關的。", play: "播放 · 35 秒", note: "示範資料，成效未驗證。" },
  en: { eyebrow: "ANIMATED STORIES", headline: "Three 35-second stories of how people and AI work together.", intro: "No reading required: just watch. Each one can be paused or skipped by scene, and the music is off by default.", play: "Play · 35 s", note: "Example data; outcomes not verified." },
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
        <ul className="mt-7 grid gap-5 md:grid-cols-3 md:gap-6">
          {STORIES.map((story) => {
            const s = story[lang] ?? story.zh;
            return (
              <li key={story.id} className="flex">
                <article className="story-card glass-card hairline-gradient group relative flex w-full flex-col overflow-hidden rounded-card">
                  <a
                    href={`/prototype/${story.id}/?from=home&lang=${lang}`}
                    aria-label={`${s.title} — ${c.play}`}
                    className="story-card__poster relative block overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan"
                  >
                    <img src={story.poster} width="1200" height="630" alt="" loading="lazy" decoding="async" className="story-card__img block h-full w-full object-cover" />
                    <span aria-hidden="true" className="story-card__sheen" />
                    <span aria-hidden="true" className="story-card__play">
                      <span className="story-card__ring" />
                      <Play size={20} weight="fill" />
                    </span>
                    <span className="story-card__time">35 s</span>
                  </a>
                  <div className="flex flex-1 flex-col p-4 md:p-5">
                    <p className="font-mono text-xs font-semibold text-amber">{s.tag}</p>
                    <h3 className="mt-2 text-lg font-semibold leading-snug tracking-[-0.02em] text-bone md:text-xl">{s.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ondark">{s.body}</p>
                    <a href={`/prototype/${story.id}/?from=home&lang=${lang}`} className="tap-target mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-gold transition-colors hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan">
                      <span>{c.play}</span>
                      <ArrowUpRight size={16} weight="bold" aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
        <p className="mt-5 text-xs text-ondark-meta">{c.note}</p>
      </div>
    </section>
  );
}
