import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

export default function BuiltWithAi() {
  const { lang } = useLang();
  const isEn = lang === "en";

  const copy = isEn
    ? {
        eyebrow: "HUMAN–AI OPERATING MODEL",
        headline: "Built With AI, Governed by Human",
        sub: "This portfolio itself is a live human–AI delivery system—not a slide deck about AI. Every commercial tool, 3D room, and bilingual page follows a strict division of ownership.",
        pillars: [
          {
            no: "01",
            role: "HUMAN JUDGMENT · PAUL",
            title: "Scope, risk boundaries & final sign-off",
            body: "Defines the real commercial question, accounting and payment guardrails, visual and audio direction, and release approval. Nothing ships without human review.",
          },
          {
            no: "02",
            role: "MULTI-AGENT AI EXECUTION",
            title: "Parallel research, prototyping & QA",
            body: "Orchestrates specialized AI agents across public-source research, React & Three.js prototypes, concept artwork, bilingual editing, and cross-viewport visual checks.",
          },
          {
            no: "03",
            role: "VERIFIABLE DISCIPLINE",
            title: "Facts separated from unknowns",
            body: "Every workflow splits verified facts, inferences, and unknowns into explicit columns—backed by 94+ automated logic and boundary checks with clean rollback.",
          },
        ],
        cta: "Read how I run AI workflows & approval gates",
        ctaHref: "/cases/how-i-run-ai-agents/#en",
        boundary: "Operating method and automated checks are real and inspectable; prototype tools use illustrative data and do not claim commercial ROI.",
      }
    : {
        eyebrow: "HUMAN–AI OPERATING MODEL · 人機協作剖面",
        headline: "Built With AI, Governed by Human",
        sub: "這個作品集本身，就是一套實際運轉的人機協作交付系統——不只是談論 AI 的簡報。從商業決策工具、3D 互動空間到雙語頁面，皆依明確分工與查核紀律完成。",
        pillars: [
          {
            no: "01",
            role: "人負責定界與把關 · PAUL",
            title: "定義問題、風險底線與最終核准",
            body: "負責拆解商業問題、設定會計與付款風控邊界、把關視覺與體驗品味；任何對外承諾與上線版本，皆由人親自審核後才放行。",
          },
          {
            no: "02",
            role: "多代理人 AI 協作執行",
            title: "平行推進研究、原型開發與測試",
            body: "將任務拆解交由多個 AI 代理人協作：公開資料研究、互動原型與 3D 場景實作、概念插畫、雙語編修與跨裝置畫面巡檢。",
          },
          {
            no: "03",
            role: "可查驗的工程與商業紀律",
            title: "已知與未知分開，每次改動可追溯",
            body: "工作底稿嚴格區分「已知事實、推論、未知」，上線前通過 94+ 項自動化邊界與邏輯驗證，保留獨立複核紀錄並確保隨時可回退。",
          },
        ],
        cta: "看完整工作方法與核准機制",
        ctaHref: "/cases/how-i-run-ai-agents/",
        boundary: "協作方法與自動化檢查為真實運作紀錄；各互動原型使用示意資料，不代表已驗證之商業成效或 ROI。",
      };

  return (
    <section
      id="human-ai-model"
      aria-labelledby="human-ai-model-heading"
      className="relative scroll-mt-24 border-b border-line bg-bone text-ink"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20">
        <div className="max-w-3xl">
          <p className="eyebrow text-cyan">{copy.eyebrow}</p>
          <h2
            id="human-ai-model-heading"
            className="mt-3 text-2xl font-semibold leading-[1.18] tracking-[-0.025em] text-ink md:text-[2.25rem]"
          >
            {copy.headline}
          </h2>
          <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-ondark md:text-base">
            {copy.sub}
          </p>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-4 md:mt-10 md:grid-cols-3 md:gap-5">
          {copy.pillars.map((item) => (
            <li
              key={item.no}
              className="flex flex-col rounded-card border border-line bg-card/90 p-5 backdrop-blur-md transition-colors hover:border-cyan/35 md:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold tracking-[0.12em] text-cyan">
                  {item.role}
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums text-amber">
                  {item.no}
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold leading-snug text-ink md:text-lg">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-moss">
                {item.body}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-col gap-3 rounded-field border border-line bg-paper/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-moss">{copy.boundary}</p>
          <a
            href={copy.ctaHref}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-cyan transition-colors hover:text-amber"
          >
            <span>{copy.cta}</span>
            <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
