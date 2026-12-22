import {independent,origin,origins,owner,risks} from './provenance.js'
import {director} from './director.js?v=9'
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
function splitRow(line){
  if(/[|｜\t]/.test(line)&&!line.trimStart().startsWith('"'))return line.trim().replace(/^[|｜]|[|｜]$/g,'').split(/[|｜\t]/).map(clean)
  const fields=[]
  let quote=false,part=''
  for(let i=0;i<line.length;i++){
    const ch=line[i]
    if(ch==='"'){
      if(quote&&line[i+1]==='"'){part+='"';i++}
      else quote=!quote
    }else if(ch===','&&!quote){fields.push(part.trim());part=''}
    else part+=ch
  }
  return quote?[]:[...fields,part.trim()]
}
function knownIndex(raw){
  const names=new Map(),domains=new Map(),invalid=[]
  raw.split(/\r?\n/).map(clean).forEach((s,i)=>{
    if(!s)return
    const site=web(/^https?:/i.test(s)?s.replace(/^http:/i,'https:'):'https://'+s,false)
    if(site&&!/\s/.test(s))domains.set(sourceHostKey(site),s)
    else if(!key(s)||s.length>120||/[|｜\t@]|:\/\//.test(s))invalid.push(i+1)
    else names.set(key(s),s)
  })
  return {names,domains,invalid}
}
const archiveKey='traderadar.review.history.v1'
function history(){
  const list=JSON.parse(localStorage.getItem(archiveKey)||'[]')
  if(!Array.isArray(list))throw Error()
  return list
}
export function recentCount(){try{return history().length}catch{return 0}}
function snapshot(state){
  return {task:state.task,time:new Date().toISOString(),kind:state.kind,mode:state.mode,
    entries:state.list.map(g=>({rows:g.sources.map(s=>[s.name,s.country,s.site,s.role,s.claim,s.url,s.date,s.gap,s.ask]),
    priority:g.priority||0,note:g.note,star:g.star,checks:[...g.checks],review:g.sources.map(s=>[s.checked,s.independent,origin(s),s.owner||''])}))}
}
function restore(record){
  const rows=record.entries.flatMap(e=>e.rows.map(r=>r.map(x=>String(x).replace(/[\r\n|｜\t]/g,' ')).join('|')))
  const batch=groupRows(readRows(rows.join('\n')))
  if(batch.list.length!==record.entries.length)throw Error()
  batch.list.forEach((g,i)=>{
    const saved=record.entries[i]
    g.priority=[1,2,3].includes(saved.priority)?saved.priority:0;g.note=clean(saved.note);g.star=!!saved.star;g.checks=new Set(saved.checks)
    g.sources.forEach((s,j)=>{const [read,confirmed,kind,name]=saved.review[j];s.origin=kind;s.owner=clean(name||'');s.checked=!!read;s.independent=s.checked&&!!confirmed&&!!owner(s)})
    const included=independent(g)
    for(const s of g.sources)s.independent=included.includes(s)
  })
  return {...batch,task:clean(record.task),mode:clean(record.mode),kind:record.kind==='live'?'live':'manual'}
}
const stats=g=>[g.sources.length,new Set(g.sources.map(s=>sourceHostKey(s.url))).size,independent(g).length]
export function readRows(raw,demo=false){
  const rows=[]
  for(const [i,line] of raw.split(/\r?\n/).entries()){
    if(!line.trim()||/^\s*(?:```|[| :\-]+$)/.test(line))continue
    const fields=splitRow(line)
    if(/^(公司名稱|公司|company)$/i.test(fields[0])&&!fields[2]?.includes('://'))continue
    const [name,country,site,role,claim,url,date,gap,ask]=fields
    if(fields.length!==9||fields.some(v=>!v||v.length>500)||!key(name)||!web(site,demo)||!web(url,demo)||rows.length>=100)throw Error(String(i+1))
    rows.push({name,country,site:web(site,demo),role,claim,url:web(url,demo),date,gap,ask})
  }
  if(!rows.length)throw Error('1')
  return rows
}
export function groupRows(rows,known=''){
  const {names,domains}=knownIndex(known)
  const groups=new Map(),byName=new Map(),hits=[]
  for(const r of rows)if(names.has(key(r.name)))byName.set(sourceHostKey(r.site),names.get(key(r.name)))
  let duplicates=0, skipped=0
  for(const r of rows){
    const id=host(r.site)
    const root=sourceHostKey(r.site)
    const match=names.get(key(r.name))||domains.get(root)||byName.get(root)
    if(match){
      hits.push({name:r.name,match,reason:names.has(key(r.name))?'name':domains.has(root)?'domain':'alias'})
      skipped++;continue
    }
    if(!groups.has(id))groups.set(id,{...r,sources:[],aliases:new Set(),checks:new Set(),star:false,note:''})
    else duplicates++
    const g=groups.get(id)
    g.aliases.add(r.name)
    if(!g.sources.some(s=>s.url===r.url&&s.claim===r.claim))g.sources.push({...r,checked:false})
  }
  const list=[...groups.values()]
  for(const g of list)g.ambiguous=g.aliases.size>1||list.some(h=>h!==g&&(key(h.name)===key(g.name)||sourceHostKey(h.site)===sourceHostKey(g.site)))
  return {list,skipped,duplicates,hits}
}
const cell=s=>'"'+(/^[\s\uFEFF]*[=+@-]/.test(s)?"'":"")+String(s).replaceAll('"','""')+'"'
export const toCsv=rows=>'\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el}
const $=id=>document.getElementById(id)
const link=url=>{const a=node('a',url);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
let state
export function openResearch({zh,product,country,live,trial,directorDemo,uk,jp,executive=false,resume=false}){
  const t=(cn,en)=>zh?cn:en
  const task=[product,country,trial].filter(Boolean).join('  /  ')
  const prior=state
  if(directorDemo)state=null
  if(!state)state={raw:'',known:''}
  const d=node('dialog');d.id='research';d.setAttribute('aria-labelledby','rd-title')
  document.body.append(d)
  d.onclose=()=>{if(directorDemo)state=prior;d.remove()}
  d.innerHTML=`<div class="rd-head"><div><small>TRADE RADAR　 /　 3.3</small><h2 id="rd-title">${t('買家研究室','Buyer research')}</h2></div><button id="rd-close">${t('返回搜尋','Back to search')} ×</button></div>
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
  $('rd-task').textContent=task+' · '+t('貼回與檢視不呼叫模型。可選擇保存研究或匯出。','Local review only. Save or export before reloading.')
  $('rd-raw').value=state.raw;$('rd-known').value=state.known
  $('rd-raw').oninput=e=>{state.raw=e.target.value;state.demo=false}
  $('rd-known').oninput=e=>{state.known=e.target.value}
  const guard=()=>!state.list?.length||confirm(t('取代現有研究與核對紀錄？請先匯出。','Replace existing reviews? Export first.'))
  $('rd-clear').onclick=()=>{if(confirm(t('清除這個分頁的研究和排除名單？','Clear research and exclusion list?'))){state=null;d.close()}}
  const tools=node('div',null,'rd-tools')
  const archive=node('details'),summary=node('summary',t('研究歷史 · 僅限這台裝置','Research history · This device'))
  archive.append(summary,tools)
  $('rd-in').before(archive)
  const message=node('p');message.setAttribute('role','status');tools.after(message)
  const button=(label,fn)=>{const b=node('button',label);b.onclick=()=>{try{fn()}catch{message.textContent=t('無法讀寫，請檢查本機儲存或匯出 CSV。','Storage unavailable or invalid. Export CSV instead.')}};tools.append(b);return b}
  const refreshHistory=()=>{
    $('rd-save-now')?.remove()
    tools.replaceChildren()
    let list
    try{list=history()}catch{message.textContent=t('本機儲存不可用','Storage unavailable');return}
    const save=button(t('保存目前名單','Save list'),()=>{
      if(!confirm(t('保存公司、證據、筆記與核對狀態到這個瀏覽器，直到手動刪除。不保存排除表。共用電腦請勿使用。','Save leads, evidence and notes in this browser until deleted? Exclusion lists are omitted. Avoid shared devices.')))return
      const next=[snapshot(state),...history()]
      localStorage.setItem(archiveKey,JSON.stringify(next))
      window.dispatchEvent(new Event('radar-history'));refreshHistory();message.textContent=t('已保存。下次從首頁「繼續研究」開啟。','Saved. Choose Continue research on your next visit.')
    })
    archive.before(save)
    save.after(message)
    save.id='rd-save-now'
    save.setAttribute('aria-describedby','rd-save-info')
    message.id='rd-save-info'
    save.hidden=save.disabled=!state.list?.length||state.kind==='demo'
    message.textContent=t('僅手動保存，示範不可存。清除本頁不會刪除歷史。','Opt-in only. Demo cannot be saved. Clearing the workspace keeps saved lists.')
    list.forEach((r,i)=>{
      const row=node('div',null,'rd-history')
      row.append(node('strong',new Date(r.time).toLocaleDateString()+' · '+r.task+' ('+r.entries.length+')'))
      const btn=(label,fn)=>row.append(button(label,fn))
      btn(t('載入','Load'),()=>{
        if(!guard())return
        Object.assign(state,restore(r),{dna:null,training:false})
        state.raw=$('rd-raw').value=''
        $('rd-in').open=false;archive.open=false;show(state.list[0])
      })
      btn(t('加入排除表','Exclude these domains'),()=>{
        const sites=restore(r).list.map(g=>host(g.site))
        $('rd-known').value=[...new Set([...state.known.split('\n'),...sites])].filter(Boolean).join('\n')
        $('rd-known').oninput({target:$('rd-known')});$('rd-in').open=true
      })
      btn(t('刪除','Delete'),()=>{
        if(!confirm(t('刪除這份本機紀錄？','Delete this local copy?')))return
        const current=history()
        localStorage.setItem(archiveKey,JSON.stringify(current.filter(x=>x.time!==r.time)));window.dispatchEvent(new Event('radar-history'));refreshHistory()
      })
      tools.append(row)
    })
  }
  const preview=node('p');preview.setAttribute('aria-live','polite')
  $('rd-known').parentElement.after(preview)
  function check(){
    const {names,domains,invalid}=knownIndex(state.known)
    let text=t('有效排除條件 ','Valid exclusions ')+(names.size+domains.size)
    if(invalid.length)text+=t(' · 異常行 ',' · Invalid lines ')+invalid.join(', ')
    if(state.raw.trim())try{
      const rows=readRows(state.raw)
      text+=t(' · 有效證據列 ',' · Evidence rows ')+rows.length
    }catch(e){text+=t(' · 請修正名單行 ',' · Check row ')+e.message}
    preview.textContent=text
  }
  for(const id of ['rd-raw','rd-known']){
    const field=$(id),input=node('input')
    input.type='file';input.accept=id==='rd-raw'?'.txt,.csv,.tsv':'.txt'
    input.setAttribute('aria-label',id==='rd-raw'?t('讀取九欄 TXT 或 CSV','Read nine-column TXT or CSV'):t('讀取排除 TXT','Read exclusion TXT'))
    field.parentElement.before(input)
    const update=field.oninput
    field.oninput=e=>{update(e);check()}
    input.onchange=async()=>{
      const file=input.files[0];if(!file)return
      input.value=''
      try{
        if(file.size>400000)throw Error()
        const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
        if(raw.length>100000)throw Error()
        if(field.value&&!confirm(t('取代此欄內容？','Replace this field?')))return
        field.value=raw;field.oninput({target:field})
      }catch{$('rd-error').textContent=t('請使用十萬字以內 UTF-8 純文字檔。','Use a UTF-8 file under 100,000 characters.')}
    }
  }
  check();refreshHistory()
  const labels=t(['產品與用途','通路角色','採購權','新供應商准入','採購意願'],['Product fit','Channel role','Buying authority','Vendor approval','Buying intent'])
  const challenges=[
    t('英寸或材質不同仍可研究通路。先核對成品、用途與品類。','A size mismatch need not rule out a channel. Check product type and use.'),
    t('上架可能只是轉售。誰負責採購與補貨？','A listing may be resale. Who buys and replenishes stock?'),
    t('誰能下單？指定材料的人未必掌握採購權。','Who places orders? Specifiers may not buy.'),
    t('誰批准新工廠？先確認准入文件再寄樣。','Who approves new factories? Check requirements before sampling.'),
    t('沒有詢盤或採購需求證據，意願仍待核。','Without a buying signal, intent remains unknown.')]
  const unknown=t('待核','Unknown'), checked=t('人工核對','Reviewed')
  const decision=g=>t(['待研究','優先追問','補證據','暫緩'],['Unreviewed','Ask first','Research','Hold'])[g.priority||0]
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
    const table=[[t('來源模式','Mode'),t('任務','Brief'),'Company','Website','Country','Role (claim)','Claim','Source','Date','Source reviewed','Star',...labels,'Gap','Question','Review note','Challenge','Independent (manual)','Manager decision','Source type','Publisher']]
    for(const g of state.list)for(const s of g.sources)table.push([state.mode,state.task,s.name,s.site,s.country,s.role,s.claim,s.url,s.date,s.checked,g.star,...status(g),s.gap,s.ask,g.note,challenge(g),independent(g).includes(s),decision(g),origins(t)[origin(s)],['maker','external'].includes(origin(s))?s.owner||'':''])
    const a=node('a');a.href=URL.createObjectURL(new Blob([toCsv(table)],{type:'text/csv;charset=utf-8'}));a.download='TradeRadar-'+state.kind+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  function print(g){
    $('companyReport')?.remove();const report=node('article');report.id='companyReport';report.className='buyer-print'
    report.append(node('p','TRADE RADAR   /   '+state.mode+'   ·   '+state.task),node('h1',g.name),node('p',t('主管判斷 · ','Decision · ')+decision(g)),node('p',[g.site,g.country,g.role].join(' · ')),node('h3',t('01　核對進度','01　Review status')),node('p',labels.map((l,i)=>l+' — '+status(g)[i]).join(' | ')))
    report.append(node('h3',t('02　來源與主張','02　Source claims')),node('p',t('證據列 / 主域 / 人工獨立佐證　','Claims / domains / independent　')+stats(g).join(' / ')))
    for(const s of g.sources)report.append(node('p',(s.checked?checked:unknown)+' · '+s.date+' · '+s.claim),state.kind==='demo'?node('small',s.url):link(s.url))
    report.append(node('h3','03　Challenge This Lead'),node('p',objection(g)),node('p',challenge(g)),node('p',g.gap),node('h3',t('04　下一問與人工筆記','04　First question and notes')),node('p',g.ask),node('p',g.note||t('尚未填寫核對筆記。','No review notes yet.')),node('small',t('內部研究 · 非採購確認。','Internal review · No confirmed order.')))
    document.body.append(report)
    window.addEventListener('afterprint',()=>report.remove(),{once:true})
    window.print()
  }
  const directorHost=node('div',null,'dr-host')
  d.append(directorHost)
  directorHost.hidden=true
  const wrap=d.querySelector('.rd-wrap')
  function toggle(active,view=0){
    wrap.hidden=active
    directorHost.hidden=!active
    d.scrollTop=0
    $('rd-title').textContent=active?t('我的選客規則','My selection rules'):t('買家研究室','Buyer research')
    if(active)director(directorHost,state,zh,g=>{toggle(false);show(g);$('rd-card').scrollIntoView({block:'start'})},()=>toggle(false),view)
    else d.classList.remove('executive-open')
  }
  function show(g){
    state.selected=g;refreshHistory();check()
    const box=$('rd-body')
    if(resume)$('rd-task').textContent=t('本機名單 · 公司設定與選客規則需另行載入。','Local list · Load company terms and selection rules separately.')
    box.innerHTML=`<div class="rd-tools"><h3></h3><button id="rd-overview">${t("總監戰情室","Overview")} ↗</button><button id="rd-director">${t("我的選客規則","My rules")} ↗</button><button id="rd-csv">${t('匯出全部 CSV','Export all CSV')}</button></div><p id="rd-count"></p><div class="rd-grid"><div id="rd-list"></div><div id="rd-card"></div></div>`
    box.querySelector('h3').textContent=state.mode+'  ·  '+state.task
    $('rd-count').textContent=t('待查企業','Candidates')+' '+state.list.length+'　 /　'+t('同站合併','Rows grouped')+' '+state.duplicates+'　 /　'+t('已排除','Excluded rows')+' '+state.skipped+'　 /　'+t('收藏','Saved')+' '+state.list.filter(r=>r.star).length
    if(state.hits.length){
      const why=node('details')
      why.id='rd-hits'
      why.append(node('summary',t('查看排除原因','Inspect exclusions')+' · '+state.hits.length))
      for(const h of state.hits)why.append(node('p',h.name+' · '+({name:t('名稱','Name'),domain:t('主域','Domain'),alias:t('同域別名','Alias domain')})[h.reason]+' → '+h.match))
      $('rd-count').after(why)
    }
    $('rd-overview').disabled=!g;$('rd-overview').onclick=()=>toggle(true,4)
    $('rd-director').disabled=!g;$('rd-director').onclick=()=>toggle(true)
    $('rd-csv').disabled=!g;$('rd-csv').onclick=csv
    if(!g){$('rd-card').textContent=t('沒有可審查的企業，請檢查排除清單。','No leads left. Check exclusions.');return}
    for(const r of state.list){
      const b=node('button',(r.star?'★ ':'')+r.name)
      if(r.priority)b.append(node('small',t(['','優先追問','補證據','暫緩'],['','Ask first','Research','Hold'])[r.priority],'rd-badge'))
      b.append(node('small',r.role+' · '+stats(r)[0]+t(' 條線索',' clues')))
      b.setAttribute('aria-pressed',String(r===g));b.onclick=()=>{show(r);$('rd-list').querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});$('rd-card').scrollIntoView({block:'start'})}
      $('rd-list').append(b)
    }
    const card=$('rd-card')
    card.innerHTML=`<div class="rd-tools"><h2></h2><button id="rd-star"></button><button id="rd-pdf">${t('列印 / PDF','Print / PDF')}</button></div>
      <p id="rd-role"></p><div id="rd-source"></div><div id="rd-challenge"><small>CHALLENGE THIS LEAD</small><h3></h3><div></div><p></p></div>
      <label>${t('人工核對筆記 · 列出支持各項判斷的來源與理由','Review notes · cite a source and reason for each decision')}<textarea id="rd-note" rows="2" maxlength="700"></textarea></label>
      <div id="rd-checks"></div><p id="rd-gap"></p>`
    card.querySelector('h2').textContent=g.name
    $('rd-role').textContent=g.country+' · '+g.role+' · '+t('來自匯入資料，待核','Imported claim')
    const metrics=node('div',null,'rd-metrics')
    const gap=node('div',t('待查缺口 · ','Open question · ')+g.gap,'rd-alert')
    const count=()=>{
      metrics.replaceChildren(...stats(g).map((v,i)=>node('b',v+' '+t(['證據列','來源主域','人工獨立佐證'],['claims','domains','independent'])[i])))
    }
    count()
    $('rd-source').before(metrics,gap,$('rd-challenge'))
    const steps=node('div',null,'rd-tools rd-priority')
    const priority=node('select')
    const stages=t(['待研究','優先追問','補證據','暫緩'],['Unreviewed','Ask first','Research','Hold'])
    priority.setAttribute('aria-label',t('主管判斷','Manager review'))
    stages.forEach((name,i)=>priority.add(new Option(name,i)))
    priority.value=g.priority||0
    priority.onchange=()=>{g.priority=Number(priority.value);show(g)}
    const copy=node('button',t('複製第一問','Copy question'))
    copy.onclick=async()=>{
      try{await navigator.clipboard.writeText(g.ask);copy.textContent=t('已複製','Copied')}
      catch{const range=document.createRange();range.selectNodeContents($('rd-challenge').querySelector('p'));window.getSelection().removeAllRanges();window.getSelection().addRange(range);copy.textContent=t('請手動複製','Copy manually')}
    }
    steps.append(node('b',t('主管判斷','Decision')),priority,copy)
    $('rd-challenge').append(steps)
    $('rd-source').before(node('h3',t('逐條查核','Check sources'),'rd-evidence-h'))
    if(state.kind!=='demo')$('rd-role').append(' · ',link(g.site))
    $('rd-star').textContent=g.star?t('★ 已收藏','★ Saved'):t('☆ 收藏','☆ Save')
    $('rd-star').onclick=()=>{g.star=!g.star;show(g)}
    $('rd-pdf').onclick=()=>print(g)
    $('rd-challenge').querySelector('h3').textContent=objection(g)
    const refresh=()=>{$('rd-challenge').querySelector('div').textContent=challenge(g)}
    $('rd-challenge').querySelector('p').textContent=t('建議第一問 · ','First question · ')+g.ask
    $('rd-gap').textContent=t('來源網域僅供初篩。確認非轉載或同一上游後才標記獨立，每個主域最多計一次。','Check common ownership and syndication first. Count each root domain at most once.')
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
    const warnings=risks(g,t)
    if(warnings.length)$('rd-source').append(node('p',t('文字線索，待核對 · ','Text flags to verify · ')+warnings.join(' / '),'risk33'))
    $('rd-source').append(node('small',t('同一企業與關聯網站合計最多一份。原廠或第三方請填實際發布機構；轉載與歸屬不明不計。','Count a corporate group once. Identify the original publisher for external sources. Reprints and unknown owners do not count.')))
    const sync=[]
    for(const s of g.sources){
      const item=node('section',null,'proof33'),select=node('select'),publisher=node('textarea')
      const fixed=sourceHostKey(s.site)===sourceHostKey(s.url)
      for(const [key,value] of Object.entries(origins(t)))select.add(new Option(value,key))
      select.value=origin(s);select.disabled=fixed
      select.setAttribute('aria-label',t('來源歸屬','Source ownership'))
      publisher.rows=1;publisher.maxLength=90;publisher.value=s.owner||''
      publisher.placeholder=t('原始發布機構（必填）','Original publisher (required)')
      publisher.setAttribute('aria-label',publisher.placeholder)
      const l=node('label'),c=node('input');c.type='checkbox';c.checked=s.checked
      const il=node('label'),ic=node('input'),hint=node('small')
      ic.type='checkbox'
      il.append(ic,t('人工確認獨立來源','Manually confirmed independent'))
      l.append(c,t('已人工核對此頁與主張','I reviewed the page against this claim'))
      sync.push(()=>{
        publisher.hidden=!['maker','external'].includes(origin(s))
        const duplicate=independent(g).some(v=>v!==s&&(owner(v)===owner(s)||sourceHostKey(v.url)===sourceHostKey(s.url)))
        ic.disabled=!s.checked||!owner(s)||duplicate
        if(ic.disabled)s.independent=false
        ic.checked=!!s.independent
        hint.textContent=duplicate?t('同一發布者或主域已計入。','Publisher or site already counted.'):!owner(s)?t('尚不可計入獨立佐證。','Not eligible for independent evidence.'):''
      })
      function update(){
        s.checked=c.checked;s.origin=select.value;s.owner=['maker','external'].includes(s.origin)?publisher.value.trim():''
        s.independent=false;g.checks.clear();checks();sync.forEach(fn=>fn());count()
      }
      ic.onchange=()=>{s.independent=ic.checked;sync.forEach(fn=>fn());count()}
      select.onchange=publisher.oninput=c.onchange=update
      item.append(node('p',host(s.url)+' · '+s.date+'  /  '+s.claim),state.kind==='demo'?node('small',s.url):link(s.url),select,publisher,l,il,hint)
      $('rd-source').append(item)
    }
    sync.forEach(fn=>fn());count()
    $('rd-note').value=g.note
    $('rd-note').oninput=e=>{g.note=e.target.value;g.checks.clear();checks()}
    checks()
  }
  function load(rows,kind,brief){
    if(!guard())return
    Object.assign(state,{dna:null,training:false},groupRows(rows,kind==='demo'?'':state.known),{kind,task:brief,mode:kind==='demo'?t('合成示範','Synthetic demo'):kind==='live'?'Gemini · '+unknown:t('貼回 · 待核','Pasted · Unverified')})
    $('rd-error').textContent=''
    $('rd-in').open=false
    show(state.list[0])
  }
  $('rd-load').onclick=()=>{
    if(knownIndex(state.known).invalid.length){$('rd-error').textContent=t('先修正排除表異常行。','Fix invalid exclusions first.');return}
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
  if(resume){
    archive.open=true
    const latest=tools.querySelector('.rd-history button')
    if(latest)latest.click()
    else message.textContent=t('沒有已保存的名單。','No saved lists.')
  }
  if(directorDemo){
    $('rd-close').textContent=t('關閉示範 ×','Close demo ×')
    if(jp){
      const rows=jp.routes.map(r=>{
        const site='https://'+r.company.toLowerCase().replaceAll(' ','')+'.example/'
        return {name:r.company,country:'Japan',site,url:site+'catalogue',role:r.title[zh?1:0],
          claim:r.observation[zh?1:0],date:unknown,ask:r.next[zh?1:0],
          gap:t('單批上限與混色是假設。採購權、每色底量及補貨交期待核。','Lot limits and colour mix are assumptions. Check authority, per-colour minimum and replenishment.')}
      })
      load(rows,'demo',task)
      state.training=true
      state.trainingProduct=product
      state.trainingTerms={moq:jp.moq,mix:jp.mixed?'yes':'no',perColour:'',days:''}
      state.list.forEach((g,i)=>{
        const route=jp.routes[i]
        g.trial={volume:route.qty,colours:route.mixed?2:1}
        g.note=t('試算以單批上限為例，非訂單。','Trial at the assumed lot limit. No order confirmed.')+' '+route.use[zh?1:0]
      })
      toggle(true,executive?4:0)
      return
    }
    const rows=uk?[0,2,1].map((idx,i)=>({
      name:uk.names[idx],country:uk.country[0],role:i===1?t('進口商','Importer'):t('經銷商','Distributor'),
      site:'https://'+uk.names[idx].toLowerCase().replaceAll(' ','')+'.example/',
      url:'https://'+uk.names[idx].toLowerCase().replaceAll(' ','')+'.example/'+(idx===0?'catalogue':'fair'),
      claim:uk.notes[idx][zh?1:0],date:unknown,
      gap:t('整傘採購權、每色底量和新廠准入待核。','Confirm sourcing authority, minimum per colour and new vendor approval.'),
      ask:[t('背包和雨傘由同一個採購團隊批樣嗎？','Does one team approve both bags and umbrellas?'),uk.entry[zh?1:0],t('除了替現貨加印，也直接向新工廠採購整傘嗎？','Do you also buy finished umbrellas from new factories?')][i]
    })):[
      ['Harbour Pet',t('進口經銷','Importer'),t('型錄有海外品牌折疊碗，材質為 TPE。','Catalogue lists an imported folding bowl made of TPE.')],
      ['Maple Trail',t('連鎖零售','Retail chain'),t('公開募集犬貓食器提案，供應商資格待核。','Invites pet tableware proposals. Supplier eligibility unknown.')],
      ['Studio Paw',t('品牌 OEM','OEM brand'),t('銷售海外製造的矽膠碗，未確認新廠准入。','Sells silicone bowls made abroad. New suppliers unconfirmed.')]
    ].map(([name,role,claim],i)=>({name,role,claim,country:'Japan',site:'https://demo'+i+'.example/',url:'https://demo'+i+'.example/shop',date:unknown,gap:t('首單量、每色門檻及補貨週期待確認。','Check trial size, minimum per colour and replenishment.'),ask:t('誰能批准新供應商與新品上架？','Who approves new vendors and listings?')}))
    load(rows,'demo',task)
    state.training=true
    if(uk)state.trainingProduct=product
    state.list.forEach((g,i)=>{g.trial=[{volume:300,colours:3,days:40},{volume:100,colours:2,days:35},{volume:200,colours:2,days:21}][i]})
    if(executive){
      state.list[1].priority=1
      state.list[1].note=uk?t('示範判斷：先向海外採購窗口確認新廠准入與批樣條件。','Sample decision: ask the sourcing desk about factory onboarding and sample approval.'):t('示範判斷：先查小批量零售試點，確認是否接受混色。','Sample decision: check a small retail trial and mixed colours first.')
    }
    toggle(true,executive?4:0)
  }
  if(live){
    const rows=live.filter(g=>g.identified==='Y'||g.identified==='PARTIAL').filter(g=>web(g.website,false)).flatMap(g=>g.sourceUrls.filter(url=>web(url,false)).map(url=>({name:g.company,country:g.country,site:g.website,role:g.channelType,claim:t('模型摘要，請核對此頁是否支持：','Model summary, check attribution: ')+g.evidence,url,date:unknown,gap:g.unknowns,ask:g.firstQuestion})))
    if(rows.length)load(rows,'live',task)
    else{$('rd-in').open=true;$('rd-error').textContent=t('沒有附有效官網的可審查候選。','No reviewable candidates with valid websites.')}
  }
}
