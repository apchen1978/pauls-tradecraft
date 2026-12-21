import {meetingContext} from './executive.js'
import {decisionLabel,actionQueue,selectSources,evidenceLabel} from './judgement.js'
const routes={channel:/經銷|代理|進口|批發|distribut|import|wholesale/i,shelf:/上架|零售|連鎖|retail|chain/i,brand:/代工|品牌|OEM|brand/i,project:/工程|專案|project|contractor/i}
const gates={open:/先看通路|先查通路|role first|role clues/i,review:/核過一頁|核對一頁|一頁原文|one reviewed|one source/i,two:/兩份獨立|兩個獨立|雙來源|(?:2|two) independent/i}
export function propose(raw,base){
  const s=raw.trim()
  if(!s||s.length>600)return null
  if(s.startsWith('{')){
    let r
    try{r=JSON.parse(s)}catch{return null}
    if(!Object.hasOwn(routes,r.route)||!Object.hasOwn(gates,r.gate)||typeof r.veto!=='string'||r.veto.length>100||Object.keys(r).length!==3)return null
    return {route:r.route,gate:r.gate,veto:r.veto.trim()}
  }
  const parts=s.split(/[。；;\n]|[,，]\s*(?=暫緩|排除|先不找|exclude|hold|avoid)/i).map(v=>v.trim()).filter(Boolean)
  const veto=[],positive=[]
  for(const part of parts){
    const m=part.match(/^(?:暫緩|排除|先不找|exclude|hold|avoid)[:：\s]*(.+)$/i)
    if(m)veto.push(m[1])
    else positive.push(part)
  }
  const rule={...base},seen=new Set()
  if(veto.length)rule.veto=veto.join(',').replaceAll('、',',')
  if(rule.veto.length>100)return null
  for(const part of positive){
    if(/不|別|不要|除外|禁止|\d{2}|\b(no|not|except|avoid|unless)\b/i.test(part))return null
    let found=false
    for(const [id,patterns] of Object.entries({route:routes,gate:gates})){
      const keys=Object.keys(patterns).filter(k=>patterns[k].test(part))
      if(keys.length>1)return null
      if(keys.length){if(seen.has(id)&&rule[id]!==keys[0])return null;rule[id]=keys[0];seen.add(id);found=true}
    }
    if(!found)return null
  }
  return parts.length?rule:null
}
const el=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text||'';n.className=cls||'';return n}
function button(parent,text,fn,cls){
  const b=el('button',text,cls);b.onclick=fn;parent.append(b);return b
}
function field(parent,label,text){
  const l=el('label',label),area=el('textarea')
  area.value=text;area.rows=2;area.maxLength=600;l.append(area);parent.append(l);return area
}
export function builder(box,{t,rule,apply,routes,gates,rows,rank}){
  box.append(el('small','01　 /　 BUILD MY RADAR'),el('h2',t('把選客原則寫成一句話','Describe your ideal first lead')))
  const example=t('我想先找零售連鎖，暫緩代印、安裝','Prioritise retail chains, hold printing, installation')
  const input=field(box,t('輸入自己的原則，或試用下方範例。','Type your policy or try the example.'),example)
  const bar=el('div',null,'rd-tools'),card=el('div',null,'nx-proposal')
  box.append(bar,card)
  const describe=r=>[routes[r.route],gates[r.gate],t('暫緩詞','Hold')+' · '+(r.veto||'—')].join('　/　')
  function preview(){
    card.replaceChildren()
    const tentative=propose(input.value,rule)
    if(!tentative){
      card.append(el('p',t('無法安全判讀。請分句指定一種通路、證據條件和暫緩詞。現有規則未改。','Unclear policy. Specify one route, evidence requirement and hold terms. Rules unchanged.')))
      return
    }
    const next=rank(tentative)
    const first=list=>list.find(r=>r.rank===0)?.g.name||t('待補證','Hold')
    card.append(el('small',t('變更預覽 · 尚未套用','PREVIEW · NOT APPLIED')),
      el('p',describe(rule)),el('h3','→ '+describe(tentative)),
      el('h2',first(rows)+' → '+first(next)),el('p',t('優先研究','Priority')+' '+rows.filter(r=>!r.rank).length+' → '+next.filter(r=>!r.rank).length+' / '+rows.length),
      el('p',t('只調研究順序。沒有顯示的條件不會執行。','Only the displayed routing rules apply. No purchasing decision changes.')))
    button(card,t('確認套用 · 看順位','Apply & compare'),()=>apply(tentative),'nx-gold')
  }
  button(bar,t('預覽改動','Preview changes'),preview,'nx-gold')
  button(bar,t('試試雙來源','Try two sources'),()=>{input.value=t('先找品牌代工；至少兩份獨立佐證','Prioritise OEM; two independent sources');preview()})
  const ext=el('details')
  ext.append(el('summary',t('用自己的 AI 整理更複雜的原則','Use your AI for more complex wording')))
  const prompt=field(ext,t('先移除機密，複製到慣用 AI。把回覆的 JSON 貼回上方原則欄預覽。','Remove confidential text. Copy to AI, then paste the JSON above for review.'),'')
  prompt.readOnly=true;prompt.rows=5
  function sync(){
    prompt.value=t('翻成選客規則，無法表達的內容請回覆 NEEDS_REVIEW。只回 JSON，未提及的欄位沿用現值。','Translate into research rules. Return NEEDS_REVIEW if unsupported. JSON only. Preserve unspecified values.')+'\nroute: channel (import), shelf (retail), brand (OEM), project (contract). gate: open (role), review (one checked page), two (two independent sources). veto: comma-separated terms, max 100 characters.\n'+JSON.stringify(rule)+'\n'+input.value
  }
  input.oninput=()=>{card.replaceChildren();sync()}
  const copy=button(ext,t('複製指令','Copy prompt'),async()=>{try{await navigator.clipboard.writeText(prompt.value);copy.textContent=t('已複製，未送出','Copied locally')}catch{prompt.select()}})
  sync();box.append(ext,el('p',t('本機用關鍵字草擬，支援通路、證據門檻與暫緩詞。套用後可復原。','Local keyword draft for route, evidence and hold terms. You can undo changes.')))
  preview()
}
export function intelligence(box,{t,rows,inspect,ask,rule,why,state}){
  box.append(el('small','02　 /　 BUYER INTELLIGENCE'))
  const picker=el('select');picker.setAttribute('aria-label',t('企業','Company'))
  rows.forEach((r,i)=>picker.add(new Option(r.g.name,i)))
  const body=el('div')
  box.append(picker,body)
  picker.onchange=()=>{
    const r=rows[Number(picker.value)],g=r.g
    const split=el('div',null,'nx-split'),left=el('div'),right=el('div')
    body.replaceChildren(el('h2',g.name),el('p',g.country+'　/　'+g.role+'　/　'+why[r.reason]+'　/　'+decisionLabel(g,t)),split)
    split.append(left,right)
    left.append(el('h3',t('產品線與通路線索','Product & channel clues')))
    g.sources.forEach((s,i)=>{
      const line=el('div',null,'nx-source')
      line.append(el('small',(i+1)+'　'+new URL(s.url).hostname+' · '+s.date+' · '+(s.checked?t('已查閱','Reviewed'):t('待核','Unreviewed'))),el('p',s.claim))
      if(!new URL(s.url).hostname.endsWith('.example')){
        const a=el('a',t('打開原頁 ↗','Open source ↗'));a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';line.append(a)
      }
      left.append(line)
    })
    right.append(el('h3',t('進入這家公司的路徑','Route into this account')),el('p',selectSources(g,rule)[0].ask||ask[rule.route]),
      el('h3',t('可能卡住的地方','Barriers to entry')))
    for(const gap of new Set(g.sources.map(s=>s.gap)))right.append(el('p',gap))
    right.append(el('h3',t('替代供應商與競爭','Competition')),
      el('p',t('既有供應合約待查。先確認是自採、代理補貨或只負責選品。','Current contracts unknown. Check direct sourcing, agency replenishment or specification only.')),
      el('h3',t('主管筆記','Manager notes')),el('p',g.note||t('尚未填寫。採購意願未確認。','None. Buying intent unconfirmed.')))
    button(right,t('核對證據與補筆記','Review evidence & add notes'),()=>inspect(g),'nx-gold')
    const proof=el('div',null,'nx-proof')
    t(['產品','通路','採購權','新廠准入','採購意願'],['Fit','Channel','Authority','Onboarding','Intent']).forEach((a,i)=>proof.append(el('span',a+' · '+(g.checks.has(i)?t('已核對','Reviewed'):t('待核','Unknown')))))
    body.insertBefore(proof,split)
    if(state.kind!=='demo'){
      const ext=el('details')
      ext.append(el('summary',t('交給外部 AI 深查這家公司','Prepare a deeper AI review')))
      const brief=field(ext,t('核對公開名稱和網址，複製到可連網的 AI。回填前先保存原本名單。','Check names and links before copying to a web-enabled AI. Save the current batch before importing results.'),
        [g.name,g.site,...new Set(g.sources.map(s=>s.url)),ask[rule.route],
          t('只查公開資料。核對法人、產品型號、品牌與競品、通路、實際下單者及新廠審批。分開事實、推測及未知，列出反證。不收集個資或臆測意願。','Verify identity, SKUs, competing brands, channels, ordering and vendor authority. Separate facts, inferences and unknowns. Seek counterevidence. No private data or presumed intent.'),
          t('回傳九欄，無表頭，每項證據一行：公司 | 市場 | HTTPS 官網 | 角色 | 線索 | HTTPS 原頁 | 日期或未知 | 缺口 | 英文第一問','Return nine fields per claim, no header: Company | Market | HTTPS website | Role | Claim | HTTPS source | Date or unknown | Gap | First question')].join('\n'))
      brief.readOnly=true;brief.rows=7
      const copy=button(ext,t('複製深查指令','Copy research prompt'),async()=>{
        try{await navigator.clipboard.writeText(brief.value);copy.textContent=t('已複製，未送出','Copied locally')}catch{brief.select()}
      })
      body.append(ext)
    }
  }
  picker.onchange()
}
export function brief(box,{t,rows,state,rule,routes,gates,why,ask}){
  const paper=el('div',null,'nx-paper')
  const top=rows.filter(r=>r.rank===0)
  const queue=actionQueue(rows)
  const choice=queue.filter(r=>r.g.priority===1||(!r.g.priority&&!r.rank)).slice(0,3)
  const assigned=queue.filter(r=>r.g.priority)
  paper.append(el('small','03　 /　 MANAGEMENT BRIEF'),el('h2',t('市場開發會議摘要','Market development brief')),
    el('p',new Date().toLocaleDateString('sv-SE')+'　/　'+state.mode+'　/　'+state.task),
    el('h3',routes[rule.route]+' · '+gates[rule.gate]+'　|　'+top.length+' / '+rows.length),
    el('p',t('暫緩詞','Hold terms')+' · '+(rule.veto||'—')),
    el('p',t('先列主管指定追問，再列通過規則者，最多三張詳卡。未核准寄樣或報價。','Manager priorities first, then eligible leads. Up to three detailed cards. No samples or quotes authorised.')))
  for(const line of meetingContext(state,rows,t))if(line)paper.append(el('p','Company DNA · '+line,'nx-decision'))
  for(const r of assigned)paper.append(el('p',decisionLabel(r.g,t)+' · '+r.g.name+' / Radar #'+(rows.indexOf(r)+1)+' · '+why[r.reason],'nx-decision'))
  if(!top.length)paper.append(el('p',t('雷達無符合項目。指定追問不會放寬門檻。','No eligible radar matches. A follow-up does not waive the gate.')))
  for(const r of choice){
    const g=r.g,card=el('div',null,'nx-source')
    const sources=selectSources(g,rule)
    card.append(el('h3',g.name+'  /  '+decisionLabel(g,t)+' · '+why[r.reason]))
    for(const s of sources)card.append(el('p',evidenceLabel(s,t)+' · '+s.claim),el('small',s.url+' · '+s.date))
    card.append(el('p',t('待核 · ','Gap · ')+sources[0].gap),el('p',sources[0].ask))
    if(g.note)card.append(el('p',t('筆記 · ','Note · ')+g.note))
    paper.append(card)
  }
  const deferred=rows.filter(r=>r.rank!==0 && r.g.priority!==1)
  if(deferred.length){
    paper.append(el('h3',t('本輪暫不優先','Outside this round')+'  /  '+deferred.length))
    for(const reason of new Set(deferred.map(r=>r.reason))){
      const group=deferred.filter(r=>r.reason===reason)
      paper.append(el('p',why[reason]+' × '+group.length+'　·　'+group.slice(0,2).map(r=>r.g.name).join(' / ')+(group.length>2?' …':'')))
    }
  }
  paper.append(el('h3',t('會議要決定的事','Meeting decision')),el('p',ask[rule.route]))
  const owner=field(box,t('負責人與日期（僅本次報告）','Owner and date for this report'),'')
  const decision=field(box,t('會議決議與下次檢查條件','Decision and next review trigger'),'')
  const record=el('p');paper.append(record)
  owner.oninput=decision.oninput=()=>{record.textContent=owner.value+'　'+decision.value}
  button(box,t('列印 / 另存 PDF','Print / save PDF'),()=>{
    document.getElementById('companyReport')?.remove()
    const report=paper.cloneNode(true);report.id='companyReport';report.classList.add('buyer-print')
    document.body.append(report)
    window.addEventListener('afterprint',()=>report.remove(),{once:true})
    window.print()
  },'nx-gold')
  box.prepend(paper)
}
