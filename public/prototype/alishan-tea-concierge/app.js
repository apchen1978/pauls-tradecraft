// 雲霧茶室｜前端互動邏輯（嚴格 CSP、零 inline script、中英雙語即時切換）
import { COPY, GEMINI_WORKER_SNIPPET, KNOWLEDGE_BASE, MERCHANT_RULES, PRODUCTS, SCENARIOS } from "./data.js";
import { applyOrderTurn, computeTrayEstimate, createEmptyOrderState } from "./commercial-policy.js?v=4";
import { answerByProduct, answerByScenario, answerFreeText } from "./engine.js?v=10";
import { askLiveGemini } from "./live-gemini.js?v=8";

let currentLang = new URLSearchParams(window.location.search).get("lang") === "en" ? "en" : "zh";
let currentFilter = "all";
let messages = [];
let msgCounter = 0;
const DEFAULT_WINTER_QTY = 5;
const DEFAULT_SHIP_THRESHOLD = 1500;
let liveWinterSoldOut = false;
let liveShipThreshold = DEFAULT_SHIP_THRESHOLD;
const tray = {};
let sessionGeminiKey = "";
let liveGeminiActive = false;
let isLiveBusy = false;
let orderState = createEmptyOrderState();

function t() {
  return COPY[currentLang];
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Render simple **bold** spans safely without innerHTML
function appendRichParagraphs(container, text) {
  const paragraphs = String(text || "").split(/\n\n+/);
  for (const para of paragraphs) {
    const p = document.createElement("p");
    const lines = para.split("\n");
    lines.forEach((line, lineIdx) => {
      if (lineIdx > 0) p.appendChild(document.createElement("br"));
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      for (const part of parts) {
        if (part.startsWith("**") && part.endsWith("**")) {
          const strong = document.createElement("strong");
          strong.textContent = part.slice(2, -2);
          p.appendChild(strong);
        } else if (part) {
          p.appendChild(document.createTextNode(part));
        }
      }
    });
    container.appendChild(p);
  }
}

function syncUrlLang() {
  const url = new URL(window.location.href);
  url.searchParams.set("lang", currentLang);
  window.history.replaceState({}, "", url.toString());
}

function updateStaticCopy() {
  const c = t();
  document.documentElement.lang = currentLang === "en" ? "en" : "zh-Hant";
  document.title = c.pageTitle;

  document.querySelectorAll("[data-copy]").forEach((node) => {
    const key = node.getAttribute("data-copy");
    if (key && typeof c[key] === "string") {
      node.textContent = c[key];
    }
  });

  const input = document.getElementById("chat-input");
  if (input) input.placeholder = c.chatInputPlaceholder;

  const keyInput = document.getElementById("gemini-key-input");
  if (keyInput) keyInput.placeholder = c.liveKeyPlaceholder;

  syncLiveUi();

  const backHref = `/?lang=${currentLang}`;
  const backLink = document.getElementById("back-link");
  const footerBack = document.getElementById("footer-back-link");
  if (backLink) backLink.href = backHref;
  if (footerBack) footerBack.href = backHref;
  const lineBot = document.getElementById("line-bot-link");
  if (lineBot) lineBot.href = `line-bot/?lang=${currentLang}`;

  const heroImg = document.querySelector(".hero-media img");
  if (heroImg) {
    heroImg.alt = currentLang === "en"
      ? "Cloud Mist Tea House wooden tea table overlooking misty Alishan tea terraces"
      : "雲霧茶室窗邊茶席與阿里山霧中茶園";
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang") === currentLang));
  });

  const jsonPanel = document.getElementById("json-panel");
  const jsonLabel = document.getElementById("json-toggle-label");
  if (jsonPanel && jsonLabel) {
    jsonLabel.textContent = jsonPanel.hidden ? c.jsonToggleClosed : c.jsonToggleOpen;
  }

  const codePanel = document.getElementById("code-panel");
  const codeLabel = document.getElementById("code-toggle-label");
  if (codePanel && codeLabel) {
    codeLabel.textContent = codePanel.hidden ? c.codeToggleClosed : c.codeToggleOpen;
  }
}

function renderScenarios() {
  const list = document.getElementById("scenario-list");
  list.textContent = "";
  for (const s of SCENARIOS) {
    const btn = el("button", "scenario-btn");
    btn.type = "button";
    btn.dataset.scenarioId = s.id;
    btn.appendChild(el("span", "scenario-badge", currentLang === "en" ? s.badgeEn : s.badgeZh));
    btn.appendChild(el("span", "scenario-text", currentLang === "en" ? s.promptEn : s.promptZh));
    btn.addEventListener("click", () => handleScenario(s.id));
    list.appendChild(btn);
  }
}

function buildMiniProductCard(product) {
  const info = currentLang === "en" ? product.en : product.zh;
  const card = el("article", "mini-card");

  const img = document.createElement("img");
  img.src = product.image800;
  img.srcset = `${product.image800} 800w, ${product.image} 1000w`;
  img.sizes = "(max-width: 640px) 90vw, 260px";
  img.width = 800;
  img.height = 600;
  img.loading = "eager";
  img.decoding = "async";
  img.alt = info.alt;
  card.appendChild(img);

  const body = el("div", "mini-card-body");
  const top = el("div", "mini-card-top");
  top.appendChild(el("span", "mini-card-title", info.shortName));
  top.appendChild(el("span", "mini-card-price", info.priceLabel));
  body.appendChild(top);

  body.appendChild(el("span", "mini-card-meta", `${info.origin} · ${product.elevationM}`));
  body.appendChild(el("span", "mini-card-meta", `${info.spec} · ${info.stockLabel}`));

  const tags = el("div", "mini-card-tags");
  for (const tag of info.tags.slice(0, 3)) {
    tags.appendChild(el("span", "mini-tag", tag));
  }
  body.appendChild(tags);

  body.appendChild(buildTrayAddButton(product, "mini-tray-btn"));
  card.appendChild(body);
  return card;
}

function getTrayAddLabel(product) {
  const c = t();
  if (product.stock.status === "out_of_stock" || product.stock.qty <= 0) {
    return c.teaTraySoldOut;
  }
  const qty = tray[product.id] || 0;
  if (qty > 0) {
    return currentLang === "en" ? `In Tray ×${qty} (+1)` : `茶盤中 ×${qty}（再加 1）`;
  }
  return c.teaTrayAdd;
}

function buildTrayAddButton(product, className) {
  const soldOut = product.stock.status === "out_of_stock" || product.stock.qty <= 0;
  const btn = el("button", className, getTrayAddLabel(product));
  btn.type = "button";
  btn.dataset.trayAddId = product.id;
  btn.disabled = soldOut;
  if ((tray[product.id] || 0) > 0 && !soldOut) {
    btn.classList.add("is-in-tray");
  }
  btn.addEventListener("click", () => {
    addToTray(product.id);
  });
  return btn;
}

function refreshTrayButtons() {
  document.querySelectorAll("[data-tray-add-id]").forEach((btn) => {
    const pid = btn.getAttribute("data-tray-add-id");
    const prod = PRODUCTS.find((p) => p.id === pid);
    if (!prod) return;
    const soldOut = prod.stock.status === "out_of_stock" || prod.stock.qty <= 0;
    btn.disabled = soldOut;
    btn.textContent = getTrayAddLabel(prod);
    btn.classList.toggle("is-in-tray", (tray[pid] || 0) > 0 && !soldOut);
  });
}

function addToTray(productId) {
  const prod = PRODUCTS.find((p) => p.id === productId);
  if (!prod || prod.stock.status === "out_of_stock" || prod.stock.qty <= 0) return;
  tray[productId] = (tray[productId] || 0) + 1;
  renderTeaTray();
  refreshTrayButtons();
}

function updateTrayQty(productId, delta) {
  const next = (tray[productId] || 0) + delta;
  if (next <= 0) {
    delete tray[productId];
  } else {
    tray[productId] = Math.min(next, 20);
  }
  renderTeaTray();
  refreshTrayButtons();
}

function clearTray() {
  Object.keys(tray).forEach((k) => delete tray[k]);
  renderTeaTray();
  refreshTrayButtons();
}

function swapSoldOutInTray(soldOutId, replacementId) {
  const qty = tray[soldOutId] || 1;
  delete tray[soldOutId];
  const rep = PRODUCTS.find((p) => p.id === replacementId && p.stock.status !== "out_of_stock" && p.stock.qty > 0);
  if (rep) {
    tray[replacementId] = Math.min((tray[replacementId] || 0) + qty, 20);
  }
  renderTeaTray();
  refreshTrayButtons();
}

function buildLineSummaryText() {
  return computeTrayEstimate({
    trayMap: tray,
    products: PRODUCTS,
    freeThreshold: KNOWLEDGE_BASE.shipping.freeThresholdTwd,
    lang: currentLang,
  }).lineSummary;
}

function renderTeaTray() {
  const box = document.getElementById("tea-tray");
  if (!box) return;
  const c = t();
  const isEn = currentLang === "en";
  const entries = Object.entries(tray).filter(([, qty]) => qty > 0);
  if (!entries.length) {
    box.hidden = true;
    return;
  }
  box.hidden = false;

  const list = document.getElementById("tea-tray-items");
  list.textContent = "";

  let validQty = 0;
  let subtotal = 0;
  let soldOutCount = 0;
  for (const [pid, qty] of entries) {
    const p = PRODUCTS.find((item) => item.id === pid);
    if (!p) continue;
    const info = isEn ? p.en : p.zh;
    const isSoldOut = p.stock.status === "out_of_stock" || p.stock.qty <= 0;
    const lineTotal = isSoldOut ? 0 : p.priceTwd * qty;
    if (isSoldOut) {
      soldOutCount += qty;
    } else {
      validQty += qty;
      subtotal += lineTotal;
    }

    const li = el("li", isSoldOut ? "tea-tray-item is-sold-out" : "tea-tray-item");
    const left = el("div", "tea-tray-item-info");
    left.appendChild(el("span", "tea-tray-item-name", `${info.shortName} · ${info.priceLabel}`));
    if (isSoldOut) {
      left.appendChild(el("span", "tea-tray-soldout-warn", c.teaTraySoldOutWarn));
    }

    const right = el("div", "tea-tray-item-controls");
    if (isSoldOut) {
      const swapTarget = PRODUCTS.find((item) => item.id === "TEA-02" && item.stock.status !== "out_of_stock" && item.stock.qty > 0);
      if (swapTarget) {
        const swapBtn = el("button", "tray-swap-btn", c.teaTraySwapInStock);
        swapBtn.type = "button";
        swapBtn.dataset.traySwapFrom = pid;
        swapBtn.addEventListener("click", () => swapSoldOutInTray(pid, swapTarget.id));
        right.appendChild(swapBtn);
      }
      const removeBtn = el("button", "tray-remove-btn", c.teaTrayRemove);
      removeBtn.type = "button";
      removeBtn.addEventListener("click", () => updateTrayQty(pid, -qty));
      right.appendChild(removeBtn);
      right.appendChild(el("span", "tray-line-amt is-excluded", "NT$0"));
    } else {
      const minus = el("button", "tray-qty-btn", "−");
      minus.type = "button";
      minus.setAttribute("aria-label", isEn ? `Decrease ${info.shortName}` : `減少 ${info.shortName}`);
      minus.addEventListener("click", () => updateTrayQty(pid, -1));

      const qtySpan = el("span", "tray-qty-val", String(qty));

      const plus = el("button", "tray-qty-btn", "+");
      plus.type = "button";
      plus.setAttribute("aria-label", isEn ? `Increase ${info.shortName}` : `增加 ${info.shortName}`);
      plus.addEventListener("click", () => updateTrayQty(pid, 1));

      const lineAmt = el("span", "tray-line-amt", `NT$${lineTotal.toLocaleString()}`);

      right.appendChild(minus);
      right.appendChild(qtySpan);
      right.appendChild(plus);
      right.appendChild(lineAmt);
    }

    li.appendChild(left);
    li.appendChild(right);
    list.appendChild(li);
  }

  const threshold = KNOWLEDGE_BASE.shipping.freeThresholdTwd;
  const gap = Math.max(0, threshold - subtotal);

  const countEl = document.getElementById("tea-tray-count");
  const subEl = document.getElementById("tea-tray-subtotal");
  const meterEl = document.getElementById("tray-meter");
  const noteEl = document.getElementById("tea-tray-ship-note");
  const copyBtn = document.getElementById("tray-copy-line");

  if (countEl) {
    countEl.textContent =
      soldOutCount > 0
        ? isEn
          ? `${validQty} in-stock (${soldOutCount} sold-out excluded)`
          : `現貨 ${validQty} 件（已排除 ${soldOutCount} 件售完）`
        : isEn
          ? `${validQty} item(s)`
          : `共 ${validQty} 件`;
  }
  if (subEl) subEl.textContent = `NT$${subtotal.toLocaleString()}`;
  if (meterEl) {
    meterEl.max = threshold;
    meterEl.value = Math.min(subtotal, threshold);
  }
  if (copyBtn) {
    copyBtn.disabled = validQty === 0;
  }
  if (noteEl) {
    noteEl.classList.toggle("is-free", validQty > 0 && gap === 0);
    if (validQty === 0) {
      noteEl.textContent = isEn
        ? `Sold-out items cannot count toward the NT$${threshold.toLocaleString()} free-shipping threshold—swap to an in-stock tea above to continue.`
        : `售完品項不計入 NT$${threshold.toLocaleString()} 免運門檻——可點上方「改換現貨」繼續試算。`;
    } else {
      noteEl.textContent =
        gap === 0
          ? isEn
            ? `✓ Free Taiwan shipping reached (threshold NT$${threshold.toLocaleString()})`
            : `✓ 已達台灣本島 NT$${threshold.toLocaleString()} 免運門檻`
          : isEn
            ? `Add NT$${gap.toLocaleString()} more for free shipping (NT$${threshold.toLocaleString()} threshold · Courier NT$100 / Store NT$60)`
            : `再差 NT$${gap.toLocaleString()} 即達 NT$${threshold.toLocaleString()} 免運（未滿宅配 NT$100／超商 NT$60）`;
    }
  }
}

function syncLiveUi() {
  const c = t();
  const modeBtn = document.getElementById("live-mode-btn");
  const statusEl = document.getElementById("chat-header-status");
  const dot = document.getElementById("chat-status-dot");
  const disconnectBtn = document.getElementById("live-disconnect-btn");
  const barStatus = document.getElementById("live-gemini-status");

  if (modeBtn) {
    modeBtn.textContent = liveGeminiActive ? c.liveModeBtnOn : c.liveModeBtnOff;
    modeBtn.classList.toggle("is-live", liveGeminiActive);
  }
  if (statusEl) {
    statusEl.textContent = liveGeminiActive ? c.chatHeaderStatusLive : c.chatHeaderStatus;
  }
  if (dot) {
    dot.classList.toggle("is-live", liveGeminiActive);
  }
  if (disconnectBtn) {
    disconnectBtn.hidden = !liveGeminiActive;
  }
  if (barStatus && !barStatus.dataset.customError) {
    barStatus.classList.toggle("is-live", liveGeminiActive);
    barStatus.classList.remove("is-error");
    barStatus.textContent = isLiveBusy
      ? c.liveStatusThinking
      : liveGeminiActive
        ? c.liveStatusOn
        : c.liveStatusOff;
  }
}

function buildInspectSection(answer, msgId, defaultOpen = false) {
  const c = t();
  const wrap = el("div", "inspect-wrap");
  const panelId = `inspect-${msgId}`;

  const btn = el("button", "inspect-toggle");
  btn.type = "button";
  btn.setAttribute("aria-expanded", String(defaultOpen));
  btn.setAttribute("aria-controls", panelId);
  btn.textContent = defaultOpen ? `▾ ${c.inspectBtnOpen}` : `▸ ${c.inspectBtnClosed}`;

  const panel = el("div", "inspect-panel");
  panel.id = panelId;
  panel.hidden = !defaultOpen;

  const grid = el("div", "inspect-grid");

  // 1. DB records
  const b1 = el("div", "inspect-block");
  b1.appendChild(el("h4", "", c.inspectDbTitle));
  const ul = document.createElement("ul");
  for (const rec of answer.dbRecords || []) {
    ul.appendChild(el("li", "", rec));
  }
  b1.appendChild(ul);
  grid.appendChild(b1);

  // 2. Rules
  const b2 = el("div", "inspect-block");
  b2.appendChild(el("h4", "", c.inspectRuleTitle));
  const ruleWrap = document.createElement("div");
  for (const rid of answer.rules || []) {
    const ruleObj = MERCHANT_RULES.find((r) => r.id === rid);
    ruleWrap.appendChild(el("span", "rule-chip", rid));
    if (ruleObj) {
      const rText = currentLang === "en" ? ruleObj.en.title : ruleObj.zh.title;
      ruleWrap.appendChild(el("p", "", rText));
    }
  }
  b2.appendChild(ruleWrap);
  grid.appendChild(b2);

  // 3. Why safe
  const b3 = el("div", "inspect-block");
  b3.appendChild(el("h4", "", c.inspectWhyTitle));
  b3.appendChild(el("p", "", answer.whySafe));
  grid.appendChild(b3);

  panel.appendChild(grid);

  if (answer.payload) {
    const pay = el("details", "inspect-payload");
    pay.appendChild(el("summary", "inspect-payload-summary", c.inspectApiTitle));
    pay.appendChild(el("pre", "", answer.payload));
    panel.appendChild(pay);
  }

  btn.addEventListener("click", () => {
    const opening = panel.hidden;
    panel.hidden = !opening;
    btn.setAttribute("aria-expanded", String(opening));
    btn.textContent = opening ? `▾ ${t().inspectBtnOpen}` : `▸ ${t().inspectBtnClosed}`;
  });

  wrap.appendChild(btn);
  wrap.appendChild(panel);
  return wrap;
}

function renderChatLog() {
  const log = document.getElementById("chat-log");
  log.textContent = "";
  const c = t();

  for (const msg of messages) {
    const row = el("div", `msg ${msg.role === "user" ? "msg-user" : "msg-bot"}`);
    const bubble = el("div", "bubble");
    appendRichParagraphs(bubble, msg.text);

    if (msg.role === "bot" && msg.answer) {
      const ans = msg.answer;

      // Code-generated verified catalog & shipping facts (authority stays with data + rules)
      if (Array.isArray(ans.verifiedFacts) && ans.verifiedFacts.length > 0) {
        const vf = el("div", "verified-facts");
        vf.appendChild(el("p", "verified-facts-title", c.verifiedFactsTitle));
        const vfList = el("ul", "verified-facts-list");
        for (const fact of ans.verifiedFacts) {
          vfList.appendChild(el("li", "", fact));
        }
        vf.appendChild(vfList);
        bubble.appendChild(vf);
      }

      // Product cards
      if (ans.productIds && ans.productIds.length > 0) {
        const cards = el("div", "reply-cards");
        for (const pid of ans.productIds) {
          const prod = PRODUCTS.find((p) => p.id === pid);
          if (prod) cards.appendChild(buildMiniProductCard(prod));
        }
        bubble.appendChild(cards);
      }

      // Structured table (comparison or inventory)
      if (ans.extraTable) {
        const tw = el("div", "table-wrap");
        tw.appendChild(el("p", "table-caption", ans.extraTable.title));
        const table = el("table", "data-table");
        const thead = document.createElement("thead");
        const htr = document.createElement("tr");
        for (const h of ans.extraTable.headers) htr.appendChild(el("th", "", h));
        thead.appendChild(htr);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        for (const r of ans.extraTable.rows) {
          const tr = document.createElement("tr");
          for (const cell of r) tr.appendChild(el("td", "", cell));
          tbody.appendChild(tr);
        }
        table.appendChild(tbody);
        tw.appendChild(table);
        bubble.appendChild(tw);
      }

      // Human handoff card (Owner Backstage Perspective)
      if (ans.handoff) {
        const h = ans.handoff;
        const hb = el("div", "handoff-box");
        hb.appendChild(el("span", "handoff-badge", c.handoffBadge));
        hb.appendChild(el("p", "handoff-title", c.handoffTitle));
        const ul = el("ul", "handoff-list");
        const summaryFields = [h.type, h.quantity, h.stockSnapshot, h.requestedTerm, h.ownerAction].filter(Boolean);
        summaryFields.forEach((val) => {
          ul.appendChild(el("li", "", val));
        });
        hb.appendChild(ul);

        if (Array.isArray(h.notPromised) && h.notPromised.length > 0) {
          const red = el("div", "handoff-redline");
          red.appendChild(el("p", "handoff-redline-label", c.handoffRedlineLabel));
          const chips = el("div", "handoff-redline-chips");
          for (const item of h.notPromised) {
            chips.appendChild(el("span", "redline-chip", item));
          }
          red.appendChild(chips);
          hb.appendChild(red);
        }

        if (h.ownerDraftReply) {
          const draft = el("div", "handoff-draft");
          const draftHead = el("div", "handoff-draft-head");
          draftHead.appendChild(el("p", "handoff-draft-label", c.handoffDraftLabel));
          const copyBtn = el("button", "copy-draft-btn", c.handoffCopyDraft);
          copyBtn.type = "button";
          copyBtn.addEventListener("click", () => {
            copyText(h.ownerDraftReply, copyBtn, "handoffCopyDraft");
          });
          draftHead.appendChild(copyBtn);
          draft.appendChild(draftHead);
          draft.appendChild(el("p", "handoff-draft-text", h.ownerDraftReply));
          hb.appendChild(draft);
        }

        hb.appendChild(el("p", "handoff-notice", c.handoffNotice));
        bubble.appendChild(hb);
      }
    }

    row.appendChild(bubble);

    if (msg.role === "bot" && msg.answer) {
      row.appendChild(buildInspectSection(msg.answer, msg.id, Boolean(msg.openInspect)));
    }

    log.appendChild(row);
  }

  log.scrollTop = log.scrollHeight;
}

function renderOrderState() {
  const bar = document.getElementById("order-state-bar");
  const statusEl = document.getElementById("order-state-status");
  const summaryEl = document.getElementById("order-state-summary");
  if (!bar || !statusEl || !summaryEl) return;

  const isEn = currentLang === "en";
  const hasVisible = orderState.items.length > 0 || Boolean(orderState.pendingReason);
  if (!hasVisible) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;

  const statusLabels = isEn
    ? {
        active: "Active (<= 10 jin)",
        needs_confirmation: "Awaiting Confirmation",
        escalated: "Owner Approval (> 10 jin)",
        idle: "Cleared",
      }
    : {
        active: "進行中（未超過 10 斤）",
        needs_confirmation: "待客人確認",
        escalated: "需負責人核准（>10 斤）",
        idle: "已清除",
      };

  statusEl.textContent = statusLabels[orderState.status] || orderState.status;
  statusEl.className = `order-state-badge is-${orderState.status}`;

  const itemLine = orderState.items
    .map((it) => `${it.label} ${it.qtyJin} ${isEn ? "jin" : "斤"}`)
    .join(isEn ? " + " : " ＋ ");

  if (orderState.status === "needs_confirmation") {
    const reasonText =
      orderState.pendingReason === "total_mismatch"
        ? isEn
          ? `Line sum (${orderState.pendingDetails?.lineSum} jin) vs stated total (${orderState.pendingDetails?.statedTotal} jin) mismatch — waiting for clarification.`
          : `明細合計（${orderState.pendingDetails?.lineSum} 斤）與自述合計（${orderState.pendingDetails?.statedTotal} 斤）不一致，等待確認。`
        : isEn
          ? "Start with “New order” and list all items again."
          : "請以「新訂單」開頭，重列整筆明細。";
    summaryEl.textContent = itemLine ? `${itemLine} · ${reasonText}` : reasonText;
  } else {
    summaryEl.textContent = isEn
      ? `${itemLine} = ${orderState.effectiveJin} jin`
      : `${itemLine} ＝ 合計 ${orderState.effectiveJin} 台斤`;
  }
}

function resetChat(withInitialDemo = true) {
  orderState = createEmptyOrderState();
  renderOrderState();
  messages = [
    { id: ++msgCounter, role: "bot", text: t().chatWelcome, answer: null },
  ];
  if (withInitialDemo) {
    const first = SCENARIOS[0];
    const prompt = currentLang === "en" ? first.promptEn : first.promptZh;
    const answer = answerByScenario(first.id, currentLang);
    messages.push({ id: ++msgCounter, role: "user", text: prompt });
    messages.push({ id: ++msgCounter, role: "bot", text: answer.text, answer, openInspect: false });
  }
  renderChatLog();
}

async function submitLiveQuestion(promptText, nextOrderState) {
  const c = t();
  const barStatus = document.getElementById("live-gemini-status");
  const sendBtn = document.getElementById("chat-send-btn");
  const historySnapshot = messages.slice(-6);

  messages.push({ id: ++msgCounter, role: "user", text: promptText });
  const pendingId = ++msgCounter;
  messages.push({ id: pendingId, role: "bot", text: c.liveStatusThinking, answer: null });
  isLiveBusy = true;
  if (sendBtn) sendBtn.disabled = true;
  if (barStatus) delete barStatus.dataset.customError;
  syncLiveUi();
  renderChatLog();

  try {
    const answer = await askLiveGemini({
      apiKey: sessionGeminiKey,
      userText: promptText,
      lang: currentLang,
      products: PRODUCTS,
      freeThreshold: KNOWLEDGE_BASE.shipping.freeThresholdTwd,
      rules: MERCHANT_RULES,
      history: historySnapshot,
      orderState: nextOrderState,
    });
    const idx = messages.findIndex((m) => m.id === pendingId);
    if (idx !== -1) {
      messages[idx] = { id: pendingId, role: "bot", text: answer.text, answer, openInspect: false };
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const idx = messages.findIndex((m) => m.id === pendingId);
    if (idx !== -1) {
      messages[idx] = { id: pendingId, role: "bot", text: msg, answer: null };
    }
    if (barStatus) {
      barStatus.dataset.customError = "1";
      barStatus.classList.add("is-error");
      barStatus.classList.remove("is-live");
      barStatus.textContent = msg;
    }
  } finally {
    isLiveBusy = false;
    if (sendBtn) sendBtn.disabled = false;
    syncLiveUi();
    renderChatLog();
  }
}

function handleScenario(scenarioId) {
  const s = SCENARIOS.find((item) => item.id === scenarioId);
  if (!s || isLiveBusy) return;
  const prompt = currentLang === "en" ? s.promptEn : s.promptZh;

  document.querySelectorAll(".scenario-btn").forEach((b) => {
    b.classList.toggle("is-active", b.dataset.scenarioId === scenarioId);
  });

  if (liveGeminiActive && sessionGeminiKey) {
    submitLiveQuestion(prompt);
    return;
  }

  const answer = answerByScenario(scenarioId, currentLang);
  messages.push({ id: ++msgCounter, role: "user", text: prompt });
  messages.push({ id: ++msgCounter, role: "bot", text: answer.text, answer, openInspect: false });
  renderChatLog();
}

function handleProductAsk(productId) {
  const prod = PRODUCTS.find((p) => p.id === productId);
  if (!prod) return;
  const info = currentLang === "en" ? prod.en : prod.zh;
  const prompt = currentLang === "en"
    ? `Tell me about ${info.name} — price, flavor, and how to brew it.`
    : `請介紹「${info.name}」的價格、風味跟沖泡方式。`;
  const answer = answerByProduct(productId, currentLang);

  messages.push({ id: ++msgCounter, role: "user", text: prompt });
  messages.push({ id: ++msgCounter, role: "bot", text: answer.text, answer, openInspect: false });
  renderChatLog();

  document.getElementById("demo")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderCatalog() {
  const c = t();
  const filterBar = document.getElementById("catalog-filters");
  filterBar.textContent = "";
  const filterDefs = [
    { id: "all", label: c.filterAll },
    { id: "gift", label: c.filterGift },
    { id: "starter", label: c.filterStarter },
    { id: "black_cold", label: c.filterBlackCold },
  ];
  for (const f of filterDefs) {
    const btn = el("button", "filter-btn", f.label);
    btn.type = "button";
    btn.role = "tab";
    btn.setAttribute("aria-selected", String(currentFilter === f.id));
    btn.addEventListener("click", () => {
      currentFilter = f.id;
      renderCatalog();
    });
    filterBar.appendChild(btn);
  }

  const grid = document.getElementById("catalog-grid");
  grid.textContent = "";
  const filtered = currentFilter === "all"
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.category === currentFilter);

  for (const p of filtered) {
    const info = currentLang === "en" ? p.en : p.zh;
    const card = el("article", "tea-card");

    const media = el("div", "tea-card-media");
    const img = document.createElement("img");
    img.src = p.image800;
    img.srcset = `${p.image800} 800w, ${p.image} 1000w`;
    img.sizes = "(max-width: 640px) 94vw, (max-width: 960px) 46vw, 350px";
    img.width = 800;
    img.height = 600;
    img.loading = "eager";
    img.decoding = "async";
    img.alt = info.alt;
    media.appendChild(img);
    media.appendChild(el("span", "sku-badge", p.id));
    const badgeClass = p.stock.status === "out_of_stock"
      ? "stock-badge sold-out"
      : p.stock.status === "low_stock"
        ? "stock-badge low"
        : "stock-badge";
    media.appendChild(el("span", badgeClass, info.stockLabel));
    card.appendChild(media);

    const body = el("div", "tea-card-body");
    body.appendChild(el("p", "tea-origin", `${info.origin} · ${p.elevationM}`));
    const titleRow = el("div", "tea-title-row");
    titleRow.appendChild(el("h3", "tea-title", info.name));
    titleRow.appendChild(el("span", "tea-price", info.priceLabel));
    body.appendChild(titleRow);
    body.appendChild(el("p", "tea-spec", `${info.roast} · ${info.spec}`));
    body.appendChild(el("p", "tea-summary", info.summary));

    const tags = el("div", "tea-tags");
    for (const tag of info.tags) {
      tags.appendChild(el("span", "mini-tag", tag));
    }
    body.appendChild(tags);

    const cardActions = el("div", "tea-card-actions");
    const askBtn = el("button", "tea-ask-btn", c.askThisTea);
    askBtn.type = "button";
    askBtn.addEventListener("click", () => handleProductAsk(p.id));
    cardActions.appendChild(askBtn);
    cardActions.appendChild(buildTrayAddButton(p, "tea-tray-add-btn"));
    body.appendChild(cardActions);

    card.appendChild(body);
    grid.appendChild(card);
  }
}

function renderRulesAndJson() {
  const grid = document.getElementById("rules-grid");
  grid.textContent = "";
  for (const r of MERCHANT_RULES) {
    const info = currentLang === "en" ? r.en : r.zh;
    const card = el("article", "rule-card");
    card.appendChild(el("span", "rule-id", r.id));
    card.appendChild(el("h4", "", info.title));
    card.appendChild(el("p", "", info.desc));
    grid.appendChild(card);
  }

  const sampleSchema = {
    storefront: currentLang === "en" ? "Cloud Mist Tea House (Demo)" : "雲霧茶室（示範商戶）",
    currency: "TWD",
    freeShippingThreshold: KNOWLEDGE_BASE.shipping.freeThresholdTwd,
    products: PRODUCTS.map((p) => ({
      id: p.id,
      name: currentLang === "en" ? p.en.name : p.zh.name,
      elevation: p.elevationM,
      priceTwd: p.priceTwd,
      weightGrams: p.weightGrams,
      stockQty: p.stock.qty,
      coldBrewFriendly: p.coldBrewFriendly,
      image: `/prototype/alishan-tea-concierge/${p.image}`,
    })),
    guardrails: MERCHANT_RULES.map((r) => r.id),
  };

  document.getElementById("json-preview").textContent = JSON.stringify(sampleSchema, null, 2);
}

function applyLiveDbOverrides() {
  const winter = PRODUCTS.find((p) => p.id === "TEA-05");
  if (winter) {
    winter.stock.qty = liveWinterSoldOut ? 0 : DEFAULT_WINTER_QTY;
    winter.stock.status = liveWinterSoldOut ? "out_of_stock" : "low_stock";
    winter.zh.stockLabel = liveWinterSoldOut ? "本季暫時售完（0 罐）" : "限量餘 5 罐";
    winter.en.stockLabel = liveWinterSoldOut ? "Sold out (0 left)" : "Low stock (5 tins left)";
  }
  KNOWLEDGE_BASE.shipping.freeThresholdTwd = liveShipThreshold;
}

function renderFlowAndComparison() {
  const c = t();
  const flow = document.getElementById("flow-diagram");
  if (flow) {
    flow.textContent = "";
    c.flowSteps.forEach((step, idx) => {
      const li = el("li", "flow-step");
      li.appendChild(el("span", "flow-num", step.num));
      li.appendChild(el("h4", "flow-step-title", step.title));
      li.appendChild(el("p", "flow-step-desc", step.desc));
      flow.appendChild(li);
      if (idx < c.flowSteps.length - 1) {
        const arrow = el("li", "flow-arrow", "→");
        arrow.setAttribute("aria-hidden", "true");
        flow.appendChild(arrow);
      }
    });
  }

  const compare = document.getElementById("compare-ai-grid");
  if (compare) {
    compare.textContent = "";
    const makeCol = (title, items, variant) => {
      const card = el("article", `compare-card compare-${variant}`);
      card.appendChild(el("h4", "compare-head", title));
      const ul = el("ul", "compare-list");
      for (const item of items) ul.appendChild(el("li", "", item));
      card.appendChild(ul);
      return card;
    };
    compare.appendChild(makeCol(c.compareBadTitle, c.compareBadItems, "risk"));
    compare.appendChild(makeCol(c.compareGoodTitle, c.compareGoodItems, "safe"));
  }
}

function renderLiveDbPreview() {
  const inBtn = document.getElementById("toggle-stock-in");
  const outBtn = document.getElementById("toggle-stock-out");
  const ship1500 = document.getElementById("toggle-ship-1500");
  const ship2000 = document.getElementById("toggle-ship-2000");
  if (inBtn && outBtn) {
    inBtn.setAttribute("aria-pressed", String(!liveWinterSoldOut));
    outBtn.setAttribute("aria-pressed", String(liveWinterSoldOut));
  }
  if (ship1500 && ship2000) {
    ship1500.setAttribute("aria-pressed", String(liveShipThreshold === 1500));
    ship2000.setAttribute("aria-pressed", String(liveShipThreshold === 2000));
  }

  const preview = document.getElementById("live-preview-body");
  if (!preview) return;
  preview.textContent = "";
  const isEn = currentLang === "en";
  const thresholdLabel = `NT$${liveShipThreshold.toLocaleString()}`;
  const twoJx = 1760;
  const free = twoJx >= liveShipThreshold;
  const gap = Math.max(0, liveShipThreshold - twoJx);

  const lines = isEn
    ? [
        liveWinterSoldOut
          ? "• **Gift query (~NT$1,500)**: Automatically skips Alishan Winter Sprout (0 left) and recommends **Zhulu Gift Box (NT$1,680)** or **Shizhuo Qing Xin (NT$1,180)**."
          : "• **Gift query (~NT$1,500)**: Includes **Alishan Winter Sprout (NT$1,380, 5 left)** alongside Zhulu Gift Box and Shizhuo Qing Xin.",
        free
          ? `• **Shipping for 2 tins of Jin Xuan (NT$1,760)**: Exceeds ${thresholdLabel} → replies **NT$0 free shipping**.`
          : `• **Shipping for 2 tins of Jin Xuan (NT$1,760)**: NT$${gap.toLocaleString()} short of ${thresholdLabel} → replies **NT$100 courier / NT$60 store pickup** (suggests adding Cold-Brew Bags).`,
      ]
    : [
        liveWinterSoldOut
          ? "• **客人問送禮（預算 NT$1,500）**：自動跳過「阿里山冬片（0 罐）」，只推薦有現貨的 **珠露禮盒（NT$1,680）** 與 **石棹青心烏龍（NT$1,180）**。"
          : "• **客人問送禮（預算 NT$1,500）**：會推薦 **阿里山冬片（NT$1,380，餘 5 罐）**、珠露禮盒與石棹青心烏龍。",
        free
          ? `• **客人問買兩罐金萱（NT$1,760）運費**：已達 ${thresholdLabel} 門檻 → 回覆 **享免運 NT$0**。`
          : `• **客人問買兩罐金萱（NT$1,760）運費**：距 ${thresholdLabel} 門檻尚差 NT$${gap.toLocaleString()} → 改回覆 **宅配 NT$100／超商 NT$60**（並提醒可搭冷泡茶包湊免運）。`,
      ];

  appendRichParagraphs(preview, lines.join("\n\n"));
}

function renderClientGuide() {
  const c = t();
  const board = document.getElementById("split-board");
  if (board) {
    board.textContent = "";
    const makePanel = (title, badge, items, variant) => {
      const panel = el("article", `split-panel split-${variant}`);
      const head = el("div", "split-head");
      head.appendChild(el("h3", "split-title", title));
      head.appendChild(el("span", "split-badge", badge));
      panel.appendChild(head);
      const ul = el("ul", "split-list");
      for (const it of items) {
        const li = document.createElement("li");
        li.appendChild(el("strong", "split-item-head", it.head));
        li.appendChild(el("span", "split-item-body", it.body));
        ul.appendChild(li);
      }
      panel.appendChild(ul);
      return panel;
    };
    board.appendChild(makePanel(c.splitAiTitle, c.splitAiBadge, c.splitAiItems, "ai"));
    board.appendChild(makePanel(c.splitHumanTitle, c.splitHumanBadge, c.splitHumanItems, "human"));
  }

  const prep = document.getElementById("prep-grid");
  if (prep) {
    prep.textContent = "";
    for (const item of c.prepItems) {
      const li = el("li", "prep-card");
      li.appendChild(el("span", "prep-num", item.num));
      li.appendChild(el("h4", "prep-card-title", item.title));
      li.appendChild(el("p", "prep-card-desc", item.desc));
      prep.appendChild(li);
    }
  }
}

function renderGuide() {
  const c = t();
  const rollout = document.getElementById("rollout-track");
  if (rollout) {
    rollout.textContent = "";
    for (const phase of c.rolloutPhases) {
      const li = el("li", "rollout-card");
      li.appendChild(el("span", "rollout-num", phase.num));
      li.appendChild(el("h4", "rollout-card-title", phase.title));
      li.appendChild(el("p", "rollout-card-desc", phase.desc));
      rollout.appendChild(li);
    }
  }

  const stepsGrid = document.getElementById("steps-grid");
  stepsGrid.textContent = "";
  for (const st of c.steps) {
    const li = el("li", "step-card");
    li.appendChild(el("span", "step-num", st.num));
    li.appendChild(el("h3", "", st.title));
    li.appendChild(el("p", "step-body", st.body));
    li.appendChild(el("p", "step-tip", st.tip));
    stepsGrid.appendChild(li);
  }

  const arch = document.getElementById("arch-diagram");
  arch.textContent = "";

  const makeNode = (title, items, isCenter = false) => {
    const box = el("div", `arch-node${isCenter ? " center" : ""}`);
    box.appendChild(el("h4", "", title));
    const ul = document.createElement("ul");
    for (const item of items) ul.appendChild(el("li", "", item));
    box.appendChild(ul);
    return box;
  };

  arch.appendChild(makeNode(c.archCol1, c.archCol1Items));
  arch.appendChild(el("div", "arch-arrow", "→"));
  arch.appendChild(makeNode(c.archCol2, c.archCol2Items, true));
  arch.appendChild(el("div", "arch-arrow", "→"));
  arch.appendChild(makeNode(c.archCol3, c.archCol3Items));

  const ind = document.getElementById("industry-grid");
  if (ind) {
    ind.textContent = "";
    for (const cardData of c.industryCards) {
      const card = el("article", "industry-card");
      card.appendChild(el("h4", "industry-tag", cardData.tag));
      card.appendChild(el("p", "industry-row", cardData.db));
      card.appendChild(el("p", "industry-row industry-ai", cardData.aiHandles));
      card.appendChild(el("p", "industry-row industry-human", cardData.humanHandles));
      ind.appendChild(card);
    }
  }

  document.getElementById("code-preview").textContent = GEMINI_WORKER_SNIPPET;
}

function copyText(text, button, defaultKey) {
  if (!navigator.clipboard) return;
  navigator.clipboard
    .writeText(text)
    .then(() => {
      button.textContent = t().copied;
      setTimeout(() => {
        button.textContent = t()[defaultKey];
      }, 1800);
    })
    .catch(() => {});
}

function renderAll(resetConversation = false) {
  applyLiveDbOverrides();
  updateStaticCopy();
  renderScenarios();
  renderFlowAndComparison();
  renderLiveDbPreview();
  renderCatalog();
  renderRulesAndJson();
  renderClientGuide();
  renderGuide();
  renderOrderState();
  renderTeaTray();
  if (resetConversation) {
    resetChat(true);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderAll(true);

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.getAttribute("data-lang");
      if (next && next !== currentLang) {
        currentLang = next;
        syncUrlLang();
        renderAll(true);
      }
    });
  });

  document.getElementById("chat-reset")?.addEventListener("click", () => {
    document.querySelectorAll(".scenario-btn").forEach((b) => b.classList.remove("is-active"));
    resetChat(false);
  });

  document.getElementById("order-state-clear")?.addEventListener("click", () => {
    orderState = createEmptyOrderState();
    renderOrderState();
  });

  document.getElementById("chat-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (isLiveBusy) return;
    const input = document.getElementById("chat-input");
    const val = input.value.trim();
    if (!val) return;
    input.value = "";
    orderState = applyOrderTurn(orderState, val, PRODUCTS, currentLang);
    renderOrderState();
    if (liveGeminiActive && sessionGeminiKey) {
      submitLiveQuestion(val, orderState);
      return;
    }
    const answer = answerFreeText(val, currentLang, orderState);
    messages.push({ id: ++msgCounter, role: "user", text: val });
    messages.push({ id: ++msgCounter, role: "bot", text: answer.text, answer, openInspect: false });
    renderChatLog();
  });

  const liveModeBtn = document.getElementById("live-mode-btn");
  const liveBar = document.getElementById("live-gemini-bar");
  const openLiveBar = (focusInput = false) => {
    if (!liveBar || !liveModeBtn) return;
    liveBar.hidden = false;
    liveModeBtn.setAttribute("aria-expanded", "true");
    if (focusInput) document.getElementById("gemini-key-input")?.focus();
  };

  liveModeBtn?.addEventListener("click", () => {
    if (!liveBar) return;
    const opening = liveBar.hidden;
    liveBar.hidden = !opening;
    liveModeBtn.setAttribute("aria-expanded", String(opening));
    if (opening && !liveGeminiActive) {
      document.getElementById("gemini-key-input")?.focus();
    }
  });

  document.getElementById("jump-live-byok")?.addEventListener("click", () => {
    openLiveBar(true);
    document.getElementById("demo")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("live-key-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const keyInput = document.getElementById("gemini-key-input");
    const barStatus = document.getElementById("live-gemini-status");
    const raw = (keyInput?.value || "").trim();
    if (!raw) {
      if (barStatus) {
        barStatus.dataset.customError = "1";
        barStatus.classList.add("is-error");
        barStatus.textContent = currentLang === "en" ? "Please paste a Gemini API key first." : "請先貼上 Gemini API Key。";
      }
      return;
    }
    sessionGeminiKey = raw;
    liveGeminiActive = true;
    if (keyInput) keyInput.value = "";
    if (barStatus) delete barStatus.dataset.customError;
    syncLiveUi();
  });

  document.getElementById("live-disconnect-btn")?.addEventListener("click", () => {
    sessionGeminiKey = "";
    liveGeminiActive = false;
    const keyInput = document.getElementById("gemini-key-input");
    if (keyInput) keyInput.value = "";
    const barStatus = document.getElementById("live-gemini-status");
    if (barStatus) delete barStatus.dataset.customError;
    syncLiveUi();
  });

  document.getElementById("tray-copy-line")?.addEventListener("click", (e) => {
    const summary = buildLineSummaryText();
    if (summary) copyText(summary, e.currentTarget, "teaTrayCopyLine");
  });

  document.getElementById("tray-clear")?.addEventListener("click", () => {
    clearTray();
  });

  const jsonToggle = document.getElementById("json-toggle");
  const jsonPanel = document.getElementById("json-panel");
  const jsonLabel = document.getElementById("json-toggle-label");
  jsonToggle?.addEventListener("click", () => {
    const opening = jsonPanel.hidden;
    jsonPanel.hidden = !opening;
    jsonToggle.setAttribute("aria-expanded", String(opening));
    jsonLabel.textContent = opening ? t().jsonToggleOpen : t().jsonToggleClosed;
  });

  const codeToggle = document.getElementById("code-toggle");
  const codePanel = document.getElementById("code-panel");
  const codeLabel = document.getElementById("code-toggle-label");
  codeToggle?.addEventListener("click", () => {
    const opening = codePanel.hidden;
    codePanel.hidden = !opening;
    codeToggle.setAttribute("aria-expanded", String(opening));
    codeLabel.textContent = opening ? t().codeToggleOpen : t().codeToggleClosed;
  });

  document.getElementById("copy-json-btn")?.addEventListener("click", (e) => {
    const text = document.getElementById("json-preview").textContent;
    copyText(text, e.currentTarget, "copyJson");
  });

  document.getElementById("copy-code-btn")?.addEventListener("click", (e) => {
    copyText(GEMINI_WORKER_SNIPPET, e.currentTarget, "copyCode");
  });

  const syncAfterToggle = () => {
    applyLiveDbOverrides();
    renderLiveDbPreview();
    renderCatalog();
    renderRulesAndJson();
    renderTeaTray();
    refreshTrayButtons();
  };

  document.getElementById("toggle-stock-in")?.addEventListener("click", () => {
    liveWinterSoldOut = false;
    syncAfterToggle();
  });

  document.getElementById("toggle-stock-out")?.addEventListener("click", () => {
    liveWinterSoldOut = true;
    syncAfterToggle();
  });

  document.getElementById("toggle-ship-1500")?.addEventListener("click", () => {
    liveShipThreshold = 1500;
    syncAfterToggle();
  });

  document.getElementById("toggle-ship-2000")?.addEventListener("click", () => {
    liveShipThreshold = 2000;
    syncAfterToggle();
  });

  document.getElementById("live-reset-btn")?.addEventListener("click", () => {
    liveWinterSoldOut = false;
    liveShipThreshold = DEFAULT_SHIP_THRESHOLD;
    syncAfterToggle();
  });

  document.getElementById("live-apply-btn")?.addEventListener("click", () => {
    applyLiveDbOverrides();
    const scenarioId = liveShipThreshold !== DEFAULT_SHIP_THRESHOLD ? "shipping-stock" : "gift-japan";
    handleScenario(scenarioId);
    document.getElementById("demo")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

// Demo-only shop contact button: reveals a note, sends nothing.
document.getElementById("contact-demo")?.addEventListener("click", () => {
  const note = document.getElementById("contact-note");
  if (note) note.hidden = false;
});
