import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

const PET_URL = "https://apchen1978.github.io/mg-desktop-pet-demo/";

export default function MgQuickPlay() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <div id="mg-quick-play" className="border-b border-line bg-[#0B101B] px-4 py-2 md:px-6">
      <a
        href={en ? PET_URL + "?lang=en" : PET_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="group mx-auto flex max-w-7xl min-w-0 items-center gap-3 rounded-xl border border-white/12 bg-[#141A25] p-2.5 text-bone transition-colors hover:border-amber/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber md:px-4"
      >
        <img
          src="/images/mg-editorial-character-800.webp"
          alt=""
          width="800"
          height="800"
          decoding="async"
          className="size-11 shrink-0 rounded-lg bg-[#f8e8d3] object-contain"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-medium tracking-wide text-moss">{en ? "From the Digital Garage" : "Digital Garage · 輕科技玩具"}</span>
          <span className="block text-sm font-semibold leading-tight text-bone">{en ? "Meet MG, the desk pet" : "和 MG 桌面寵物玩一下"}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber/40 px-2.5 py-2 text-xs font-semibold text-gold transition-colors group-hover:bg-amber/12">
          {en ? "Play" : "試玩"} <ArrowUpRight size={14} aria-hidden="true" />
        </span>
      </a>
    </div>
  );
}
