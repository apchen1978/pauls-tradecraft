import { deliveryReview } from "./delivery-ui.js?v=auto";
import { PRODUCTS, CHANNELS, GATE_ITEMS, buildPack, evaluatePackGate } from './pack-data.js?v=8';

const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const params = new URLSearchParams(location.search);
let lang = params.get('lang') === 'en' ? 'en' : 'zh';
let productId = PRODUCTS.some(p => p.id === params.get('product')) ? params.get('product') : PRODUCTS[0].id;
let channelId = CHANNELS.some(c => c.id === params.get('channel')) ? params.get('channel') : 'showroom';
let activeTab = 'deck';
let checkedGate = [];
let custom = { brand: '', market: '', moq: '', leadTime: '' };
let noticeTimer = 0;

const t = (zh, en) => (lang === 'zh' ? zh : en);

function notify(msg) {
  clearTimeout(noticeTimer);
  $('cpNotice').textContent = msg;
  noticeTimer = setTimeout(() => { $('cpNotice').textContent = ''; }, 2400);
}

function syncUrl() {
  const next = new URLSearchParams();
  next.set('lang', lang);
  next.set('product', productId);
  next.set('channel', channelId);
  history.replaceState(null, '', `${location.pathname}?${next.toString()}`);
}

function renderRail() {
  $('productTitle').textContent = t('01 · 選擇產品範本', '01 · Product Brief');
  $('channelTitle').textContent = t('02 · 選擇目標買家通路', '02 · Target Channel');
  $('customTitle').textContent = t('03 · 套入你的條件（選填）', '03 · Custom Context (Optional)');

  $('productList').innerHTML = PRODUCTS.map(p => `
    <button type="button" class="cp-choice" data-product="${p.id}" aria-pressed="${p.id === productId}">
      <strong>${esc(p.name[lang === 'zh' ? 1 : 0])}</strong>
      <small>${esc(p.market[lang === 'zh' ? 1 : 0])} · ${esc(p.moq[lang === 'zh' ? 1 : 0])}</small>
    </button>`).join('');

  $('channelList').innerHTML = CHANNELS.map(c => `
    <button type="button" class="cp-choice" data-channel="${c.id}" aria-pressed="${c.id === channelId}">
      <strong>${esc(c.name[lang === 'zh' ? 1 : 0])}</strong>
      <small>${esc(c.buyerRole[lang === 'zh' ? 1 : 0])}</small>
    </button>`).join('');

  $('lblBrand').textContent = t('品牌／工廠署名（示範）', 'Brand / supplier label (demo)');
  $('lblMarket').textContent = t('目標市場', 'Target market');
  $('lblMoq').textContent = t('參考起訂量 MOQ', 'Indicative MOQ');
  $('lblLead').textContent = t('參考交期', 'Indicative lead time');

  const prod = PRODUCTS.find(p => p.id === productId) ?? PRODUCTS[0];
  $('inBrand').placeholder = t('示範品牌 · Atelier Meridian', 'Sample Brand · Atelier Meridian');
  $('inMarket').placeholder = prod.market[lang === 'zh' ? 1 : 0];
  $('inMoq').placeholder = prod.moq[lang === 'zh' ? 1 : 0];
  $('inLead').placeholder = prod.leadTime[lang === 'zh' ? 1 : 0];

  $('inBrand').value = custom.brand;
  $('inMarket').value = custom.market;
  $('inMoq').value = custom.moq;
  $('inLead').value = custom.leadTime;

  $('localNote').textContent = t('只在本頁預覽，不上傳任何資料', 'Preview stays in browser only');
  $('resetCustom').textContent = t('重設輸入', 'Reset inputs');
}

// Keep a number and its unit on one line.
const unit = v => String(v).replace(/(\d) (cm|kg|days|pairs|units|rolls|天|對|卷|件|公斤|吋)/g, '$1\u00a0$2');

const contactLead = () => t('開口之前，先備好這 4 件事', 'Four things to have ready before you reach out');
const cadence = pack => pack.followUp.map(step => step.split(/\s*[｜|]\s*/));

// The one line to take away: how much is still open.
function specLead(pack) {
  const open = pack.specGroups.find(g => g.status === 'unknown').rows.length;
  return t(`報價前，還有 ${open} 項要確認`, `${open} items to confirm before a quote`);
}

function storyboard(pack) {
  return `
    <div class="cp-section-head">
      <h3>${esc(t('8 頁高級簡報敘事節奏（可直接轉 PPTX / 16:9 PDF）', '8-Slide Photo-Story Sequence (Ready for PPTX / 16:9 PDF)'))}</h3>
      <span>${esc(t('一頁一個商業命題 · 拒絕拼單價規格表', 'One thesis per slide · Zero commodity dumping'))}</span>
    </div>
    <div class="cp-story-grid">
      ${pack.slides.map(s => `
        <article class="cp-story-card">
          <div class="cp-story-top">
            <span class="cp-story-no">${esc(s.no)}</span>
            <span class="cp-story-rhythm">${esc(s.rhythm)}</span>
          </div>
          <h4>${esc(s.title)}</h4>
          <p>${esc(s.note)}</p>
        </article>`).join('')}
    </div>`;
}

// The real slides, with the files to take away. Pictures and files are fixed: they do not follow the visitor's conditions.
const deckFile = (name, language = lang) => `./backpack/${name.replace('*', language)}`;
function deckGallery(pack) {
  return `
    <div class="cp-deck-head">
      <h3>${esc(t('8 頁簡報，可以直接帶走', 'The 8-slide deck, ready to take away'))}</h3>
      <div class="cp-deck-files">
        <a href="${deckFile('commercial-pack-backpack-*.pdf')}" download>${esc(t('下載 PDF', 'Download PDF'))}</a>
        <a href="${deckFile('commercial-pack-backpack-*.pptx')}" download>${esc(t('下載可編輯 PPTX', 'Download editable PPTX'))}</a>
      </div>
    </div>
    <ol class="cp-deck-grid">
      ${pack.slides.map((s, i) => `
        <li><button type="button" data-slide="${i}" aria-label="${esc(t(`放大第 ${i + 1} 頁：${s.title}`, `Enlarge slide ${i + 1}: ${s.title}`))}">
          <img src="${deckFile(`*-${s.no}-800.webp`)}" width="800" height="450" loading="lazy" decoding="async" alt="">
        </button></li>`).join('')}
    </ol>
    <p class="cp-deck-note">${esc(t('固定範例：畫面、數字和檔案不會跟著你選的條件改。圖片為示意，規格為示範設定。', 'A fixed sample: pictures, figures, and files do not follow the conditions you pick. Pictures are illustrations; specifications are demo settings.'))}</p>`;
}

let slideIndex = 0;
function showSlide(index) {
  const { slides } = buildPack(productId, channelId, custom, lang), view = $('cpDeckView');
  slideIndex = Math.min(Math.max(index, 0), slides.length - 1);
  const slide = slides[slideIndex];
  $('deckViewImage').src = deckFile(`*-${slide.no}-1600.webp`);
  $('deckViewImage').alt = slide.title;
  $('deckViewCount').textContent = `${slideIndex + 1} / ${slides.length}`;
  $('deckViewPrev').textContent = t('上一頁', 'Previous');
  $('deckViewNext').textContent = t('下一頁', 'Next');
  $('deckViewClose').textContent = t('關閉', 'Close');
  $('deckViewPrev').disabled = slideIndex === 0;
  $('deckViewNext').disabled = slideIndex === slides.length - 1;
  view.setAttribute('aria-label', t('背包簡報', 'Backpack deck'));
  if (!view.open) view.showModal();
}

function photoHero(pack) {
  return `
    <div class="cp-slide-hero">
      <div class="cp-slide-copy">
        <div>
          <div class="cp-slide-tag">${esc(t('SLIDE 01 · 電影感主視覺預覽', 'SLIDE 01 · EDITORIAL HERO PREVIEW'))}</div>
          <h3>${esc(pack.heroTitle)}</h3>
        </div>
        <p>${esc(pack.heroSub)}</p>
        <div class="cp-slide-meta">
          <span>${esc(pack.brand)}</span>
          <span>${esc(pack.market)}</span>
          <span>${esc(pack.moq)}</span>
        </div>
      </div>
      <div class="cp-slide-media">
        <img src="${esc(pack.product.image)}" alt="${esc(pack.product.imageAlt[lang === 'zh' ? 1 : 0])}" width="1200" height="676">
      </div>
    </div>`;
}

// The product on plain paper, with hairlines to HTML labels. On a phone the lines give way to numbers and a list.
function calloutHero(pack) {
  const pick = pair => pair[lang === 'zh' ? 1 : 0];
  const { cutout, cutoutAlt, callouts } = pack.product;
  const k = 460 / 1200; // the bag is a 460 px square at x 174 on an 808 x 480 sheet; styles.css holds the same numbers as percentages
  const line = ({ at, side }) => {
    const x = 174 + at[0] * k, y = 4 + at[1] * k, end = side === 'left' ? 154 : 652;
    return `<line class="is-halo" x1="${x}" y1="${y}" x2="${end}" y2="${y}"/><line x1="${x}" y1="${y}" x2="${end}" y2="${y}"/><circle cx="${x}" cy="${y}" r="5.5"/>`;
  };
  return `
    <figure class="cp-callouts">
      <h3>${esc(pick(pack.product.name))}</h3>
      <div class="cp-callout-sheet">
        <div class="cp-callout-bag">
          <img src="./${cutout}-920.webp" srcset="./${cutout}-680.webp 680w, ./${cutout}-920.webp 920w" sizes="(max-width: 720px) 320px, 460px" width="920" height="920" alt="${esc(pick(cutoutAlt))}">
          ${callouts.map((c, i) => `<span class="cp-dot is-${c.id}" aria-hidden="true">${i + 1}</span>`).join('')}
          <span class="cp-dot is-pocket-left" aria-hidden="true">${callouts.length}</span>
        </div>
        <svg class="cp-callout-lines" viewBox="0 0 808 480" aria-hidden="true">${callouts.map(line).join('')}</svg>
        <ol>${callouts.map(c => `<li class="is-${c.id}"><strong>${esc(pick(c.label))}</strong><span>${esc(pick(c.text))}</span></li>`).join('')}</ol>
      </div>
      <figcaption>${esc(unit([pack.brand, pack.market, pack.moq].join(' · ')))}<br>${esc(t('示範商品，規格為示範設定', 'Sample product, demo specifications'))}</figcaption>
    </figure>`;
}

const review = deliveryReview($('deliveryReview'), () => {
  checkedGate = [];
  openGate();
});

function openGate() {
  activeTab = 'gate';
  renderStage();
  document.querySelector('[data-tab="gate"]').focus({ preventScroll: true });
  $('packTabs').scrollIntoView({ block: 'start' });
}

function renderStage() {
  const pack = buildPack(productId, channelId, custom, lang);
  review.render(pack.product, pack.channel, lang);
  const gate = review.gate(evaluatePackGate(checkedGate, lang));
  const next = gate.level === 'hold'
    ? t('先整理規格卡供內部核對。確認買方身分與測報前，暫緩報價與寄樣。',
        'Prepare the spec sheet for internal review. Verify the buyer and test reports before quoting or sending samples.')
    : gate.note;
  $('releaseStatus').innerHTML = `<strong>${esc(gate.badge)}</strong><p>${esc(next)}</p>`;
  $('channelChecks').textContent = $('checkRelease').textContent = t('查看試單把關表', 'Review sample checks') + ` · ${gate.done}/${gate.total} →`;


  // Tabs
  const tabs = [
    ['deck', t('件 01', 'Part 01'), pack.product.deck ? t('背包簡報（8 頁）', 'Backpack Deck (8 Slides)') : t('高級簡報分鏡（8 頁）', 'Editorial Deck (8 Slides)')],
    ['spec', t('件 02', 'Part 02'), t('一頁規格與條件卡', 'One-Page Spec Sheet')],
    ['contact', t('件 03', 'Part 03'), t('首次接洽準備清單', 'First-Contact Checklist')],
    ['gate', t('件 04', 'Part 04'), t(`試單把關表 (${gate.done}/${gate.total})`, `Sample Gate (${gate.done}/${gate.total})`)]
  ];
  $('packTabs').innerHTML = tabs.map(([id, k, title]) => `
    <button type="button" class="cp-tab" role="tab" data-tab="${id}" aria-selected="${id === activeTab}">
      <span>${esc(k)}</span><strong>${esc(title)}</strong>
    </button>`).join('');

  // Panel 01: Editorial Deck Storyboard
  const pDeck = $('panel-deck');
  pDeck.hidden = activeTab !== 'deck';
  pDeck.innerHTML = `
    ${pack.product.callouts ? calloutHero(pack) : photoHero(pack)}
    ${pack.product.deck ? deckGallery(pack) : storyboard(pack)}`;

  // Panel 02: One-Page Buyer Spec & Terms Sheet
  const pSpec = $('panel-spec');
  pSpec.hidden = activeTab !== 'spec';
  pSpec.innerHTML = `
    <h3 class="cp-spec-lead">${esc(specLead(pack))}</h3>
    <table class="cp-spec-table" role="table" aria-label="${esc(t('買家規格與商務條件', 'Buyer spec and terms'))}">
      ${pack.specGroups.map(g => `
        <tbody class="cp-spec-group is-${g.status}" role="rowgroup">
          <tr role="row"><th class="cp-spec-step" role="columnheader" scope="rowgroup" colspan="2">${esc(g.label)}</th></tr>
          ${g.rows.map(r => `
          <tr role="row">
            <th role="rowheader" scope="row">${esc(r.label)}</th>
            <td role="cell">${esc(unit(r.value))}</td>
          </tr>`).join('')}
        </tbody>`).join('')}
    </table>
    <p class="cp-spec-note">${esc(t('示範文件：表中參考起訂量與交期僅作商業結構示範，不構成正式報價、認證保證或交貨承諾。', 'Synthetic demo sheet: indicative MOQ and lead times illustrate structure only and are not firm quotes or commitments.'))}</p>`;

  // Panel 03: First-contact checklist
  const pContact = $('panel-contact');
  pContact.hidden = activeTab !== 'contact';
  pContact.innerHTML = `
    <h3 class="cp-spec-lead">${esc(contactLead())}</h3>
    <table class="cp-spec-table" role="table" aria-label="${esc(t('首次接洽準備清單', 'First-contact checklist'))}">
      <tbody class="cp-contact-rows" role="rowgroup">
        ${pack.firstContact.map(r => `
        <tr role="row">
          <th role="rowheader" scope="row">${esc(r.label)}</th>
          <td role="cell">${esc(unit(r.value))}</td>
        </tr>`).join('')}
      </tbody>
    </table>
    <h4 class="cp-cadence-title">${esc(t('接下來 10 天', 'The next 10 days'))}</h4>
    <ol class="cp-cadence">${cadence(pack).map(([day, step]) => `<li><span>${esc(day)}</span>${esc(step)}</li>`).join('')}</ol>`;

  // Panel 04: Sample & Trial Gate Checklist
  const pGate = $('panel-gate');
  pGate.hidden = activeTab !== 'gate';
  pGate.innerHTML = `
    <div class="cp-gate-banner is-${gate.level}" role="status">
      <strong>${esc(gate.badge)}</strong>
      <span class="cp-gate-count">${gate.done} / ${gate.total}</span>
    </div>
    <p class="cp-gate-note">${esc(gate.note)}</p>
    <div class="cp-gate-list">
      ${GATE_ITEMS.map(item => {
        const done = gate.valid.includes(item.id);
        return `<label class="cp-gate-item ${done ? 'is-done' : ''}">
          <input type="checkbox" data-gate="${item.id}" ${done ? 'checked' : ''}>
          <span>${esc(item.label[lang === 'zh' ? 1 : 0])}</span>
        </label>`;
      }).join('')}
    </div>
    ${review.list()}`;
}

function renderChrome() {
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  document.title = t('Commercial Pack Studio · 從高級簡報到商務交付包 | Paul’s Tradecraft', 'Commercial Pack Studio · From Editorial Deck to Buyer Pack | Paul’s Tradecraft');

  $('backPortfolio').textContent = t('← 回作品集', '← Portfolio');
  $('backPortfolio').href = `/?lang=${lang}`;
  $('backPitch').textContent = t('← 旗艦視覺提案簡報', '← Editorial Pitch Deck');
  $('backPitch').href = `/editorial-pitch/?lang=${lang}`;
  $('demoPill').textContent = t('示範工作台 · 合成資料 · 不自動外寄', 'Demo Studio · Synthetic · No auto-send');

  $('heroKicker').textContent = t('商務交付包', 'COMMERCIAL PACK');
  $('heroTitle').textContent = t('哪些文件可以先給買家？', 'What can you send the buyer today?');
  $('heroSub').textContent = t(
    '選擇產品與通路，先整理提案和規格卡，再確認報價、寄樣前還缺哪些資料。',
    'Choose a product and sales channel. Prepare the deck and spec sheet, then check what you still need before quoting or sending samples.'
  );
  $('printPack').textContent = t('列印整套 A4 Commercial Pack', 'Print A4 Commercial Pack');
  $('exportJson').textContent = t('匯出 Brief JSON', 'Export Brief JSON');
  $('footNote').textContent = t('Commercial Pack Studio · 嚴守證據邊界，所有示範條件皆不構成報價或成效宣稱。', 'Commercial Pack Studio · Evidence-disciplined demo; illustrative specs are not quotes or outcome claims.');

  document.querySelectorAll('.cp-lang button').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  });
}

function buildPrintHtml() {
  const pack = buildPack(productId, channelId, custom, lang);
  const gate = review.gate(evaluatePackGate(checkedGate, lang));
  return `
    <div class="pr-cover">
      <div class="pr-kicker">PAUL’S TRADECRAFT · ${esc(t('COMMERCIAL PACK · 示範交付包', 'COMMERCIAL PACK · DEMO BRIEF'))}</div>
      <h1>${esc(pack.heroTitle)}</h1>
      <p>${esc(pack.brand)} · ${esc(pack.market)} · ${esc(pack.moq)} · ${esc(pack.leadTime)}</p>
    </div>
    <section class="pr-sec">
      <h2>01 · ${esc(t('8 頁高級簡報分鏡節奏', '8-Slide Editorial Deck Storyboard'))}</h2>
      <table class="pr-table"><tbody>
        ${pack.slides.map(s => `<tr><th>${esc(s.no)} · ${esc(s.rhythm)}</th><td><strong>${esc(s.title)}</strong><br>${esc(s.note)}</td></tr>`).join('')}
      </tbody></table>
    </section>
    <section class="pr-sec">
      <h2>02 · ${esc(t('一頁買家規格與商務條件卡', 'One-Page Buyer Spec & Commercial Terms'))}</h2>
      <p class="pr-lead">${esc(specLead(pack))}</p>
      <table class="pr-table pr-spec">${pack.specGroups.map(g => `<tbody class="is-${g.status}">
        <tr><th class="pr-step" colspan="2">${esc(g.label)}</th></tr>
        ${g.rows.map(r => `<tr><th>${esc(r.label)}</th><td>${esc(unit(r.value))}</td></tr>`).join('')}
      </tbody>`).join('')}</table>
    </section>
    <section class="pr-sec">
      <h2>03 · ${esc(t('首次接洽準備清單', 'First-Contact Checklist'))}</h2>
      <p class="pr-lead">${esc(contactLead())}</p>
      <table class="pr-table pr-spec"><tbody>
        ${pack.firstContact.map(r => `<tr><th>${esc(r.label)}</th><td>${esc(unit(r.value))}</td></tr>`).join('')}
      </tbody></table>
      <ol class="pr-list">${pack.followUp.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    </section>
    <section class="pr-sec">
      <h2>04 · ${esc(t('試單與寄樣把關表', 'Sample & Trial Gate Checklist'))} — ${esc(gate.badge)} (${gate.done}/${gate.total})</h2>
      <ul class="pr-list">
        ${GATE_ITEMS.map(item => `<li>[${gate.valid.includes(item.id) ? 'X' : ' '}] ${esc(item.label[lang === 'zh' ? 1 : 0])}</li>`).join('')}
      </ul>
      ${review.list(true)}
    </section>
    <div class="pr-foot">${esc(t('合成示範交付包：僅供內部審核與提案架構展示，未經核准不作為正式報價或交期承諾。', 'Synthetic demo Commercial Pack: for internal review and structure demonstration only; not a binding quote.'))}</div>`;
}

function render() {
  renderChrome();
  renderRail();
  renderStage();
  syncUrl();
}

document.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.dataset.lang) {
    if (btn.dataset.lang === lang) return;
    lang = btn.dataset.lang;
    render();
    return;
  }
  if (btn.id === 'checkRelease' || btn.id === 'channelChecks') {
    openGate();
    return;
  }
  if (btn.dataset.product) {
    if (productId !== btn.dataset.product) checkedGate = [];
    productId = btn.dataset.product;
    render();
    return;
  }
  if (btn.dataset.channel) {
    if (channelId !== btn.dataset.channel) checkedGate = [];
    channelId = btn.dataset.channel;
    render();
    return;
  }
  if (btn.dataset.slide) { showSlide(Number(btn.dataset.slide)); return; }
  if (btn.id === 'deckViewPrev') { showSlide(slideIndex - 1); return; }
  if (btn.id === 'deckViewNext') { showSlide(slideIndex + 1); return; }
  if (btn.id === 'deckViewClose') { $('cpDeckView').close(); return; }
  if (btn.dataset.tab) {
    activeTab = btn.dataset.tab;
    renderStage();
    return;
  }
  if (btn.id === 'resetCustom') {
    custom = { brand: '', market: '', moq: '', leadTime: '' };
    checkedGate = [];
    review.reset();
    render();
    notify(t('已重設為範本預設值', 'Reset to template defaults'));
    return;
  }
  if (btn.id === 'printPack') {
    const host = $('cpPrintReport');
    host.innerHTML = buildPrintHtml();
    window.addEventListener('afterprint', () => { host.innerHTML = ''; }, { once: true });
    window.print();
    return;
  }
  if (btn.id === 'exportJson') {
    const pack = buildPack(productId, channelId, custom, lang);
    const blob = new Blob([JSON.stringify(pack.jsonExport, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `commercial-pack-${productId}-${channelId}-${lang}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    notify(t('已匯出 Brief JSON（可用於 Phase 2 產出 PPTX／PDF／短片）', 'Brief JSON exported for PPTX / PDF / video build'));
  }
});

document.addEventListener('input', e => {
  const id = e.target.id;
  if (id === 'inBrand') custom.brand = e.target.value;
  else if (id === 'inMarket') custom.market = e.target.value;
  else if (id === 'inMoq') custom.moq = e.target.value;
  else if (id === 'inLead') custom.leadTime = e.target.value;
  else return;
  checkedGate = [];
  review.reset();
  renderStage();
});

document.addEventListener('change', e => {
  const extra = e.target.dataset?.delivery;
  if (extra) {
    review.mark(extra, e.target.checked);
    renderStage();
    document.querySelector(`[data-delivery="${extra}"]`)?.focus({ preventScroll: true });
    return;
  }
  const gateId = e.target.dataset?.gate;
  if (!gateId) return;
  const set = new Set(checkedGate);
  if (e.target.checked) set.add(gateId);
  else set.delete(gateId);
  checkedGate = [...set];
  renderStage();
  document.querySelector(`[data-gate="${gateId}"]`)?.focus({ preventScroll: true });
});

$('cpDeckView').addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') showSlide(slideIndex + 1);
  else if (e.key === 'ArrowLeft') showSlide(slideIndex - 1);
});
$('cpDeckView').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); }); // a click beside the slide
$('cpDeckView').addEventListener('close', () => document.querySelector(`[data-slide="${slideIndex}"]`)?.focus());

render();
// Expose the localized controls only after the initial render and listener setup.
$('checkRelease').disabled = false;
document.querySelector('.cp-bar').hidden = false;
document.querySelector('.cp-wrap').hidden = false;
$('packLoading').remove();
