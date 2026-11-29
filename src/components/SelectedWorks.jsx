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
    <div className="relative h-full w-full overflow-hidden bg-pine text-bone">
      {/* Subtle architectural grid & radial glow matching the site's pine/gold palette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-25 transition-transform duration-500 ease-out group-hover:scale-105"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(184,153,102,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(184,153,102,0.18) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-gold/20 blur-2xl transition-transform duration-500 ease-out group-hover:scale-125"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-[#9EE0C1]/10 blur-2xl"
      />

      {/* Center emblem */}
      <div className="relative flex h-full flex-col items-center justify-center px-4 text-center transition-transform duration-500 ease-out group-hover:scale-[1.03]">
        <div className="flex size-12 items-center justify-center rounded-card border border-gold/40 bg-forest/70 text-gold shadow-sm backdrop-blur-sm">
          <Icon size={24} weight="duotone" aria-hidden="true" />
        </div>
        <span className="mt-3 text-xs font-semibold tracking-[0.14em] text-ondark uppercase">
          {item.category}
        </span>
      </div>

      {/* Top-left 16:9 placeholder badge */}
      <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-pill border border-gold/40 bg-pine/85 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-gold backdrop-blur-sm">
        <ImageSquare size={12} weight="bold" aria-hidden="true" />
        {badgeLabel}
      </span>

      {/* Top-right index */}
      <span className="pointer-events-none absolute right-3 top-3 font-mono text-xs font-semibold text-ondark-meta">
        {item.index}
      </span>

      {/* Hover preview bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-between bg-gradient-to-t from-pine via-pine/85 to-transparent px-4 pb-3 pt-8 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <span className="text-xs font-semibold text-gold">{hoverLabel}</span>
        <ArrowUpRight size={14} weight="bold" className="text-gold" aria-hidden="true" />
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
      className="scroll-mt-24 border-b border-line bg-bone text-ink"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-16">
        <div className="max-w-3xl">
          <p className="eyebrow text-xs font-semibold uppercase tracking-[0.12em]">
            {content.eyebrow}
          </p>
          <h2
            id="selected-works-heading"
            className="mt-2.5 text-[1.75rem] font-semibold leading-[1.2] tracking-[-0.03em] text-ink md:text-[2.25rem]"
          >
            {content.headline}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-moss md:text-base">
            {content.lead}
          </p>
        </div>

        <ul className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {content.items.map((item) => {
            const linkProps = item.external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : { onClick: () => handleLinkClick(item.href) };

            return (
              <li key={item.id} className="flex">
                <article className="group flex w-full flex-col overflow-hidden rounded-card border border-line bg-card shadow-[0_2px_12px_rgba(20,44,41,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-amber/60 hover:shadow-[0_14px_32px_rgba(20,44,41,0.10)]">
                  {/* 16:9 Media Frame */}
                  <a
                    href={item.href}
                    {...linkProps}
                    aria-label={`${item.title} — ${item.cta}`}
                    className="relative block aspect-video w-full overflow-hidden border-b border-line bg-pine focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold"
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
                  <div className="flex flex-1 flex-col p-5 md:p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold tracking-[0.06em] text-amber">
                        {item.category}
                      </span>
                    </div>

                    <h3 className="mt-2 text-lg font-semibold leading-snug tracking-[-0.02em] text-ink md:text-xl">
                      {item.title}
                    </h3>

                    <p className="mt-1.5 text-sm font-medium leading-snug text-forest">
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
                          className="rounded-pill border border-forest/15 bg-paper/60 px-2.5 py-0.5 text-xs font-medium text-forest"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>

                    {/* Footer: Image Replacement Path + CTA */}
                    <div className="mt-auto pt-4">
                      {!item.coverSrc && (
                        <div className="mb-3 rounded-field border border-dashed border-line bg-bone px-2.5 py-1.5 font-mono text-[11px] leading-snug text-moss">
                          <span className="block text-[10px] font-sans font-semibold uppercase tracking-wider text-moss/80">
                            {content.replaceHintLabel}
                          </span>
                          <span className="block truncate whitespace-nowrap" title={item.placeholderPath}>
                            {item.placeholderPath}
                          </span>
                        </div>
                      )}
                      <div className="border-t border-line pt-4">
                        <a
                          href={item.href}
                          {...linkProps}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest transition-colors hover:text-amber focus-visible:outline-offset-4"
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
