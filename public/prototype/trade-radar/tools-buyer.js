import { createBuyerPanel } from './buyer-panel.js?v=auto'
import { toolsConversation, questions } from './tools-dialogue.js?v=auto'
import { evaluateToolsOffer } from './tools-routes.js?v=auto'

export function toolsReaction({ offer, excluded }) {
  if (excluded.includes('hw-b1')) return { state: 'excluded' }
  const evald = evaluateToolsOffer(offer)
  if (!evald) return { state: 'invalid' }
  const share = Number(offer.sellerDutySharePct)
  const fx = Number(offer.fxRateTwdPerUsd)
  const rate = evald.active.adjustedContributionRatePct
  const floor = evald.thresholds.minContributionRatePct
  const key =
    share >= 100
      ? 'fullDutyHold'
      : rate < floor
        ? 'fxSqueeze'
        : share === 0
          ? 'fobStrong'
          : 'splitOk'
  return {
    state: rate < floor ? 'skeptical' : 'open',
    terms: `${share}|${fx}`,
    key,
    share,
    fx,
    rate,
  }
}

export const toolsBuyer = createBuyerPanel({
  titleId: 'toolsRehearsalTitle',
  liveId: 'toolsRehearsalLive',
  account: 'Heartland Tool Supply',
  portrait: 'miller',
  portraitReady: true,
  altLang: () => 'en',
  door: 'tools-us',
  text: (t) => ({
    name: 'Dave Miller',
    altName: '',
    initials: 'DM',
    role: t('Ohio · Regional tool purchasing manager', '美國俄亥俄 · 區域五金採購主管'),
    authority: t(
      'Can evaluate new factories. Importer of record and DDP duty terms require finance review.',
      '可評估新供應商；美國進口商身分與 DDP 關稅分攤須財務會簽。'
    ),
    intro: t(
      'Walk Dave through duty sharing, FX risk and MIT origin verification on a 500-set trial.',
      '試著向 Dave 說明 500 組試單的關稅分攤、匯率風險與台灣製造產地查核。'
    ),
    mood: {
      neutral: t('Listening', '專注聆聽'),
      skeptical: t('Questioning duty & FX terms', '追問關稅與匯率條款'),
      open: t('Open to two-column quote', '願意比較雙欄報價'),
    },
  }),
  react: toolsReaction,
  talk: toolsConversation,
  notes: (re, t) => ({
    check: [
      t(...(questions[re.key] || questions.splitOk)),
      t(
        'Confirm actual HTS 8204.12.00 rate for Taiwan origin with US customs broker before quoting DDP.',
        '報 DDP 前請美國報關行核對台灣產地 HTS 8204.12.00 實際稅率。'
      ),
    ],
    basis: [
      [
        t('Simulated terms', '試算條件'),
        t(
          `Seller duty share ${re.share}% · FX NT$${Number(re.fx).toFixed(1)}/USD · Adjusted contribution ${re.rate.toFixed(2)}% (demo).`,
          `賣方分攤關稅 ${re.share}% · 匯率 ${Number(re.fx).toFixed(1)} · 調整後邊際貢獻率 ${re.rate.toFixed(2)}%（示範）。`
        ),
      ],
    ],
    unknown: [
      t(
        'Actual US HTS rate for Taiwan origin, Importer of Record, MIT origin documentation, and binding PO volume',
        '台灣產地實際美國關稅率、進口商身分、原產地證明文件與正式採購單量'
      ),
    ],
  }),
  excluded: (t) => t('Restore Heartland Tool Supply to resume practice.', '先還原 Heartland Tool Supply 才能繼續預演。'),
  invalid: (t) => t('Check your duty share and FX figures first.', '請先確認關稅分攤比例與匯率數值。'),
  compare: ({ best }, t) =>
    best?.buyer === 'hw-b1'
      ? ''
      : t(
          'Dave represents Heartland Tool Supply only, independently of the current shortlist.',
          '這是 Heartland Tool Supply 的獨立預演，Dave 不代表其他公司。'
        ),
  handoff: (_, t) =>
    t(
      'Open Heartland Tool Supply in the list to brief verification or launch the full Diagnostic Engine.',
      '打開名單中的 Heartland Tool Supply 交辦查證，或進入完整實戰診斷引擎。'
    ),
})
