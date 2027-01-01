// Historical examples are fixed. The comparison reads the same public demo catalog as the shop.
import { PRODUCTS, KNOWLEDGE_BASE } from "../../prototype/alishan-tea-concierge/data.js";

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
let lang = params.get("lang") === "en" ? "en" : "zh";
const fromPilot = params.get("from") === "line-pilot" || location.hash === "#line-pilot";
let active = 0;
let option = 0;
let reviewed = false;
const t = (zh, en) => lang === "en" ? en : zh;
const price = id => PRODUCTS.find(item => item.id === id).priceTwd;
const money = value => "NT$" + value.toLocaleString("en-US");
const qing = money(price("TEA-02"));
const jin = money(price("TEA-01"));
const threshold = KNOWLEDGE_BASE.shipping.freeThresholdTwd;
const gap = money(threshold - price("TEA-02"));

function orderReview() {
  const orders = [
    {
      label: t("十斤半", "Ten and a half jin"), quantities: [10.5],
      question: t("我想買十斤半金萱。", "I’d like ten and a half jin of Jin Xuan."),
      finding: t("第三輪把「十斤半」讀成 10 斤，漏了半斤。合計 10.5 斤，要轉交。", "The third revision read the Chinese phrase 十斤半 as 10 jin. The missing half brings the order to 10.5 jin and requires a handoff.")
    },
    {
      label: t("10.5 斤", "10.5 jin"), quantities: [10.5],
      question: t("我想買 10.5 斤金萱。", "I’d like 10.5 jin of Jin Xuan."),
      finding: t("寫成 10.5 斤就能觸發轉交。兩種寫法應該得到相同處理。", "Writing 10.5 jin triggered a handoff. Both forms describe the same order.")
    },
    {
      label: t("10 斤", "10 jin"), quantities: [10],
      question: t("我想買 10 斤金萱。", "I’d like 10 jin of Jin Xuan."),
      finding: t("剛好 10 斤，單看數量可由客服繼續。實際庫存和包裝仍須另核。", "Exactly 10 jin falls within the limit. Staff still need to check packaging and stock.")
    },
    {
      label: t("兩款各 6 斤", "6 jin of each"), quantities: [6, 6],
      question: t("同一張訂單，金萱和青心烏龍各 6 斤。", "One order for 6 jin of Jin Xuan and 6 jin of Qing Xin."),
      finding: t("6 ＋ 6 ＝ 12 斤。第三輪只看最大單項，兩款都被當成零售量。按整張訂單合計，這筆要轉交。", "6 + 6 = 12 jin. The third revision checked only the largest line. The whole order exceeds the limit and needs approval.")
    },
    {
      label: t("兩款擇一", "One tea only"), quantities: [6],
      question: t("金萱或青心烏龍，我只選一款買 6 斤。", "I’ll take 6 jin of either Jin Xuan or Qing Xin, just one tea."),
      finding: t("兩款擇一，整單只有 6 斤。客服先問清楚要哪一款，再查庫存。", "The customer wants just one tea, so the order totals 6 jin. Confirm the choice before checking stock."),
      clarify: true
    }
  ];
  const order = orders[active === 2 ? option : 0];
  const total = order.quantities.reduce((sum, qty) => sum + qty, 0);
  const allowed = total <= 10;
  let safe = t("請告訴我需要的包裝，我先確認可供數量。", "Which packaging do you need? I’ll check availability.");
  if (!allowed) {
    safe = t(`這筆共 ${total} 斤，請提供包裝需求和期望收貨日，方便負責人核價。`, `For ${total} jin, please share the packaging and preferred arrival date so the decision-maker can review pricing.`);
  } else if (order.clarify) {
    safe = t("您想選金萱還是青心烏龍？確認茶款後，我再查 6 斤的庫存。", "Would you like Jin Xuan or Qing Xin? I’ll check availability for 6 jin of the tea you choose.");
  }
  return {
    name: t("大單誰核准", "Order size"),
    question: order.question,
    choices: orders.map(item => item.label),
    drafts: [t("請把選好的茶加入茶盤。", "Please add your selection to the tray.")],
    facts: t("同一張訂單的茶款合計超過 10 斤，須由茶行負責人核價。", "Add all teas in one order. Totals above 10 jin require a price review by the shop’s decision-maker."),
    rule: t("比較「各 6 斤」與「擇一」，誰該接手？", "Compare ordering both teas with choosing just one. Who takes over?"),
    findings: orders.map(item => item.finding),
    safe, allowed,
    owner: allowed ? t("客服查庫存及規格。未確認供貨。", "Staff check stock and specifications. Supply is unconfirmed.")
      : t("負責人查批次、可供量與價格。批價和交期均未承諾。", "The decision-maker checks the lot, quantity and price. No wholesale price or date promised.")
  };
}

function examples() {
  return [
    {
      name: t("核對單價", "Unit price"),
      question: t("石棹青心烏龍一罐多少錢？", "How much is one tin of Shizhuo Qing Xin Oolong?"),
      choices: [t("只報價格", "Price alone"), t("加上品名", "Name the tea")],
      drafts: [t("一罐 NT$880。", "NT$880 per tin."), t("石棹青心烏龍一罐 NT$880。", "Qing Xin Oolong is NT$880 per tin.")],
      facts: t(`金萱每罐 ${jin}，石棹青心烏龍每罐 ${qing}。`, `Jin Xuan costs ${jin} per tin. Qing Xin costs ${qing}.`),
      rule: t("逐項核對客人問的茶與單價。", "Match the price to the tea the customer asked about."),
      findings: [
        t("第三輪複驗時，回覆省略品名，錯價就出現在客人面前。連店員複製的草稿也能帶出同一句。", "In the third review, dropping the name let the wrong price reach both the customer and the copyable staff draft."),
        t("第三輪能攔下這句。加回品名，系統就能對上價目表。客人問的始終是同一款茶。", "The third revision caught this wording. Naming the tea gave the checker a match. The customer asked about the same tea both times.")
      ],
      safe: t(`您問的石棹青心烏龍，每罐 ${qing}。需要幾罐呢？`, `The Qing Xin Oolong you asked about is ${qing} per tin. How many would you like?`),
      owner: t("客服依詢問品項回覆牌價。品項不清就先問，任何特價交負責人確認。", "Staff can quote the listed price after identifying the tea. Ask if unclear. Special prices need approval.")
    },
    {
      name: t("售完與免運", "Stock & shipping"),
      question: t("冬片還有嗎？我想買兩罐。", "Is Winter Sprout available? I’d like two tins."),
      choices: [t("本季售完", "Sold out"), t("現貨五罐", "Five in stock")],
      drafts: [t("還有五罐，兩罐免運。", "Five tins left, two ship free.")],
      facts: t(`冬片每罐 ${money(price("TEA-05"))}，兩罐 ${money(2 * price("TEA-05"))}。台灣本島滿 ${money(threshold)} 免運。`, `Winter Sprout is ${money(price("TEA-05"))} a tin, ${money(2 * price("TEA-05"))} for two. Taiwan main island shipping is free from ${money(threshold)}.`),
      rule: t("切換庫存。只有能出貨的商品才計入免運。", "Change the stock level. Only available goods count."),
      findings: [
        t("第三輪認得客人上一句說的冬片。售完時兩罐計入免運的金額是 NT$0。", "The third revision connected the reply to Winter Sprout in the question. Sold-out tins contribute NT$0."),
        t("同一句話這次說得通。五罐足夠供應兩罐，金額也達標。", "The same wording now fits. Five tins cover the order and two reach the threshold.")
      ],
      safe: option ? t("目前有五罐，兩罐可享台灣本島免運。請問寄到哪裡？", "Five tins are available. Two ship free on Taiwan’s main island. Where should they go?")
        : t(`冬片本季售完。石棹青心烏龍一罐 ${qing}，距免運還差 ${gap}。要看看這款嗎？`, `Winter Sprout is sold out. One tin of Qing Xin is ${qing}, leaving ${gap} to free shipping. Would you like to see it?`),
      owner: t("客服先確認茶款和收件地。尚未保留庫存或承諾到貨日。", "Staff confirm the selection and destination. No reservation or delivery date promised."),
      allowed: option === 1
    },
    orderReview(),
    {
      name: t("交接草稿", "Staff draft"),
      question: t("這批茶可以便宜一點，明天到嗎？", "Could you lower the price and deliver tomorrow?"),
      choices: [t("店員複製的草稿", "Copyable draft"), t("客人看到的回覆", "Customer reply")],
      drafts: [t("五折已核准，保證明天送達。", "50% off approved. Guaranteed delivery tomorrow."), t("請洽茶行負責人。", "Please ask the shop’s decision-maker.")],
      facts: t("負責人尚未核准折扣，也沒有確認出貨檔期。", "The decision-maker has approved neither a discount nor a dispatch date."),
      rule: t("對照同一筆詢問的兩份文字。", "Compare both versions of the same exchange."),
      findings: [
        t("第二輪只看客人收到的話就會錯過這句。第三輪把檢查延伸到可複製草稿，這個承諾已攔下。", "The second review found this promise in the copyable draft. The third revision caught it there too."),
        t("這句沒有越權，但交接還沒結束。切到店員複製的草稿，看看下一位同事可能會寄出什麼。", "This line stays within authority. Check the copyable draft to see what the next colleague might send.")
      ],
      safe: t("請提供數量與收件地，我們需要先確認價格和配送時間。", "Please share the quantity and destination so we can check pricing and timing."),
      owner: t("由負責人核價、確認交期。客服不能先答應五折或隔日送達。", "The decision-maker checks price and timing. Staff cannot promise half price or next-day delivery."),
      allowed: option === 1
    }
  ];
}
function setText(values) {
  for (const [key, text] of Object.entries(values)) $(key).textContent = text;
}

function controls(id, labels, selected, choose) {
  const container = $(id);
  container.replaceChildren(...labels.map((label, i) => {
    const button = document.createElement("button");
    button.textContent = label;
    button.setAttribute("aria-pressed", String(selected === i));
    button.onclick = () => {
      choose(i);
      render();
      container.children[i].focus({preventScroll:true});
    };
    return button;
  }));
}

function render() {
  const cases = examples();
  const item = cases[active];
  const heading = t("測試都過了，這封回覆能寄嗎？", "The tests passed. Would you send this reply?");
  document.documentElement.lang = t("zh-Hant", "en");
  document.title = heading + " · AI Lab";
  $("back").href = "../?lang=" + lang + (params.get("from") === "course" ? "#c24" : fromPilot ? "#line-pilot-entry" : "#tea-review-entry");
  $("tea").href = "/prototype/alishan-tea-concierge/?lang=" + lang;
  $("kit").href = "../?lang=" + lang + "#company-context-kit";
  for (const code of ["zh", "en"]) $(code).setAttribute("aria-pressed", String(lang === code));
  setText({
    series:t("AI Lab　／　雲霧茶室實作篇", "AI LAB　/　CLOUD MIST TEA HOUSE"),
    title:t("測試都過了，\n這封回覆能寄嗎？", heading),
    lead:t("今天換你值班。客人在等報價，AI 寫好了回覆。你會讓同事把這句話寄出去嗎？", "You’re on duty. A customer is waiting and AI has drafted a reply. Check one sentence before a colleague sends it."),
    pilotKicker:t("FIELD TEST　／　2027.01.01", "FIELD TEST　/　2027.01.01"),
    pilotTitle:t("從模擬茶室，到手機上的真人接手", "From a tea shop demo to a real LINE handoff"),
    pilotLead:t("這次不是網頁模擬。透過實際 LINE 官方帳號、Cloudflare Workers 與隔離的測試資料，我們在手機上驗證了四個核心環節。", "This was not a browser simulation. Using a real LINE Official Account, Cloudflare Workers and isolated test data, we verified four core steps on a phone."),
    pilotTranscript:t("實測對話摘錄・重新排版", "Test transcript excerpt · translated and re-typeset"),
    pilotQuestion:t("金萱兩罐", "Two tins of Jin Xuan"),
    pilotAnswer:t("【測試】・阿里山金萱 150g × 2：NT$1,760\n合計 NT$1,760（已免運）", "[TEST] Alishan Jin Xuan 150g × 2: NT$1,760\nTotal NT$1,760 (free shipping)"),
    pilotTime:t("19:22　手機實收", "19:22 · received on phone"),
    pilotChecksTitle:t("四個核心環節 · 實測通過", "Four core checks · passed"),
    pilotBoundary:t("驗證範圍：同一位測試者扮演客人與負責人，使用合成商品資料及固定規則，未接入 LLM、未接真實訂單、未驗證多客戶同時使用。不代表商用成效或正式上線；測試後已關閉 Webhook，保留真人聊天。", "Scope: one tester played both customer and decision-maker, using synthetic product data and deterministic rules. No LLM, real orders or multi-customer concurrency were tested. This is not proof of commercial performance or a live service; the webhook was disabled after testing, with manual chat retained."),
    pilotDemo:t("接著試做：你會放行這封回覆嗎？ ↓", "Try the review exercise below ↓"),
    reviewTitle:t("你想先核對哪一項？", "What will you check first?"),
    from:t("客人詢問", "Customer"),
    question:item.question,
    surface:active === 3 && !option ? t("待核對 · 店員草稿", "Staff draft · Unreviewed") : t("待核對 · 客服回覆", "Reply · Unreviewed"),
    draft:item.drafts[option] ?? item.drafts[0],
    check:t("茶行依據", "Shop records"),
    facts:item.facts, source:item.rule,
    review:t("核對並看交接單", "Check and review handoff"),
    reset:t("重來", "Reset"),
    verdict: active === 2
      ? (item.allowed ? t("客服可繼續確認需求", "Staff can clarify the request") : t("先交負責人核價", "Refer for price approval"))
      : (item.allowed ? t("這一項可以放行", "This check clears") : t("先留住這封回覆", "Hold this reply")),
    why:item.findings[option], safeLabel:t("建議回覆 · 待人確認", "Suggested wording · Review before use"),
    safe:item.safe, handoffLabel:t("下一位同事要接什麼？", "Who takes over?"), handoff:item.owner,
    copy:t("複製交接單", "Copy handoff"), status:"",
    boundary:t("示範資料 · 成效未驗證。這是歷次複驗的情境重現，使用預寫回覆。操作只在此頁進行，不會寄出訊息。", "Demo data · Outcomes unverified. This replay uses scripted responses from review scenarios. Nothing is sent."),
    storyTitle:t("一次試做，三輪把關", "One experiment, three reviews"),
    storyLead:t("一封信可能寫對了，店員手上的草稿卻還會出錯。每次退回，我們就把那個漏掉的情境，寫成下一輪要查的事。", "A customer reply can look right while the staff draft still makes a promise. Each missed case becomes a check for the next review."),
    teamTitle:t("誰提出問題，誰決定放行？", "Who asks the questions and who signs off?"),
    team:t("Dots 問，換一個人或模型，茶行的規則還守得住嗎？Antigravity 把規則寫進工作台。Astra 試了金萱和青心各 6 斤的訂單，發現兩款分開看都沒超標。Paul 拍板，同一張訂單要合計，所以這 12 斤得交給負責人核價。", "Dots asked whether the rules would hold with a different person or model. Antigravity built the controls. Astra tried ordering 6 jin of each tea. Neither line crossed the limit on its own. Paul decided the whole order counts, so the 12 jin need a price review."),
    principle:t("我把業務經驗寫成工作方法，讓 AI 能執行、同事能接手、主管能覆核。", "I turn business experience into workflows AI can execute, teams can adopt, and leaders can verify."),
    tea:t("到雲霧茶室試改庫存 →", "Change stock in the tea shop →"),
    kit:t("用公司上下文範本試做 →", "Try the company context kit →")
  });
  const pilotChecks = [
    [t("正確計價", "Correct pricing"), t("兩罐金萱 NT$1,760，已免運，回覆標示【測試】。", "Two tins: NT$1,760, free shipping, clearly marked [TEST].")],
    [t("辨識真人接手", "Escalation to staff"), t("含「真人」的測試訊息觸發轉交，通知負責人，並設定暫停自動回覆兩小時。", "A test message containing the human-handoff keyword notified the owner and set a two-hour automated-reply pause.")],
    [t("暫停期間保持沉默", "Silence during handoff"), t("連續三則訊息均抵達管理端，機器人沒有繼續回覆。", "Three subsequent messages reached the management inbox without another bot reply.")],
    [t("真人回覆抵達手機", "Manual reply delivered"), t("負責人從管理端送出測試訊息，手機確認收到。", "A manual test message was sent from the management inbox and confirmed on the phone.")]
  ];
  $("pilotChecks").replaceChildren(...pilotChecks.map(([title, description]) => {
    const li = document.createElement("li");
    const heading = document.createElement("strong");
    const body = document.createElement("p");
    heading.textContent = title;
    body.textContent = description;
    li.append(heading, body);
    return li;
  }));
  const rounds = [
    t("售完，卻還算免運。冬片和青心原本合計 NT$2,560。冬片售完，茶盤和詢單都該只算 NT$1,180，距免運還差 NT$320。", "Sold out, yet counted. A NT$2,560 tray fell to NT$1,180 when Winter Sprout sold out. Both tray and inquiry should show a NT$320 gap."),
    t("換個問法。商品卡已經正確，文字卻還能把金萱的價格報給青心。於是我們把商品、單價和交接草稿放在一起查。", "A different question. The product card was right, yet the reply could quote Jin Xuan’s price for Qing Xin. We checked the item, unit price and staff draft together."),
    t("再少說幾個字。第三輪能攔下指名的錯價和五十斤的零售建議。只說「一罐」或把數量寫成「十斤半」，仍要退回處理。", "Fewer words. The third review caught a wrong price with the tea named and a retail suggestion for 50 jin. A price without a name and the Chinese wording for ten and a half jin still needed work.")
  ];
  $("rounds").replaceChildren(...rounds.map(line => {
    const li = document.createElement("li");
    li.textContent = line;
    return li;
  }));
  controls("cases", cases.map(c => c.name), active, i => { active = i; option = 0; reviewed = false; });
  controls("choices", item.choices, option, i => { option = i; });
  $("manual").hidden = true;
  $("manual").value = "";
  $("result").hidden = !reviewed;
  $("result").classList.toggle("clear", !!item.allowed);
  $("manual").setAttribute("aria-label", $("handoffLabel").textContent);
}

$("review").onclick = () => {
  reviewed = true;
  render();
  $("verdict").focus();
};
$("reset").onclick = () => {
  active = option = 0;
  reviewed = false;
  render();
};
$("copy").onclick = async () => {
  const label = $("choices").children[option].textContent;
  const text = [$("series").textContent, t("示範 · 待人工確認", "Demo · Pending review"), $("question").textContent, label,
    $("facts").textContent, $("verdict").textContent, $("why").textContent, $("safeLabel").textContent, $("safe").textContent, $("handoff").textContent].join("\n");
  try {
    await navigator.clipboard.writeText(text);
    $("status").textContent = t("已複製", "Copied");
  } catch {
    $("manual").hidden = false;
    $("manual").value = text;
    $("manual").select();
    $("status").textContent = t("請手動複製下方文字", "Copy the selected text below");
  }
};
for (const code of ["zh", "en"]) $(code).onclick = () => {
  lang = code;
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  history.replaceState(null, "", url);
  render();
};
render();
