import { useState } from "react";
import { ArrowUpRight, TeaBag, EnvelopeSimple, PresentationChart, ChatsCircle, MusicNotes } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import "./AIPrototypeGuide.css";

const cases = [
  {
    icon: TeaBag,
    path: "/prototype/alishan-tea-concierge/",
    zh: ["客服", "雲霧茶室", "「冬片賣完了，還有哪款適合送給怕苦的長輩？」",
      "把冬片切成售完，看看客服如何查庫存、改推現貨。",
      "讓客人用自己的話說口味、預算和送禮對象，再依追問調整推薦理由。",
      "庫存與價格查商品表，折扣交給店家核准。", "在客服對話上方選「接自己的 Gemini Key 試聊」。"],
    en: ["Service", "Cloud Mist Tea House", "“Winter Sprout sold out. What could I give someone who dislikes bitter tea?”",
      "Mark Winter Sprout as sold out. See how the rules redirect shoppers to an available tea.",
      "Let customers describe the recipient, taste and budget in their own words. Gemini can explain a different match as they follow up.",
      "The catalogue sets stock and prices. The shop approves discounts.", "Choose “Test with Gemini Key” above the chat."],
  },
  {
    icon: EnvelopeSimple,
    path: "/prototype/three-days-of-quiet/",
    zh: ["業務", "三天沒回", "「客戶沒回信，我要先降價 5% 嗎？」",
      "切換買家是否提過預算，看反問和跟進草稿怎麼變。",
      "帶入去識別的往來摘要，讓 AI 挑戰你的打算，指出還缺哪項證據。",
      "沉默的原因仍待確認。你決定是否讓價、要不要寄信。", "選「帶入我的案例」，再選協作方式。"],
    en: ["Sales", "Three Days of Quiet", "“No reply. Should I offer 5% off?”",
      "Change whether the buyer mentioned a budget. Compare the objections and follow-up drafts.",
      "Share an anonymised summary. Ask AI to challenge your plan and identify missing evidence.",
      "Silence has no proven cause. You decide whether to concede or send a reply.", "Choose “Use my case”, then select a mode."],
  },
  {
    icon: PresentationChart,
    path: "/prototype/four-pitches/",
    zh: ["行銷", "四種說法", "「同一款窗簾，怎麼向經銷商和設計師開場？」",
      "切換買家，看看同一份產品資料如何變成不同的提案。",
      "拿自己的手稿試講，讓 AI 扮演買家追問，並引用產品資料改寫開場。",
      "你要逐條核對規格與承諾，才能採用改稿。", "選「請外部 AI 扮演買家」。"],
    en: ["Marketing", "Four Pitches", "“Same curtain. How do I pitch it to a distributor and a designer?”",
      "Switch buyers and compare pitches built from the same product sheet.",
      "Give AI your draft. It can respond as the buyer and suggest a new opening tied to a product fact.",
      "Check specifications and promises before accepting a rewrite.", "Choose “Bring in an AI buyer”."],
  },
  {
    icon: ChatsCircle,
    path: "https://apchen1978.github.io/well-said/codex/negotiation.html",
    zh: ["談判", "Well Said", "「買家要我降一成，怎麼用英文回得有立場？」",
      "選一位買家，練五回合。按 Time Out 試一句更堅定的說法。",
      "讓 AI 根據你剛說的英文接著談，再從措辭和商務風險兩面給回饋。",
      "教練的建議只進草稿，由你決定下一句。", "點右上角「用自己的 AI」切換模式。"],
    en: ["Negotiation", "Well Said", "“The buyer wants 10% off. How can I stand my ground?”",
      "Choose a buyer for five practice rounds. Call Time Out to try a firmer phrase.",
      "Let the buyer respond to your actual wording. Get feedback on English and commercial risk.",
      "You decide what to say next.", "Open “用自己的 AI” at the top right. The practice interface is in Chinese."],
  },
  {
    icon: MusicNotes,
    path: "https://apchen1978.github.io/ai-lyrics-generator-demo/",
    zh: ["創作", "Lyrics Generator", "「第一句我想留著，下一句可以更有畫面嗎？」",
      "鎖住副歌第一句，對照下一句的三種預寫版本。",
      "描述自己的故事或意象，讓 AI 根據整段詞稿提出新的寫法和理由。",
      "鎖定的句子保留，改哪一句由作者決定。", "點「用自己的 AI」，選「複製貼回」或「連接 Gemini」。"],
    en: ["Writing", "Lyrics Generator", "“Keep the first line. Can the next one paint a picture?”",
      "Lock the first line of the chorus and compare three prepared alternatives.",
      "Describe your story. AI can suggest lines that fit the verse and explain each choice.",
      "Locked lines stay in place. The writer chooses the edit.", "Open “用自己的 AI” and choose “複製貼回” or Gemini."],
  },
];

export default function AIPrototypeGuide() {
  const { lang } = useLang();
  const [active, select] = useState(0);
  const en = lang === "en";
  const item = cases[active];
  const [, name, question, local, live, control, where] = item[lang];
  const href = item.path + (item.path.endsWith(".html") ? "" : "?lang=" + lang);
  return (
    <section className="ai-guide" id="ai-collaboration" aria-labelledby="ai-guide-heading">
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-14">
        <div className="ag-kicker">{en ? "PROTOTYPE　/　HUMAN × AI" : "原型　/　人機協作"}</div>
        <h2 id="ai-guide-heading">{en ? "What changes when you connect AI?" : "接上 AI，原型能多做什麼？"}</h2>
        <p className="ag-lead">{en
          ? "Each prototype shows what to check, which rules apply and who decides. Try the example first. Your API key connects the prototype to Gemini so it can respond to your own case."
          : "我把工作經驗做成原型，先讓你試一遍：查什麼、怎麼判斷、誰來拍板。API 金鑰是連線的鑰匙。用它接上 Gemini，AI 就能根據你的情境即時回應。"}</p>
        <div className="ag-choices" role="group" aria-label={en ? "Choose an example" : "選一個工作情境"}>
          {cases.map(({ icon: Icon, path, [lang]: [label] }, i) =>
            <button key={path} type="button" aria-pressed={active === i} aria-controls="ag-example" onClick={() => select(i)}>
              <Icon size={19} aria-hidden />{label}
            </button>)}
        </div>
        <div id="ag-example" aria-live="polite">
          <div className="ag-brief">
            <strong>{name}</strong>
            <h3>{question}</h3>
            <a href={href} target="_blank" rel="noopener noreferrer">{en ? "Try the prototype" : "打開原型試試"} <ArrowUpRight size={17} aria-hidden /></a>
            <small>{where}</small>
          </div>
          <dl>
            <div><dt>{en ? "Try without a key" : "免金鑰體驗"}</dt><dd>{local}</dd></div>
            <div><dt>{en ? "Connect Gemini" : "接上 Gemini"}</dt><dd>{live}</dd></div>
            <div><dt>{en ? "Your decision" : "仍由你決定"}</dt><dd>{control}</dd></div>
          </dl>
        </div>
        <div className="ag-notes">
          {active !== 0 && <p>{en ? "Already use an AI chat? Copy the prompt there and paste the reply back. No API key needed." : "已有慣用的 AI 聊天室？複製作品裡的指令，送出後把回答貼回來，不必申請 API 金鑰。"}</p>}
          <p>{en ? "Direct connection uses your Gemini API key and sends text to Google. Charges may apply. Remove private details first. These examples are prewritten. Outcomes unverified." : "直接連線需自備 Gemini API 金鑰，文字會傳給 Google，可能計費。請先移除個資與機密。此處為預寫示範，成效未驗證。"}</p>
        </div>
        <p className="ag-closing">
          {en
            ? "A prototype shows how you think. A model extends what you can do. Human experience determines the quality of the result."
            : <><span>原型展示你的思維，</span><span>模型擴展你的能力，</span><span>人的經驗決定最後的品質。</span></>}
        </p>
      </div>
    </section>
  );
}
