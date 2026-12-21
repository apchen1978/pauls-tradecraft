import { useEffect } from "react";
import { CaretDown, Briefcase, Files, Path, Buildings } from "@phosphor-icons/react";
import { useLang } from "./i18n.jsx";
import DecisionMoment from "./components/DecisionMoment.jsx";
import AnimatedStories from "./components/AnimatedStories.jsx";
import BeforeSailingFeature from "./components/BeforeSailingFeature.jsx";
import TradeRadarFeature from "./components/TradeRadarFeature.jsx";
import OrchestrationFeature from "./components/OrchestrationFeature.jsx";
import MgQuickPlay from "./components/MgQuickPlay.jsx";
import GarageFeature from "./components/GarageFeature.jsx";
import OneDeal from "./components/OneDeal.jsx";
import HumanAiEditorial from "./components/HumanAiEditorial.jsx";
import CollaborationStrip from "./components/CollaborationStrip.jsx";
import ImmersiveTeaser from "./components/ImmersiveTeaser.jsx";
import { WorksFlagship, default as Works } from "./components/Works.jsx";
import DealReadiness from "./components/DealReadiness.jsx";
import SemanticaCaseStudy from "./components/SemanticaCaseStudy.jsx";
import PracticalWorks, { PracticalSpotlight } from "./components/PracticalWorks.jsx";
import WellSaidFeature from "./components/WellSaidFeature.jsx";
import Showcase from "./components/Showcase.jsx";
import SelectedWorks from "./components/SelectedWorks.jsx";
import AiLabEntry from "./components/AiLabEntry.jsx";
import AIPrototypeGuide from "./components/AIPrototypeGuide.jsx";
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
        <MgQuickPlay />
        <TradeRadarFeature />
        <OrchestrationFeature />
        <OneDeal />
        <GarageFeature name="sample" />
      </div>
      <About />
      <GarageFeature name="quiet" />
      <WellSaidFeature />
      <PracticalSpotlight />
      <CollaborationStrip />
      <AIPrototypeGuide />
      <AiLabEntry />
      {/* Paul 2026-12-14: animations stay in the open path, not behind a fold. The market-signal sequence
          (12 signals filtered stage by stage, one released by a person) plays as it scrolls into view. */}
      <DecisionMoment />
      <AnimatedStories />
      <GamingWorld />
      <Showcase />
      <GarageFeature name="listen" />
      <section id="explore-work" aria-labelledby="explore-heading" className="bg-[#0B101B]">
        <div className="mx-auto max-w-7xl border-b border-line px-4 pb-5 pt-9 md:px-6">
          <h2 id="explore-heading" className="text-2xl font-semibold text-gold">
            {en ? "Explore by interest" : "依興趣看更多"}
          </h2>
          <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-moss">
            {en
              ? "Everything below is a demo. Outcomes are not verified."
              : "以下展開的作品都是示範，成效未驗證。"}
          </p>
        </div>
        <Collection icon={Briefcase} title={en ? "Practical tools" : "實用商務工具"} summary={en ? "From the first enquiry to a quote and repeat orders" : "從第一次詢問、開報價單，到讓客戶再回來"}>
          <PracticalWorks />
        </Collection>
        <Collection icon={Files} title={en ? "Full catalog" : "全部作品目錄"} summary={en ? "The four decisions above are the main line. The rest of the work is listed here." : "上方四個決定是主線。其餘作品集中在這裡，展開看做法。"}>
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
        <Collection icon={Buildings} title={en ? "Brand & space" : "品牌與空間"} summary={en ? "MORI interiors and a walk through ROOMVERSE" : "MORI 軟裝官網與 ROOMVERSE 空間設計"}>
          <ImmersiveTeaser />
          <SelectedWorks />
        </Collection>
      </section>
      <Collection
        accent
        eyebrow={en ? "Side projects · Interactive Lab" : "作品集彩蛋 · 創意另翼"}
        title={en ? "Creative experiments" : "創意實驗"}
        summary={en ? "Games, trade stories and interactive prototypes from the Digital Garage." : "從打字遊戲到展後送樣，走進創意孵化的互動實驗。"}
        ctaOpen={en ? "Explore the Garage" : "展開創意孵化"}
        ctaClose={en ? "Collapse creative spaces" : "收合創意實驗"}
      >
        <Garage />
      </Collection>
      <EverydayWorkshop />
      <Library />
      <FlowLine />
      <Contact />
    </>
  );
}
