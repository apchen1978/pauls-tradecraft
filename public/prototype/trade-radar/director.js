import {overview,dna} from './executive.js?v=11'
import {decisionLabel,actionQueue,selectSources,evidenceLabel} from './judgement.js?v=6'
import {builder,intelligence,brief} from './strategy.js?v=12'
// Local, reversible policy preview. Never writes to the source rows or the approval fields.
import {independent as confirmations,risks} from './provenance.js'

const patterns={
  channel:/import|distribut|wholesale|進口|經銷|批發|代理|通路商/i,
  shelf:/retail|chain|shop|零售|選物|連鎖/i,
  brand:/brand|oem|品牌|製造/i,
  project:/project|contractor|專案|工程/i,
}
const storage='traderadar.director.v1'
const defaults=()=>({route:'channel',gate:'open',veto:''})
// History belongs to this tab only. Deleting a saved preset never edits active rules.
const historyLimit=20
const undoStack=[]
let current=defaults(), previous=current

export function evaluateLead(g,rule){
  const independent=confirmations(g).length
  const reviewed=g.sources.some(s=>s.checked)
  const matched=patterns[rule.route].test(g.role)
  const veto=rule.veto.split(/[,，\n]/).map(v=>v.trim().toLowerCase()).filter(Boolean)
  const blocked=veto.find(word=>[g.role,...g.sources.map(s=>s.claim)].some(text=>text.toLowerCase().includes(word)))
  const reason=g.priority===3?'hold':g.ambiguous?'identity':blocked?'veto':
    !matched?'role':rule.gate==='two'&&independent<2?'two':
    rule.gate==='review'&&!reviewed?'review':'match'
  return {g,independent,matched,blocked,reason,rank:({match:0,review:1,two:1,role:2,identity:3,veto:4,hold:5})[reason]}
}
export const ordered=(rows,rule)=>rows.map(g=>evaluateLead(g,rule)).sort((a,b)=>a.rank-b.rank||b.independent-a.independent)
const node=(tag,text,cls)=>{const el=document.createElement(tag);el.textContent=text??'';if(cls)el.className=cls;return el}

export function director(host,state,zh,inspect,back,view=0){
  const t=(z,e)=>zh?z:e
  const routes={channel:t('先找進口經銷','Import partners'),shelf:t('先找零售上架','Retail listings'),brand:t('先找品牌代工','Brand OEM'),project:t('先找專案採購','Project sourcing')}
  const gates={open:t('先看通路線索','Role clues first'),review:t('至少核過一頁','One reviewed page'),two:t('人工獨立佐證 ≥ 2','Two independent sources')}
  const why={hold:t('主管已暫緩','On hold by manager'),identity:t('先釐清企業關係','Resolve identity'),veto:t('命中暫緩詞','Hold term'),role:t('非本輪優先通路','Outside target role'),review:t('尚未核對原頁','Check source first'),two:t('獨立佐證不足','Need more corroboration'),match:t('符合本輪研究規則','Matches research rules')}
  const ask={
    channel:t('你們直接向海外工廠下單，還是透過本地代理補貨？','Do you order from overseas factories or replenish through a local agent?'),
    shelf:t('誰批准新品上架？首批如何分店配貨？','Who approves new listings and allocates the trial across stores?'),
    brand:t('既有產品線是否接受新代工廠？由誰核准樣品？','Do you qualify alternative factories, and who signs off on samples?'),
    project:t('誰指定規格，誰負責簽採購單？','Who specifies the product and who signs the purchase order?')
  }
  const draw=(focus='')=>{
    const rule=current
    function commit({route,gate,veto},focusId=''){
      if(route!==current.route||gate!==current.gate||veto!==current.veto){
        undoStack.push(current)
        if(undoStack.length>historyLimit)undoStack.shift()
        previous=current
        current={route,gate,veto}
      }
      draw(focusId)
    }
    const rows=ordered(state.list,rule), old=ordered(state.list,previous)
    const first=rows.find(r=>r.rank===0), prior=old.find(r=>r.rank===0)
    const total=rows.filter(r=>r.rank===0).length
    host.replaceChildren()
    const mast=node('div',null,'dr-mast')
    mast.append(node('small',t('你的經驗，你的規則，你的雷達。','Your experience. Your rules. Your radar.')),node('h2',t('把你的選客經驗，交給下一位同事。','Give the next colleague your decision rules.')),node('p',state.mode+' · '+state.task))
    const controls=node('div',null,'dr-controls')
    function select(label,options,k){
      const box=node('label',label),menu=node('select')
      menu.id='dr-'+k
      for(const [id,text] of Object.entries(options))menu.add(new Option(text,id))
      menu.value=rule[k];menu.onchange=()=>change(k,menu.value,menu.id)
      box.append(menu);controls.append(box)
    }
    function change(k,v,id){commit({...rule,[k]:v},id)}
    select(t('01　我們想走的通路','01　Preferred route'),routes,'route')
    select(t('02　列入優先研究的條件','02　Evidence required'),gates,'gate')
    const field=node('label',t('03　角色或線索含以下詞就暫緩','03　Hold if role or claim contains'))
    const input=node('input')
    input.id='dr-veto';input.maxLength=100;input.placeholder=t('如：自印、代印（逗號分隔）','e.g. custom print, installation');input.value=rule.veto
    field.append(input);controls.append(field)
    const act=(el,text,fn)=>{const b=node('button',text);b.type='button';b.onclick=fn;el.append(b);return b}
    const apply=act(controls,t('套用暫緩詞','Apply terms'),()=>change('veto',input.value.trim(),'dr-veto'))
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)apply.click()}
    input.oninput=()=>{apply.textContent=t('套用修改','Apply edit')}
    const result=node('div',null,'dr-result')
    const assigned=actionQueue(rows).filter(r=>r.g.priority===1)
    result.setAttribute('aria-live','polite')
    result.append(node('small',t('雷達建議　/　只排研究順序','RADAR　/　RESEARCH ONLY')),
      node('h2',first?.g.name||t('先補證據，暫不推薦','No priority lead yet')),
      node('p',t('上一輪','Previous')+' · '+(prior?.g.name||'—')+'　→　'+(first?.g.name||'—')),
      node('p',routes[rule.route]+' · '+gates[rule.gate]+' · '+total+' / '+rows.length))
    if(first){
      if(risks(first.g,t).length)result.append(node('p','△ '+risks(first.g,t).join(' · ')))
      for(const source of selectSources(first.g,rule)){
        result.append(node('p',evidenceLabel(source,t)+' · '+source.claim+' · '+new URL(source.url).hostname))
      }
      result.append(node('strong',t('先問　','Ask　')+ask[rule.route]))
    }else result.append(node('p',t('先核對角色、原始主張與獨立性。不要為了湊名單自動放寬條件。','Verify the role, source and independence. The rules stay in force.')))
    const decisions=node('div',null,'dr-decisions')
    decisions.append(node('b',t('主管優先追問','Manager priorities')+' · '+assigned.length))
    for(const r of assigned){
      const gap=r.rank!==0?' · '+why[r.reason]:''
      act(decisions,r.g.name+'  /  Radar #'+(rows.indexOf(r)+1)+gap,()=>inspect(r.g))
    }
    if(!assigned.length)decisions.append(node('span',t('尚未指定，請在企業卡設定。','Set a priority on a company card.')))
    const list=node('div',null,'dr-list')
    rows.forEach((r,i)=>{
      const row=node('div',null,'dr-lead')
      const from=old.findIndex(x=>x.g===r.g)+1
      const summary=node('div')
      summary.append(node('b',r.g.name),node('small',decisionLabel(r.g,t)+' · '+r.g.role+' · '+r.independent+t(' 份人工獨立佐證',' independent sources')))
      if(risks(r.g,t).length)summary.append(node('small','△ '+risks(r.g,t).join(' · ')))
      row.append(node('span',from===i+1?String(i+1).padStart(2,'0'):from+' → '+(i+1)),summary,node('span',why[r.reason]+(r.reason==='veto'?' · '+r.blocked:'')))
      act(row,t('看依據','Inspect'),()=>inspect(r.g))
      list.append(row)
    })
    const foot=node('div',null,'rd-tools')
    const note=node('p',t('通路按匯入角色文字比對，同級先看人工獨立佐證數，再依原順序。未驗證採購意願。','Role matching uses imported labels. Ties use independent evidence counts, then original order. Buying intent remains unverified.'))
    note.setAttribute('role','status')
    const undo=act(foot,t('復原上一步','Undo'),()=>{
      if(!undoStack.length)return
      previous=current
      current=undoStack.pop()
      draw(undoStack.length?'dr-undo':'dr-reset')
    })
    undo.id='dr-undo'
    undo.disabled=!undoStack.length
    const remaining=node('span',String(undoStack.length),'dr-steps')
    remaining.setAttribute('aria-hidden','true')
    undo.append(remaining)
    undo.title=t('本頁可再復原 '+undoStack.length+' 步，最多保留 20 步',undoStack.length+' changes available in this tab, up to 20')
    undo.setAttribute('aria-description',undo.title)
    act(foot,t('重設','Reset'),()=>commit(defaults(),'dr-reset')).id='dr-reset'
    act(foot,t('儲存我的規則','Save rules'),()=>{
      if(!confirm(t('僅存通路、證據條件與已套用的暫緩詞到此瀏覽器，取代上次保存的規則？','Replace the local rule set with this route, gate and applied hold terms?')))return
      try{localStorage.setItem(storage,JSON.stringify({route:rule.route,gate:rule.gate,veto:rule.veto}));note.textContent=t('已存於此瀏覽器。','Saved in this browser.')}catch{note.textContent=t('儲存失敗','Storage unavailable')}
    })
    act(foot,t('載入規則','Load rules'),()=>{
      try{
        const obj=JSON.parse(localStorage.getItem(storage))
        if(!Object.hasOwn(routes,obj.route)||!Object.hasOwn(gates,obj.gate)||typeof obj.veto!=='string')throw Error()
        commit(obj,'dr-load-rule')
      }catch{note.textContent=t('沒有可用的規則。','No valid saved rules.')}
    }).id='dr-load-rule'
    act(foot,t('刪除已存規則','Delete rules'),()=>{
      if(!confirm(t('刪除已存規則？目前的條件和研究順位會保留。','Delete saved rules? Current filters and rankings will stay in effect.')))return
      try{localStorage.removeItem(storage)}catch{note.textContent=t('無法存取。','Storage unavailable.');return}
      note.replaceChildren(
        node('strong',t('存檔已刪除，下列條件仍在生效。','Saved rules deleted. These settings still apply.')),
        node('span',[routes[rule.route],gates[rule.gate],t('暫緩詞','Hold terms')+' · '+(rule.veto||t('無','None'))].join('　/　')),
        node('span',t('要回到預設條件，請按「重設」。','Choose Reset to restore defaults.')))
      note.scrollIntoView({block:'nearest'})
    })
    act(foot,t('回買家研究室','Back to research'),back)
    const pack=node('details')
    pack.append(node('summary',t('交給 AI 同事 · 預覽匿名研究指令','Brief an AI colleague · Preview anonymised instructions')))
    const text=node('textarea');text.rows=7;text.readOnly=true
    text.value=[t('請擔任國際業務研究員，依以下規則審查我另外提供的公開資料。','Review public material I supply separately as an international sales researcher.'),
      routes[rule.route],gates[rule.gate],t('暫緩詞','Hold terms')+' · '+(rule.veto||'—'),ask[rule.route],
      t('每家列支持證據、反證、未知與下一問。上架不證明採購權；同源轉載不算獨立。證據不足請暫緩，不承諾價格、不寄信。','List supporting evidence, counterevidence, unknowns and next question. Listings do not show authority. Mirrors are one source. Hold if evidence is insufficient. Never quote or send email.')].join('\n')
    pack.append(text,node('p',t('不含公司名單或筆記。請確認暫緩詞沒有機密，再貼至 AI 聊天室。','No lead list or notes. Check hold terms for confidential data before pasting.')))
    act(pack,t('複製指令','Copy brief'),async()=>{try{await navigator.clipboard.writeText(text.value);note.textContent=t('已複製，未送出。','Copied, not sent.')}catch{text.focus();text.select()}})
    const nav=node('div',null,'nx-nav')
    const desk=node('div'),panel=node('div',null,'nx-panel')
    const context={go:i=>switchView(i,true),t,rows,rule,state,inspect,ask,why,routes,gates,rank:proposed=>ordered(state.list,proposed),apply:proposed=>{view=0;commit(proposed)}}
    const screens=[null,builder,intelligence,brief,overview,dna]
    const names=t(['研究順位','建立規則','企業情報','主管簡報','總監戰情室','公司設定'],['Priority','Build My Radar','Buyer Intelligence','Management Brief','Overview','Company DNA'])
    function switchView(i,confirmed=false){
      if(!confirmed&&i===view&&nav.children[i]?.getAttribute("aria-pressed")==="true")return
      if(!confirmed&&!panel.hidden&&panel.querySelector('[data-edited]')&&!confirm(t('離開會捨棄尚未匯出的內容，確定離開？','Leave and discard unsaved edits?')))return
      view=i
      const dialog=host.closest('dialog')
      dialog.classList.toggle('executive-open',i>=3)
      dialog.scrollTop=0
      dialog.querySelector('#rd-title').textContent=i>=3?names[i]:t('我的選客規則','My selection rules')
      mast.hidden=i>=3
      desk.hidden=i!==0;panel.hidden=i===0;panel.replaceChildren()
      Array.from(nav.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
      if(i)screens[i](panel,context)
    }
    panel.oninput=e=>{if(e.target.matches('textarea,input,select') && !e.target.readOnly)e.target.dataset.edited='true'}
    names.forEach((label,i)=>act(nav,label,()=>switchView(i)))
    desk.append(controls,result,decisions,foot,note,list,pack)
    host.append(mast,nav,desk,panel)
    switchView(view,true)
    if(focus)document.getElementById(focus)?.focus({preventScroll:true})
  }
  draw()
}
