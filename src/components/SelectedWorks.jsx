import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { selectedWorksContent } from "../data/selectedWorks.js";
import { openGarageThenScroll } from "../sectionLinks.js";

// Finished bespoke key-art cover for prototypes without a static photo (e.g., SIGNAL//RIFT).
function KineticKeyArt({ item }) {
  const bars = [26, 48, 72, 40, 88, 62, 96, 54, 78, 36, 66, 44, 84, 52, 30];
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#060911] px-6 text-bone">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-30 transition-transform duration-500 ease-out group-hover:scale-105"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(56,189,248,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.12) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-cyan/20 blur-3xl transition-transform duration-500 ease-out group-hover:scale-125"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-14 -left-10 h-44 w-44 rounded-full bg-amber/18 blur-3xl"
      />

      {/* Kinetic rhythm-waveform key art */}
      <div className="relative z-10 flex flex-col items-center text-center transition-transform duration-500 ease-out group-hover:scale-[1.03]">
        <div className="mb-4 flex h-12 items-end gap-1.5" aria-hidden="true">
          {bars.map((h, i) => (
            <span
              key={i}
              className="w-1.5 rounded-full"
              style={{
                height: `${h}%`,
                background:
                  i % 4 === 0
                    ? "linear-gradient(180deg, #FBBF24 0%, rgba(245,158,11,0.25) 100%)"
                    : "linear-gradient(180deg, #38BDF8 0%, rgba(56,189,248,0.2) 100%)",
              }}
            />
          ))}
        </div>
        <span className="font-mono text-2xl font-bold tracking-[0.18em] text-white drop-shadow-[0_2px_16px_rgba(56,189,248,0.4)] md:text-3xl">
          {item.title}
        </span>
        <span className="mt-2 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan/85">
          RHYTHM · PARKOUR · WEBGL PROTOTYPE
        </span>
      </div>

      <span className="pointer-events-none absolute right-3 top-3 font-mono text-xs font-semibold text-gold">
        //{item.index}
      </span>
    </div>
  );
}

export default function SelectedWorks() {
  const { lang } = useLang();
  const content = selectedWorksContent[lang] || selectedWorksContent.zh;

  const handleLinkClick = (href) => {
    if (href === "#garage") {
      openGarageThenScroll();
    }
  };

  return (
    <section
      id="selected-works"
      aria-labelledby="selected-works-heading"
      className="relative scroll-mt-24 border-b border-line bg-bone text-ink"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24">
        <div className="max-w-3xl">
          <p className="eyebrow font-mono text-xs font-semibold uppercase tracking-[0.14em] text-cyan">
            {content.eyebrow}
          </p>
          <h2
            id="selected-works-heading"
            className="headline-metallic mt-3 text-[1.75rem] font-semibold leading-[1.2] tracking-[-0.03em] md:text-[2.5rem]"
          >
            {content.headline}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-moss md:text-base">
            {content.lead}
          </p>
        </div>

        {/* Asymmetric 2030+ Bento Grid: Item 01 spans full width as horizontal flagship Bento tile; Items 02 & 03 sit side-by-side */}
        <ul className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7">
          {content.items.map((item, idx) => {
            const isFeatured = idx === 0;
            const linkProps = item.external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : { onClick: () => handleLinkClick(item.href) };

            return (
              <li
                key={item.id}
                className={`flex ${isFeatured ? "lg:col-span-12" : "lg:col-span-6"}`}
              >
                <article
                  className={`glass-card hairline-gradient group flex w-full flex-col overflow-hidden rounded-card transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-20px_rgba(56,189,248,0.22)] ${
                    isFeatured ? "lg:grid lg:grid-cols-12" : ""
                  }`}
                >
                  {/* 16:9 Real Media / Key-Art Frame */}
                  <a
                    href={item.href}
                    {...linkProps}
                    aria-label={`${item.title} — ${item.cta}`}
                    className={`relative block aspect-video w-full overflow-hidden border-b border-white/10 bg-[#070B14] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan ${
                      isFeatured ? "lg:col-span-7 lg:h-full lg:border-b-0 lg:border-r lg:border-white/10" : ""
                    }`}
                  >
                    {item.coverSrc ? (
                      <>
                        <img
                          src={item.coverSrc}
                          alt={item.coverAlt || item.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090E]/75 via-transparent to-[#07090E]/20"
                        />
                        <span className="pointer-events-none absolute right-3 top-3 rounded-pill border border-white/15 bg-[#07090E]/75 px-2.5 py-0.5 font-mono text-xs font-semibold text-gold backdrop-blur-md">
                          //{item.index}
                        </span>
                      </>
                    ) : (
                      <KineticKeyArt item={item} />
                    )}

                    {/* Subtle hover preview bar */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-between bg-gradient-to-t from-[#07090E] via-[#07090E]/85 to-transparent px-4 pb-3 pt-8 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <span className="font-mono text-xs font-semibold text-cyan">{content.hoverPreviewCta}</span>
                      <ArrowUpRight size={14} weight="bold" className="text-cyan" aria-hidden="true" />
                    </div>
                  </a>

                  {/* Card Body */}
                  <div className={`flex flex-1 flex-col p-5 md:p-7 ${isFeatured ? "lg:col-span-5 lg:justify-between" : ""}`}>
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-amber">
                          {item.category}
                        </span>
                        <span className="font-mono text-xs text-moss">
                          {item.index}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-lg font-semibold leading-snug tracking-[-0.02em] text-ink md:text-2xl">
                        {item.title}
                      </h3>

                      <p className="mt-1.5 text-sm font-medium leading-snug text-cyan">
                        {item.subtitle}
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-moss">
                        {item.description}
                      </p>

                      {/* Tags */}
                      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tags">
                        {item.tags.map((tag) => (
                          <li
                            key={tag}
                            className="rounded-pill border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-xs font-medium text-ondark"
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Clean CTA Footer */}
                    <div className="mt-auto pt-6">
                      <div className="border-t border-white/10 pt-4">
                        <a
                          href={item.href}
                          {...linkProps}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan transition-colors hover:text-gold focus-visible:outline-offset-4"
                        >
                          <span>{item.cta}</span>
                          <ArrowUpRight
                            size={15}
                            weight="bold"
                            aria-hidden="true"
                            className="shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          />
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
