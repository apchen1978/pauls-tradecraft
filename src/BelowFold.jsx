import { useEffect } from "react";
import { CaretDown } from "@phosphor-icons/react";
import { useLang } from "./i18n.jsx";
import DecisionMoment from "./components/DecisionMoment.jsx";
import AnimatedStories from "./components/AnimatedStories.jsx";
import ThreeQuestions from "./components/ThreeQuestions.jsx";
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

function Collection({ title, summary, children }) {
  return (
    <details data-collection className="group/collection border-b border-line">
      <summary className="mx-auto flex max-w-7xl cursor-pointer list-none items-center justify-between gap-4 px-4 py-5 hover:bg-white/[0.025] focus-visible:outline-cyan md:px-6 md:py-6 [&::-webkit-details-marker]:hidden">
        <span className="grid flex-1 items-baseline gap-1 md:grid-cols-[35%_1fr]">
          <span className="text-lg font-semibold text-bone md:text-xl">{title}</span>
          <span className="text-sm leading-relaxed text-moss md:text-base">{summary}</span>
        </span>
        <CaretDown size={20} aria-hidden="true" className="shrink-0 text-cyan group-open/collection:rotate-180" />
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
      <div id="selected-works" className="scroll-mt-24"><OneDeal /></div>
      {/* Paul 2026-12-14: animations stay in the open path, not behind a fold. The market-signal sequence
          (12 signals filtered stage by stage, one released by a person) plays as it scrolls into view. */}
      <DecisionMoment />
      <AnimatedStories />
      <section id="explore-work" aria-labelledby="explore-heading" className="bg-[#0B101B]">
        <h2 id="explore-heading" className="mx-auto max-w-7xl border-b border-line px-4 pb-5 pt-9 text-2xl font-semibold text-gold md:px-6">
          {en ? "Explore by interest" : "依興趣看更多"}
        </h2>
        <Collection title={en ? "Practical tools" : "實用商務工具"} summary={en ? "From the first enquiry to a quote and repeat orders" : "從第一次詢問、開報價單，到讓客戶再回來"}>
          <PracticalWorks />
        </Collection>
        <Collection title={en ? "Business case studies" : "商業作品詳解"} summary={en ? "Buyer research, deal reviews, margin calculations and supplier selection" : "拆解買家篩選、接單條件、利潤試算與選廠依據"}>
          <ThreeQuestions />
          <WorksFlagship />
          <HumanAiEditorial />
          <Works />
        </Collection>
        <Collection title={en ? "How I work" : "我的工作方式"} summary={en ? "How I weigh the evidence before committing to an order" : "從釐清需求到拍板，看看每一步要查哪些證據"}>
          <Capabilities />
          <SemanticaCaseStudy />
          <DealReadiness />
          <CommercialOutcomes />
        </Collection>
        <Collection title={en ? "AI Lab" : "AI 協作實驗室"} summary={en ? "How I assign tasks, review AI output and run a pilot" : "分工、交叉覆核與企業導入試點"}>
          <CollaborationStrip />
          <AiLabEntry />
        </Collection>
        <Collection title={en ? "Brand & space" : "品牌與空間"} summary={en ? "MORI interiors and a walk through ROOMVERSE" : "MORI 軟裝官網與 ROOMVERSE 空間設計"}>
          <ImmersiveTeaser />
          <SelectedWorks />
        </Collection>
      </section>
      <About />
      <Showcase />
      <Collection title={en ? "Creative experiments" : "創意實驗"} summary={en ? "Digital Garage, games and everyday tools" : "創意孵化、遊戲與日常工坊"}>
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
