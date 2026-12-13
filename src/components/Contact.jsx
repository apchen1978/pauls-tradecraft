import { motion } from "motion/react";
import { FilePdf } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

export default function Contact() {
  const { lang, t } = useLang();
  // GitHub Actions 部署時由 scripts/make-onepager.mjs 自動生成雙語 One-Pager PDF
  const onePagerUrl =
    lang === "en"
      ? "/files/Paul-Tradecraft-OnePager-EN.pdf"
      : "/files/Paul-Tradecraft-OnePager-ZH.pdf";
  const emailHref =
    lang === "en"
      ? "mailto:paulchen1978@gmail.com?subject=Saw%20your%20site%20%E2%80%94%20let%27s%20talk&body=Hi%20Paul%2C%20I%20saw%20your%20site%20and%20would%20like%20to%20talk."
      : "mailto:paulchen1978@gmail.com?subject=%E7%B6%B2%E7%AB%99%E4%B8%8A%E7%9C%8B%E5%88%B0%EF%BC%8C%E6%83%B3%E8%81%8A%E8%81%8A&body=Paul%20%E4%BD%A0%E5%A5%BD%EF%BC%8C%0A%0A%E6%88%91%E5%9C%A8%E7%B6%B2%E7%AB%99%E4%B8%8A%E7%9C%8B%E5%88%B0%EF%BC%8C%E6%83%B3%E8%81%8A%E8%81%8A%E3%80%82";
  return (
    <section id="contact" className="relative isolate scroll-mt-24 overflow-hidden bg-gradient-to-b from-[#07090E] to-[#0B101B] text-bone">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[18rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan/10 blur-3xl" />
        <div className="absolute left-[38%] top-[58%] h-[14rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber/10 blur-3xl" />
      </div>
      <div className="relative mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20">
        <div className="glass-card hairline-gradient mx-auto max-w-4xl rounded-card px-6 py-12 text-center md:px-12 md:py-16">
          <span aria-hidden="true" className="hero-gem mx-auto mb-5 block size-2.5 rounded-full bg-cyan" />
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-16px" }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="headline-metallic mx-auto max-w-2xl text-[1.9rem] font-semibold leading-[1.18] tracking-[-0.03em] md:text-[2.75rem]"
          >
            {t.contact.headline}
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-16px" }}
            transition={{ duration: 0.35, ease: "easeOut", delay: 0.12 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
          >
            <a
              href={emailHref}
              className="btn-gold-tech inline-flex min-h-11 items-center justify-center rounded-field bg-gold px-7 py-3 text-sm font-semibold text-pine transition-all hover:brightness-110 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {t.contact.cta}
            </a>
            <a
              href={onePagerUrl}
              download
              className="inline-flex min-h-11 items-center gap-2 rounded-field border border-white/20 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-ondark backdrop-blur-sm transition-colors hover:border-cyan/55 hover:text-cyan focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
            >
              <FilePdf size={16} weight="bold" className="shrink-0 text-cyan" />
              {t.contact.onePager}
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
