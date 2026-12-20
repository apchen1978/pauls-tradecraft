import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { EVIDENCE, MARKETING_MAP } from "../data/marketingMap.js";

// Status chips: built = cyan, partly built = amber, concept stage = a dashed outline (nothing there yet, said plainly).
const CHIP = {
  built: "border border-cyan/45 bg-cyan/12 text-cyan",
  partial: "border border-amber/45 bg-amber/12 text-gold",
  concept: "border border-dashed border-white/30 text-ondark-meta",
};

function hrefOf(item, lang) {
  if (item.external) return item.path;
  const origin = item.path === "/ai-lab/" ? "" : "&from=map";
  return `${item.path}?lang=${lang}${origin}${item.hash || ""}`;
}

export default function MarketingMap() {
  const { lang } = useLang();
  const c = MARKETING_MAP[lang] || MARKETING_MAP.zh;
  return (
    <div id="marketing-map" className="glass-card hairline-gradient mt-10 scroll-mt-24 rounded-card px-5 py-6 text-bone md:px-7 md:py-8" aria-labelledby="marketing-map-title">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-cyan">{c.eyebrow}</p>
      <h3 id="marketing-map-title" className="mt-2.5 max-w-[60ch] text-xl font-semibold leading-tight tracking-tight md:text-2xl">{c.title}</h3>
      <p className="mt-3 max-w-[66ch] text-sm leading-relaxed text-ondark md:text-base">{c.intro}</p>

      <div role="table" aria-label={c.title} className="mt-6 text-sm">
        <div role="row" className="hidden grid-cols-[0.9fr_1.2fr_1.7fr_0.8fr] gap-4 border-b border-white/15 pb-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-ondark-meta md:grid">
          <span role="columnheader">{c.cols.skill}</span>
          <span role="columnheader">{c.cols.ask}</span>
          <span role="columnheader">{c.cols.proof}</span>
          <span role="columnheader">{c.cols.status}</span>
        </div>
        {c.rows.map((row) => (
          <div key={row.id} role="row" data-row={row.id} data-status={row.status} className="grid gap-2 border-b border-white/10 py-4 md:grid-cols-[0.9fr_1.2fr_1.7fr_0.8fr] md:items-start md:gap-4">
            <p role="cell" className="text-base font-semibold text-bone">{row.name}</p>
            <p role="cell" className="text-ondark">{row.ask}</p>
            <div role="cell">
              {row.proof.length ? (
                <ul className="flex flex-col gap-1.5">
                  {row.proof.map((key) => {
                    const item = EVIDENCE[key];
                    return (
                      <li key={key}>
                        <a
                          href={hrefOf(item, lang)}
                          {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="link-pill group inline-flex items-center gap-1.5 font-semibold text-cyan transition-colors hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
                        >
                          <span>{item[lang] || item.zh}</span>
                          <ArrowUpRight size={14} weight="bold" aria-hidden="true" className="shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-ondark-meta">{c.none}</p>
              )}
              {row.remark ? <p className="mt-2 text-xs leading-relaxed text-ondark-meta">{row.remark}</p> : null}
            </div>
            <p role="cell">
              <span className={`inline-block rounded-pill px-2.5 py-1 font-mono text-xs font-semibold ${CHIP[row.status]}`}>{c.status[row.status]}</span>
            </p>
          </div>
        ))}
      </div>
      <p className="mt-5 max-w-3xl text-xs leading-relaxed text-ondark-meta">{c.note}</p>
    </div>
  );
}
