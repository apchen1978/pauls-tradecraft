import { useEffect } from "react";
import { CaretDown, Briefcase, Files, Path, Cpu, Buildings } from "@phosphor-icons/react";
import { useLang } from "./i18n.jsx";
import DecisionMoment from "./components/DecisionMoment.jsx";
import AnimatedStories from "./components/AnimatedStories.jsx";
import ThreeQuestions from "./components/ThreeQuestions.jsx";
import BeforeSailingFeature from "./components/BeforeSailingFeature.jsx";
import MgQuickPlay from "./components/MgQuickPlay.jsx";
import OneDeal from "./components/OneDeal.jsx";
import HumanAiEditorial from "./components/HumanAiEditorial.jsx";
import CollaborationStrip from "./components/CollaborationStrip.jsx";
import ImmersiveTeaser from "./components/ImmersiveTeaser.jsx";
import { WorksFlagship, default as Works } from "./components/Works.jsx";
import DealReadiness from "./components/DealReadiness.jsx";
import SemanticaCaseStudy from "./components/SemanticaCaseStudy.jsx";
import PracticalWorks from "./components/PracticalWorks.jsx";
import Showcase from "./components/Showcase.jsx";
import SelectedWorks from "./components/SelectedWorks.jsx";
import AiLabEntry from "./components/AiLabEntry.jsx";
import FlowLine from "./components/FlowLine.jsx";
import Garage, { GamingWorld, EverydayWorkshop } from "./components/Garage.jsx";
import Capabilities from "./components/Capabilities.jsx";
import CommercialOutcomes from "./components/CommercialOutcomes.jsx";
import Library from "./components/Library.jsx";
import About from "./components/About.jsx";
import Contact from "./components/Contact.jsx";

import "./BelowFold.css";

function Collection({ icon: Icon, title, summary, eyebrow, ctaOpen, ctaClose, accent = false, children }) {
  return (
    <details data-collection className={`group/collection border-b border-line ${accent ? "border-t border-amber/25 bg-[#0C121D]" : ""}`}>
      <summary className="mx-auto flex max-w-7xl cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 md:py-6 hover:bg-white/[0.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan md:px-6 md:py-7 [&::-webkit-details-marker]:hidden">
        {Icon && <Icon className="collection-icon" size={26} weight="light" aria-hidden />}
        <span className="grid flex-1 items-baseline gap-1.5 md:grid-cols-[35%_1fr]">
          <span>
            {eyebrow && (
              <span className="mb-1.5 inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-gold/90">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
                {eyebrow}
              </span>
            )}
            <span className="collection-title block text-lg font-semibold text-bone md:text-xl">{title}</span>
          </span>
          <span className="text-sm leading-relaxed text-moss md:text-base">{summary}</span>
        </span>
        {ctaOpen ? (
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-amber/45 bg-amber/15 px-4 py-2 text-xs font-semibold text-gold transition group-hover/collection:border-amber/75 group-hover/collection:bg-amber/25 md:px-5 md:py-2.5 md:text-sm">
            <span className="group-open/collection:hidden">{ctaOpen}</span>
            <span className="hidden group-open/collection:inline">{ctaClose}</span>
            <CaretDown size={15} weight="bold" aria-hidden="true" className="shrink-0 transition-transform group-open/collection:rotate-180" />
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-ondark/90 transition group-hover/collection:border-cyan/45 group-hover/collection:bg-cyan/10 group-hover/collection:text-cyan">
            <CaretDown size={15} weight="bold" aria-hidden="true" className="shrink-0 text-cyan transition-transform group-open/collection:rotate-180" />
          </span>
        )}
      </summary>
      {children}
    </details>
  );
}

export default function BelowFold({ onReady }) {
  const { lang } = useLang();
  const en = lang === "en";
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  return (
    <>
      <div id="selected-works" className="scroll-mt-24">
        <BeforeSailingFeature />
        <OneDeal />
      </div>
      <MgQuickPlay />
      {/* Paul 2026-12-14: animations stay in the open path, not behind a fold. The market-signal sequence
          (12 signals filtered stage by stage, one released by a person) plays as it scrolls into view. */}
      <DecisionMoment />
      <AnimatedStories />
      <section id="explore-work" aria-labelledby="explore-heading" className="bg-[#0B101B]">
        <h2 id="explore-heading" className="mx-auto max-w-7xl border-b border-line px-4 pb-5 pt-9 text-2xl font-semibold text-gold md:px-6">
          {en ? "Explore by interest" : "依興趣看更多"}
        </h2>
        <Collection icon={Briefcase} title={en ? "Practical tools" : "實用商務工具"} summary={en ? "From the first enquiry to a quote and repeat orders" : "從第一次詢問、開報價單，到讓客戶再回來"}>
          <PracticalWorks />
        </Collection>
        <Collection icon={Files} title={en ? "Business case studies" : "商業作品詳解"} summary={en ? "Buyer research, deal reviews, margin calculations and supplier selection" : "拆解買家篩選、接單條件、利潤試算與選廠依據"}>
          <ThreeQuestions />
          <WorksFlagship />
          <HumanAiEditorial />
          <Works />
        </Collection>
        <Collection icon={Path} title={en ? "How I work" : "我的工作方式"} summary={en ? "How I weigh the evidence before committing to an order" : "從釐清需求到拍板，看看每一步要查哪些證據"}>
          <Capabilities />
          <SemanticaCaseStudy />
          <DealReadiness />
          <CommercialOutcomes />
        </Collection>
        <Collection icon={Cpu} title={en ? "AI Lab" : "AI 協作實驗室"} summary={en ? "How I assign tasks, review AI output and run a pilot" : "分工、交叉覆核與企業導入試點"}>
          <CollaborationStrip />
          <AiLabEntry />
        </Collection>
        <Collection icon={Buildings} title={en ? "Brand & space" : "品牌與空間"} summary={en ? "MORI interiors and a walk through ROOMVERSE" : "MORI 軟裝官網與 ROOMVERSE 空間設計"}>
          <ImmersiveTeaser />
          <SelectedWorks />
        </Collection>
      </section>
      <About />
      <Showcase />
      <Collection
        accent
        eyebrow={en ? "Side projects · Interactive Lab" : "作品集彩蛋 · 創意另翼"}
        title={en ? "Creative experiments" : "創意實驗"}
        summary={en ? "Digital Garage prototypes, narrative games and everyday tools beyond client work." : "創意孵化、互動遊戲與日常工坊——看看商業專案之外的好玩實驗。"}
        ctaOpen={en ? "Explore 3 spaces" : "展開探索 3 個創意實驗"}
        ctaClose={en ? "Collapse creative spaces" : "收合創意實驗"}
      >
        <Garage />
        <GamingWorld />
        <EverydayWorkshop />
      </Collection>
      <Library />
      <FlowLine />
      <Contact />
    </>
  );
}
