// Sourcing starts with the visible specification. No customer, saved rule or supplier data leaves this page.
const lines={
  ae:['residential nonwoven wallpaper rolls','壁紙印刷與分切','wallpaper printing and slitting',
    '型錄列出卷寬，仍要查是哪座廠做的。','A catalogue width tells you little about the production site.',
    '同一款的面層、底材、淨幅公差及同染批補貨方式','Face, backing, width tolerance and batch replenishment for one SKU'],
  de:['ready-made blackout curtain panels','成品裁縫與包裝','cutting, sewing and packing',
    '織布廠能供布，誰負責車縫到成品？','The mill supplies fabric. Who sews the finished panels?',
    '成品洗前洗後尺寸、測法、掛法及每包片數','Finished-panel wash results and method, heading and pack count'],
  us:['hard shell carry on spinner luggage','箱殼成型與輪組裝配','shell forming and wheel assembly',
    '型錄的 20 吋可能只量箱體。','A 20-inch listing may refer to the shell alone.',
    '含輪整箱三向量尺照、輪組孔距、備件與保固分工','Overall measurements with wheels, mounting holes, parts and warranty roles'],
  sg:['laptop travel backpack','打版與車縫','pattern cutting and sewing',
    '能印商標的禮贈商，不一定有改版型的車間。','A logo printer may have no sewing line.',
    '袋口淨寬、帶套試裝、面料及肩帶負重測試','Clear opening, fit with sleeve, fabric and strap load test'],
  jp:['collapsible silicone pet bowl','矽膠成型與組裝','silicone moulding and assembly',
    '碗身、硬圈與扣環可能來自不同供應商。','The body, rim and clip may come from different suppliers.',
    '各部件材質、開模歸屬、每色起量及尾箱混色規則','Component materials, tooling ownership, colour minimums and mixed cartons'],
  uk:['compact folding umbrella','傘骨裝配與傘布裁縫','frame assembly and canopy sewing',
    '交期短，先分清現貨加印與整把新製。','A stock print run and a new umbrella build have different lead times.',
    '含套收長、傘骨來源、印刷打樣及整套試裝','Sleeved length, frame source, print proof and gift-box fit'],
  au:['vacuum insulated stainless steel bottle','真空瓶身與蓋型配合','vacuum body production and lid fit',
    '瓶身能做，不代表同色瓶蓋也能小量生產。','A small bottle run may not cover matching lids.',
    '裝水線、瓶蓋起量、測漏與保溫測試條件','Fill line, lid minimums, leak checks and heat test conditions'],
  'tools-us':['42 piece CR-V socket wrench set','套筒鍛造與熱處理','socket forging and heat treatment',
    '整組裝盒的地方，未必是鍛造和熱處理的工廠。','The packer may outsource forging and heat treatment.',
    '逐支方孔、開口與深度清單，熱處理和扭力測試紀錄','Drive, opening and depth by item, heat treatment and torque records']
}

function route(t,brand) {
  return brand ? {
    key:'OEM private label', title:t('Start with the production line','先找掌握製程的工廠'),
    good:t('Look for a named plant and an explicit private-label offer. Confirm who signs the order and which operations are outsourced.', '先對照廠址、產線和貼牌服務。簽約公司與生產廠不同，就追問哪些工序外包、誰負責驗收。'),
    caution:t('A logo on an existing item proves nothing about custom production.', '只看到現貨加印，先別當成能改規格的工廠。'),
    question:t('Which plant would make our version, and what is the minimum for the first run?', '我們的版本在哪座廠生產？第一批最低要做多少？')
  } : {
    key:'manufacturer catalogue stock',title:t('Start with a factory stock range','先找有現成款的製造商'),
    good:t('Find a catalogue code and its producing site. Ask what is available now and what needs a production run.', '先對到現成款號與實際生產地，再分清可用庫存、最小包裝和下一批補貨日。'),
    caution:t('A reseller can quote stock without making it. Trace the source before calling it a factory.', '經銷商也能報現貨。若對方只出貨，請它指出生產方。'),
    question:t('Which SKU can I sample now? Is the next lot from the same plant?', '哪個款號現在能取樣？下次補貨還是同一座廠嗎？')
  }
}

// A worked counterexample. The buyer's required usable width and a catalogue
// width are different claims, even if their numbers happen to agree.
function wallPlan(t,width,brand) {
  const listed=[53,106].includes(width)
  if(brand)return {
    key:'OEM private label',
    title:t('Check mill B first · private label','先查乙廠 · 有貼牌服務'),
    good:t('Mill B lists private-label rolls in 53 and 106 cm. Mill A has a 27-inch collection but has not indicated whether it makes private labels.', '乙廠列出 53 和 106 公分卷，也明列承接貼牌。甲廠有 27 英吋的自有系列，卻沒說能替別人做。'),
    caution:listed?t('The width appears in the catalogue. Request a job-specific sheet for usable width and face material.', '型錄有這個寬度，還要核對貼牌款的可用淨幅及表層。'):
      t(`The catalogue does not confirm a ${width} cm run. Check cutting capability before discussing price.`,`型錄未列 ${width} 公分。先查能否分切到這個淨幅，再談價格。`),
    question:t(`Can your line deliver ${width} cm of usable width without a vinyl face? What is the minimum per colour?`,`你們能做淨寬 ${width} 公分、不覆 PVC 的純無紡卷嗎？每色最低幾卷？`)
  }
  const inch=width===68.6
  return {
    key:'manufacturer catalogue stock',
    title:inch?t('Check mill A · 27-inch stock design','先查甲廠 · 27 英吋現成款'):listed?t('Check mill B · listed width','先查乙廠 · 有對應標幅'):t('Recheck both catalogues','兩家都要先補規格'),
    good:t('Mill A sells a 27-inch nonwoven line. Mill B lists 53 and 106 cm. Neither has confirmed usable width, construction or available stock for this enquiry.', '甲廠有標示 27 英吋的無紡系列。乙廠型錄列 53 和 106 公分。兩家仍須逐款確認淨幅、面層和可用庫存。'),
    caution:inch?t('27 inches is 68.58 cm. Rounding it to 68.6 does not settle the tolerance.', '27 英吋是 68.58 公分。四捨五入看似相同，還得問公差。'):
      t('A close size is not permission to substitute it.', '即使寬度接近，也要經買方確認才能換規格。'),
    question:t(`Which SKU delivers ${width} cm of usable width? Can you show the backing, face and mill on one sheet?`,`哪個款號能保證 ${width} 公分淨幅？同一份規格書能列出底材、表層和生產廠嗎？`)
  }
}

function brief(t,line,spec,kind,proof) {
  return [
    t('Use public sources only. Do not contact companies or submit forms.','只查免登入公開資料，不聯絡企業、不填表。'),
    t('Product and intended market','產品與目標市場')+' · '+line,
    t('Sourcing model','採購方式')+' · '+kind,
    t('Worked example, not approved order terms','以下為試算，尚非核定訂單')+' · '+spec,
    t('Search worldwide for up to three candidate factories. Use the target market as the destination, not the factory location. Identify actual production sites, contracting entities, subcontractors and suppliers offering only distribution. Do not infer willingness to supply from a listing.', '全球查找最多三家候選工廠。目標市場是銷售地，不限工廠所在地。分清實際廠址、簽約主體、外包製程與純經銷。不能由上架推定願意供貨。'),
    t('Check','必查')+' · '+proof,
    t('Keep sample fees, minimums, tooling and delivery dates unknown unless supported for this exact job. Group mirrors and related companies. Cite a public source URL and date per claim. Include contrary evidence and the next question. Avoid personal data. Return one row per company as instructed below.', '逐一核對打樣費、最小起訂量、模具及交期。非本案證據填未知，同源轉載與同集團合併。逐項附公開來源、查閱日、反證和下一問，不列個資。每家公司一行，用下列格式。'),
    t('Company | Role & plant evidence | Public HTTPS URL | Gap & next question | Date checked YYYY-MM-DD','公司 | 角色與生產地依據 | 公開 HTTPS 網址 | 缺口與下一問 | 查閱日期 YYYY-MM-DD')
  ].join('\n')
}

// Only display submitted text. No network, markup, external navigation or persistent storage.
export function reviewRows(raw){
  const rows=[],seen=new Set()
  let bad=0,duplicates=0
  for(const line of raw.split(/\r?\n/)){
    if(!line.trim())continue
    const cols=line.split('|').map(c=>c.trim())
    let url
    try{url=new URL(cols[2])}catch{bad++;continue}
    if(cols.length!==5||cols.some(c=>!c)||url.protocol!=='https:'||url.username||url.password||!url.hostname.includes('.')||!/^(?:19|20)\d{2}-\d\d-\d\d$/.test(cols[4])||!Number.isFinite(Date.parse(cols[4]))||new Date(cols[4]).toISOString().slice(0,10)!==cols[4]){bad++;continue}
    const key=cols[0].normalize('NFKC').toLowerCase().replace(/\s+/g,' ')
    if(seen.has(key)){duplicates++;continue}
    seen.add(key)
    rows.push(cols)
  }
  return {rows,bad,duplicates}
}

export function factoryPane(el,id,t,study,selection) {
  const [keyword,cn,en,warning,warningEN,evidence,evidenceEN]=lines[id]
  const process=t(en,cn),proof=t(evidenceEN,evidence)
  const terms=study.options.map(([name,,initial,format=String],i)=>name+' '+format(selection[i]??initial)).join(' · ')
  const [headline,math,note]=study.result(selection)
  const requirement=id==='ae'?t(`Residential wallpaper, pure nonwoven, usable width ${selection[0]} cm. Check the face material and tolerance.`,`住宅純無紡壁紙成品卷，要求可用淨幅 ${selection[0]} 公分。逐款核實面層及寬度公差。`):study.intro
  const spec=requirement+' '+terms+' · '+math+' · '+headline+' · '+note
  el.innerHTML=`<button type="button" class="sf-back" data-back>← ${t('Edit the example','回去改規格')}</button>
    <div class="sf-grid">
      <section class="sf-left">
        <small>${t('SOURCING / DEMO','反向找廠　/　示範')}</small>
        <h2 id="sf-title" tabindex="-1">${id==='ae'?t('The right width or the right mill?','寬度最接近，就先找這家廠嗎？'):t(warningEN,warning)}</h2>
        <p>${terms}</p><strong>${headline}　·　${math}</strong><p>${note}</p>
        <h3>${t('Process to verify','先對製程')} · ${process}</h3><p>${proof}</p>
      </section>
      <section class="sf-right">
        <div class="sf-choice" role="group" aria-label="${t('Sourcing model','採購方式')}">
          <button type="button" aria-pressed="true" data-route="catalogue">${t('Stock range','先試現成款')}</button>
          <button type="button" aria-pressed="false" data-route="oem">${t('Private label','自有品牌')}</button>
        </div>
        <div class="sf-advice" role="status"></div>
        <h3>${t('Search terms','搜尋詞')}</h3>
        <p class="sf-query" lang="en"></p>
        <button class="sf-copy" type="button">${t('Copy research brief','複製找廠任務')}</button>
        <span role="status" class="sf-status"></span>
        <details><summary>${t('Review or copy by hand','查看任務全文')}</summary><textarea class="sf-brief" readonly aria-label="${t('Brief','任務全文')}"></textarea></details>
      </section>
    </div>
    <details class="sf-input"><summary>${t('Bring back public evidence for review','貼回公開線索，查是否找對廠')}</summary>
      <p>${t('One row per company. Public information only. Nothing is sent or saved. Switching the brief clears this review.', '一家公司一行，限公開資料。只在此畫面暫存。換條件、返回或關閉即清除，請先自行保留。')}</p>
      <p>${t('Company | Role & site | HTTPS URL | Open question | YYYY-MM-DD','公司 | 角色與廠址依據 | HTTPS 網址 | 缺口與下一問 | YYYY-MM-DD')}</p>
      <textarea maxlength="12000" aria-label="${t('Evidence rows','工廠線索')}"></textarea>
      <button type="button" class="sf-check">${t('Review rows','整理待核名單')}</button><div role="status"></div>
    </details>
    <div class="sf-foot">${t('Offline demo. No live search, offer or supplier approval. Results unverified.', '本機示範，無即時搜尋，成效未驗證。未報價、未核廠。')}
      <a href="/prototype/supplier-scorecard/?lang=${t('en','zh')}">${t('Try a separate scorecard example','看供應商評級台的獨立案例')} →</a>
    </div>`
  const get=s=>el.querySelector(s)
  const box=get('.sf-brief'), query=get('.sf-query'), status=get('.sf-status'), input=get('.sf-input textarea'), result=get('.sf-input div')
  function change(brand){
    const plan=id==='ae'?wallPlan(t,selection[0],brand):route(t,brand)
    for(const b of el.querySelectorAll('[data-route]'))b.setAttribute('aria-pressed',String(brand===(b.dataset.route==='oem')))
    get('.sf-advice').innerHTML=`<h3>${plan.title}</h3><p>${plan.good}</p><p>${plan.caution}</p><b>${plan.question}</b>`
    query.textContent=keyword+' '+plan.key+' '+(id==='ae'?(selection[0]===68.6?'("68.6 cm" OR "27 inch")':selection[0]+' cm'):en)
    box.value=brief(t,study.market+' / '+query.textContent,spec,plan.key,proof)
    input.value='';result.replaceChildren();status.textContent=''
  }
  change(false)
  for (const b of el.querySelectorAll('[data-route]'))b.onclick=()=>{if(b.getAttribute('aria-pressed')!=='true')change(b.dataset.route==='oem')}
  get('.sf-copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(box.value);status.textContent=t('Copied. Use with your own AI.','已複製，可交給自己的 AI。')}
    catch{box.parentElement.open=true;box.focus();box.select();status.textContent=t('Select and copy below.','請從下方手動複製。')}
  }
  input.oninput=()=>result.replaceChildren()
  get('.sf-check').onclick=()=>{
    const {rows,bad,duplicates}=reviewRows(input.value)
    result.textContent=t(`${rows.length} to verify · ${bad} invalid · ${duplicates} repeated names`,`待核 ${rows.length} 家 · 格式待修 ${bad} 條 · 同名重複 ${duplicates} 條`)
    for(const [name,role,url,gap,date] of rows){
      const row=document.createElement('p')
      row.textContent=[name,role,url,gap,date].join(' · ')
      result.append(row)
    }
  }
}
