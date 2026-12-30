import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { pageUrl } from "../portfolioPages.js";

// Paul 2026-12-29: Digital Garage was only a text row near the bottom of the homepage. These three are the ones to try first,
// each with the result you get, in the same row pattern as the four tools above. Every link and result comes from the work itself.
const GAMES = [
  {
    href: "/prototype/four-decisions/", thumb: "four",
    title: ["四個決定", "Four Decisions"],
    question: ["樣本寄給誰、讓到哪裡、話怎麼傳、大單接不接？", "Who gets the samples, how far to bend, how a message travels, whether to take the big order?"],
    result: ["做完決定 →| 看一週後、半年後發生了什麼", "Decide →| see what happened a week and half a year later"],
    note: [null, "Chinese only"],
  },
  {
    href: "/prototype/eight-weeks/", thumb: "water",
    title: ["錢，像水位一樣", "Money, like a water level"],
    question: ["300 萬的大單，錢撐得到收款那天嗎？", "A 3,000,000 order: will the cash last until it pays?"],
    result: ["接下這張單 →| 第 8 週缺 140 萬", "Take the order →| short by 1,400,000 in week 8"],
    note: [null, "Chinese only"],
  },
  {
    href: "/prototype/rfq-90-seconds/", thumb: "rfq",
    title: ["90 秒看懂", "90 seconds to read"],
    question: ["這張海外訂單，現在該不該報價？", "Should this overseas order be quoted right now?"],
    result: ["上午 09:40 可報價 →| 新訊息進來就過期", "09:40 “quote ready” →| stale once the new message arrives"],
    note: [null, null],
  },
];

// Paul 2026-12-30: the first two are in Chinese only, so English visitors get two bilingual experiments in their place.
// The 90-second read stays in both. Results come from each page's own English text and sample data.
const EN_GAMES = [
  {
    href: "/prototype/concession-map/", thumb: "bend",
    title: ["保住客戶，讓到哪裡", "How Far to Bend"],
    question: ["客人要折扣、補做、賒帳，該讓到哪裡？", "A customer asks for a discount, a remake or longer credit. How far do you give?"],
    result: ["大客戶 →| 各種讓都會；小客戶 →| 幾乎不讓", "Key accounts →| all kinds of giving; small customers →| almost never"],
    note: [null, null],
  },
  {
    href: "/prototype/read-the-numbers/", thumb: "numbers",
    title: ["同一份數字，兩種讀法", "Read the Numbers"],
    question: ["曝光漲了 4 倍，就是往前走嗎？", "Reach is up fourfold. Are you moving forward?"],
    result: ["第 4 週曝光 4 倍 →| 訂單掉到 0", "Week 4: reach ×4 →| orders fall to 0"],
    note: [null, null],
  },
  GAMES[2],
];

// One quiet line under the hero, before the first work: a way into a 3-minute game for the visitor who would rather play than read.
export function HomePlayLine() {
  const { lang } = useLang();
  return (
    <div id="home-play" className="mx-auto max-w-7xl px-4 pt-1 md:px-6">
      <a className="home-play-link" href={`/prototype/decision-room/?lang=${lang}`}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 4h7l2 2 2-2h7v15h-7l-2 1-2-1H3zM12 6v14M5.5 9h4m-4 4h4m5-4h4m-4 4h4"/>
        </svg>
        <strong>{lang === "en" ? "The Decision Room" : "商業判斷現場"}</strong>
        <span>{lang === "en" ? "4 cases, your call" : "四個難題，換你決定"}</span>
        <ArrowRight size={18} aria-hidden />
      </a>
    </div>
  );
}

export default function HomeGarage() {
  const { lang } = useLang();
  const en = lang === "en";
  const i = en ? 1 : 0;
  return (
    <section id="home-garage" aria-labelledby="home-garage-heading" className="scroll-mt-24 px-4 py-6 md:px-6 md:py-10">
      <div className="mx-auto max-w-[1232px]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="home-garage-heading">{en ? "Three minutes. Try one business call" : "三分鐘，試一個商業判斷"}</h2>
          <p className="text-sm text-ondark">{en ? "Digital Garage · example cases" : "Digital Garage · 示範情境"}</p>
        </div>
        <p className="mt-2 max-w-[40em] text-sm leading-relaxed text-ondark md:text-base">
          {en ? "Small experiments grown from the floor of export sales. Play one, and see how you would decide." : "從出口業務現場長出來的小實驗。玩一個，看看你會怎麼決定。"}
        </p>
        <ol className="mt-4 grid gap-x-12 md:grid-cols-3">
          {(en ? EN_GAMES : GAMES).map((game) => (
            <li key={game.href} className="border-t border-gold/25">
              <a
                href={`${game.href}?lang=${lang}`}
                className="home-row group flex min-h-11 items-center justify-between gap-4 py-5 focus-visible:outline-2 focus-visible:outline-gold md:flex-col md:items-stretch md:gap-3"
              >
                <img
                  src={`/images/home-thumb-garage-${game.thumb}.webp?v=6`}
                  srcSet={`/images/home-thumb-garage-${game.thumb}.webp?v=6 384w, /images/home-thumb-garage-${game.thumb}-800.webp?v=6 800w`}
                  sizes="(min-width: 1280px) 379px, (min-width: 768px) calc((100vw - 144px) / 3), 104px"
                  width="384"
                  height="256"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/2] w-[104px] shrink-0 rounded-lg object-cover md:w-full"
                />
                <span className="flex-1">
                  <strong className="home-row-title text-lg group-hover:underline">{game.title[i]}</strong>
                  {game.note[i] && <>{" "}<span className="ml-1 whitespace-nowrap text-xs font-normal text-ondark">{game.note[i]}</span></>}
                  <span className="mt-1 block text-sm leading-relaxed text-ondark">{game.question[i]}</span>
                  <span className="home-result mt-1 block text-[.9375rem] font-semibold leading-snug text-gold md:text-base">
                    {game.result[i].split("|").map((part, k) => [k && part.startsWith(" ") ? " " : "", <span key={part} className="inline-block max-w-full">{part.trim()}</span>])}
                  </span>
                </span>
                <ArrowUpRight className="shrink-0 text-gold md:hidden" size={20} aria-hidden />
              </a>
            </li>
          ))}
        </ol>
        <a
          href={pageUrl("more", lang)}
          className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-gold hover:underline focus-visible:outline-2 focus-visible:outline-gold"
        >
          {en ? "See all 30+ experiments" : "看全部 30 多個小實驗"} <ArrowRight size={15} aria-hidden />
        </a>
      </div>
    </section>
  );
}
