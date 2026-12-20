import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { withDemoLang } from "../demoLinks.js";

const features = {
  sample: {
    href: "/prototype/trade-show-samples/",
    zh: ["展後送樣", "三張名片，三本樣本冊。你會全部寄出去嗎？", "讀買家在展場說的話，挑樣本、看運費，再決定誰付這一筆。", "挑一本樣本"],
    en: ["The Sample Decision", "Three buyers, three sample books. Send them all?", "Read your notes from the trade show, pack the right samples and decide who pays for shipping.", "Pack the samples"],
  },
  quiet: {
    href: "/prototype/three-days-of-quiet/",
    zh: ["三天沒回", "週一寄出的報價，週四還沒回音。", "飯店採購經理的信箱那頭，可能發生了什麼？換個角度讀這三天的沉默。", "打開收件匣"],
    en: ["Three Days of Quiet", "You sent the quote on Monday. Still no reply on Thursday.", "What might be happening at the hotel? Consider what three days without a reply could mean before you follow up.", "Open the inbox"],
  },
  listen: {
    href: "https://apchen1978.github.io/one-listen/",
    zh: ["One Listen · 僅此一次", "一首只能聽一次的歌，你會現在按下播放嗎？", "打開頁面，讓它為你寫一段 28 秒的旋律。等你按下播放才響起，聆聽紀錄只留在這個瀏覽器。", "進入聆聽室"],
    en: ["One Listen", "If you could hear a song just once, would you press play now?", "The page composes 28 seconds of music for you. Play it when you’re ready. Only this browser remembers your listen.", "Enter One Listen"],
  },
};

export default function GarageFeature({ name }) {
  const { lang } = useLang();
  const feature = features[name];
  const [title, question, description, action] = feature[lang];
  return (
    <div className="border-b border-line bg-[#091722] px-4 py-6 md:px-6">
      <a
        id={`feature-${name}`}
        href={withDemoLang(feature.href, lang)}
        target="_blank"
        rel="noopener noreferrer"
        className="group mx-auto grid max-w-6xl scroll-mt-28 overflow-hidden rounded-2xl border border-amber/30 bg-[#122538] transition-colors hover:border-amber/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber md:grid-cols-[40%_1fr]"
      >
        <img src={`/images/interlude-${name}.webp`} alt="" width="1080" height="354" decoding="async" loading="lazy"
          className={`aspect-[2.5/1] h-full w-full object-cover ${name === "quiet" ? "md:order-last" : ""}`} />
        <div className="flex min-w-0 flex-col justify-center gap-4 p-5 lg:flex-row lg:items-center lg:gap-6 lg:p-7">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold tracking-wide text-gold">{title}</p>
            <h2 className="mt-2 text-balance font-serif text-2xl leading-tight text-bone lg:text-[1.75rem]">{question}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#d1dbe6]">{description}</p>
            <p className="mt-3 text-xs text-[#afbecf]">{lang === "en" ? "Demo · Outcomes unverified" : "示範 · 成效未驗證"}</p>
          </div>
          <span className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-lg border border-amber/40 px-4 text-sm font-semibold text-gold group-hover:bg-amber/10 lg:self-center">
            {action} <ArrowUpRight size={16} aria-hidden />
          </span>
        </div>
      </a>
    </div>
  );
}
