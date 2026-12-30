import {fieldCases} from './field-cases.js?v=auto'

// Field notes are independent of the synthetic companies, ranks and buyer rehearsals.
// One record per operator. Count pages within each record, never as independent buyers.
function bowlRoutes(t) {
  return [
    {
      offer:t('Finished goods','現成款'), role:t('Online retailer','綜合電商'),
      title:t('Would an electronics retailer buy dog bowls?','賣家電的網站，也會買水碗嗎？'),
      search:'ペット用品 新規仕入先募集 メーカー 商社',
      pages:[
        t('The supplier page invites manufacturers and wholesalers. Pet supplies are on the list.','供應商招募頁列出寵物用品，歡迎製造商與批發商提案。'),
        t('The corporate site links to its own online store.','企業官網連到自營商城，確認是同一家。'),
        t('The store lists a spill-resistant dog bowl with a polypropylene body.','商城有防濺水的犬用水碗，碗身是聚丙烯（PP）。')
      ],
      read:t('The store sells dog bowls. Its supplier page gives pet product manufacturers a way to pitch.','商城裡有犬用水碗。真正的入口在另一頁，這家電商正在招募寵物用品供應商。'),
      gap:t('Its current bowl is polypropylene. Would it consider a folding silicone design?','架上賣的是 PP 水碗。摺疊矽膠款能否入選，還得問買手。'),
      ask:t('Does your pet team review finished goods from overseas, or buy only through local wholesalers?','寵物用品由日本批發商供貨，還是也直接評估海外成品？'),
      pivot:t('If local supply is required, look for an importing wholesaler before shipping samples.','若只收日本境內供貨，先找能代進口的批發商，暫緩寄樣。'),
      idea:t('In the car, spills matter. On a walk, space matters. Which need does the range leave unmet?','車上怕水灑，散步怕占空間。哪一個需求，架上的水碗還沒照顧到？')
    },
    {
      offer:t('Private label','通路自有品牌'), role:t('Home retail chain','家居連鎖'),
      title:t('Why put another bowl on a stocked shelf?','架上已有折疊碗，為什麼要多放一款？'),
      search:'ペット用品 商品お取引業者募集 PB 協業 ホームセンター',
      pages:[
        t('A folding bowl with a clip is listed. The materials include silicone, but the page does not identify the body material separately.','商品頁有附扣環的摺疊碗。材質列了矽膠，但沒有逐一對應到碗身等零件。'),
        t('The retailer invites pet suppliers, mentions private labels and requires a corporate contract.','招募頁列出寵物用品與自有品牌合作機會，申請者須能簽法人合約。')
      ],
      read:t('The chain already lists a folding bowl with a clip. Its supplier page lists pet supplies and mentions private-label partnerships.','連鎖店已有附扣環的摺疊碗。招募頁也列出寵物用品，並提到自有品牌合作。'),
      gap:t('It requires a corporate contract. Eligibility for overseas suppliers is unclear.','申請要能簽法人合約。海外企業能否直接簽約，還要確認。'),
      ask:t('Who approves a new private-label bowl for the range, and who places the first order?','自有品牌的新款由誰核准上架？第一張訂單又由誰下？'),
      pivot:t('If only existing vendors can submit, find an introduction before paying for tooling.','若只能透過既有供應商提案，先找引介窗口，暫緩開模。'),
      idea:t('Look for reviews explaining why owners leave a bowl at home. What would you change first?','去看飼主為什麼不想把碗帶出門。除了換顏色，你會先改哪個細節？')
    },
    {
      offer:t('Co-design','共同開發'), role:t('Pet product developer','寵物用品開發商'),
      title:t('What if the team wants a design, not a catalogue?','對方想找技術，還要寄整套樣品嗎？'),
      search:'犬猫 調達先募集 商品開発 素材 技術 給水',
      pages:[
        t('A development page invites companies with materials and technical expertise for pet products.','開發合作頁招募可將材料與技術應用於犬貓用品的企業。'),
        t('The drinking bowl in its range is designed for dog pens and cages.','現有犬用飲水碗的商品頁指明使用場景是圍欄或籠內。')
      ],
      read:t('Its drinking bowl is designed for a cage. The development team is looking for materials and technical partners.','它的飲水碗用在籠內。另一頁徵求能一起開發犬貓用品的技術和材料夥伴。'),
      gap:t('No travel project or request for finished bowls was confirmed.','還沒查到外出飲水用品的開發案，也未證實有成品需求。'),
      ask:t('Are you exploring travel bowls? Which folding or cleaning tests would help your team assess a design?','你們有評估外出飲水設計嗎？哪種折疊耐久或清洗測試最有幫助？'),
      pivot:t('Pause if they need materials expertise and you only supply stock.','若只徵材料技術，而你手上只有現貨，就先暫緩。'),
      idea:t('Could the folds trap residue? Design a test that a buyer could repeat.','折線反覆用過會不會藏污？想一個買方也能重做的測試。')
    }
  ]
}


// Use the same controls as the desk. Never forward buyer names, quote prices or free text.
function fieldTrial(id,t){
  const get=id=>document.getElementById(id)
  const choice=id=>get(id).value
  const units=id=>get(id).validity.valid?get(id).valueAsNumber:null
  if(id==='sg'){
    const n=units('moq')
    return {
      trial:n?t(`Minimum ${n} bags`,`起訂 ${n} 個`):t('Minimum unknown','起訂量待確認'),
      follow:!n?t('Check your minimum first.','先核對我方起訂量。'):n<500?
        t('Below the custom threshold in this example. Would an existing pattern work?','低於這次查到的全訂製門檻。能否從既有版型開始談？'):
        t('The volume reaches one published threshold. Check pattern approval and sample fees.','數量到了其中一家公開的門檻，仍須核對版型與樣品費。')
    }
  }
  if(id==='uk'){
    const mode=document.querySelector('[data-umbrella-supply][aria-pressed="true"]')?.dataset.umbrellaSupply
    const label=mode==='stock'?t('Print on stock','現貨加印'):mode==='made'?t('New build','整把新做'):t('Supply undecided','做法待定')
    return {trial:label,follow:mode==='made'?t('Check the factory minimum and the date the goods must arrive.','先問工廠起訂量和最後到倉日。'):t('Check stock by colour and allow time to approve both samples.','先核各色庫存，再為兩件樣品的確認留時間。')}
  }
  if(id==='ae'){
    const width=choice('wallWidth')
    return {
      trial:width==='53'?'53 cm':width==='106'?'106 cm':'53 / 106 cm',
      follow:width==='both'?t('Check which roll sizes are replenished, and how often.','先問常備規格與補貨頻率。'):t('Keep other widths as channel leads. Check exact specifications separately.','不同寬幅仍可保留為通路線索，規格相符要另查。')
    }
  }
  if(id==='de'){
    const type=choice('curtainSupply')
    return {
      trial:type==='fabric'?t('Fabric only','布料'):type==='finished'?t('Finished only','成品簾'):t('Fabric and panels','布料與成品簾'),
      follow:!get('curtainWash').checked?t('Request the wash report before promising a finished length.','缺洗滌報告，先不承諾洗後尺寸。'):type==='fabric'?t('Confirm dye lots by linear metre and colour.','先按每色直米數核對染批。'):t('Check the finished drop against the test method.','拿洗滌方法對照成品簾長。'),
      first:type==='finished'?1:0
    }
  }
  if(id==='tools-us'){
    const share=choice('toolsDutyShare'), fx=choice('toolsFx')
    return {
      trial:t(`Seller duty share ${share}% · FX NT$${fx}/USD (MIT demo)`,`賣方分攤關稅 ${share}% · 匯率 ${fx}（MIT 示範）`),
      follow:Number(share)>=100||Number(fx)<=29.5
        ?t('Adjusted contribution falls below the 15% floor. Verify actual HTS 8204.12.00 rate and propose FOB Taiwan before quoting.','調整後邊際貢獻率跌破 15% 紅線。報價前先請報關行核對 HTS 8204.12.00 實際稅率並改提台灣 FOB。')
        :t('Confirm Importer of Record, MIT origin documents and whether buyer accepts FOB alongside DDP.','先核美國進口商身分、台灣製造產地文件，並確認能否提供 FOB 與 DDP 並陳報價。')
    }
  }
  if(id==='au'){
    const route=choice('flaskRoute'),firm=choice('flaskFirm')
    return {first:['bottle','lids','stock'].indexOf(route),
      trial:get('flaskRoute').selectedOptions[0].textContent+t(' · firm ',' · 承購 ')+firm,
      follow:t('Verify who signs for undrawn stock. A forecast alone does not cover it.','查誰簽收未提餘貨，年預估不能抵庫存。')}
  }
  if(id==='us'){
    const spares=choice('luggageSpares')
    return {
      trial:spares==='with'?t('Parts included','備品隨貨'):spares==='request'?t('Parts on request','需要時寄送'):t('No spare parts','沒有備品'),
      follow:spares==='with'?t('Who will store the spares and replace a wheel?','誰保管備品，又由誰換輪？'):spares==='request'?t('Agree on freight and response time before offering a repair.','先確認運費和回應時間，再談維修。'):t('Without parts, confirm who covers a return or replacement.','沒有備品，先問退換貨成本由誰負擔。'),
      first:spares==='with'?0:1
    }
  }
  return bowlTrial(t)
}

function bowlTrial(t){
  const input=document.getElementById('petMoq')
  const qty=input.validity.valid?input.valueAsNumber:null
  const mixed=document.getElementById('petMixed').checked
  const offer=qty?t(`Minimum ${qty} units`,`起訂 ${qty} 件`):t('Minimum unknown','起訂量待確認')
  const trial=offer+' · '+(mixed?t('Mixed colours allowed','可混色'):t('Single colour only','限單色'))
  const follow=!qty?t('Confirm the factory minimum before discussing quantities.','先確認工廠起訂量，再談首批數量。'):
    !mixed?t(`Can you trial ${qty} units in one colour? Check replenishment separately.`,`首批能收單色 ${qty} 件嗎？再分開確認補貨條件。`):
    qty===100?t('Could you trial 50 of each of two colours? Check the factory minimum per colour first.','兩色各 50 件能試賣嗎？先向工廠核對每色底量。'):
    t(`Can a first order of ${qty} units span several colours? Check the minimum for each.`,`首批 ${qty} 件能分幾個顏色？每色底量還要另查。`)
  return {trial,follow}
}

function fieldNotes({zh,easy,openLab,id,field}){
  const t=(en,cn)=>zh?cn:en
  const jp=id==='jp'
  const {country,product,art}=field
  const records=field.routes
  const {trial,follow,first=0}=fieldTrial(id,t)
  const dialog=document.createElement('dialog')
  dialog.id=jp?'bowlField':'marketField'
  dialog.className='field-notes'
  dialog.setAttribute('aria-labelledby','bfTitle')
  dialog.innerHTML=`
    <div class="bf-head"><span>TradeRadar <i>/</i> ${country+t(' field notes','選品手記')}</span>
      <button type="button" autofocus data-close aria-label="${t('Close','關閉')}">×</button></div>
    <div class="bf-cover">
      ${jp?'':`<img class="bf-wash" src="${art}-800.webp" alt="">`}
      <img src="${art}-800.webp" alt="">
      <div><small>${country.toUpperCase()}　 /　 ${product.toUpperCase()}</small>
        <h2 id="bfTitle">${!jp?field.title:easy?t('One bowl. Three ways in.','同一只碗，三條路。'):t('Seven pages. One new lead.','七個網頁，一條新線索。')}</h2>
        <p>${!jp?t('Follow the evidence to see who makes the buying decision.','從不同線索往回查，看看誰能決定採購。'):easy?t('Change what you offer and see whose door to knock on.','換一種供貨方式，看看該去敲誰的門。'):t('Group the pages by company, then set aside the two already on file.','把同一家企業的網頁放在一起，再排除名單上的老面孔。')}</p>
      </div>
    </div>
    <div class="bf-body">
      <div class="bf-modes" role="group" aria-label="${t('Supply options to explore','探索供貨方式')}">
        ${records.map((r,i)=>`<button type="button" data-path="${i}">${r.offer}</button>`).join('')}
      </div>
      <p class="bf-limit">${t('Anonymised research · Dec 2026 · Buying intent unknown. Independent of the demo ranking.','實查已匿名 · 2026.12　採購意願待查，不影響示範排名。')}</p>
      <div class="bf-story" aria-live="polite" aria-atomic="true"></div>
      <details class="bf-proof" ${easy?'':'open'}>
        <summary>${t('What did the pages actually say?','原頁怎麼寫？')}<span></span></summary>
        <div class="bf-pair"><div><ol></ol><p></p></div>
        ${jp?`<div class="bf-run"><b>${t('Which lead is new?','哪一家是新線索？')}</b>
          <div class="bf-flow">${records.map(r=>`<span>${r.role} <b>× ${r.pages.length}</b></span>`).join('')}</div>
          <div class="bf-result"><p role="status"></p><button type="button" data-exclude aria-pressed="false"></button></div>
        </div>`:`<div class="bf-run"><b>${field.challenge}</b><p class="bf-lesson">${field.lesson}</p></div>`}</div>
      </details>
      ${jp?`<details class="bf-words"><summary>${t('“Partners wanted”. Who buys from whom?','日文都有「募集」，誰才是買方？')}</summary>
        <p>${t('仕入先募集 usually seeks suppliers. 卸取引先募集 may invite stores to resell a brand. In one case, only physical shops in Japan could apply. Read the eligibility rules before pitching.','「仕入先募集」通常是找供應商。「卸取引先募集」也可能在找店家來賣它的貨。這次就有一頁要求日本實體店申請。看清楚誰付錢給誰，再決定要不要談。')}</p>
      </details>`:''}
      <details class="bf-ai"><summary>${t('Find another lead with your AI','請 AI 再找一家')}</summary>
        <p>${t('Copy this brief into a web-enabled AI. Check the sources, then paste the nine columns into Buyer research. No key needed here.','把下方指令貼給能連網的 AI。核對來源後，將九欄資料貼回買家研究室。這裡不用金鑰。')}</p>
        <textarea readonly aria-label="${t('Research prompt','搜尋指令')}"></textarea>
        <button type="button" data-copy="prompt">${t('Copy prompt','複製指令')}</button>
      </details>
      <div class="bf-foot"><button type="button" data-copy="brief">${t('Copy research notes','複製交接單')}</button>
        <button type="button" data-research>${t('Open Buyer research','開啟買家研究室')} →</button></div>
      <p class="bf-limit">${t('Opens your existing workspace. No example is imported or saved.','沿用現有研究室，不會自動匯入或儲存範例。')}</p>
      <textarea class="bf-manual" readonly hidden aria-label="${t('Select and copy','手動複製')}"></textarea>
    </div><span class="bf-feedback" role="status"></span>`
  const get=selector=>dialog.querySelector(selector)
  if(!easy)get('.bf-story').before(get('.bf-proof'))
  const feedback=get('.bf-feedback')
  let selected=0, timer
  function change(index){
    selected=index
    const r=records[index]
    get('.bf-manual').hidden=true
    feedback.textContent=''
    for(const b of dialog.querySelectorAll('[data-path]'))b.setAttribute('aria-pressed',String(+b.dataset.path===index))
    get('.bf-story').innerHTML=`
      <div><small>${t('START WITH','先查')}　 /　${r.role}</small><h3>${r.title}</h3>
        <p>${r.read}</p><p class="bf-gap">${r.gap}</p>
        <div class="bf-query"><span lang="${jp?'ja':id==='de'?'de':'en'}">${r.search}</span><button type="button" data-copy="query">${t('Copy query','複製搜尋詞')}</button></div>
      </div>
      <div><small>${t('FIRST QUESTION','第一句問')}</small><blockquote>${r.ask}</blockquote>
        <strong>${t('Your trial','你的試算')} · ${trial}</strong><p>${follow}</p>
      </div>
      <div class="bf-idea"><b>${t('Another angle','換個角度')}</b><p>${r.idea}</p></div>`
    get('.bf-proof summary span').textContent=t(jp?`${r.role} · ${r.pages.length} pages`:r.role,jp?`${r.role} · ${r.pages.length} 頁`:r.role)
    get('.bf-proof ol').innerHTML=r.pages.map(p=>`<li>${p}</li>`).join('')
    get('.bf-pair p').textContent=r.pivot
    get('.bf-ai textarea').value=t(
      `Find one potential buyer for ${product} in ${country}. Explore this route: ${r.role} / ${r.offer}. Try “${r.search}” and another use case. Seller scenario only: ${trial}. Do not assume the buyer accepts it. Open official product and supplier pages. Check who buys from whom, overseas eligibility, purchase and listing authority, minimum quantities, replenishment and any reason to rule it out. Public sources only. No personal data or outreach. Unknowns stay unknown. Zero results is fine. One claim per line, no header. Company|Market|Website HTTPS|Role|Claim|Source HTTPS|Access date|Gap|First question`,
      `請在${country}找一家可能採購「${product}」的企業。探索方向：${r.role} / ${r.offer}。先試「${r.search}」，再換一種用途查。賣方試算：${trial}，不要假設買方接受。打開官網的商品頁與招募頁，查交易方向、海外准入、採購與上架核准權、起訂量、補貨及反證。只查公開資料，不含個資，不聯絡企業。未知寫待查，找不到可回零家。每項主張一行，不要表頭。公司|市場|官網 HTTPS|角色|線索|來源 HTTPS|查閱日期|缺口|第一問`)
  }
  function replay(exclude){
    const count=records.reduce((sum,r)=>sum+r.pages.length,0)
    const b=get('[data-exclude]')
    b.setAttribute('aria-pressed',String(exclude))
    b.textContent=exclude?t('Restore both','放回兩家'):t('Exclude two known firms','排除已知兩家')
    get('.bf-run p').textContent=exclude
      ?t('Only the online retailer was new to our three previous studies. Its three pages come from one source.','對照三份舊研究，只有綜合電商是新面孔。它的 3 個網頁都來自同一家公司。')
      :t(`${count} pages trace back to ${records.length} companies. Two were already on file.`,`${count} 個網頁，合併後是 ${records.length} 家企業。其中兩家以前就查過。`)
  }
  async function copy(kind){
    const r=records[selected]
    const text=kind==='query'?r.search:kind==='prompt'?get('.bf-ai textarea').value:
      [country+' · '+product+t(' · Anonymised research · Dec 2026',' · 匿名實查 · 2026.12'),r.offer+' / '+r.role,r.search,...r.pages,r.gap,r.ask,
        t('Seller scenario only: ','賣方試算：')+trial,follow,r.pivot,t('Sales to verify. Check replenishment volume, frequency and lead time before committing.','業務接手查證。未確認補貨量、頻率與交期前，不承諾長期供貨。')].join('\n')
    clearTimeout(timer)
    try{
      await navigator.clipboard.writeText(text)
      feedback.textContent=t('Copied','已複製')
    }catch{
      if(records[selected]!==r||!dialog.open)return
      const field=get('.bf-manual')
      field.value=text;field.hidden=false;field.focus();field.select()
      feedback.textContent=t('Text selected. Copy manually.','已選取文字，請手動複製。')
    }
    timer=setTimeout(()=>{feedback.textContent=''},2400)
  }
  dialog.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.hasAttribute('data-close'))dialog.close()
    if(b.dataset.path!==undefined)change(+b.dataset.path)
    if(b.hasAttribute('data-exclude'))replay(b.getAttribute('aria-pressed')!=='true')
    if(b.dataset.copy)copy(b.dataset.copy)
    if(b.hasAttribute('data-research')){
      dialog.close()
      openLab(t('Seller scenario: ','賣方試算：')+trial+' / '+records[selected].offer)
    }
  }
  dialog.onclose=()=>{clearTimeout(timer);dialog.remove()}
  document.body.append(dialog)
  change(first)
  if(jp)replay(false)
  dialog.showModal()
}

export function showFieldNotes(steps,{id,zh,easy,openLab}){
  let launch=document.querySelector('.field-launch')
  if(!id){launch?.remove();return}
  const t=(en,cn)=>zh?cn:en
  const field=id==='jp'?{
    country:t('Japan','日本'),product:t('Folding dog bowl','寵物摺疊水碗'),
    hook:t('Why look for dog bowls at an electronics store?','找水碗買家，為什麼去看家電網站？'),
    challenge:t('How seven pages led to one new prospect','查了 7 個網頁，為什麼只找到 1 家新公司？'),
    routes:bowlRoutes(t)
  }:fieldCases(id,t)
  if(!field){launch?.remove();return}
  field.art={ae:'wallpaper',de:'curtain',us:'carryon',sg:'backpack',jp:'bowl',uk:'umbrella',au:'flask','tools-us':'tools'}[id]
  if(!launch){
    launch=document.createElement('button')
    launch.type='button'
    launch.className='field-launch'
    launch.setAttribute('aria-haspopup','dialog')
  }
  launch.id=id==='jp'?'bowlLaunch':'marketLaunch'
  launch.classList.toggle('compact',!easy)
  const anchor=easy?steps:document.getElementById('viewPick')
  if(anchor.nextElementSibling!==launch)anchor.after(launch)
  launch.title=easy?field.hook:field.challenge
  launch.innerHTML=easy?`<span>${field.country.toUpperCase()}${t('　/　FIELD NOTES','　/　實查手記')}</span>
    <b>${field.hook}</b>
    <strong>${t('Explore three routes','探索三條路')} →</strong>`:t('Field notes','實查手記')
  launch.onclick=()=>fieldNotes({zh,easy,openLab,id,field})
}
