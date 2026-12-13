import { useState } from "react";
import { motion } from "motion/react";
import { FlowArrow, Rocket, GlobeHemisphereWest, Network, ArrowUpRight, CaretDown } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { withDemoLang } from "../demoLinks.js";
import MarketingMap from "./MarketingMap.jsx";

const icons = [FlowArrow, Rocket, GlobeHemisphereWest, Network];
// Task card P2-3 (2026-12-07): source and decision desk link to their case pages;
// payment concentration is omitted from the homepage wall so link directly to its public demo.
const workflowLinks = {
  source: "/cases/overseas-lead-discovery/",
  cdd: "/cases/commercial-decision-desk/",
  payment: "https://apchen1978.github.io/payment-concentration-demo/",
};

export default function Capabilities() {
  const { lang, t } = useLang();
  const engagement = t.capabilities.engagement;
  // The long detail block (delivery flow, demand validation, supporting capabilities) is about 3,400px tall on a phone.
  // It starts folded below the tablet breakpoint and open on larger screens; the summary shows what is inside.
  const [detailOpen, setDetailOpen] = useState(() => typeof window === "undefined" || !window.matchMedia || window.matchMedia("(min-width: 768px)").matches);
  return (
    <section id="capabilities" className="scroll-mt-24 border-b border-line bg-bone">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-20">
        <div className="max-w-[66ch]">
          <p className="eyebrow">{t.capabilities.eyebrow}</p>
          <h2 className="headline-metallic mt-4 text-[1.85rem] font-semibold leading-[1.15] tracking-[-0.03em] md:text-[2.75rem]">{t.capabilities.headline}</h2>
          <p className="mt-3 text-base leading-relaxed text-ondark">{t.capabilities.tagline}</p>
        </div>

        <div className="glass-card hairline-gradient mt-8 rounded-card px-5 py-6 text-bone md:px-7 md:py-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-cyan">{engagement.eyebrow}</p>
          <h3 className="mt-2.5 max-w-[60ch] text-xl font-semibold leading-tight tracking-tight md:text-2xl">{engagement.title}</h3>
          <p className="mt-3 max-w-[66ch] text-sm leading-relaxed text-ondark md:text-base">{engagement.summary}</p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {engagement.offers.map((offer, index) => (
              <article key={offer.title} className="rounded-card border border-white/10 bg-[#07090E]/60 p-4 backdrop-blur-md transition-colors hover:border-cyan/35 md:p-5">
                <p className="font-mono text-xs font-semibold text-amber">//{String(index + 1).padStart(2, "0")}</p>
                <h4 className="mt-2 text-base font-semibold tracking-[-0.02em] text-bone md:text-lg">{offer.title}</h4>
                <p className="mt-2 text-sm font-medium leading-relaxed text-ondark">{offer.question}</p>
                <p className="mt-3 font-mono text-xs font-medium text-ondark-meta">{offer.proof}</p>
              </article>
            ))}
          </div>

          <a
            href="#deal-readiness"
            className="btn-gold-tech mt-6 inline-flex items-center justify-center gap-2 rounded-field bg-gold px-6 py-2.5 text-sm font-semibold text-pine transition-all hover:brightness-110 active:scale-[0.98]"
          >
            {engagement.cta}
            <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
          </a>
          <p className="mt-4 max-w-3xl text-xs leading-relaxed text-ondark-meta">{engagement.boundary}</p>
        </div>

        <MarketingMap />

        <details open={detailOpen} onToggle={(e) => setDetailOpen(e.currentTarget.open)} className="group mt-16">
          <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 rounded-card border border-line surface-paper px-5 py-4 text-sm font-semibold text-forest transition-colors hover:border-forest/35 md:px-6 [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">{t.capabilities.detailExpand}</span>
            <span className="hidden group-open:inline">{t.capabilities.detailCollapse}</span>
            <CaretDown size={16} weight="bold" aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" />
          </summary>

        <div className="mt-16 border-t border-line pt-8 md:mt-20 md:pt-10">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-moss">{t.capabilities.delivery.eyebrow}</p>
            <h3 className="mt-3 text-2xl font-medium tracking-[-0.02em] md:text-3xl">{t.capabilities.delivery.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-moss md:text-base">{t.capabilities.delivery.intro}</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-forest">
            <a href={`${workflowLinks.source}?lang=${lang}`} className="underline decoration-forest/25 underline-offset-4 transition-colors hover:text-amber">{t.capabilities.delivery.sourceCta} →</a>
            <a href={`${workflowLinks.cdd}?lang=${lang}`} className="underline decoration-forest/25 underline-offset-4 transition-colors hover:text-amber">{t.capabilities.delivery.cddCta} →</a>
            <a href={withDemoLang(workflowLinks.payment, lang)} target="_blank" rel="noopener noreferrer" className="underline decoration-forest/25 underline-offset-4 transition-colors hover:text-amber">{t.capabilities.delivery.paymentCta} →</a>
          </div>
          <div className="mt-8 grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-12">
            <div className="border-l-2 border-forest/20 pl-5">
              <h4 className="text-sm font-semibold text-forest">{t.capabilities.delivery.discoveryLabel}</h4>
              <div className="mt-5 grid gap-6">
                {t.capabilities.delivery.steps.slice(0, 2).map((step) => (
                  <article key={step.title} className="border-t border-forest/15 pt-4">
                    <h5 className="text-base font-medium tracking-[-0.02em]">{step.title}</h5>
                    <p className="mt-2 text-sm leading-relaxed text-moss">{step.body}</p>
                  </article>
                ))}
              </div>
            </div>
            <div className="border-l-2 border-amber/45 pl-5">
              <h4 className="text-sm font-semibold text-forest">{t.capabilities.delivery.decisionLabel}</h4>
              <div className="mt-5 grid gap-6 md:grid-cols-3 md:gap-5">
                {t.capabilities.delivery.steps.slice(2).map((step) => (
                  <article key={step.title} className="border-t border-forest/15 pt-4">
                    <h5 className="text-base font-medium tracking-[-0.02em]">{step.title}</h5>
                    <p className="mt-2 text-sm leading-relaxed text-moss">{step.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-7 max-w-3xl text-xs leading-relaxed text-moss">{t.capabilities.delivery.boundary}</p>
        </div>

        <div className="mt-16 border-t border-line pt-8 md:mt-20 md:pt-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-moss">{t.capabilities.demandLab.eyebrow}</p>
            <h3 className="mt-3 text-2xl font-medium tracking-[-0.02em] md:text-3xl">{t.capabilities.demandLab.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-moss md:text-base">{t.capabilities.demandLab.intro}</p>
          </div>
          <div className="mt-8 grid gap-0 border-y border-line md:grid-cols-3 md:divide-x md:divide-line">
            {t.capabilities.demandLab.cases.map((item) => (
              <article key={item.label} className="border-b border-line py-5 last:border-b-0 md:border-b-0 md:px-6 md:first:pl-0 md:last:pr-0">
                <p className="text-xs font-medium text-moss">{item.label}</p>
                <h4 className="mt-2 text-base font-medium tracking-[-0.02em]">{item.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-moss">{item.body}</p>
              </article>
            ))}
          </div>
          <p className="mt-4 text-xs font-medium text-moss">{t.capabilities.demandLab.note}</p>
        </div>

        <h3 className="mt-16 text-xl font-medium tracking-[-0.02em] md:text-2xl">{t.capabilities.supportingHeadline}</h3>
        <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-10 sm:grid-cols-2">
          {t.capabilities.items.map((item, i) => {
            const Icon = icons[i % icons.length];
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-16px" }}
                transition={{ duration: 0.35, ease: "easeOut", delay: (i % 2) * 0.05 }}
                className="border-t-2 border-forest/15 pt-5"
              >
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-field bg-forest/10 text-forest">
                    <Icon size={20} weight="duotone" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-xs font-semibold tabular-nums text-amber">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <h3 className="text-base font-medium tracking-[-0.02em]">{item.title}</h3>
                    </div>
                    <p className="mt-1 text-xs font-medium text-moss">{item.tags}</p>
                    <p className="mt-2 text-sm leading-relaxed text-moss">{item.desc}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
        </details>
      </div>
    </section>
  );
}
