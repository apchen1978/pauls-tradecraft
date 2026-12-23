// Chapter 24: a 20-minute mini course for owners who do not write code. "Working with AI: how to be sure the result is fine."
// Plain-language metaphors first, the engineer's word second. Four lessons (one idea and one small action each),
// two safety nets, and a one-page checklist that can be printed. It is a method, not a statistic: no result is claimed.
export const COURSE = {
  zh: {
    no: "24",
    title: "和 AI 合作，怎麼確保成品沒問題",
    lead: "一門 20 分鐘的小課，給不寫程式、也不想學細節的老闆。四個觀念，每個只講一件事，結尾各有一個今天就能做的小動作；再加兩張安全網，和一頁可以印出來的檢查清單。",
    demo: "這是一門方法課，不是統計；沒有宣稱任何成效。",
    minutes: "約 20 分鐘",
    doLabel: "老闆今天就能做",
    termLabel: "工程師的說法",
    altLabel: "換個行業看",
    lessons: [
      {
        id: "receipt",
        n: "1",
        name: "裝修驗收單",
        term: "PR（Pull Request）",
        story: [
          "請師傅裝修，完工時他會交一張單子：動了哪面牆、為什麼動、做完怎麼試過水電。你不必懂施工，但要看得懂這張單子。",
          "AI 做完工作，也會交一張這樣的單子，工程師叫它 PR。看不懂的地方不用硬撐，請它用白話重寫一次；寫不白的單子，常常代表它自己也沒想清楚。",
        ],
        figure: {
          caption: "驗收單和 AI 的單子，其實是同一張",
          head: ["裝修驗收單上寫", "AI 的單子要寫"],
          rows: [["動了哪裡", "改了什麼"], ["為什麼動", "為什麼改"], ["怎麼試過水電", "怎麼測的"]],
        },
        alt: ["做行李箱、背包的人更熟：驗貨員交一份驗貨報告，寫抽了幾件、拉鍊拉了幾次、拉桿和輪子哪裡有問題。報告寫不清楚，貨就不敢收。", "團購主收到貨，也要有一張到貨單：數量對不對、哪幾件有瑕疵、附照片。看不懂的單子，就先別開團。"],
        action: "下次請 AI 附上「改了什麼、為什麼、怎麼測的」，並要求用白話寫。",
      },
      {
        id: "line",
        n: "2",
        name: "出廠質檢線，合格才上架",
        term: "CI／CD（自動檢查、自動上架）",
        story: [
          "好工廠不靠師傅憑感覺放行：每件成品都要走過質檢線，量尺寸、試功能，不合格就退回，不會出貨；合格的，自動裝箱送上貨架。",
          "軟體世界把前半叫 CI，後半叫 CD。這條線開著，AI 做得再快，沒過關就上不了架。提醒一句：綠燈只代表「它會量的項目」都過了，所以還需要第 3 節。",
        ],
        flow: {
          caption: "一件成品的旅程",
          steps: ["成品做好", "質檢線：自動檢查", "合格：自動上架"],
          fail: "不合格：退回去修，不放行",
        },
        alt: ["背包工廠也是這樣：縫線、拉鍊、承重逐項抽檢，不合格整批不出貨；合格的才裝箱上船。", "團購主開團前，貨到手先抽檢：拆幾件看、點數量，沒過關的不上團購頁。"],
        action: "確認你的專案有開啟自動檢查；沒開，就請 AI 幫你設置。",
      },
      {
        id: "tasting",
        n: "3",
        name: "樣品屋與試吃",
        term: "Preview（預覽版）",
        story: [
          "新店開張前，老闆會自己吃一口，不會只聽主廚說「好吃」，也不會只看他拍的照片。",
          "網站和系統也一樣。正式上線前，AI 會做出一個只有你看得到的預覽版，像樣品屋，可以真的走進去。截圖是照片，預覽版才是樣品屋。",
        ],
        figure: {
          caption: "三種「確認」，能看出多少",
          head: ["做法", "像是", "能看出多少"],
          rows: [["聽 AI 說「沒問題」", "聽主廚說好吃", "最少"], ["看截圖", "看主廚拍的照片", "有限"], ["自己點一遍預覽版", "自己吃一口", "最多"]],
        },
        alt: ["做寵物折疊水杯的人，不會只看打樣照片：自己裝滿水倒著拿、反覆折疊幾十次，漏不漏水一試便知。做音樂的朋友也一樣，母帶要拿手機和車上喇叭自己聽過，才敢發行。", "團購主開團前，先自己買一份用過、吃過，再推給團員，不只看供應商傳來的照片。"],
        action: "每次上線前，親自點一遍最重要的 3 個流程，例如下單、登入、送出表單。",
      },
      {
        id: "tiers",
        n: "4",
        name: "小事店員決定，大事老闆簽字",
        term: "風險分級",
        story: [
          "店裡換張海報、調個擺設，店員決定就好；開支票、動客戶名冊、改保險櫃密碼、清掉庫存紀錄，要老闆親自簽字。",
          "跟 AI 合作也一樣：改文案、改樣式，放手讓它做；只要碰到錢、客戶資料、帳號密碼、刪除資料，就請它停下來，等你點頭。",
        ],
        figure: {
          caption: "兩種事，兩種處理",
          head: ["店員決定（放手）", "老闆簽字（必須確認）"],
          rows: [["改文案", "碰錢：價格、付款、退款"], ["改顏色與版面", "碰客戶資料"], ["換圖片", "碰帳號密碼"], ["調整排版細節", "刪除任何資料"]],
        },
        alt: ["音樂工作室也一樣：換封面、改宣傳文字，團隊決定就好；分潤比例、授權合約、帳號密碼，要本人親自簽字。", "團購主也一樣：回覆留言、修圖、寫貼文，放手讓 AI 做；收款帳號、團員的電話地址、退款承諾，要自己確認。"],
        action: "列出公司「絕對不能出錯的 3 件事」，告訴 AI。例如：報價不能算錯。",
      },
    ],
    netsTitle: "兩張安全網",
    nets: [
      {
        name: "第二位驗收師傅",
        term: "另開一個 AI 對話來審查",
        body: "寫的人，看不出自己的盲點。所以另請一位師傅：開一個全新的 AI 對話，不告訴它上一位怎麼說，只請它專門挑毛病，例如「假設這份成品有問題，請找出最可能出錯的三個地方」。",
      },
      {
        name: "後悔藥",
        term: "回到上一版",
        body: "每次改動都留著上一版，出錯時可以一鍵回去，所以不必怕試。但它救不了已經寄出的信、已經付出的款；這些事，就是第 4 節裡歸老闆簽字的那一類。",
      },
    ],
    sheet: {
      title: "上線前，老闆問自己 5 件事",
      sub: "一頁清單，可以印出來貼在桌上。勾選只在這個頁面有效，不會被儲存。",
      items: [
        ["自動檢查是不是全綠？", "質檢線過了嗎"],
        ["改動範圍和我要的一樣嗎？", "有沒有莫名多出來、或被刪掉的東西"],
        ["我親自點過核心流程了嗎？", "不是只看截圖"],
        ["有沒有碰到錢、客戶資料、帳號密碼或刪除功能？", "有的話，我看懂並確認了嗎"],
        ["出錯的話，我知道怎麼回到上一版嗎？", "後悔藥在哪裡"],
      ],
      print: "印出這一頁清單",
      printHint: "列印時只會印出清單本身。",
    },
    closing: "這門課不要求你學會任何技術。它只要你養成幾個習慣：看得懂單子、確認有質檢、自己點一遍、大事親自簽字、留好退路。",
  },
  en: {
    no: "24",
    title: "Working with AI: how to be sure the result is fine",
    lead: "A 20-minute mini course for owners who do not write code and do not want to learn the details. Four ideas, one thing each, every one ending with a small action you can take today; then two safety nets and a one-page checklist you can print.",
    demo: "This is a method, not a statistic; no result is claimed.",
    minutes: "About 20 minutes",
    doLabel: "What you can do today",
    termLabel: "What engineers call it",
    altLabel: "Seen from another trade",
    lessons: [
      {
        id: "receipt",
        n: "1",
        name: "The renovation sign-off sheet",
        term: "PR (pull request)",
        story: [
          "When a builder finishes your renovation, they hand you a sheet: which wall they touched, why, and how they tested the wiring and water afterwards. You need not understand construction, but you should be able to read the sheet.",
          "When AI finishes a job it hands over a sheet like that; engineers call it a PR. If a line makes no sense, do not bluff: ask it to rewrite in plain words. A sheet it cannot write plainly often means it has not thought the change through.",
        ],
        figure: {
          caption: "The sign-off sheet and the AI's sheet are the same sheet",
          head: ["On a renovation sheet", "On the AI's sheet"],
          rows: [["What was touched", "What changed"], ["Why it was touched", "Why it changed"], ["How wiring and water were tested", "How it was tested"]],
        },
        alt: ["Luggage and backpack makers know this well: an inspector hands in a report saying how many pieces were sampled, how many times the zip was pulled, and where the handle or wheels failed. If the report is unclear, nobody accepts the goods.", "A group-buy organiser also needs a delivery note when the goods arrive: is the count right, which pieces are damaged, with photos. If you cannot read the note, do not open the group buy yet."],
        action: "Next time, ask the AI to attach \"what changed, why, and how it was tested\", in plain words.",
      },
      {
        id: "line",
        n: "2",
        name: "The factory inspection line, then shelving",
        term: "CI/CD (automatic checks, automatic release)",
        story: [
          "A good factory does not release goods on a foreman's feeling: every item runs the inspection line, sizes measured and functions tried; a failure goes back and never ships, and a pass is boxed and shelved automatically.",
          "In software the first half is called CI and the second CD. With that line switched on, however fast the AI works, nothing reaches the shelf without passing. One caution: a green light only means the things it measures passed, which is why lesson 3 exists.",
        ],
        flow: {
          caption: "One product's journey",
          steps: ["Product made", "Inspection line: automatic checks", "Pass: shelved automatically"],
          fail: "Fail: sent back to be fixed, not released",
        },
        alt: ["A backpack factory works the same way: stitching, zips and load are sampled item by item, and a failed batch does not ship; only a passed batch is boxed and loaded.", "Before opening a group buy, an organiser spot-checks the arrived goods: open a few, count them, and keep anything that fails off the sales page."],
        action: "Confirm your project has automatic checks switched on; if not, ask the AI to set them up.",
      },
      {
        id: "tasting",
        n: "3",
        name: "The show flat and the taste test",
        term: "Preview",
        story: [
          "Before a new restaurant opens, the owner tastes the food. They do not rely on the chef saying \"it's delicious\", nor on the chef's photos.",
          "Websites and systems work the same way. Before going live, the AI makes a preview only you can see, like a show flat you can actually walk into. A screenshot is a photo; the preview is the show flat.",
        ],
        figure: {
          caption: "Three kinds of \"checking\", and how much each shows",
          head: ["What you do", "It is like", "How much it shows"],
          rows: [["Hear the AI say \"all good\"", "Hear the chef say it tastes good", "Least"], ["Look at a screenshot", "Look at the chef's photo", "Limited"], ["Click through the preview yourself", "Taste it yourself", "Most"]],
        },
        alt: ["Someone making a foldable pet water cup does not trust the sample photo: they fill it, hold it upside down and fold it dozens of times, and a leak shows at once. A musician friend does the same: the master is played on a phone and a car speaker before release.", "Before opening a group buy, an organiser buys one, uses or tastes it, and only then recommends it to members, instead of relying on the supplier's photos."],
        action: "Before every launch, click through the 3 most important flows yourself, for example ordering, logging in and sending a form.",
      },
      {
        id: "tiers",
        n: "4",
        name: "Small things: the clerk decides. Big things: the owner signs",
        term: "Risk tiers",
        story: [
          "Changing a poster or moving a display, the clerk can decide. Writing a cheque, opening the customer ledger, changing the safe's code or clearing stock records: the owner signs.",
          "Working with AI is the same. Let it change wording and styling freely; the moment a task touches money, customer data, passwords or deleting data, ask it to stop and wait for your nod.",
        ],
        figure: {
          caption: "Two kinds of work, two ways to handle them",
          head: ["The clerk decides (let go)", "The owner signs (must confirm)"],
          rows: [["Change wording", "Touches money: prices, payment, refunds"], ["Change colours and layout", "Touches customer data"], ["Swap an image", "Touches accounts and passwords"], ["Fine layout tweaks", "Deletes any data"]],
        },
        alt: ["A music studio is no different: the team can decide a new cover or promo wording; royalty splits, licensing contracts and passwords need the owner's own signature.", "An organiser is no different: replying to comments, touching up photos and writing posts can go to the AI; the payment account, members' phone numbers and addresses, and refund promises are for the organiser to confirm."],
        action: "List the 3 things in your company that must never go wrong, and tell the AI. For example: a quote must never be miscalculated.",
      },
    ],
    netsTitle: "Two safety nets",
    nets: [
      {
        name: "A second inspector",
        term: "Review in a fresh AI conversation",
        body: "The person who wrote something cannot see their own blind spots, so call in a second inspector: open a brand-new AI conversation, do not tell it what the first one said, and ask it only to find faults, for example \"assume this result has a problem and name the three most likely places\".",
      },
      {
        name: "The undo pill",
        term: "Going back to the previous version",
        body: "Every change keeps the previous version, so a mistake can be undone in one step, and trying things is cheap. It cannot recall an email already sent or money already paid; those are exactly the things the owner signs for in lesson 4.",
      },
    ],
    sheet: {
      title: "Before going live, ask yourself 5 things",
      sub: "A one-page checklist you can print and stick on your desk. Ticks work on this page only and are not saved.",
      items: [
        ["Are all the automatic checks green?", "Did it pass the inspection line"],
        ["Is the change the size I asked for?", "Anything that appeared from nowhere, or went missing"],
        ["Have I clicked through the core flows myself?", "Not just looked at screenshots"],
        ["Does it touch money, customer data, passwords or deleting?", "If so, have I understood and confirmed it"],
        ["If it goes wrong, do I know how to go back to the previous version?", "Where is the undo pill"],
      ],
      print: "Print this checklist",
      printHint: "Printing outputs the checklist only.",
    },
    closing: "This course does not ask you to learn any technology. It asks for a few habits: read the sheet, make sure the inspection runs, click through it yourself, sign the big things, and keep a way back.",
  },
};

const $ = (id) => document.getElementById(id);
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const lang = () => (document.documentElement.lang.startsWith("en") ? "en" : "zh");

function table(fig) {
  const wrap = el("figure", "course-fig");
  const t = el("table", "course-table");
  t.append(el("caption", null, fig.caption));
  const thead = el("thead"); const hr = el("tr");
  fig.head.forEach((c) => { const th = el("th", null, c); th.scope = "col"; hr.append(th); });
  thead.append(hr);
  const tbody = el("tbody");
  fig.rows.forEach((r) => { const tr = el("tr"); r.forEach((c) => tr.append(el("td", null, c))); tbody.append(tr); });
  t.append(thead, tbody);
  wrap.append(t);
  return wrap;
}

function flow(f) {
  const wrap = el("figure", "course-fig course-flow");
  wrap.append(el("figcaption", null, f.caption));
  const ol = el("ol", "course-steps");
  f.steps.forEach((s) => ol.append(el("li", null, s)));
  wrap.append(ol, el("p", "course-fail", f.fail));
  return wrap;
}

function buildLesson(x, l) {
  const sec = el("article", "course-lesson");
  sec.id = `course-${l.id}`;
  const head = el("header", "course-lesson-head");
  head.append(el("span", "course-n", l.n), el("h3", null, l.name), el("p", "course-term", `${x.termLabel}：${l.term}`));
  sec.append(head);
  l.story.forEach((p) => sec.append(el("p", "sub", p)));
  sec.append(l.figure ? table(l.figure) : flow(l.flow));
  l.alt.forEach((text, i) => {
    const alt = el("p", "course-alt");
    if (i === 0) alt.append(el("strong", null, `${x.altLabel}：`));
    alt.append(document.createTextNode(text));
    sec.append(alt);
  });
  const act = el("p", "course-action");
  act.append(el("strong", null, `${x.doLabel}：`), document.createTextNode(l.action));
  sec.append(act);
  return sec;
}

function buildSheet(x) {
  const s = x.sheet;
  const sheet = el("section", "course-sheet");
  sheet.id = "course-sheet";
  sheet.setAttribute("aria-labelledby", "course-sheet-title");
  const title = el("h3", null, s.title); title.id = "course-sheet-title";
  const ul = el("ul", "course-checks");
  s.items.forEach(([q, hint], i) => {
    const li = el("li");
    const label = el("label");
    const box = document.createElement("input");
    box.type = "checkbox"; box.id = `course-check-${i + 1}`;
    const text = el("span", "course-check-text");
    text.append(el("strong", null, `${i + 1}. ${q}`), el("small", null, hint));
    label.append(box, text);
    li.append(label);
    ul.append(li);
  });
  const tools = el("div", "course-sheet-tools");
  const btn = el("button", "course-print", s.print);
  btn.type = "button"; btn.id = "course-print";
  btn.addEventListener("click", () => {
    document.body.classList.add("course-printing");
    window.print();
  });
  tools.append(btn, el("span", "course-hint", s.printHint));
  sheet.append(title, el("p", "sub", s.sub), ul, tools);
  return sheet;
}

function render(section) {
  const x = COURSE[lang()];
  section.replaceChildren();
  const no = el("p", "no", x.no); no.id = "c24-no";
  const title = el("h2", null, x.title); title.id = "c24-title";
  const lead = el("p", "sub", x.lead); lead.id = "c24-lead";
  const meta = el("p", "demo", `${x.minutes}。${x.demo}`);
  section.append(no, title, lead, meta);
  const practice = el("a", "text-link", lang() === "en" ? "Review a tea shop reply before it goes out →" : "實作：替雲霧茶室把關一封回覆 →");
  practice.href = `tea-review/?lang=${lang()}&from=course`;
  section.append(practice);
  x.lessons.forEach((l) => section.append(buildLesson(x, l)));
  const nets = el("section", "course-nets");
  nets.setAttribute("aria-labelledby", "course-nets-title");
  const nh = el("h3", null, x.netsTitle); nh.id = "course-nets-title";
  const grid = el("div", "course-net-grid");
  x.nets.forEach((n) => {
    const card = el("div", "course-net");
    card.append(el("h4", null, n.name), el("p", "course-term", `${x.termLabel}：${n.term}`), el("p", null, n.body));
    grid.append(card);
  });
  nets.append(nh, grid);
  section.append(nets, buildSheet(x), el("p", "sub course-closing", x.closing));
}

if (typeof document !== "undefined" && document.getElementById("main")) {
  const section = el("section", "chapter deeper course");
  section.id = "c24";
  section.setAttribute("aria-labelledby", "c24-title");
  const latest = $("latest");
  if (latest) latest.before(section); else $("main").append(section);
  render(section);
  new MutationObserver(() => render(section)).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  window.addEventListener("afterprint", () => document.body.classList.remove("course-printing"));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) document.querySelectorAll(".rail-dot").forEach((link) => link.classList.toggle("on", link.dataset.target === "c24"));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    observer.observe(section);
  }
}
