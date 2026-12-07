import { useEffect } from "react";
import { CaretDown } from "@phosphor-icons/react";
import { useLang } from "./i18n.jsx";
import DecisionMoment from "./components/DecisionMoment.jsx";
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

function FoldDrawer({ eyebrow, title, sub, children }) {
  return (
    <div className="border-b border-line bg-bone">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">
        <details className="group rounded-card border border-line bg-card/80 transition-colors open:border-cyan/30">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 md:px-6 md:py-5 [&::-webkit-details-marker]:hidden">
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan">{eyebrow}</p>
              <p className="mt-1 text-base font-semibold text-ink md:text-lg">{title}</p>
              <p className="mt-0.5 text-xs text-moss md:text-sm">{sub}</p>
            </div>
            <CaretDown size={18} weight="bold" aria-hidden="true" className="shrink-0 text-cyan transition-transform duration-200 group-open:rotate-180" />
          </summary>
          <div className="border-t border-line">{children}</div>
        </details>
      </div>
    </div>
  );
}

// Everything below the hero, split into its own chunk so the first paint does
// not wait on it. onReady fires once these sections are in the DOM, which is
// when a #hash link can find its target.
export default function BelowFold({ onReady }) {
  const { lang } = useLang();
  const isEn = lang === "en";
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  return (
    <>
      {/* Order (task card P1-3, move only): business body first, then AI Lab, then the immersive Showcase and selected works. */}
      <CollaborationStrip />
      <PracticalWorks />
      <ImmersiveTeaser />
      <ThreeQuestions />
      <OneDeal />
      <FlowLine />
      <WorksFlagship />
      <HumanAiEditorial />
      <Works />
      <FoldDrawer
        eyebrow={isEn ? "DEEP DIVE · ARCHITECTURE & DECISION FLOW" : "深度閱讀 · 決策拆解與架構判斷"}
        title={isEn ? "Expand decision walkthrough & architecture case study" : "展開完整決策拆解與架構取捨案例"}
        sub={
          isEn
            ? "Includes the 5-stage Decision Moment walkthrough and the controlled graph-vs-ledger architecture study."
            : "包含五段商務決策節點拆解，以及「何時不該加上複雜架構」對照實證案例。"
        }
      >
        <DecisionMoment />
        <SemanticaCaseStudy />
      </FoldDrawer>
      <AiLabEntry />
      <Showcase />
      <SelectedWorks />
      <FlowLine />
      <Garage />
      <GamingWorld />
      <EverydayWorkshop />
      <FlowLine />
      <Capabilities />
      <FoldDrawer
        eyebrow={isEn ? "DEEP DIVE · DEAL READINESS & OUTCOMES" : "深度閱讀 · 交易準備度與商務路徑"}
        title={isEn ? "Expand deal readiness checks & commercial outcome map" : "展開交易準備度檢核與商務情境對照"}
        sub={
          isEn
            ? "For visitors reviewing pre-commitment checks, risk framing, and full commercial decision paths."
            : "供進一步檢視承諾前風險清單、情境準備度與完整商務決策路徑。"
        }
      >
        <DealReadiness />
        <CommercialOutcomes />
      </FoldDrawer>
      <Library />
      <FlowLine />
      <About />
      <Contact />
    </>
  );
}
