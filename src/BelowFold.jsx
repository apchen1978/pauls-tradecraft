import { lazy, Suspense } from "react";
import { useLang } from "./i18n.jsx";
import { currentPage } from "./portfolioPages.js";
import BeforeSailingFeature from "./components/BeforeSailingFeature.jsx";
import OrchestrationFeature from "./components/OrchestrationFeature.jsx";
import TradeRadarFeature from "./components/TradeRadarFeature.jsx";
import HomeDecisions from "./components/HomeDecisions.jsx";
import HomeGarage, { HomePlayLine } from "./components/HomeGarage.jsx";
import HomePaths from "./components/HomePaths.jsx";
import "./HomePaths.css";
import "./BelowFold.css";

// Keep all featured links in the initial render. Load the rest immediately
// and notify hash navigation only once the destination sections have mounted.
const CollectionPage = lazy(() => import("./CollectionPage.jsx"));
const HomeEnd = lazy(() => import("./HomeEnd.jsx"));

export default function BelowFold({ onReady }) {
  const { lang } = useLang();
  const home = currentPage === "home";
  const Content = home ? HomeEnd : CollectionPage;
  return (
    <>
      {home && (
        <div id="selected-works" className="scroll-mt-24 bg-[#0B101B]">
          <HomePlayLine />
          <div id="business-stories" className="scroll-mt-24">
            <TradeRadarFeature />
            <HomePaths />
            <OrchestrationFeature />
            <BeforeSailingFeature />
          </div>
          <HomeDecisions />
          <HomeGarage />
        </div>
      )}
      <Suspense fallback={
        <div className="page-loading" role="status">
          <span className="page-loading-dot" aria-hidden="true" />
          {lang === "en" ? "Loading…" : "載入中…"}
        </div>
      }>
        <Content lang={lang} onReady={onReady} />
      </Suspense>
    </>
  );
}
