import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { useLang } from "../i18n.jsx";
import CoverImage from "./CoverImage.jsx";
import { CaretDown, FilePdf } from "@phosphor-icons/react";
import { onePagerLinkFor, isPhoneViewport } from "../data/onePager.js";

export default function About() {
  const { lang, t } = useLang();
  const portrait = useRef(null);
  const nearby = useInView(portrait, { once: true, margin: "600px 0px" });
  const playbookHref = lang === "en" ? "/cases/global-hub-playbook/?lang=en" : "/cases/global-hub-playbook/";
  const gtmHref = lang === "en" ? "/cases/brand-gtm-playbook/?lang=en" : "/cases/brand-gtm-playbook/";
  const editorialPitchHref = lang === "en" ? "/editorial-pitch/?lang=en" : "/editorial-pitch/?lang=zh";
  return (
    <section id="about" className="scroll-mt-24 border-b border-line bg-bone text-ink">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-20">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-24px" }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <p className="eyebrow text-cyan">{t.about.eyebrow}</p>
            <h2 className="mt-4 text-[1.95rem] font-semibold leading-[1.15] tracking-[-0.03em] md:text-[2.75rem]">{t.about.headline}</h2>
            <div className="about-record mt-5 max-w-[34em] border-l-2 border-gold pl-4 md:pl-5">
              <p className="text-balance text-xl font-semibold leading-snug text-gold md:text-[1.625rem]">{t.about.record.lead}</p>
              <p className="mt-2 text-base leading-relaxed text-bone">{t.about.record.support}</p>
              <a
                href={playbookHref}
                className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-cyan underline decoration-cyan/35 underline-offset-4 hover:decoration-cyan focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
              >
                <span>{t.about.playbookCta}</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
            <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-bone md:text-lg">{t.about.intro}</p>
            <a
              href={onePagerLinkFor(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 mt-2 text-sm font-semibold text-gold underline decoration-gold/30 underline-offset-4 hover:decoration-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <FilePdf size={16} weight="bold" aria-hidden="true" />
              {isPhoneViewport() ? (lang === "en" ? "One-page summary" : "一頁簡介（手機好讀版）") : lang === "en" ? "One-page summary (PDF)" : "一頁簡介（PDF）"}
            </a>
            <details className="group/disc mt-4">
              <summary className="inline-flex cursor-pointer items-center gap-2 py-3 font-semibold text-gold focus-visible:outline focus-visible:outline-2 list-none [&::-webkit-details-marker]:hidden">
                {lang === "zh" ? "做事方法、工作原則與提案" : "How I work, principles, and proposals"}
                <CaretDown size={16} weight="bold" aria-hidden="true" className="shrink-0 transition-transform group-open/disc:rotate-180" />
              </summary>
              <div className="about-copy mt-4 max-w-[56ch] space-y-3.5 text-[.9375rem] leading-[1.8] text-ondark/90 md:text-base lg:mt-2 lg:max-w-none lg:space-y-3 lg:leading-relaxed">
                {t.about.narrative.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <div className="about-principles mt-8 lg:mt-6">
                <p className="max-w-[28ch] text-xl font-semibold leading-[1.25] text-gold md:text-2xl">
                  {t.about.signature.lead.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </p>
                <p className="mt-3 max-w-[42ch] lg:mt-0 text-sm leading-relaxed text-ondark/90 md:text-base">
                  {t.about.signature.support.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </p>
                {t.about.signature.secondary && (
                  <p className="mt-4 max-w-[48ch] font-mono text-xs font-medium tracking-[0.1em] text-cyan">
                    {t.about.signature.secondary.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </p>
                )}
                {(t.about.flowCta || t.about.gtmCta || t.about.editorialPitchCta) && (
                  <div className="mt-5 flex flex-wrap lg:col-span-full gap-2.5 border-t border-white/10 pt-4">
                    {t.about.flowCta && (
                      <a
                        href={`/prototype/automation-shapes/?lang=${lang}`}
                        className="inline-flex items-center gap-2 rounded-field border border-cyan/35 bg-cyan/10 px-4 py-2 text-sm font-semibold text-cyan transition-colors hover:border-cyan/65 hover:bg-cyan/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
                      >
                        <span>{t.about.flowCta}</span>
                        <span aria-hidden="true">→</span>
                      </a>
                    )}
                    {t.about.gtmCta && (
                      <a
                        href={gtmHref}
                        className="inline-flex items-center gap-2 rounded-field border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-ondark transition-colors hover:border-gold/55 hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                      >
                        <span>{t.about.gtmCta}</span>
                        <span aria-hidden="true">→</span>
                      </a>
                    )}
                    {t.about.editorialPitchCta && (
                      <a
                        href={editorialPitchHref}
                        className="inline-flex items-center gap-2 rounded-field border border-gold/35 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold transition-colors hover:border-gold/65 hover:bg-gold/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                      >
                        <span>{t.about.editorialPitchCta}</span>
                        <span aria-hidden="true">→</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </details>
          </motion.div>

          <div className="flex flex-col gap-4 lg:sticky lg:top-24">
            <figure ref={portrait} className="aspect-[4/5] max-md:aspect-[5/3] glass-card hairline-gradient relative overflow-hidden rounded-card bg-[#070B14]">
              {(nearby || typeof IntersectionObserver === "undefined") && (
                <CoverImage
                  src="/images/paul-art.webp?v=future-city"
                  alt="Paul"
                  className="h-full w-full object-cover object-[50%_24%]"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#07090E]/90 via-[#07090E]/35 to-transparent"
              />
              <figcaption className="absolute inset-x-0 bottom-0 px-3 py-2 text-center text-xs leading-5 text-white/90 md:py-4 md:text-sm">
                {lang === "zh" ? "依本人照片以 AI 繪製的肖像示意" : "AI-illustrated portrait based on my photo"}
              </figcaption>
            </figure>

            <div className="about-facts grid grid-cols-3">
              {t.about.stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-16px" }}
                  transition={{ duration: 0.35, ease: "easeOut", delay: i * 0.05 }}
                  className="flex flex-col items-center gap-1.5 px-1 py-2 text-center"
                >
                  <span className="font-semibold" style={s.value === "NCCU" ? { fontFamily: "var(--font-sans)" } : undefined}>
                    {s.value}
                  </span>
                  <span className="text-[.8125rem] leading-snug text-ondark/85">{s.label}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
