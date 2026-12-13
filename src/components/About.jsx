import { motion } from "motion/react";
import { useLang } from "../i18n.jsx";
import CoverImage from "./CoverImage.jsx";

export default function About() {
  const { lang, t } = useLang();
  const playbookHref = lang === "en" ? "/cases/global-hub-playbook/?lang=en" : "/cases/global-hub-playbook/";
  const gtmHref = lang === "en" ? "/cases/brand-gtm-playbook/?lang=en" : "/cases/brand-gtm-playbook/";
  const editorialPitchHref = lang === "en" ? "/editorial-pitch/?lang=en" : "/editorial-pitch/?lang=zh";
  return (
    <section id="about" className="scroll-mt-24 border-b border-line bg-bone text-ink">
      <div className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-24px" }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <p className="eyebrow text-cyan">{t.about.eyebrow}</p>
            <h2 className="headline-metallic mt-4 text-[1.95rem] font-semibold leading-[1.15] tracking-[-0.03em] md:text-[2.75rem]">{t.about.headline}</h2>
            <p className="mt-5 max-w-[56ch] text-base font-semibold leading-relaxed text-bone md:text-lg">{t.about.intro}</p>
            <div className="mt-4 max-w-[56ch] space-y-3.5 text-sm leading-relaxed text-ondark/90 md:text-base">
              {t.about.narrative.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-8 rounded-card border border-white/10 border-l-2 border-l-amber bg-[#0E131F]/80 p-5 backdrop-blur-md md:mt-10 md:p-6">
              <p className="max-w-[28ch] text-xl font-semibold leading-[1.25] text-gold md:text-2xl">
                {t.about.signature.lead.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </p>
              <p className="mt-3 max-w-[42ch] text-sm leading-relaxed text-ondark/90 md:text-base">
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
              {(t.about.playbookCta || t.about.gtmCta || t.about.editorialPitchCta) && (
                <div className="mt-5 flex flex-wrap gap-2.5 border-t border-white/10 pt-4">
                  {t.about.playbookCta && (
                    <a
                      href={playbookHref}
                      className="inline-flex items-center gap-2 rounded-field border border-cyan/35 bg-cyan/10 px-4 py-2 text-sm font-semibold text-cyan transition-colors hover:border-cyan/65 hover:bg-cyan/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
                    >
                      <span>{t.about.playbookCta}</span>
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
          </motion.div>

          <div className="flex flex-col gap-4">
            <figure className="glass-card hairline-gradient relative overflow-hidden rounded-card bg-[#070B14]">
              <CoverImage
                src="/images/paul-art.webp"
                alt="Paul"
                className="aspect-[4/5] w-full object-cover object-[50%_24%]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#07090E]/90 via-[#07090E]/35 to-transparent"
              />
            </figure>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {t.about.stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-16px" }}
                  transition={{ duration: 0.35, ease: "easeOut", delay: i * 0.05 }}
                  className="glass-card hairline-gradient flex flex-col items-center justify-start gap-1.5 rounded-card px-4 py-5 text-center"
                >
                  <span className="whitespace-nowrap font-mono text-2xl font-semibold tracking-[-0.02em] text-gold md:text-[1.65rem]">{s.value}</span>
                  <span className="text-xs leading-snug text-ondark/85">{s.label}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
