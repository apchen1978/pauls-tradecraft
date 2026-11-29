import { ArrowUpRight, Cube, GlobeHemisphereWest, GameController, ImageSquare } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { selectedWorksContent } from "../data/selectedWorks.js";
import { openGarageThenScroll } from "../sectionLinks.js";

const THEME_ICONS = {
  roomverse: Cube,
  lead: GlobeHemisphereWest,
  signal: GameController,
};

function PlaceholderVisual({ item, badgeLabel, hoverLabel }) {
  const Icon = THEME_ICONS[item.visualTheme] || ImageSquare;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#070B14] text-bone">
      {/* Subtle 2030+ technical grid & Electric Cyan + Amber Gold ambient glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-30 transition-transform duration-500 ease-out group-hover:scale-105"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(56,189,248,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.16) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-cyan/20 blur-2xl transition-transform duration-500 ease-out group-hover:scale-125"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-amber/15 blur-2xl"
      />

      {/* Center emblem */}
      <div className="relative flex h-full flex-col items-center justify-center px-4 text-center transition-transform duration-500 ease-out group-hover:scale-[1.03]">
        <div className="flex size-12 items-center justify-center rounded-card border border-cyan/40 bg-[#0E131F]/80 text-cyan shadow-[0_0_24px_-4px_rgba(56,189,248,0.45)] backdrop-blur-md">
          <Icon size={24} weight="duotone" aria-hidden="true" />
        </div>
        <span className="mt-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ondark">
          {item.category}
        </span>
      </div>

      {/* Top-left 16:9 placeholder badge */}
      <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-pill border border-cyan/35 bg-[#07090E]/85 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide text-cyan backdrop-blur-md">
        <ImageSquare size={12} weight="bold" aria-hidden="true" />
        {badgeLabel}
      </span>

      {/* Top-right index */}
      <span className="pointer-events-none absolute right-3 top-3 font-mono text-xs font-semibold text-gold">
        //{item.index}
      </span>

      {/* Hover preview bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-between bg-gradient-to-t from-[#07090E] via-[#07090E]/85 to-transparent px-4 pb-3 pt-8 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <span className="font-mono text-xs font-semibold text-cyan">{hoverLabel}</span>
        <ArrowUpRight size={14} weight="bold" className="text-cyan" aria-hidden="true" />
      </div>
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
                  {/* 16:9 Media Frame */}
                  <a
                    href={item.href}
                    {...linkProps}
                    aria-label={`${item.title} — ${item.cta}`}
                    className={`relative block aspect-video w-full overflow-hidden border-b border-white/10 bg-[#070B14] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan ${
                      isFeatured ? "lg:col-span-7 lg:h-full lg:border-b-0 lg:border-r lg:border-white/10" : ""
                    }`}
                  >
                    {item.coverSrc ? (
                      <img
                        src={item.coverSrc}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <PlaceholderVisual
                        item={item}
                        badgeLabel={content.placeholderBadge}
                        hoverLabel={content.hoverPreviewCta}
                      />
                    )}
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

                    {/* Footer: Image Replacement Path + CTA */}
                    <div className="mt-auto pt-5">
                      {!item.coverSrc && (
                        <div className="mb-3 rounded-field border border-dashed border-white/15 bg-[#07090E]/70 px-3 py-2 font-mono text-[11px] leading-snug text-moss">
                          <span className="block text-[10px] font-semibold uppercase tracking-wider text-cyan/80">
                            {content.replaceHintLabel}
                          </span>
                          <span className="block truncate whitespace-nowrap" title={item.placeholderPath}>
                            {item.placeholderPath}
                          </span>
                        </div>
                      )}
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
