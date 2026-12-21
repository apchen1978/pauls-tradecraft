import {sourceHostKey} from './live-blueprint.js?v=9'

const clean=s=>String(s??'').trim()
const key=s=>clean(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')
function web(s,demo){
  const m=clean(s).match(/^\[[^\]]*\]\(([^()\s]+)\)$/)
  if(m)s=m[1]
  try{
    const u=new URL(s)
    if(u.protocol!=='https:'||u.username||u.password||u.port||!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname))return ''
    if(demo!==u.hostname.endsWith('.example') || /(^|\.)(localhost|test|invalid|local|internal|example\.(com|net|org))$/i.test(u.hostname))return ''
    u.hash=''
    return u.href
  }catch{return ''}
}
const host=s=>new URL(s).hostname.replace(/^www\./,'')
export function readRows(raw,demo=false){
  const rows=[]
  for(const [i,line] of raw.split(/\r?\n/).entries()){
    if(!line.trim()||/^\s*(?:```|[| :\-]+$)/.test(line))continue
    const fields=line.trim().replace(/^[|｜]|[|｜]$/g,'').split(/[|｜\t]/).map(clean)
    if(/^(公司名稱|公司|company)$/i.test(fields[0])&&!fields[2]?.includes('://'))continue
    const [name,country,site,role,claim,url,date,gap,ask]=fields
    if(fields.length!==9||fields.some(v=>!v||v.length>500)||!key(name)||!web(site,demo)||!web(url,demo)||rows.length>=100)throw Error(String(i+1))
    rows.push({name,country,site:web(site,demo),role,claim,url:web(url,demo),date,gap,ask})
  }
  if(!rows.length)throw Error('1')
  return rows
}
export function groupRows(rows,known=''){
  const excluded=new Set(known.split(/[,，\n]/).map(clean).filter(Boolean).map(s=>s.includes('.')?sourceHostKey(/^https?:/i.test(s)?s:'https://'+s):key(s)))
  const groups=new Map()
  for(const r of rows)if(excluded.has(key(r.name)))excluded.add(sourceHostKey(r.site))
  let duplicates=0, skipped=0
  for(const r of rows){
    const id=host(r.site)
    if(excluded.has(sourceHostKey(r.site))||excluded.has(key(r.name))){skipped++;continue}
    if(!groups.has(id))groups.set(id,{...r,sources:[],aliases:new Set(),checks:new Set(),star:false,note:''})
    else duplicates++
    const g=groups.get(id)
    g.aliases.add(r.name)
    if(!g.sources.some(s=>s.url===r.url&&s.claim===r.claim))g.sources.push({...r,checked:false})
  }
  const list=[...groups.values()]
  for(const g of list)g.ambiguous=g.aliases.size>1||list.some(h=>h!==g&&(key(h.name)===key(g.name)||sourceHostKey(h.site)===sourceHostKey(g.site)))
  return {list,skipped,duplicates}
}
const cell=s=>'"'+(/^[\s\uFEFF]*[=+@-]/.test(s)?"'":"")+String(s).replaceAll('"','""')+'"'
export const toCsv=rows=>'\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el}
const $=id=>document.getElementById(id)
const link=url=>{const a=node('a',url);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
let state
export function openResearch({zh,product,country,live}){
  const t=(cn,en)=>zh?cn:en
  const task=[product,country].join('  /  ')
  if(!state)state={raw:'',known:''}
  const d=node('dialog');d.id='research';d.setAttribute('aria-labelledby','rd-title')
  document.body.append(d)
  d.onclose=()=>d.remove()
  d.innerHTML=`<div class="rd-head"><div><small>TRADE RADAR　 /　 DISCOVERY</small><h2 id="rd-title">${t('買家研究室','Buyer research')}</h2></div><button id="rd-close">${t('返回搜尋','Back to search')} ×</button></div>
    <div class="rd-wrap">
    <p id="rd-task"></p>
    <details id="rd-in" open><summary>${t('貼回搜尋結果與排除已知企業','Paste results and exclude known companies')}</summary>
      <p>${t('在有連網搜尋的 AI 執行指令，再貼回九欄表格。每條證據一行，使用公開網址，不含個資。','Run the prompt with web search enabled. Paste nine columns, one line per claim. Public sources only, no personal data.')}</p>
      <label>${t('公司｜市場｜官網｜角色｜線索｜來源｜日期｜缺口｜第一問','Company | Market | Website | Role | Claim | Source | Date | Gap | First question')}
        <textarea id="rd-raw" rows="4" maxlength="100000" placeholder="${t('接受直線分隔或試算表貼上，最多 100 行','Pipe or tab separated · up to 100 rows')}"></textarea></label>
      <label>${t('已知企業 · 公司名或網域，每行一筆，僅在本機排除','Known names or domains · one per line · local exclusion only')}<textarea id="rd-known" rows="2"></textarea></label>
      <div class="rd-tools"><button id="rd-load">${t('整理名單','Review leads')}</button><button id="rd-demo">${t('試用 UAE 示範','Try UAE example')}</button><button id="rd-clear">${t('清除本頁研究','Clear workspace')}</button></div>
      <p id="rd-error" role="alert"></p></details>
    <div id="rd-body"></div></div>`
  $('rd-close').onclick=()=>d.close()
  $('rd-task').textContent=task+' · '+t('貼回與檢視不呼叫模型。僅本頁暫存，重新整理前請先匯出。','Local review only. Export before reloading.')
  $('rd-raw').value=state.raw;$('rd-known').value=state.known
  $('rd-raw').oninput=e=>{state.raw=e.target.value;state.demo=false}
  $('rd-known').oninput=e=>{state.known=e.target.value}
  const guard=()=>!state.list?.length||confirm(t('取代現有研究與核對紀錄？請先匯出。','Replace existing reviews? Export first.'))
  $('rd-clear').onclick=()=>{if(confirm(t('清除這個分頁的研究和排除名單？','Clear research and exclusion list?'))){state=null;d.close()}}
  const labels=t(['產品與用途','通路角色','採購權','新供應商准入','採購意願'],['Product fit','Channel role','Buying authority','Vendor approval','Buying intent'])
  const challenges=[
    t('英寸或材質不同仍可研究通路。先核對成品、用途與品類。','A size mismatch need not rule out a channel. Check product type and use.'),
    t('上架可能只是轉售。誰負責採購與補貨？','A listing may be resale. Who buys and replenishes stock?'),
    t('誰能下單？指定材料的人未必掌握採購權。','Who places orders? Specifiers may not buy.'),
    t('誰批准新工廠？先確認准入文件再寄樣。','Who approves new factories? Check requirements before sampling.'),
    t('沒有詢盤或採購需求證據，意願仍待核。','Without a buying signal, intent remains unknown.')]
  const unknown=t('待核','Unknown'), checked=t('人工核對','Reviewed')
  const status=g=>labels.map((_,i)=>g.checks.has(i)?checked:unknown)
  const objection=g=>{
    if(/展間|設計|specifier|showroom|designer/i.test(g.role))return t('如果只負責選材，哪家公司會簽採購單？','If they only specify materials, who issues the PO?')
    if(/印刷|print/i.test(g.role))return t('他們買成品，還是只買印刷基材？','Do they buy finished goods or blank stock?')
    if(/retail|零售/i.test(g.role))return t('零售上架可能來自本地代理。誰能新增海外貨源？','Listings may come through a local agent. Who approves new sources?')
    if(/進口|經銷|通路|import|distribut/i.test(g.role))return t('若只向當地總代理補貨，還值得寄整套樣本嗎？','If they restock through a local agent, should we send a full sample set?')
    return t('如果沒有採購權，這條線索能帶你找到誰？','If they cannot buy, who could they introduce?')
  }
  const challenge=g=>g.ambiguous?t('名稱或網域重疊，請先查法人與集團關係。','Resolve overlapping names or group domains first.'):
    !g.sources.some(s=>s.checked)?t('先開原頁。品牌同名或轉載，不能當成兩份獨立證據。','Open the source. Similar brand names and mirrors can mislead.'):challenges.find((_,i)=>!g.checks.has(i))||t('確認時效與最後核准人。','Confirm freshness and final approval.')
  function csv(){
    const table=[[t('來源模式','Mode'),t('任務','Brief'),'Company','Website','Country','Role (claim)','Claim','Source','Date','Source reviewed','Star',...labels,'Gap','Question','Review note','Challenge']]
    for(const g of state.list)for(const s of g.sources)table.push([state.mode,state.task,s.name,s.site,s.country,s.role,s.claim,s.url,s.date,s.checked,g.star,...status(g),s.gap,s.ask,g.note,challenge(g)])
    const a=node('a');a.href=URL.createObjectURL(new Blob([toCsv(table)],{type:'text/csv;charset=utf-8'}));a.download='TradeRadar-'+state.kind+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  function print(g){
    $('companyReport')?.remove();const report=node('article');report.id='companyReport';report.className='buyer-print'
    report.append(node('p','TRADE RADAR   /   '+state.mode+'   ·   '+state.task),node('h1',g.name),node('p',[g.site,g.country,g.role].join(' · ')),node('h3',t('01　核對進度','01　Review status')),node('p',labels.map((l,i)=>l+' — '+status(g)[i]).join(' | ')))
    report.append(node('h3',t('02　來源與主張','02　Source claims')))
    for(const s of g.sources)report.append(node('p',(s.checked?checked:unknown)+' · '+s.date+' · '+s.claim),state.kind==='demo'?node('small',s.url):link(s.url))
    report.append(node('h3','03　Challenge This Lead'),node('p',objection(g)),node('p',challenge(g)),node('p',g.gap),node('h3',t('04　下一問與人工筆記','04　First question and notes')),node('p',g.ask),node('p',g.note||t('尚未填寫核對筆記。','No review notes yet.')),node('small',t('內部研究 · 非採購確認。','Internal review · No confirmed order.')))
    document.body.append(report)
    window.addEventListener('afterprint',()=>report.remove(),{once:true})
    window.print()
  }
  function show(g){
    state.selected=g
    const box=$('rd-body')
    box.innerHTML=`<div class="rd-tools"><h3></h3><button id="rd-csv">${t('匯出全部 CSV','Export all CSV')}</button></div><p id="rd-count"></p><div class="rd-grid"><div id="rd-list"></div><div id="rd-card"></div></div>`
    box.querySelector('h3').textContent=state.mode+'  ·  '+state.task
    $('rd-count').textContent=t('待查企業','Candidates')+' '+state.list.length+'　 /　'+t('同站合併','Rows grouped')+' '+state.duplicates+'　 /　'+t('已排除','Excluded rows')+' '+state.skipped+'　 /　'+t('收藏','Saved')+' '+state.list.filter(r=>r.star).length
    $('rd-csv').disabled=!g;$('rd-csv').onclick=csv
    if(!g){$('rd-card').textContent=t('沒有可審查的企業，請檢查排除清單。','No leads left. Check exclusions.');return}
    for(const r of state.list){
      const b=node('button',(r.star?'★ ':'')+r.name)
      b.append(node('small',r.role+' · '+r.sources.length+' '+t('條線索','clues')))
      b.setAttribute('aria-pressed',String(r===g));b.onclick=()=>{show(r);$('rd-card').scrollIntoView({block:'nearest'})}
      $('rd-list').append(b)
    }
    const card=$('rd-card')
    card.innerHTML=`<div class="rd-tools"><h2></h2><button id="rd-star"></button><button id="rd-pdf">${t('列印 / PDF','Print / PDF')}</button></div>
      <p id="rd-role"></p><div id="rd-source"></div><div id="rd-challenge"><small>CHALLENGE THIS LEAD</small><h3></h3><div></div><p></p></div>
      <label>${t('人工核對筆記 · 列出支持各項判斷的來源與理由','Review notes · cite a source and reason for each decision')}<textarea id="rd-note" rows="2" maxlength="700"></textarea></label>
      <div id="rd-checks"></div><p id="rd-gap"></p>`
    card.querySelector('h2').textContent=g.name
    $('rd-role').textContent=g.country+' · '+g.role+' · '+t('來自匯入資料，待核','Imported claim')
    if(state.kind!=='demo')$('rd-role').append(' · ',link(g.site))
    $('rd-star').textContent=g.star?t('★ 已收藏','★ Saved'):t('☆ 收藏','☆ Save')
    $('rd-star').onclick=()=>{g.star=!g.star;show(g)}
    $('rd-pdf').onclick=()=>print(g)
    $('rd-challenge').querySelector('h3').textContent=objection(g)
    const refresh=()=>{$('rd-challenge').querySelector('div').textContent=challenge(g)}
    $('rd-challenge').querySelector('p').textContent=t('建議第一問 · ','First question · ')+g.ask
    $('rd-gap').textContent=t('仍需查證 · ','To verify · ')+g.gap
    const checks=()=>{
      $('rd-checks').replaceChildren()
      const allow=g.note.trim()&&g.sources.some(s=>s.checked)
      labels.forEach((label,i)=>{
        const l=node('label'),c=node('input');c.type='checkbox';c.disabled=!allow;c.checked=g.checks.has(i)
        c.onchange=()=>{if(c.checked)g.checks.add(i);else g.checks.delete(i);checks();refresh()}
        l.append(c,label+' · '+status(g)[i]);$('rd-checks').append(l)
      })
      refresh()
    }
    for(const s of g.sources){
      const l=node('label'),c=node('input');c.type='checkbox';c.checked=s.checked
      c.onchange=()=>{s.checked=c.checked;g.checks.clear();checks()}
      l.append(c,t('已人工核對此頁與主張','I reviewed the page against this claim'))
      $('rd-source').append(node('p',s.name+' · '+s.date+'  /  '+s.claim),state.kind==='demo'?node('small',s.url):link(s.url),l)
    }
    $('rd-note').value=g.note
    $('rd-note').oninput=e=>{g.note=e.target.value;g.checks.clear();checks()}
    checks()
  }
  function load(rows,kind,brief){
    if(!guard())return
    Object.assign(state,groupRows(rows,kind==='demo'?'':state.known),{kind,task:brief,mode:kind==='demo'?t('合成示範','Synthetic demo'):kind==='live'?'Gemini · '+unknown:t('貼回 · 待核','Pasted · Unverified')})
    $('rd-error').textContent=''
    $('rd-in').open=false
    show(state.list[0])
  }
  $('rd-load').onclick=()=>{
    try{load(readRows(state.raw),'manual',task)}
    catch(e){$('rd-error').textContent=t('請核對第 '+e.message+' 行。需九欄和兩個公開 HTTPS 網址，示範網域不可匯入。','Check row '+e.message+'. Nine fields and two public HTTPS URLs required. Demo domains are excluded.')}
  }
  $('rd-demo').onclick=()=>{
    const sample=(name,site,role,claim,page)=>[name,'UAE','https://'+site+'.example',role,claim,'https://'+site+'.example/'+page,'2026-01-01',t('是否自行採購成品卷？','Who buys finished rolls?'),t('誰能核准新增海外供應商？','Who can approve a new overseas supplier?')].join('|')
    const a=t('通路商','Distributor')
    load(readRows([sample('Palm Row','palmrow',a,t('型錄列有進口壁紙','Imported wallpaper in catalogue'),'catalogue'),sample('Palm Row','palmrow',a,t('公開頁提到批量出貨','Bulk supply advertised'),'stock'),sample('Cove Hall','covehall',t('展間','Showroom'),t('提供壁紙選材服務','Wallpaper specification service'),'design')].join('\n'),true),'demo','UAE / Wallpaper')
  }
  if(state.list){$('rd-in').open=state.task!==task;show(state.selected)}
  d.showModal()
  if(live){
    const rows=live.filter(g=>g.identified==='Y'||g.identified==='PARTIAL').filter(g=>web(g.website,false)).flatMap(g=>g.sourceUrls.filter(url=>web(url,false)).map(url=>({name:g.company,country:g.country,site:g.website,role:g.channelType,claim:t('模型摘要，請核對此頁是否支持：','Model summary, check attribution: ')+g.evidence,url,date:unknown,gap:g.unknowns,ask:g.firstQuestion})))
    if(rows.length)load(rows,'live',task)
    else{$('rd-in').open=true;$('rd-error').textContent=t('沒有附有效官網的可審查候選。','No reviewable candidates with valid websites.')}
  }
}
