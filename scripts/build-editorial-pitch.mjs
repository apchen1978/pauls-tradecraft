import { readFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'public', 'editorial-pitch');
const slidesOutDir = path.join(outDir, 'slides');
const srcAssets = path.join(__dirname, 'assets', 'editorial-pitch');
const tmpPngDir = path.join(rootDir, '.tmp-editorial-png');

mkdirSync(slidesOutDir, { recursive: true });
mkdirSync(tmpPngDir, { recursive: true });

function webpUri(filePath) {
  const b64 = readFileSync(filePath).toString('base64');
  return `data:image/webp;base64,${b64}`;
}

const imgs = {
  hero: webpUri(path.join(srcAssets, 'hero-showroom.webp')),
  tactile: webpUri(path.join(srcAssets, 'tactile-craft.webp')),
  lounge: webpUri(path.join(srcAssets, 'hotel-lounge.webp')),
  transit: webpUri(path.join(srcAssets, 'craft-transit.webp')),
};

function buildCss() {
  return `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 1600px; background: #0c0e0d; }
    body {
      font-family: "PingFang TC", "Microsoft JhengHei", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .serif { font-family: "Songti TC", "PMingLiU", Georgia, "Times New Roman", serif; }
    .mono { font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace; }

    .slide {
      width: 1600px;
      height: 900px;
      position: relative;
      overflow: hidden;
      padding: 76px 100px 54px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
      break-after: page;
    }
    .slide:last-child { page-break-after: auto; break-after: auto; }

    .obsidian { background: radial-gradient(circle at 80% 24%, #181c1a 0%, #0b0d0c 68%); color: #f4f0e8; }
    .dark { background: linear-gradient(155deg, #161918 0%, #0f1110 100%); color: #f4f0e8; }
    .chalk { background: radial-gradient(circle at 18% 18%, #f8f5ee 0%, #ede7da 100%); color: #181b19; }
    .stone { background: linear-gradient(155deg, #efeae0 0%, #e6dfd2 100%); color: #181b19; }

    .kicker {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      display: inline-flex;
      align-items: center;
      gap: 12px;
    }
    .kicker::before { content: ""; width: 22px; height: 1px; background: #b9934c; display: inline-block; }
    .dark .kicker, .obsidian .kicker { color: #d6b265; }
    .chalk .kicker, .stone .kicker { color: #8c6b2d; }

    .rule { width: 52px; height: 1.5px; background: #b9934c; margin: 26px 0; }

    .foot {
      position: relative;
      z-index: 3;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 15px;
      font-size: 11.5px;
      letter-spacing: 0.16em;
    }
    .dark .foot, .obsidian .foot { color: rgba(244, 240, 232, 0.48); border-top: 1px solid rgba(244, 240, 232, 0.12); }
    .chalk .foot, .stone .foot { color: rgba(25, 28, 26, 0.48); border-top: 1px solid rgba(25, 28, 26, 0.12); }
    .pg { font-weight: 700; color: #b9934c; }
  `;
}

function buildSlides(lang) {
  const isZh = lang === 'zh';
  return [
    // 01: Dark Cinematic Hero
    `<section class="slide obsidian">
      <img src="${imgs.hero}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;" />
      <div style="position:absolute;inset:0;background:linear-gradient(96deg, rgba(10,12,11,0.94) 0%, rgba(12,14,13,0.74) 44%, rgba(12,14,13,0.12) 78%, rgba(10,12,11,0.16) 100%);"></div>
      <div style="position:relative;z-index:2;max-width:760px;margin-top:54px;">
        <p class="kicker">BRAND &amp; GTM STRATEGY · FLAGSHIP PROPOSAL</p>
        <h1 class="serif" style="margin-top:34px;font-size:${isZh ? '74px' : '66px'};line-height:1.12;font-weight:600;color:#f6f2ea;">
          ${isZh ? '從規格表，<br/>走進買家心中的空間' : 'From Spec Sheet<br/>to Living Space'}
        </h1>
        <div class="rule"></div>
        <p style="font-size:${isZh ? '24px' : '23px'};line-height:1.6;color:rgba(244,240,232,0.88);max-width:610px;">
          ${isZh
            ? '高單價製造與軟裝品牌的海外突圍提案：<br/>先讓買家看見氛圍與把握，再談參數與單價。'
            : 'An international GTM proposal for high-value manufacturers:<br/>lead with spatial certainty before negotiating unit price.'}
        </p>
      </div>
      <footer class="foot" style="border-top-color:rgba(244,240,232,0.2);">
        <span>PAUL'S TRADECRAFT · PRODUCT-TO-MARKET EDITORIAL</span>
        <span class="pg mono">01 / 10</span>
      </footer>
    </section>`,

    // 02: Minimal Chalk Editorial Thesis
    `<section class="slide chalk">
      <p class="kicker">02 · THE REAL DISCONNECT</p>
      <div style="margin:auto 0;max-width:1240px;">
        <h2 class="serif" style="font-size:${isZh ? '64px' : '58px'};line-height:1.2;font-weight:600;color:#171a18;letter-spacing:-0.015em;">
          ${isZh
            ? '多數好產品賣不動，<br/>不是品質輸人，<br/>是溝通一直停在 <span style="color:#8c6b2d;">FOB 單價表</span>。'
            : 'Fine products rarely stall on quality.<br/>They stall because the pitch never leaves<br/>the <span style="color:#8c6b2d;">FOB unit-price sheet</span>.'}
        </h2>
      </div>
      <div style="display:flex;justify-content:flex-end;margin-bottom:18px;">
        <p style="max-width:560px;font-size:20px;line-height:1.7;color:rgba(25,28,26,0.74);border-left:1.5px solid #b9934c;padding-left:22px;">
          ${isZh
            ? '當第一封開發信只有型號、MOQ 與報價數字，海外買家沒有其他判斷錨點，只能把你放進「誰便宜五趴」的比價清單。'
            : 'When touch one offers only SKU dimensions, MOQ, and unit cost, overseas buyers are handed just one comparison lever: who discounts further.'}
        </p>
      </div>
      <footer class="foot">
        <span>SPEC SHEETS INVITE PRICE COMPARISON</span>
        <span class="pg mono">02 / 10</span>
      </footer>
    </section>`,

    // 03: Image-Only Impact Spread
    `<section class="slide obsidian" style="padding:0;">
      <img src="${imgs.tactile}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;" />
      <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(12,14,13,0.12) 0%, rgba(12,14,13,0.08) 52%, rgba(10,12,11,0.84) 100%);"></div>
      <div style="position:relative;z-index:2;margin-top:auto;padding:0 100px 54px;display:flex;flex-direction:column;gap:28px;">
        <div style="max-width:860px;">
          <p class="kicker" style="color:#e2c37c;">03 · TACTILE VALUE</p>
          <p class="serif" style="margin-top:16px;font-size:${isZh ? '35px' : '33px'};line-height:1.44;font-weight:600;color:#f7f3eb;">
            ${isZh
              ? '買家願意付高價的從來不是料號——<br/>而是放進空間裡的光線與質感，<br/>以及說服終端客戶的把握。'
              : 'Buyers pay premiums for space and confidence—<br/>the daylight on woven texture, and the certainty<br/>they pass on to their own clients.'}
          </p>
        </div>
        <footer class="foot" style="border-top-color:rgba(244,240,232,0.22);color:rgba(244,240,232,0.76);">
          <span>MATERIALITY AS COMMERCIAL EVIDENCE</span>
          <span class="pg mono">03 / 10</span>
        </footer>
      </div>
    </section>`,

    // 04: Soft Charcoal Multi-Channel Positioning
    `<section class="slide dark">
      <div>
        <p class="kicker">04 · MULTI-CHANNEL TRANSLATION</p>
        <h2 class="serif" style="margin-top:22px;font-size:${isZh ? '50px' : '46px'};line-height:1.18;font-weight:600;color:#f5f1e8;">
          ${isZh ? '同一條產線，對三種通路必須說三種語言' : 'One production line must speak three distinct languages'}
        </h2>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:62px;align-items:start;margin:10px 0 18px;">
        <div style="border-top:1.5px solid #d6b265;padding-top:26px;">
          <p class="mono" style="font-size:12px;letter-spacing:0.18em;color:#d6b265;">I · RETAIL &amp; STUDIOS</p>
          <h3 style="margin-top:12px;font-size:27px;font-weight:700;color:#f6f2ea;">${isZh ? '品牌專賣與設計事務所' : 'Boutique Retail &amp; Design'}</h3>
          <p style="margin-top:18px;font-size:19.5px;line-height:1.68;color:rgba(244,240,232,0.8);">
            ${isZh ? '看的是氛圍一致性、樣冊美感與細節質感——能否端上桌說服他挑剔的屋主客戶。' : 'Judges aesthetic cohesion, sample curation, and how convincingly the collection presents to discerning end homeowners.'}
          </p>
        </div>
        <div style="border-top:1px solid rgba(244,240,232,0.34);padding-top:26px;">
          <p class="mono" style="font-size:12px;letter-spacing:0.18em;color:#d6b265;">II · DISTRIBUTORS</p>
          <h3 style="margin-top:12px;font-size:27px;font-weight:700;color:#f6f2ea;">${isZh ? '區域批發與經銷代理' : 'Regional Distributors'}</h3>
          <p style="margin-top:18px;font-size:19.5px;line-height:1.68;color:rgba(244,240,232,0.8);">
            ${isZh ? '看的是系列完整度、跨國價格帶保護、可複製陳列工具，與業務團隊好不好推進。' : 'Judges range breadth, channel margin protection, repeatable display kits, and sales-team enablement.'}
          </p>
        </div>
        <div style="border-top:1px solid rgba(244,240,232,0.34);padding-top:26px;">
          <p class="mono" style="font-size:12px;letter-spacing:0.18em;color:#d6b265;">III · HOSPITALITY PROJECTS</p>
          <h3 style="margin-top:12px;font-size:27px;font-weight:700;color:#f6f2ea;">${isZh ? '飯店開發與大型工程' : 'Hospitality &amp; Projects'}</h3>
          <p style="margin-top:18px;font-size:19.5px;line-height:1.68;color:rgba(244,240,232,0.8);">
            ${isZh ? '看的是認證合規、客製打樣反應、分批交期穩定性，以及發生狀況時的責任分擔。' : 'Judges regional compliance certs, custom sampling turnaround, staged schedule reliability, and clear accountability.'}
          </p>
        </div>
      </div>
      <footer class="foot">
        <span>TAILORED VALUE NARRATIVE BY BUYER ROLE</span>
        <span class="pg mono">04 / 10</span>
      </footer>
    </section>`,

    // 05: Gallery-Matted 38/62 Asymmetric Photo Split
    `<section class="slide chalk" style="padding:0;flex-direction:row;">
      <div style="width:620px;padding:76px 56px 54px 96px;display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <p class="kicker">05 · SPATIAL STORYTELLING</p>
          <h2 class="serif" style="margin-top:28px;font-size:${isZh ? '44px' : '40px'};line-height:1.22;font-weight:600;color:#171a18;">
            ${isZh ? '把材質參數，<br/>轉譯成一眼成立的<br/>空間故事' : 'Turn technical specs<br/>into a room buyers<br/>instantly understand'}
          </h2>
          <div class="rule"></div>
          <div style="display:flex;flex-direction:column;gap:20px;margin-top:10px;">
            <div>
              <p class="mono" style="font-size:12px;letter-spacing:0.14em;color:#8c6b2d;font-weight:700;">BEFORE · ${isZh ? '傳統做法' : 'CATALOGUE FIRST'}</p>
              <p style="margin-top:6px;font-size:18px;line-height:1.62;color:rgba(25,28,26,0.74);">
                ${isZh ? '白底 PDF 型錄讓買家只問折扣，業務被迫重複解釋基本工藝差異。' : 'Static spec PDFs anchor conversations on discount before craft value is even seen.'}
              </p>
            </div>
            <div style="border-top:1px solid rgba(25,28,26,0.12);padding-top:18px;">
              <p class="mono" style="font-size:12px;letter-spacing:0.14em;color:#143329;font-weight:700;">AFTER · ${isZh ? '體驗式切入' : 'EXPERIENCE FIRST'}</p>
              <p style="margin-top:6px;font-size:18px;line-height:1.62;color:#171a18;">
                ${isZh ? '以真實空間光影與互動選配開場，把對話起點拉升到「整套系列如何落地」。' : 'Open with architectural daylight and tactile pairing so buyers ask how the full collection fits their spaces.'}
              </p>
            </div>
          </div>
        </div>
        <div class="foot" style="padding-top:15px;">
          <span>FROM CATALOGUE TO ATMOSPHERE</span>
          <span class="pg mono">05 / 10</span>
        </div>
      </div>
      <div style="flex:1;padding:24px 24px 24px 0;display:flex;">
        <div style="flex:1;border:1px solid rgba(25,28,26,0.12);overflow:hidden;position:relative;">
          <img src="${imgs.lounge}" alt="" style="width:100%;height:100%;object-fit:cover;object-position:center;" />
        </div>
      </div>
    </section>`,

    // 06: Giant Architectural Contrast (01 vs 03)
    `<section class="slide dark">
      <div>
        <p class="kicker">06 · VALUE CAPTURE LOGIC</p>
        <h2 class="serif" style="margin-top:20px;font-size:${isZh ? '50px' : '46px'};line-height:1.18;font-weight:600;color:#f5f1e8;">
          ${isZh ? '價格防線，在遞出報價單前就已經決定了' : 'Margin resilience is set before a quote leaves your desk'}
        </h2>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1px 1fr;gap:64px;align-items:center;margin:10px 0;">
        <div style="padding-right:16px;">
          <div class="serif" style="font-size:124px;line-height:0.95;font-weight:400;color:rgba(244,240,232,0.2);">01</div>
          <h3 style="margin-top:16px;font-size:28px;font-weight:700;color:#e5a998;">${isZh ? '第一次見面就攤開單價' : 'Quoting unit price on touch one'}</h3>
          <p style="margin-top:16px;font-size:20px;line-height:1.68;color:rgba(244,240,232,0.74);">
            ${isZh ? '缺少故事錨點與通路保護結構，毛利從第一封回信就被迫往下退讓，代理商也拿不到說服力。' : 'Without spatial anchors or channel differentiation, unit margin gets squeezed on the very first reply.'}
          </p>
        </div>
        <div style="width:1px;height:280px;background:linear-gradient(180deg, transparent, rgba(214,178,101,0.5), transparent);"></div>
        <div style="padding-left:16px;">
          <div class="serif" style="font-size:124px;line-height:0.95;font-weight:400;color:#d6b265;">03</div>
          <h3 style="margin-top:16px;font-size:28px;font-weight:700;color:#f6f2ea;">${isZh ? '先疊加三層定錨，最後談條款' : 'Stack three anchors before pricing'}</h3>
          <p style="margin-top:16px;font-size:20px;line-height:1.68;color:rgba(244,240,232,0.88);">
            ${isZh ? '依序確立「空間體驗認同 → 適配通路方案 → 交期現金與認證門檻」，讓雙方在明確條件上談成交。' : 'Align spatial fit, channel role, and delivery/payment gates sequentially so price closes on verified value.'}
          </p>
        </div>
      </div>
      <footer class="foot">
        <span>METHODOLOGICAL CONTRAST · ILLUSTRATIVE FRAMEWORK (NO CLAIMED ROI)</span>
        <span class="pg mono">06 / 10</span>
      </footer>
    </section>`,

    // 07: Minimal Chalk Architectural Chain (Marketing to BD Handover)
    `<section class="slide chalk">
      <div>
        <p class="kicker">07 · MARKETING TO BD HANDOVER</p>
        <h2 class="serif" style="margin-top:22px;font-size:${isZh ? '52px' : '46px'};line-height:1.18;font-weight:600;color:#171a18;max-width:1120px;">
          ${isZh ? '前端吸引來的注意力，<br/>必須長成業務接得起來的商務訊號' : 'Front-end attention must arrive<br/>as sales-ready commercial clarity'}
        </h2>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:38px;margin:20px 0;">
        <div style="border-top:2px solid #171a18;padding-top:22px;">
          <span class="mono" style="font-size:12.5px;color:#8c6b2d;font-weight:700;">STEP 01</span>
          <h3 style="margin-top:10px;font-size:24px;color:#171a18;">${isZh ? '情境共鳴' : 'Spatial Hook'}</h3>
          <p style="margin-top:12px;font-size:17.5px;line-height:1.62;color:rgba(25,28,26,0.74);">
            ${isZh ? '用空間與材質視覺留住對的人，而不是用低價標籤吸來純詢價客。' : 'Hold qualified buyers with craft and lighting rather than discount bait.'}
          </p>
        </div>
        <div style="border-top:2px solid #171a18;padding-top:22px;">
          <span class="mono" style="font-size:12.5px;color:#8c6b2d;font-weight:700;">STEP 02</span>
          <h3 style="margin-top:10px;font-size:24px;color:#171a18;">${isZh ? '通路自我篩選' : 'Channel Self-Fit'}</h3>
          <p style="margin-top:12px;font-size:17.5px;line-height:1.62;color:rgba(25,28,26,0.74);">
            ${isZh ? '讓訪客在互動工具裡對應自身角色（零售、經銷或工程），自動分流需求。' : 'Let visitors map their role (retail, wholesale, or hospitality) inside interactive tools.'}
          </p>
        </div>
        <div style="border-top:2px solid #171a18;padding-top:22px;">
          <span class="mono" style="font-size:12.5px;color:#8c6b2d;font-weight:700;">STEP 03</span>
          <h3 style="margin-top:10px;font-size:24px;color:#171a18;">${isZh ? '已知與未知分離' : 'Gap Separation'}</h3>
          <p style="margin-top:12px;font-size:17.5px;line-height:1.62;color:rgba(25,28,26,0.74);">
            ${isZh ? '報價前標明缺口：認證、付款安排、目標交期未確認前不輕率承諾。' : 'Surface unverified certs, payment terms, or lead times before any quote binds.'}
          </p>
        </div>
        <div style="border-top:2px solid #b9934c;padding-top:22px;">
          <span class="mono" style="font-size:12.5px;color:#8c6b2d;font-weight:700;">STEP 04</span>
          <h3 style="margin-top:10px;font-size:24px;color:#143329;">${isZh ? '可交接 Deal Brief' : 'Actionable Brief'}</h3>
          <p style="margin-top:12px;font-size:17.5px;line-height:1.62;color:rgba(25,28,26,0.82);">
            ${isZh ? '業務拿到的不只是名單姓名，而是帶背景依據與下一問的完整清單。' : 'BD receives a verifiable brief with buyer role, evidence, and next clarifying questions.'}
          </p>
        </div>
      </div>
      <footer class="foot">
        <span>NO MORE LOST HANDOFFS BETWEEN MARKETING AND SALES</span>
        <span class="pg mono">07 / 10</span>
      </footer>
    </section>`,

    // 08: Studio & Export Readiness Photo Spread
    `<section class="slide obsidian" style="padding:0;">
      <img src="${imgs.transit}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;" />
      <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(10,12,11,0.16) 0%, rgba(10,12,11,0.34) 48%, rgba(8,10,9,0.94) 100%);"></div>
      <div style="position:relative;z-index:2;margin-top:auto;padding:0 100px 54px;display:flex;flex-direction:column;gap:26px;">
        <div style="display:grid;grid-template-columns:1.1fr 0.9fr;gap:64px;align-items:end;">
          <div>
            <p class="kicker" style="color:#d6b265;">08 · EXPORT READINESS</p>
            <h2 class="serif" style="margin-top:16px;font-size:${isZh ? '48px' : '44px'};line-height:1.2;font-weight:600;color:#f7f3eb;">
              ${isZh ? '再漂亮的體驗，<br/>都要過得了出貨與現金這一關。' : 'Atmosphere opens doors;<br/>export &amp; cash discipline hold the margin.'}
            </h2>
          </div>
          <p style="font-size:19px;line-height:1.68;color:rgba(244,240,232,0.88);padding-bottom:6px;">
            ${isZh
              ? '品牌敘事負責打開買家的大門，嚴謹的商業紀律負責守住利潤——從核准樣品（Approved Sample）、區域認證到出口前費用與訂金節奏，缺一不可。'
              : 'Storytelling alone never protects execution. Signed-off approved samples, compliance certs, pre-export costs, and deposit schedules lock in healthy delivery.'}
          </p>
        </div>
        <footer class="foot" style="border-top-color:rgba(244,240,232,0.22);color:rgba(244,240,232,0.72);">
          <span>APPROVED SAMPLES · COMPLIANCE · CASH DISCIPLINE</span>
          <span class="pg mono">08 / 10</span>
        </footer>
      </div>
    </section>`,

    // 09: Warm Stone Operating Rhythm (Human x AI Editorial Studio)
    `<section class="slide stone">
      <div>
        <p class="kicker">09 · HOW THIS TEAM DELIVERS</p>
        <h2 class="serif" style="margin-top:22px;font-size:${isZh ? '50px' : '46px'};line-height:1.18;font-weight:600;color:#171a18;">
          ${isZh ? '一個實戰大腦 × 一組各司其職的 AI 團隊' : 'One commercial brain × an orchestrated AI studio'}
        </h2>
        <p style="margin-top:14px;font-size:20px;color:rgba(25,28,26,0.7);">
          ${isZh ? '從「品牌故事」到「交互工具、商務檢核表」，在同一條工作線完成，不必拆包給多家外部供應商。' : 'From spatial storytelling to interactive specs and commercial QA on one cohesive track.'}
        </p>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:56px;margin:16px 0;">
        <div style="border-top:2px solid #8c6b2d;padding-top:24px;">
          <p class="mono" style="font-size:12px;letter-spacing:0.16em;color:#8c6b2d;font-weight:700;">I · HUMAN JUDGMENT</p>
          <h3 style="margin-top:10px;font-size:26px;color:#171a18;">${isZh ? '經驗定調與拍板（Paul）' : 'Direction &amp; Sign-Off (Paul)'}</h3>
          <p style="margin-top:14px;font-size:18.5px;line-height:1.65;color:rgba(25,28,26,0.78);">
            ${isZh ? '15 年國際業務與會計底子決定問題切角、品味邊界，以及對外承諾的最後一道門檻。' : '15+ years of global BD and accounting training set the narrative angle, aesthetic bar, and final sign-off.'}
          </p>
        </div>
        <div style="border-top:1px solid rgba(25,28,26,0.28);padding-top:24px;">
          <p class="mono" style="font-size:12px;letter-spacing:0.16em;color:#143329;font-weight:700;">II · BUILD &amp; VISUALS</p>
          <h3 style="margin-top:10px;font-size:26px;color:#171a18;">${isZh ? '空間、簡報與互動打造' : 'Spatial &amp; Interactive Craft'}</h3>
          <p style="margin-top:14px;font-size:18.5px;line-height:1.65;color:rgba(25,28,26,0.78);">
            ${isZh ? '由主力 AI 夥伴（CC、Antigravity、Codex）推進策略壓縮、空間視覺與能點開試算的前端原型。' : 'CC, Antigravity, and Codex turn strategic structure into photography-led decks and live testable browser tools.'}
          </p>
        </div>
        <div style="border-top:1px solid rgba(25,28,26,0.28);padding-top:24px;">
          <p class="mono" style="font-size:12px;letter-spacing:0.16em;color:#143329;font-weight:700;">III · CHALLENGE &amp; QA</p>
          <h3 style="margin-top:10px;font-size:26px;color:#171a18;">${isZh ? '交叉挑錯與證據複驗' : 'Independent Verification'}</h3>
          <p style="margin-top:14px;font-size:18.5px;line-height:1.65;color:rgba(25,28,26,0.78);">
            ${isZh ? '由 GrokBot 與 DSH 從另一端挑戰假設、核實規格並做上線複驗，不放未證實數字出門。' : 'GrokBot and DSH challenge assumptions, lock rules, and audit every released surface for evidence honesty.'}
          </p>
        </div>
      </div>
      <footer class="foot">
        <span>PINCER WORKFLOW · SPEED WITHOUT BLIND SPOTS</span>
        <span class="pg mono">09 / 10</span>
      </footer>
    </section>`,

    // 10: Dark Bookend Closing (Matching Hero Lamp Warmth)
    `<section class="slide obsidian">
      <img src="${imgs.hero}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:75% 75%;transform:scale(1.32);transform-origin:80% 75%;opacity:0.34;filter:contrast(1.05);" />
      <div style="position:absolute;inset:0;background:linear-gradient(96deg, #0b0d0c 0%, rgba(11,13,12,0.9) 54%, rgba(11,13,12,0.42) 100%);"></div>
      <div style="position:relative;z-index:2;margin:auto 0;max-width:860px;">
        <p class="kicker">10 · INVITATION</p>
        <h2 class="serif" style="margin-top:28px;font-size:${isZh ? '68px' : '60px'};line-height:1.18;font-weight:600;color:#f7f3eb;">
          ${isZh ? '讓你的好產品，<br/>不再只靠單價被比較。' : 'Stop letting fine craft<br/>be judged by unit price alone.'}
        </h2>
        <div class="rule"></div>
        <p style="font-size:22px;line-height:1.65;color:rgba(244,240,232,0.84);max-width:650px;">
          ${isZh
            ? '帶一個你準備推向海外的系列、或卡住的通路提案，我們從「買家真正會問的第一個問題」開始設計整套敘事與工具。'
            : 'Bring one collection entering overseas channels or one stalled GTM proposal—we build outward from the buyer’s real decision.'}
        </p>
        <p class="mono" style="margin-top:38px;font-size:15px;letter-spacing:0.12em;color:#d6b265;">
          PAULSTRADECRAFT.COM/#CONTACT  ·  /CASES/BRAND-GTM-PLAYBOOK/
        </p>
      </div>
      <footer class="foot" style="border-top-color:rgba(244,240,232,0.18);">
        <span>ILLUSTRATIVE EDITORIAL PROPOSAL · NO UNVERIFIED OUTCOME CLAIMS</span>
        <span class="pg mono">10 / 10</span>
      </footer>
    </section>`,
  ];
}

function buildFullHtml(lang) {
  return `<!doctype html><html lang="${lang === 'zh' ? 'zh-Hant' : 'en'}"><head><meta charset="utf-8"><style>
    @page { size: 1600px 900px; margin: 0; }
    ${buildCss()}
  </style></head><body>${buildSlides(lang).join('\n')}</body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });

for (const lang of ['zh', 'en']) {
  const slides = buildSlides(lang);
  for (let i = 0; i < slides.length; i++) {
    const num = String(i + 1).padStart(2, '0');
    const singleHtml = `<!doctype html><html lang="${lang === 'zh' ? 'zh-Hant' : 'en'}"><head><meta charset="utf-8"><style>${buildCss()}</style></head><body>${slides[i]}</body></html>`;
    await page.setContent(singleHtml, { waitUntil: 'load' });
    await page.waitForTimeout(100);
    const pngPath = path.join(tmpPngDir, `${lang}-${num}.png`);
    await page.screenshot({ path: pngPath });

    const webpPath = path.join(slidesOutDir, `${lang}-${num}.webp`);
    const ogPngPath = lang === 'zh' && i === 0 ? path.join(outDir, 'page-01.png') : '';
    execFileSync('python', [
      '-c',
      `from PIL import Image; im = Image.open(r'${pngPath}'); im.save(r'${webpPath}', 'WEBP', quality=90, method=6)` +
      (ogPngPath ? `; im.resize((1467, 826), Image.Resampling.LANCZOS).save(r'${ogPngPath}', 'PNG', optimize=True)` : '')
    ]);
    console.log(`Rendered ${lang}-${num}.webp`);
  }

  const pdfPage = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  await pdfPage.setContent(buildFullHtml(lang), { waitUntil: 'load' });
  await pdfPage.waitForTimeout(200);
  const pdfPath = path.join(outDir, `paul-tradecraft-editorial-pitch-${lang}.pdf`);
  await pdfPage.pdf({
    path: pdfPath,
    width: '1600px',
    height: '900px',
    printBackground: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });
  await pdfPage.close();
  console.log(`Rendered PDF: ${pdfPath}`);
}

await browser.close();
execFileSync('python', ['-c', `import shutil; shutil.rmtree(r'${tmpPngDir}', ignore_errors=True)`]);

if (process.env.COPY_TO_DESKTOP === '1') {
  copyFileSync(
    path.join(outDir, 'paul-tradecraft-editorial-pitch-zh.pdf'),
    'C:\\Users\\grays\\Desktop\\PaulTradecraft-Editorial-Pitch-Flagship.pdf'
  );
  console.log('Updated Desktop PDF with polished v2 edition.');
}
