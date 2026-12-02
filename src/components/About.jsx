import { motion } from "motion/react";
import { useLang } from "../i18n.jsx";
import CoverImage from "./CoverImage.jsx";

export default function About() {
  const { lang, t } = useLang();
  const playbookHref = lang === "en" ? "/cases/global-hub-playbook/?lang=en" : "/cases/global-hub-playbook/";
  const gtmHref = lang === "en" ? "/cases/brand-gtm-playbook/?lang=en" : "/cases/brand-gtm-playbook/";
  return (
    <section id="about" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 md:px-6 md:py-36">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-24px" }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <p className="eyebrow">{t.about.eyebrow}</p>
          <h2 className="mt-6 text-[2rem] font-medium leading-[1.12] tracking-[-0.03em] md:text-[3.25rem]">{t.about.headline}</h2>
          <p className="mt-6 text-lg font-semibold text-ink">{t.about.intro}</p>
          <div className="mt-3 max-w-[52ch] space-y-4 text-base leading-relaxed text-moss">
            {t.about.narrative.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-12 border-t border-amber/45 pt-6 md:mt-16 md:pt-7">
            <p className="max-w-[28ch] text-xl font-semibold leading-[1.25] text-forest md:text-2xl">
              {t.about.signature.lead.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            <p className="mt-5 max-w-[42ch] text-sm leading-relaxed text-moss md:text-base">
              {t.about.signature.support.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            {t.about.signature.secondary && (
              <p className="mt-6 max-w-[48ch] text-xs font-medium leading-[1.35] text-forest md:text-xs">
                {t.about.signature.secondary.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </p>
            )}
            {(t.about.playbookCta || t.about.gtmCta) && (
              <div className="mt-7 flex flex-wrap gap-3">
                {t.about.playbookCta && (
                  <a
                    href={playbookHref}
                    className="inline-flex items-center gap-2 rounded-full border border-forest/25 bg-card px-5 py-2.5 text-sm font-medium text-forest transition-colors hover:border-forest hover:bg-forest hover:text-white"
                  >
                    <span>{t.about.playbookCta}</span>
                    <span aria-hidden="true">→</span>
                  </a>
                )}
                {t.about.gtmCta && (
                  <a
                    href={gtmHref}
                    className="inline-flex items-center gap-2 rounded-full border border-forest/25 bg-card px-5 py-2.5 text-sm font-medium text-forest transition-colors hover:border-forest hover:bg-forest hover:text-white"
                  >
                    <span>{t.about.gtmCta}</span>
                    <span aria-hidden="true">→</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </motion.div>

        <div className="flex flex-col gap-6">
          <figure className="overflow-hidden rounded-card border border-line surface-paper">
            <CoverImage
              src="/images/paul-art.webp"
              alt="Paul"
              className="aspect-[4/5] w-full object-cover object-[50%_32%]"
            />
          </figure>

          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-3">
            {t.about.stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-16px" }}
                transition={{ duration: 0.35, ease: "easeOut", delay: i * 0.05 }}
                className="flex flex-col items-center justify-center gap-1.5 bg-card px-6 py-8 text-center"
              >
                <span className="text-3xl font-medium tracking-[-0.02em] text-forest md:text-4xl">{s.value}</span>
                <span className="text-sm text-moss">{s.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
