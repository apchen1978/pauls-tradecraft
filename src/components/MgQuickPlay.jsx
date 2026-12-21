import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

const PET_URL = "/mg-mini-demo/";

export default function MgQuickPlay() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <div id="mg-quick-play" className="border-b border-line bg-[#0B101B] px-4 py-4 md:px-6 lg:py-6">
      <a
        href={en ? PET_URL + "?lang=en" : PET_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="group mx-auto flex max-w-7xl min-w-0 items-center gap-4 rounded-2xl border border-amber/25 bg-[linear-gradient(112deg,#2A2722_0%,#22282C_50%,#172429_100%)] p-3.5 text-bone transition-colors hover:border-amber/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber md:px-5 lg:min-h-[132px] lg:max-w-6xl lg:gap-6 lg:px-7"
      >
        <img
          src="/images/mg-harbour-320.webp"
          srcSet="/images/mg-harbour-320.webp 320w, /images/mg-harbour-800.webp 800w"
          sizes="(min-width: 1024px) 108px, 84px"
          alt=""
          width="800"
          height="800"
          decoding="async"
          className="size-[84px] shrink-0 rounded-xl object-cover ring-1 ring-amber/30 lg:size-[108px]"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold tracking-wide text-gold">{en ? "Take a break" : "放鬆一下 · Take a break"}</span>
          <span className="mt-0.5 block text-lg font-semibold leading-tight text-bone lg:text-2xl">{en ? "Meet MG, the desk pet" : "來跟桌寵 MG 一起玩"}<ArrowUpRight size={16} aria-hidden="true" className="ml-1 inline align-[-2px] text-gold min-[560px]:hidden" /></span>
          <span className="mt-1 block text-xs leading-snug text-moss lg:text-sm">{en ? "Serious business work on both sides, so catch your breath here: dress-up, a 15-second fish game, a small surprise every day." : "前後都是認真的商務作品，先在這裡喘口氣：換裝、15 秒接小魚乾，每天一個小驚喜。"}</span>
        </span>
        <span className="hidden min-[560px]:inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber/40 px-3 py-2.5 text-sm font-semibold text-gold transition-colors group-hover:bg-amber/12 lg:px-5 lg:py-3 lg:text-base">
          {en ? "Go see MG" : "去找 MG 玩"} <ArrowUpRight size={14} aria-hidden="true" />
        </span>
      </a>
    </div>
  );
}
