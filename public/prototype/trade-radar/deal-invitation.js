import {photos} from './opportunity.js?v=auto'
import {progress} from './deal-progress.js?v=auto'
import {brief} from './negotiation/briefs.js?v=auto'
import {petRoutes} from './pet-routes.js?v=auto'

const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const values={
  ae:['飯店要 106 公分，怎麼供貨？','The hotel needs 106 cm rolls. Can your line supply them?'],
  jp:['三色各 100 件，要做幾件？','100 bowls per colour. How many must you make?'],
  de:['洗後短了兩公分，誰能簽收？','Who signs off a panel that dries two centimetres short?'],
  sg:['100 只背包要改內袋，值得打版嗎？','A custom insert for 100 bags. Is a new pattern worth it?'],
  uk:['圖稿晚一週，50 天還能出貨嗎？','Artwork is a week late. Can you ship by day 50?'],
  us:['輪組只要兩美元，急件誰付？','A $2 wheel kit. Who pays for express shipping?'],
  au:['首批 300 支，餘下的 700 個蓋誰買？','300 bottles. Who pays for the other 700 lids?'],
  'tools-us':['500 組工具，關稅對半還有空間嗎？','Can you split duty on 500 sets?']
}
export function invitation(id,lens,zh){
  const t=(z,e)=>zh?z:e
  const buyer=id==='au'?{buyer:'Mia Lawson',face:'lawson',firm:'Wattle Dispatch'}:brief(id,t)
  const firm=buyer.firm
  const different=lens.lead!==firm
  const title=lens.held||!lens.lead?t('僅供獨立練習','Practice only'):different?t('另一家買家','Another buyer'):t('同公司新情境','Same firm, new brief')
  const cap=petRoutes.find(r=>r.buyer==='pet0').qty
  const rule={
    ae:t('飯店案另找能供 106 公分的工程廠，測報仍待核。','The hotel case needs a 106 cm supplier. Verify the test report.'),
    jp:t('Pebble Paw 原估最多收 '+cap+' 件。模擬來信詢問 300 件，先重核數量與混色。','Pebble Paw was capped at '+cap+' in screening. Recheck volume and colour terms for the 300-unit enquiry.'),
    sg:t('本案在新加坡試做 100 只，現貨加印與海外新製分開算。','This Singapore case tests 100 bags. Compare local printing with a new factory run.'),
    de:t('改看洗後 270 ± 2 公分的成品簾，布樣不能代替整片試洗。','This case needs finished panels at 270 ± 2 cm. Test a full panel, not a swatch.'),
    uk:t('本案要把傘與背包合裝。先分開核對兩廠簽樣日，再談 50 天出貨。','The set needs two approvals. Check both factory dates before promising day 50.'),
    us:t('另試首批 500 箱的保固安排。先確認輪座相容，再談備件和急寄。','Test support for 500 cases. Confirm wheel fit before agreeing to spares or rush parcels.'),
    au:t('本案試談專色瓶蓋。首批 300 支，年預估 1,200 支不算承購。','Custom lids for 300 bottles. The 1,200-unit forecast is not a commitment.'),
    'tools-us':t('本案從 500 組、DDP 每組 US$28、關稅對半開始。稅率只供示範。','Start with 500 sets at US$28 DDP and split duty. The rate is illustrative.')
  }[id]
  const radar=lens.lead?safe(lens.lead):t('尚無合適對象','No current match')
  const mismatch=id==='ae'&&lens.terms[0]==='53 cm only'
  const note=lens.held?t('這家公司已暫緩，練習不會解除。','This firm stays on hold.'):mismatch?t('你供 53 公分，這案要 106 公分。可留在原名單，或另找工廠試接此案。原排名不變。','You supply 53 cm. This case needs 106 cm. Stay with your list or explore another mill. Rankings stay unchanged.'):different?t('這是練習題，雷達排名不變。','A practice enquiry. Your ranking stays the same.'):t('模擬詢單不改原試算。','Practice does not change your screening.')
  return {...buyer,radar,title,note,rule,mismatch,question:t(...values[id]),different,term:safe(lens.terms[zh?1:0])}
}

export function caseOrigin(id,lens,zh){
  const v=invitation(id,lens,zh)
  return `<div class="dj-origin"><div><b>${v.title}</b> · ${v.note}</div>
    <p>${zh?'雷達首選':'Radar lead'} · ${v.radar} · ${v.term}</p>
    <p>${v.rule}</p></div>`
}
export function nextCard(id,lens,zh,compact=false){
  const v=invitation(id,lens,zh)
  const t=(z,e)=>zh?z:e
  return `<div class="dj-invite${compact?' dj-small':''}">
    <div class="dj-kicker"><span>${t('交易實戰','THE DEAL JOURNEY')}</span><span>${t('六站走完一筆生意','Six stops, one deal')}</span></div>
    ${progress(1,zh)}
    <div class="dj-letter"><img width="58" height="58" src="${v.face}-neutral-480.webp" alt="">
      <div><small>${compact?v.title:t('模擬詢單','Practice')} · ${v.buyer}　/　${v.firm}</small>
      <h3>${v.question}</h3></div></div>
    <p class="dj-change"><b>${v.title}</b> · ${v.note}</p>
    <div class="dj-actions"><button type="button" data-dj-go aria-haspopup="dialog">${v.mismatch?t('另找工廠試接','Try another mill'):compact?t('接著試談','Try the deal'):t('進入交易實戰','Start the deal')} →</button>
      <button type="button" data-dj-preview aria-haspopup="dialog"><svg aria-hidden="true" width="17" height="19" viewBox="0 0 17 19" fill="none" stroke="currentColor" stroke-width="1.35"><path d="M2 1h9l4 4v13H2zM10 1v5h5M5 9h7M5 12h7M5 15h4"/></svg>${t('先看主管簡報','Preview the brief')}
        ${compact?'':`<span aria-hidden="true" class="dj-paper"><b>${t('主管簡報','EXECUTIVE BRIEF')}</b><img loading="lazy" alt="" width="112" height="56" src="${photos[id]}-800.webp"><i>${v.firm}</i></span>`}</button></div>
  </div>`
}