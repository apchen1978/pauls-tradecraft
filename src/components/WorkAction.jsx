import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import "./WorkAction.css";

// Visual label inside a link. The card and its action share one focus stop.
export default function WorkAction({ children, external, cover }) {
  const { lang } = useLang();
  const Arrow = external ? ArrowUpRight : ArrowRight;
  return (
    <span className={cover ? "work-caption" : "work-action"}>
      {children}
      {external && <span className="sr-only">{lang === "en" ? " (opens in a new tab)" : "（另開分頁）"}</span>}
      <Arrow size={19} weight="bold" aria-hidden="true" />
    </span>
  );
}
