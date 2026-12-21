import { useLang } from "../i18n.jsx";

export default function Footer() {
  const { t, lang } = useLang();
  return (
    <footer className="border-t border-bone/10 bg-pine text-bone">
      <p className="mx-auto max-w-7xl px-4 pt-6 text-sm leading-relaxed text-ondark-meta md:px-6">
        {lang === "en"
          ? "Business demos use sample or synthetic data. Scripted exchanges are not live AI responses. Commercial outcomes are unverified. The documented AI run records the review process only."
          : "商務示範使用範例或合成資料，預寫對話並非即時模型輸出，商業成效未驗證。AI 協作實錄呈現實際查核過程，未寄出開發信。"}
      </p>
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm md:flex-row md:px-6">
        <p className="font-medium text-ondark">{t.footer.line}</p>
        <p className="text-ondark-meta">
          © {new Date().getFullYear()} {t.brand}. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
