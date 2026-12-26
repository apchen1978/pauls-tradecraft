import TradeCompass from "./TradeCompass.jsx";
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
    <section id="contact" className="relative isolate scroll-mt-24 overflow-hidden text-bone">
      <div className="relative mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-20">
        <TradeCompass />
        <div className="relative">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-16px" }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="max-w-2xl"
          >
            {t.contact.headline}
          </motion.h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--folio-secondary)]">
            {lang === "en"
              ? "Hiring or exploring a project? Tell me about the role or a decision your team needs help with. Please leave out customer names and quotes."
              : "想談職缺或團隊合作？來信說說角色，或一個需要主管拍板的決定。請勿附客戶名單或報價單。"}
          </p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-16px" }}
            transition={{ duration: 0.35, ease: "easeOut", delay: 0.12 }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <a
              href={emailHref}
              className="inline-flex min-h-11 items-center justify-center rounded-field px-7 py-3 text-sm font-semibold text-pine transition-all hover:brightness-110 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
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
