import { useEffect } from "react";
import { CaretDown, ArrowUpRight, Path } from "@phosphor-icons/react";
import { useLang } from "./i18n.jsx";
import DecisionMoment from "./components/DecisionMoment.jsx";
import AnimatedStories from "./components/AnimatedStories.jsx";
import BeforeSailingFeature from "./components/BeforeSailingFeature.jsx";
import OrchestrationFeature from "./components/OrchestrationFeature.jsx";
import TradeRadarFeature from "./components/TradeRadarFeature.jsx";
import HomeDecisions from "./components/HomeDecisions.jsx";
import { BusinessShelf } from "./components/Hero.jsx";
import { collections, currentPage, exploreCollections, pageUrl } from "./portfolioPages.js";
import GarageFeature from "./components/GarageFeature.jsx";
import OneDeal from "./components/OneDeal.jsx";
import HumanAiEditorial from "./components/HumanAiEditorial.jsx";
import CollaborationStrip from "./components/CollaborationStrip.jsx";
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
import { MoreProjects } from "./components/Garage.jsx";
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

function CollectionIndex({ lang }) {
  return (
    <section id="explore-work" aria-labelledby="explore-heading" className="scroll-mt-24 px-4 py-10 md:px-6 md:py-16">
      <div className="mx-auto max-w-[1232px]">
        <h2 id="explore-heading">{lang === "en" ? "Explore more work" : "探索更多作品"}</h2>
        <ul className="mt-6 grid gap-x-12 md:grid-cols-2">
          {exploreCollections.map(({ key, id, hash, [lang]: [title, description] }) => (
            <li key={key} className="border-t border-gold/25 md:last:odd:col-span-full">
              <a href={pageUrl(id, lang, hash)} className="home-row group flex items-center justify-between gap-4 py-5 focus-visible:outline-2 focus-visible:outline-gold">
                <span>
                  <strong className="home-row-title text-lg group-hover:underline">{title}</strong>
                  <span className="mt-1 block text-sm leading-relaxed text-ondark">{description}</span>
                </span>
                <ArrowUpRight className="shrink-0 text-gold" size={20} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function CollectionPage({ lang }) {
  const en = lang === "en";
  const title = collections.find(({ id }) => id === currentPage)[lang][0];

  return (
    <>
      <section id="top" className="mx-auto max-w-7xl px-4 py-6 md:px-6">
        <a href={pageUrl("home", lang, "#explore-work")} className="inline-flex min-h-11 items-center text-sm text-gold hover:underline">
          {en ? "← Back to collections" : "← 返回首頁分館"}
        </a>
        <h1 className="mt-2 text-3xl font-semibold text-bone md:text-5xl">{title}</h1>
      </section>
      {currentPage === "business" && (
        <>
          <BusinessShelf />
          <OneDeal />
          <section id="after-rate-decision" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-10 md:px-6 md:pb-16">
            <a href={`/prototype/after-rate-decision/?lang=${lang}`} className="group grid gap-3 rounded-card border border-line bg-paper p-5 text-ink transition-colors hover:border-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber md:grid-cols-[1fr_auto] md:items-center md:p-7">
              <div>
                <p className="text-xs font-semibold tracking-widest text-moss">{en ? "MACRO ECONOMICS · INTERACTIVE" : "宏觀經濟 · 互動決策"}</p>
                <h2 className="mt-1 text-xl font-medium tracking-tight md:text-2xl">{en ? "After the Rate Decision" : "一碼之後"}</h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-moss">{en ? "Earnings rise, shares fall. Change interest rates, valuation and exchange-rate assumptions to see what happens to a tech company and an export order." : "企業獲利成長，股價卻跌了？改變利率、估值與匯率假設，看科技股與出口訂單如何連動。"} {en ? "Illustrative scenario." : "示範情境。"}</p>
              </div>
              <span className="font-semibold text-forest group-hover:text-amber">{en ? "Try the scenario →" : "親手試算 →"}</span>
            </a>
          </section>
          <GarageFeature name="sample" />
          <DecisionMoment />
          <WorksFlagship />
          <HumanAiEditorial />
          <Works />
          <Collection icon={Path} title={en ? "How I work" : "我的工作方式"} summary={en ? "What to check before committing to an order" : "從釐清需求到拍板，看看每一步要查哪些證據"}>
            <Capabilities />
            <SemanticaCaseStudy />
            <DealReadiness />
            <CommercialOutcomes />
          </Collection>
          <Library />
        </>
      )}
      {currentPage === "lab" && (
        <>
          <AiLabEntry />
          <PracticalSpotlight />
          <PracticalWorks />
          <GarageFeature name="quiet" />
          <CollaborationStrip />
          <AnimatedStories />
          <AIPrototypeGuide />
          <SelectedWorks />
        </>
      )}
      {currentPage === "english" && <WellSaidFeature />}
      {currentPage === "arts" && (
        <>
          <Showcase />
          <GarageFeature name="listen" />
        </>
      )}
      {currentPage === "more" && <MoreProjects />}
    </>
  );
}

export default function BelowFold({ onReady }) {
  const { lang } = useLang();
  useEffect(() => { onReady?.(); }, [onReady]);
  if (currentPage !== "home") return <CollectionPage lang={lang} />;
  return (
    <>
      <div id="selected-works" className="scroll-mt-24 bg-[#0B101B]">
        <div id="business-stories" className="scroll-mt-24">
          <TradeRadarFeature />
          <OrchestrationFeature />
          <BeforeSailingFeature />
        </div>
        <HomeDecisions />
      </div>
      <About />
      <CollectionIndex lang={lang} />
      <FlowLine />
      <Contact />
    </>
  );
}
