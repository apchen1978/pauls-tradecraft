import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { naiveRank, rankSuppliers } from '../public/prototype/supplier-scorecard/model.js';
import { profiles } from '../public/prototype/supplier-scorecard/content.js';

// `--only=4,5` redraws just those slides (WebP, plus one single-page PDF each in the temp folder) and leaves the full PDFs alone.
const only = (process.argv.find((arg) => arg.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean).map(Number);
const wanted = only.length ? only : [1, 2, 3, 4, 5, 6, 7, 8];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const deckDir = path.join(rootDir, 'public', 'deck-viewer');
const slidesOutDir = path.join(deckDir, 'slides');
const shotsDir = 'C:\\Users\\grays\\.gemini\\antigravity\\brain\\02a24ac3-ccef-475b-9b3b-4011d88ca7bd\\scratch\\deck_shots';
const tmpPngDir = 'C:\\Users\\grays\\.gemini\\antigravity\\brain\\02a24ac3-ccef-475b-9b3b-4011d88ca7bd\\scratch\\deck_tmp_png';

mkdirSync(slidesOutDir, { recursive: true });
mkdirSync(tmpPngDir, { recursive: true });

function dataUri(filePath, mime) {
  const b64 = readFileSync(filePath).toString('base64');
  return `data:${mime};base64,${b64}`;
}

// box: keep only this part of the capture (left, top, right, bottom), at the same 3:2 shape.
function pngShotAsJpegUri(filePath, box = '') {
  const tmpJpg = filePath.replace(/\.png$/i, '.jpg');
  execFileSync('python', ['-c', `from PIL import Image; im = Image.open(r'${filePath}').convert('RGB')${box ? `.crop((${box}))` : ''}; im.thumbnail((1500, 1000), Image.Resampling.LANCZOS); im.save(r'${tmpJpg}', 'JPEG', quality=88, optimize=True)`]);
  return dataUri(tmpJpg, 'image/jpeg');
}

const imgs = {
  coverDeck: dataUri(path.join(rootDir, 'public', 'images', 'cover-deck-v2.webp'), 'image/webp'),
  harbor: dataUri(path.join(rootDir, 'public', 'gallery', 'assets', 'modern-harbor.webp'), 'image/webp'),
  cafeWide: dataUri(path.join(rootDir, 'public', 'gallery', 'assets', 'roomverse-room04-shanghai-slowly-cover-v3-wide.webp'), 'image/webp'),
  s01_zh: pngShotAsJpegUri(path.join(shotsDir, '01-zh.png'), '161, 215, 2239, 1600'), // starts below the page's own bar and a half-cut paragraph
  s01_en: pngShotAsJpegUri(path.join(shotsDir, '01-en.png'), '161, 215, 2239, 1600'),
  s02_zh: pngShotAsJpegUri(path.join(shotsDir, '02-zh.png')),
  s02_en: pngShotAsJpegUri(path.join(shotsDir, '02-en.png')),
  s03_zh: pngShotAsJpegUri(path.join(shotsDir, '03-zh.png')),
  s03_en: pngShotAsJpegUri(path.join(shotsDir, '03-en.png')),
  s04_zh: pngShotAsJpegUri(path.join(shotsDir, '04-zh.png')),
  s04_en: pngShotAsJpegUri(path.join(shotsDir, '04-en.png')),
};

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Slide 05. The two sample factories are the opening rows of the "bring your own factories" table in the Supplier Scorecard (customRows in its app.js);
// every score is worked out by the scorecard's own model, so the slide cannot drift from the tool.
function factoryScores() {
  const claimed = (score) => ({ score, level: 'claimed' }), verified = (score) => ({ score, level: 'verified' });
  const factory = (id, certification, quality, delivery, cost) => ({
    id,
    gates: { certification: { status: certification }, capacity: { status: 'pass' }, traceability: { status: 'pass' } },
    data: { quality, delivery, cost, compliance: certification === 'pass' ? verified(4) : { score: null, level: 'unknown' }, finance: claimed(3), cooperation: claimed(4) },
  });
  const rows = [factory('A', 'pass', verified(4), verified(4), verified(3)), factory('B', 'unknown', claimed(5), claimed(5), verified(5))];
  const face = naiveRank(profiles[0], rows), checked = rankSuppliers(profiles[0], rows).ranked;
  return Object.fromEntries(rows.map(({ id }) => {
    const range = checked.find((entry) => entry.id === id);
    return [id, { face: Math.round(face.find((entry) => entry.id === id).score), low: Math.round(range.low), high: Math.round(range.high), eligible: range.eligibility === 'eligible' }];
  }));
}

function factoryChart(isZh) {
  const { A, B } = factoryScores();
  if (!(B.face > A.face && A.eligible && !B.eligible)) throw new Error('Slide 05: the scores no longer support its headline');
  // Type is large on purpose: on a phone the whole slide is about 370 px wide.
  const x = (score) => 340 + (score - 50) * 12, ink = '#f4efe6', soft = 'rgba(244,239,230,0.72)', gold = '#d8b25c', side = 1000;
  const t = (px, py, text, size, fill, extra = '') => `<text x="${px}" y="${py}" font-size="${size}" fill="${fill}" ${extra}>${esc(text)}</text>`;
  const ticks = [50, 60, 70, 80, 90, 100].map((v) => `<line x1="${x(v)}" x2="${x(v)}" y1="40" y2="410" stroke="rgba(244,239,230,0.10)"/>${t(x(v), 446, v, 22, soft, 'text-anchor="middle"')}`).join('');
  const row = (y, name, score, lead, verdict, reason) => `
    ${t(0, y + 12, name, 34, lead ? ink : soft, 'font-weight="600"')}
    <rect x="${x(score.low)}" y="${y - 14}" width="${x(score.high) - x(score.low)}" height="28" fill="${lead ? gold : 'rgba(244,239,230,0.18)'}"/>
    ${t(x(score.low) - 12, y + 9, score.low, 26, lead ? gold : soft, 'text-anchor="end"')}
    ${score.high === score.face ? '' : t(x(score.high) + 12, y + 9, score.high, 26, soft)}
    <line x1="${x(score.face)}" x2="${x(score.face)}" y1="${y - 28}" y2="${y + 14}" stroke="${ink}" stroke-width="4"/>
    ${t(x(score.face), y - 44, `${isZh ? '帳面' : 'Face score'} ${score.face}`, lead ? 28 : 40, ink, `text-anchor="middle" font-weight="${lead ? 500 : 700}"`)}
    ${t(side, y - 6, verdict, 36, lead ? gold : ink, 'font-weight="700"')}
    ${t(side, y + 34, reason, 25, soft)}`;
  return `<svg width="1424" height="500" viewBox="0 0 1424 500" style="display:block;font-variant-numeric:tabular-nums;" font-family="inherit" role="img">
    ${ticks}
    ${row(138, isZh ? '工廠乙（低價）' : 'Factory B (low price)', B, false, isZh ? '先補文件' : 'Documents first', isZh ? '認證待核實，品質與交期只有自述' : 'Certification still pending')}
    ${row(312, isZh ? '工廠甲' : 'Factory A', A, true, isZh ? '建議主力' : 'Suggested lead', isZh ? '認證通過，品質與交期已驗證' : 'Certified, delivery verified')}
    ${t(x(50), 490, isZh ? '滿分 100。直線是帳面分數，橫條是查證後可能落在的範圍。' : 'Out of 100. Line: face score. Bar: where it may land once checked.', 22, soft)}
  </svg>`;
}

function buildSlideHtml(lang, index) {
  const isZh = lang === 'zh';
  const ui01 = isZh ? imgs.s01_zh : imgs.s01_en;
  const ui02 = isZh ? imgs.s02_zh : imgs.s02_en;
  const ui03 = isZh ? imgs.s03_zh : imgs.s03_en;
  const ui04 = isZh ? imgs.s04_zh : imgs.s04_en;

  const baseCss = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 1600px; height: 900px; overflow: hidden; }
    body {
      font-family: "PingFang TC", "Microsoft JhengHei", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif;
      -webkit-font-smoothing: antialiased;
      position: relative;
    }
    .serif { font-family: "Songti TC", "PMingLiU", Georgia, "Times New Roman", serif; }
    .mono { font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace; }
    .slide {
      width: 1600px; height: 900px; position: relative; overflow: hidden;
      padding: 68px 88px 56px;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .dark {
      background: radial-gradient(circle at 82% 24%, #183a2e 0%, #0d1914 55%, #080e0b 100%);
      color: #f4efe6;
    }
    .light {
      background: linear-gradient(155deg, #f7f3eb 0%, #efe9dc 100%);
      color: #14221c;
    }
    .eyebrow {
      font-size: 13px; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase;
      display: inline-flex; align-items: center; gap: 10px;
    }
    .eyebrow::before {
      content: ""; width: 22px; height: 1.5px; background: #d4a017; display: inline-block;
    }
    .dark .eyebrow { color: #d4a017; }
    .light .eyebrow { color: #1a4738; }
    .foot {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 13px; letter-spacing: 0.08em; z-index: 3;
      padding-top: 18px;
    }
    .dark .foot { color: rgba(244, 239, 230, 0.56); border-top: 1px solid rgba(244, 239, 230, 0.14); }
    .light .foot { color: rgba(20, 34, 28, 0.55); border-top: 1px solid rgba(20, 51, 41, 0.14); }
    .num { font-weight: 700; color: #d4a017; letter-spacing: 0.14em; }
    .light .num { color: #143329; }
    .gold-rule { width: 64px; height: 2px; background: #d4a017; margin: 26px 0; }
    .shot-frame {
      border-radius: 14px; overflow: hidden;
      border: 1px solid rgba(20, 51, 41, 0.18);
      box-shadow: 0 24px 60px rgba(10, 18, 14, 0.18);
      background: #f4efe6;
      display: flex; align-items: center; justify-content: center;
    }
    .dark .shot-frame {
      border-color: rgba(212, 160, 23, 0.28);
      box-shadow: 0 28px 70px rgba(0, 0, 0, 0.52);
    }
    .shot-frame img { display: block; width: 100%; height: 100%; object-fit: contain; object-position: center; }
  `;

  let inner = '';
  let theme = 'dark';

  if (index === 1) {
    theme = 'dark';
    inner = `
      <img src="${imgs.coverDeck}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center right;opacity:0.62;filter:contrast(1.04) saturate(0.92);" />
      <div style="position:absolute;inset:0;background:linear-gradient(95deg, #070d0a 0%, rgba(10,19,15,0.94) 44%, rgba(11,22,17,0.58) 72%, rgba(8,14,11,0.35) 100%);"></div>
      <div style="position:relative;z-index:2;max-width:790px;margin-top:40px;">
        <p class="eyebrow">${isZh ? "PAUL'S TRADECRAFT · 商業判斷作品集簡報" : "PAUL'S TRADECRAFT · EXECUTIVE PITCH"}</p>
        <h1 class="serif" style="margin-top:34px;font-size:${isZh ? '74px' : '66px'};line-height:1.12;font-weight:600;letter-spacing:${isZh ? '-0.01em' : '-0.025em'};color:#f6f1e7;">
          ${isZh ? '把產品打進市場的<br/>商業判斷力' : 'Commercial Judgment<br/>From Product to Market'}
        </h1>
        <div class="gold-rule"></div>
        <p style="font-size:25px;line-height:1.6;color:rgba(244,239,230,0.88);max-width:650px;font-weight:400;">
          ${isZh
            ? '不靠話術。從海外買家開發、風險攔截、毛利現金試算到工廠評級，把實戰判斷做成能點開檢驗的工具。'
            : 'Beyond slide talk. Turning buyer discovery, deal gating, cash timing, and supplier trade-offs into testable tools.'}
        </p>
        <p class="mono" style="margin-top:42px;font-size:${isZh ? '15px' : '14px'};letter-spacing:0.05em;color:#e3c15a;white-space:nowrap;">
          ${isZh
            ? '15 年國際業務（含中國大陸通路與團隊管理） · 會計底子 · Human × AI 協作'
            : '15+ Years Global BD (incl. Mainland China) · Accounting Foundation · Human × AI'}
        </p>
      </div>
      <footer class="foot">
        <span>PAUL CHEN · PAULSTRADECRAFT.COM</span>
        <span class="num">01 / 08</span>
      </footer>
    `;
  } else if (index === 2) {
    theme = 'light';
    inner = `
      <div>
        <p class="eyebrow">02 · ${isZh ? '問題本質' : 'THE REAL BOTTLENECK'}</p>
        <h2 class="serif" style="margin-top:24px;font-size:${isZh ? '54px' : '50px'};line-height:1.16;font-weight:600;color:#143329;max-width:1180px;">
          ${isZh ? '海外開發卡住，很少因為名單不夠；<br/>最貴的錯，是證據未齊就先做承諾。' : 'Overseas growth rarely stalls from too few leads;<br/>the costliest mistakes happen before evidence lines up.'}
        </h2>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:76px;align-items:start;margin:10px 0 18px;">
        <div style="border-top:2px solid #143329;padding-top:28px;">
          <p class="mono" style="font-size:13px;letter-spacing:0.16em;color:#a87a09;font-weight:700;">BLIND SPOT 01</p>
          <h3 style="margin-top:12px;font-size:32px;font-weight:700;color:#143329;">
            ${isZh ? '「相關公司」≠「採購機會」' : 'Relevant company ≠ active buying path'}
          </h3>
          <p style="margin-top:18px;font-size:21px;line-height:1.68;color:rgba(20,34,28,0.82);">
            ${isZh
              ? '產業看起來吻合，不代表對方此刻有對外採購窗口、合適規格與負責決策的人。把時間平均撒在名單上，只會消耗團隊耐心。'
              : 'Industry fit alone does not confirm an open sourcing window, product match, or reachable buyer. Treating every company equally drains sales capacity.'}
          </p>
        </div>
        <div style="border-top:2px solid #d4a017;padding-top:28px;">
          <p class="mono" style="font-size:13px;letter-spacing:0.16em;color:#a87a09;font-weight:700;">BLIND SPOT 02</p>
          <h3 style="margin-top:12px;font-size:32px;font-weight:700;color:#143329;">
            ${isZh ? '「帳面毛利」≠「收得到的現金」' : 'Quoted margin ≠ safe cash flow'}
          </h3>
          <p style="margin-top:18px;font-size:21px;line-height:1.68;color:rgba(20,34,28,0.82);">
            ${isZh
              ? '報價單上數字漂亮，但只要付款條件互相對不上、出口前費用低估，或工廠尚未過認證門檻，好訂單一樣會在交付途中失血。'
              : 'A healthy margin on paper still creates cash strain when payment terms conflict, pre-export costs shift, or supplier gates remain unverified.'}
          </p>
        </div>
      </div>
      <footer class="foot">
        <span>${isZh ? '示範立場 · 判斷先於名單，證據先於承諾' : 'POSITION · JUDGMENT BEFORE LISTS, EVIDENCE BEFORE PROMISES'}</span>
        <span class="num">02 / 08</span>
      </footer>
    `;
  } else if (index === 3) {
    theme = 'dark';
    inner = `
      <img src="${imgs.harbor}" alt="" style="position:absolute;top:0;right:0;width:44%;height:100%;object-fit:cover;opacity:0.42;filter:saturate(0.85) contrast(1.05);" />
      <div style="position:absolute;inset:0;background:linear-gradient(90deg, #0b1511 0%, #0d1914 54%, rgba(13,25,20,0.82) 74%, rgba(8,14,11,0.45) 100%);"></div>
      <div style="position:relative;z-index:2;max-width:860px;">
        <p class="eyebrow">03 · ${isZh ? '我的工作順序' : 'THREE DECISION GATES'}</p>
        <h2 class="serif" style="margin-top:22px;font-size:${isZh ? '52px' : '48px'};line-height:1.15;font-weight:600;color:#f4efe6;">
          ${isZh ? '每一筆推進，我都固定先過這三道關' : 'Every opportunity passes through three fixed gates'}
        </h2>
        <div style="margin-top:44px;display:flex;flex-direction:column;gap:28px;">
          <div style="display:grid;grid-template-columns:84px 1fr;gap:22px;align-items:baseline;border-bottom:1px solid rgba(244,239,230,0.12);padding-bottom:24px;">
            <span class="mono" style="font-size:28px;font-weight:700;color:#d4a017;">01</span>
            <div>
              <h3 style="font-size:26px;font-weight:700;color:#f6f1e7;">${isZh ? '已知、推論、未知分欄寫清' : 'Separate Fact, Inference, and Unknown'}</h3>
              <p style="margin-top:6px;font-size:19px;color:rgba(244,239,230,0.78);line-height:1.55;">
                ${isZh ? '查不到的條件一律標成「未知」，不靠猜測補成「應該可以」。' : 'Anything unverified stays marked UNKNOWN rather than guessed as ready.'}
              </p>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:84px 1fr;gap:22px;align-items:baseline;border-bottom:1px solid rgba(244,239,230,0.12);padding-bottom:24px;">
            <span class="mono" style="font-size:28px;font-weight:700;color:#d4a017;">02</span>
            <div>
              <h3 style="font-size:26px;font-weight:700;color:#f6f1e7;">${isZh ? '承諾之前，先講好誰拍板' : 'Lock Approval Ownership Before Quoting'}</h3>
              <p style="margin-top:6px;font-size:19px;color:rgba(244,239,230,0.78);line-height:1.55;">
                ${isZh ? '價格、交期、付款條件與樣品費，說出口前先對齊授權門檻。' : 'Price, lead time, payment terms, and sample costs require explicit owner sign-off.'}
              </p>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:84px 1fr;gap:22px;align-items:baseline;">
            <span class="mono" style="font-size:28px;font-weight:700;color:#d4a017;">03</span>
            <div>
              <h3 style="font-size:26px;font-weight:700;color:#f6f1e7;">${isZh ? '留下任何人接得起來的交接紀錄' : 'Leave Handover-Ready Reasoning'}</h3>
              <p style="margin-top:6px;font-size:19px;color:rgba(244,239,230,0.78);line-height:1.55;">
                ${isZh ? '記錄依據、缺口與下一步負責人，讓判斷從個人腦袋變成團隊資產。' : 'Capture source links, open blockers, and next owners so decisions transfer cleanly.'}
              </p>
            </div>
          </div>
        </div>
      </div>
      <footer class="foot">
        <span>${isZh ? '方法論架構 · 不取代稅務、法律或專業盡職調查' : 'METHOD FRAMEWORK · DOES NOT REPLACE LEGAL, TAX, OR FORMAL DUE DILIGENCE'}</span>
        <span class="num">03 / 08</span>
      </footer>
    `;
  } else if (index === 4) {
    theme = 'light';
    inner = `
      <div>
        <p class="eyebrow">04 · ${isZh ? '商務作品鏈 01 → 02 · 前端篩選與決策攔截' : 'WORKFLOW PROOF 01 → 02 · DISCOVERY TO DEAL DESK'}</p>
        <h2 class="serif" style="margin-top:16px;font-size:${isZh ? '44px' : '42px'};line-height:1.15;font-weight:600;color:#143329;">
          ${isZh ? '先找值得開口的買家，再攔住條件還沒齊的訂單' : 'Qualify buyers upfront, and halt unready deals before commitment'}
        </h2>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;margin:14px 0 8px;align-items:start;">
        <div style="display:flex;flex-direction:column;">
          <div class="shot-frame" style="width:100%;aspect-ratio:3/2;">
            <img src="${ui01}" alt="" />
          </div>
          <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:baseline;gap:12px;">
            <strong style="font-size:19px;color:#143329;">${isZh ? '01｜海外買家開發（示範）' : '01 | Overseas Lead Discovery'}</strong>
            <span style="font-size:15px;color:#4a5a52;">${isZh ? '44 家篩至 20 家短名單・每張卡直列保留／排除理由' : '44 screened to 20 shortlisted ・ explicit keep/drop reasons'}</span>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;">
          <div class="shot-frame" style="width:100%;aspect-ratio:3/2;">
            <img src="${ui02}" alt="" />
          </div>
          <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:baseline;gap:12px;">
            <strong style="font-size:19px;color:#143329;">${isZh ? '02｜商務決策工作台（示範）' : '02 | Commercial Decision Desk'}</strong>
            <span style="font-size:15px;color:#4a5a52;">${isZh ? '高吸引訊號照樣警示「付款條件矛盾，先釐清再簽」' : 'Flags payment contradiction before binding quote even on strong deals'}</span>
          </div>
        </div>
      </div>
      <footer class="foot">
        <span>${isZh ? '示範介面擷取 · 示範資料，成效未驗證' : 'LIVE PROTOTYPE CAPTURES (SYNTHETIC DEMO DATA · NOT CLAIMED ROI)'}</span>
        <span class="num">04 / 08</span>
      </footer>
    `;
  } else if (index === 5) {
    theme = 'dark';
    inner = `
      <div>
        <p class="eyebrow">05 · ${isZh ? '商務作品鏈 03 → 04' : 'WORKFLOW PROOF 03 → 04'}</p>
        <h2 class="serif" style="margin-top:16px;font-size:${isZh ? '52px' : '48px'};line-height:1.15;font-weight:600;color:#f6f1e7;">
          ${isZh ? '分數最高的工廠，這次還不能當主力' : 'The top-scoring factory cannot lead this order yet'}
        </h2>
      </div>
      ${factoryChart(isZh)}
      <footer class="foot">
        <span>${isZh ? '示範資料，成效未驗證 · 權重採穩定補貨型 · 現金時間差另見 03 毛利與現金流試算台' : 'Sample data, outcomes unverified · Steady-replenishment weights · Cash timing: see work 03, Trade Profit Navigator'}</span>
        <span class="num">05 / 08</span>
      </footer>
    `;
  } else if (index === 6) {
    theme = 'dark';
    inner = `
      <div>
        <p class="eyebrow">06 · HUMAN × AI · ${isZh ? '鉗形協作團隊' : 'THE PINCER TEAM'}</p>
        <h2 class="serif" style="margin-top:16px;font-size:${isZh ? '48px' : '45px'};line-height:1.15;font-weight:600;color:#f6f1e7;">
          ${isZh ? '組一個彼此把關的團隊：有人動手、有人驗收，最後由人拍板' : 'One builds, another verifies — catching blind spots before the final call'}
        </h2>
      </div>
      <div style="display:grid;grid-template-columns:1fr 340px 1fr;gap:32px;align-items:center;margin:16px 0;">
        <div style="padding:28px 30px;border-radius:16px;background:rgba(244,239,230,0.05);border:1px solid rgba(56,189,248,0.28);">
          <p class="mono" style="font-size:12px;letter-spacing:0.16em;color:#67d5f7;font-weight:700;">WING A · BUILD &amp; CRAFT</p>
          <h3 style="margin-top:8px;font-size:24px;color:#f6f1e7;">${isZh ? '實作、視覺與互動打磨' : 'Implementation, Visuals & Polish'}</h3>
          <ul style="margin-top:18px;list-style:none;display:flex;flex-direction:column;gap:14px;font-size:18px;line-height:1.5;color:rgba(244,239,230,0.88);">
            <li><strong style="color:#67d5f7;">CC</strong> — ${isZh ? '推演想法、程式實作、測試與審查' : 'Architecture, code, automated tests & review'}</li>
            <li><strong style="color:#67d5f7;">Antigravity</strong> — ${isZh ? '前端互動、多媒體視覺與實機驗收' : 'Front-end polish, multimedia & live QA'}</li>
            <li><strong style="color:#67d5f7;">Codex</strong> — ${isZh ? '場景概念、封面插畫與獨立審圖' : 'Scene concepts, covers & independent art checks'}</li>
          </ul>
        </div>

        <div style="text-align:center;padding:34px 24px;border-radius:20px;background:linear-gradient(160deg, rgba(212,160,23,0.18), rgba(20,51,41,0.55));border:1.5px solid #d4a017;box-shadow:0 20px 60px rgba(0,0,0,0.45);">
          <p class="mono" style="font-size:12px;letter-spacing:0.2em;color:#d4a017;font-weight:700;">CENTER GATE</p>
          <div class="serif" style="margin-top:10px;font-size:38px;font-weight:700;color:#fff7e3;">Paul</div>
          <p style="margin-top:12px;font-size:17px;line-height:1.6;color:rgba(244,239,230,0.92);">
            ${isZh ? '願景與商務判斷從我出發；看過實機、點頭說「merge」才算上線。' : 'Vision and commercial bar start here. Nothing ships without explicit sign-off.'}
          </p>
          <div style="margin-top:18px;padding-top:14px;border-top:1px solid rgba(212,160,23,0.35);font-size:14px;color:#e9c964;">
            ${isZh ? '← 鉗形推進・交叉複驗 →' : '← Pincer Execution & Verification →'}
          </div>
        </div>

        <div style="padding:28px 30px;border-radius:16px;background:rgba(244,239,230,0.05);border:1px solid rgba(212,160,23,0.28);">
          <p class="mono" style="font-size:12px;letter-spacing:0.16em;color:#e3c15a;font-weight:700;">WING B · CHALLENGE &amp; VERIFY</p>
          <h3 style="margin-top:8px;font-size:24px;color:#f6f1e7;">${isZh ? '提案、定規與獨立複驗' : 'Alternatives, Rules & Independent Checks'}</h3>
          <ul style="margin-top:18px;list-style:none;display:flex;flex-direction:column;gap:14px;font-size:18px;line-height:1.5;color:rgba(244,239,230,0.88);">
            <li><strong style="color:#e3c15a;">GrokBot</strong> — ${isZh ? '提供不同切角方案、角色文案與審查' : 'Alternative interaction proposals & copy critique'}</li>
            <li><strong style="color:#e3c15a;">DSH</strong> — ${isZh ? '撰寫規格、維護工作規則與上線後獨立複驗' : 'Specs, process guardrails & post-release verification'}</li>
            <li style="padding-top:10px;border-top:1px solid rgba(244,239,230,0.12);font-size:16px;color:rgba(244,239,230,0.72);">
              ${isZh ? '避免單一模型盲點，所有公開呈現遵守證據邊界。' : 'Prevents single-model blind spots; every claim stays bounded.'}
            </li>
          </ul>
        </div>
      </div>
      <footer class="foot">
        <span>${isZh ? '協作方式為真實運作紀錄（見網站 #human-ai-model 與 AI Lab）' : 'REAL WORKFLOW RECORD (SEE PORTFOLIO #HUMAN-AI-MODEL & AI LAB)'}</span>
        <span class="num">06 / 08</span>
      </footer>
    `;
  } else if (index === 7) {
    theme = 'dark';
    inner = `
      <img src="${imgs.cafeWide}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;" />
      <div style="position:absolute;inset:0;background:linear-gradient(100deg, rgba(8,14,11,0.95) 0%, rgba(12,24,19,0.86) 38%, rgba(12,24,19,0.22) 72%, rgba(8,14,11,0.18) 100%);"></div>
      <div style="position:relative;z-index:2;max-width:650px;margin-top:20px;">
        <p class="eyebrow">07 · ${isZh ? '延伸視野：空間敘事與品牌轉譯' : 'BEYOND SPREADSHEETS · SPATIAL GTM'}</p>
        <h2 class="serif" style="margin-top:26px;font-size:${isZh ? '52px' : '48px'};line-height:1.18;font-weight:600;color:#f7f2e8;">
          ${isZh ? '把高單價產品的規格表，<br/>變成買家想走進去的現場。' : 'Turning technical product specs<br/>into spaces buyers step into.'}
        </h2>
        <div class="gold-rule"></div>
        <p style="font-size:21px;line-height:1.68;color:rgba(244,239,230,0.9);">
          ${isZh
            ? '決策不能只靠算盤。當高單價軟裝與製造產品打進國際通路，從品牌行銷架構（Brand &amp; GTM Playbook）到 ROOMVERSE 3D 數位展間，我把「材質、光影與氛圍」做成看得到、試得出的前端故事。'
            : 'Margins alone never close premium lines. From Brand &amp; GTM playbooks to interactive ROOMVERSE 3D spaces, product specs become tangible visual storytelling before buyers commit.'}
        </p>
      </div>
      <footer class="foot" style="border-top-color:rgba(244,239,230,0.24);color:rgba(244,239,230,0.82);">
        <span>${isZh ? '插畫與 3D 概念展示（ROOMVERSE）· 非真實販售商品' : 'ILLUSTRATED & 3D CONCEPT PREVIEW (ROOMVERSE) · NOT COMMERCIAL LISTINGS'}</span>
        <span class="num">07 / 08</span>
      </footer>
    `;
  } else if (index === 8) {
    theme = 'dark';
    inner = `
      <div style="max-width:1160px;">
        <p class="eyebrow">08 · ${isZh ? '下一步行動' : 'START HERE'}</p>
        <h2 class="serif" style="margin-top:24px;font-size:${isZh ? '58px' : '54px'};line-height:1.14;font-weight:600;color:#f6f1e7;">
          ${isZh ? '從一個你此刻卡住的真實商業問題開始' : 'Start with one real decision you need clarity on'}
        </h2>
        <p style="margin-top:18px;font-size:22px;color:rgba(244,239,230,0.78);">
          ${isZh ? '不用先導入一套龐大系統。挑一個最接近你現況的入口：' : 'No heavy rollout required. Choose the most practical entry point:'}
        </p>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:28px;margin:20px 0;">
        <div style="padding:30px 28px;border-radius:16px;background:rgba(244,239,230,0.05);border:1px solid rgba(212,160,23,0.45);">
          <span class="mono" style="font-size:14px;color:#d4a017;font-weight:700;">01 · PLAY</span>
          <h3 style="margin-top:12px;font-size:25px;color:#f6f1e7;">${isZh ? '親自走過 01–04 工具鏈' : 'Test Works 01–04 Live'}</h3>
          <p style="margin-top:12px;font-size:17px;line-height:1.6;color:rgba(244,239,230,0.76);">
            ${isZh ? '依序體驗「找買家 → 判單 → 算毛利現金 → 挑工廠」，實際改數字看判斷變化。' : 'Walk through buyer discovery, deal gating, margin/cash checks, and supplier scoring live.'}
          </p>
          <p class="mono" style="margin-top:20px;font-size:14px;color:#e3c15a;">paulstradecraft.com</p>
        </div>
        <div style="padding:30px 28px;border-radius:16px;background:rgba(244,239,230,0.05);border:1px solid rgba(244,239,230,0.18);">
          <span class="mono" style="font-size:14px;color:#d4a017;font-weight:700;">02 · BRIEF</span>
          <h3 style="margin-top:12px;font-size:25px;color:#f6f1e7;">${isZh ? '帶走一頁式商業摘要' : 'Share the One-Pager Brief'}</h3>
          <p style="margin-top:12px;font-size:17px;line-height:1.6;color:rgba(244,239,230,0.76);">
            ${isZh ? '中英文雙語 A4 PDF 摘要，方便內部決策團隊快速傳閱與討論切入點。' : 'Bilingual A4 capability brief formatted for internal leadership discussion.'}
          </p>
          <p class="mono" style="margin-top:20px;font-size:14px;color:#e3c15a;">/files/PaulTradecraft-Capability-Brief.pdf</p>
        </div>
        <div style="padding:30px 28px;border-radius:16px;background:rgba(212,160,23,0.12);border:1.5px solid #d4a017;">
          <span class="mono" style="font-size:14px;color:#d4a017;font-weight:700;">03 · DECIDE</span>
          <h3 style="margin-top:12px;font-size:25px;color:#fff7e3;">${isZh ? '回到作品集的四個決定' : 'Back to the four decisions'}</h3>
          <p style="margin-top:12px;font-size:17px;line-height:1.6;color:rgba(244,239,230,0.88);">
            ${isZh ? '四個決定的說明在作品集主線。' : 'The four decisions are explained on the main line of the portfolio.'}
          </p>
          <p class="mono" style="margin-top:20px;font-size:14px;color:#f7d56b;">paulstradecraft.com/#four-decisions</p>
        </div>
      </div>
      <footer class="foot">
        <span>${isZh ? '示範作品簡報 · 成效未經市場驗證，不取代專業法律或稅務意見' : 'ILLUSTRATIVE CAPABILITY DECK · NO VALIDATED OUTCOME CLAIMS'}</span>
        <span class="num">08 / 08</span>
      </footer>
    `;
  }

  return `<!doctype html><html lang="${isZh ? 'zh-Hant' : 'en'}"><head><meta charset="utf-8"><style>${baseCss}</style></head><body><section class="slide ${theme}">${inner}</section></body></html>`;
}

function buildPrintDeckHtml(lang) {
  const slides = [];
  for (let i = 1; i <= 8; i++) {
    const html = buildSlideHtml(lang, i);
    const bodyMatch = html.match(/<body>([\s\S]*)<\/body>/);
    const styleMatch = html.match(/<style>([\s\S]*)<\/style>/);
    slides.push({ style: i === 1 ? styleMatch[1] : '', body: bodyMatch[1] });
  }
  return `<!doctype html>
  <html lang="${lang === 'zh' ? 'zh-Hant' : 'en'}">
  <head>
    <meta charset="utf-8">
    <style>
      @page { size: 1600px 900px; margin: 0; }
      ${slides[0].style}
      html, body { width: 1600px; height: auto; overflow: visible; background: #080e0b; }
      .slide { page-break-after: always; break-after: page; }
      .slide:last-child { page-break-after: auto; break-after: auto; }
    </style>
  </head>
  <body>${slides.map((s) => s.body).join('\n')}</body>
  </html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: only.length ? 2 : 1 });

for (const lang of ['zh', 'en']) {
  for (const i of wanted) {
    const html = buildSlideHtml(lang, i);
    await page.setContent(html, { waitUntil: 'load' });
    await page.waitForTimeout(120);
    const num = String(i).padStart(2, '0');
    const pngPath = path.join(tmpPngDir, `${lang}-${num}.png`);
    await page.screenshot({ path: pngPath });

    // Convert crisp 1600x900 PNG -> WebP via PIL; also keep OG cover page-01.png (1467x826) from zh-01
    const webpPath = path.join(slidesOutDir, `${lang}-${num}.webp`);
    const ogPngPath = lang === 'zh' && i === 1 ? path.join(deckDir, 'page-01.png') : '';
    execFileSync('python', [
      '-c',
      `from PIL import Image; im = Image.open(r'${pngPath}'); im.save(r'${webpPath}', 'WEBP', quality=90, method=6)` +
      (ogPngPath ? `; im.resize((1467, 826), Image.Resampling.LANCZOS).save(r'${ogPngPath}', 'PNG', optimize=True)` : '')
    ]);
    console.log(`Rendered ${lang}-${num}.webp`);
  }

  if (only.length) {
    for (const i of only) {
      await page.setContent(buildSlideHtml(lang, i), { waitUntil: 'load' });
      await page.pdf({ path: path.join(tmpPngDir, `${lang}-${String(i).padStart(2, '0')}.pdf`), width: '1600px', height: '900px', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    }
    continue;
  }

  // Export multi-page 16:9 PDF
  const pdfPage = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  await pdfPage.setContent(buildPrintDeckHtml(lang), { waitUntil: 'load' });
  await pdfPage.waitForTimeout(200);
  const pdfPath = path.join(deckDir, `paul-tradecraft-deck-${lang}.pdf`);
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
if (!only.length) rmSync(tmpPngDir, { recursive: true, force: true });
console.log('Deck v2 build complete.');
