// Local-only, scripted work briefs. No prospect data is submitted.
const notes=new Map()
export const clearBriefs=()=>notes.clear()

export function attachAssociate(panel,row,zh,product,question,sources,blocked,gate,productQuestion=''){
  const t=(cn,en)=>zh?cn:en
  const ideas={
    ae:t('先看展間展示哪些品牌，再反查品牌的阿聯經銷網。現有卷寬不同，仍可能有引進新品的能力。','Trace showroom brands to their UAE distributors. A different roll width need not rule out a new range.'),
    de:t('從成品窗簾的自有品牌標籤反查。德國門市能上架，集團採購權卻可能在別國。','Trace the private label on finished curtains. German stores may rely on group buyers abroad.'),
    us:t('從保固和替換輪服務反查品牌營運方，再找核准新款的部門。售後服務未必掌握採購權。','Use warranty and wheel service to trace the brand operator. Verify separately who approves new models.'),
    sg:t('沿企業禮贈品訂單反查供貨方。客戶能接小量印刷，成品可能來自本地庫存。','Trace a gift order to the bag supplier. Small print runs may use local stock.'),
    au:t('分查整瓶與瓶蓋起訂量、品牌換色及未提貨責任。','Check bottle and lid minimums separately and liability for colour changes or undrawn stock.'),
    uk:t('追查整傘供應商。即使背包與傘同在禮盒，仍要分別確認採購權。','Trace who supplies finished umbrellas. Check buying authority for bags and umbrellas separately, even in a gift set.'),
    jp:t('從補貨週期切入。先查誰選色、誰核准上架，再判斷試單能否混色。','Start with replenishment. Identify the range buyer and shelf approver before proposing a mixed-colour trial.')
  }
  const id=row.id
  const market=id.startsWith('pet')?'jp':id.startsWith('pack-')?'sg':id.slice(0,2)
  const idea=row.use?t(row.use[1],row.use[0]):row.observation?(ideas[market]||question):t('沒有足夠資料判斷業務角色。先核實公司主體及產品，再準備對外資料。','Verify the company and its range before preparing outreach.')
  const ask={
    ae:'Do you consider new wallpaper collections from overseas suppliers, and which samples or test reports would you need first?',
    de:'Who selects finished curtains for your range, and what fabric and wash test requirements should we check first?',
    us:'Which cabin sizes and wheel tests would a new carry-on model need to meet before a trial?',
    sg:'Can your team buy finished laptop backpacks from a new overseas supplier, and who approves a first sample?',
    au:'Who signs for undrawn bottle stock if the programme changes?',
    uk:'Do you source finished folding umbrellas directly, and does your backpack buyer also approve umbrella suppliers?',
    jp:row.entry?.[0]
  }
  const eligibleProductQ=Boolean(productQuestion)&&!blocked&&Boolean(row.observation)&&row.match==='direct'&&row.score!==null
  const gateReady=gate?.level==='ready'
  const profile=row.observation?.[zh?1:0]??t('背景待核','Background unverified')
  const state=notes.get(id)??{instruction:'',mode:'research'}
  // What the draft was written from. If this changes, the draft is kept but marked as older.
  const basis=JSON.stringify([zh,question,productQuestion,blocked,gate?.done,gate?.open])
  const section=panel.querySelector('.colleague')
  const title=`<div class="colleague-title"><b>${t('AI 助理建議','AI assistant')}</b><span>${t('規則示範','Simulation')}</span></div>`
  const note=panel.querySelector('.ai-note')
  note.innerHTML=title+'<p class="hypothesis"></p>'
  section.innerHTML=`${title}
    <details><summary>${t('交辦草稿 · 加入你的判斷','Task brief · Add your judgment')}</summary>
      <p class="basis"></p>
      <label>${t('主管補充 · 請勿填機密','Manager note · No sensitive data')}<textarea rows="2" maxlength="500" placeholder="${t('例如：先核對引進新品的權限','e.g. Check supplier approval first')}"></textarea></label>
      <label>${t('準備項目','Prepare')}<select>
        <option value="research">${t('企業背景調查','Account research')}</option>
        <option value="pack">Commercial Pack</option>
        <option value="email">${t('英文首次接洽準備清單','English first-contact checklist')}</option>
        <option value="follow">${t('報價與回信追蹤','Quote follow-up')}</option>
      </select></label>
      <button class="compose">${t('產生交接稿','Prepare handoff')}</button>
      <div class="handoff" hidden>
        <textarea rows="8" aria-label="${t('可修改的交接稿','Editable handoff')}"></textarea>
        <button class="copy-handoff">${t('複製交接稿','Copy handoff')}</button>
        <span role="status"></span>
      </div>
      <small>${t('本頁暫存。沒有即時調查、寄信或信箱監控。','Page only. No live research, sending or inbox monitoring.')}</small>
      <a href="/ai-lab/?lang=${zh?'zh':'en'}#company-context-kit" target="_blank" rel="noopener">${t('AI Lab · 如何準備企業上下文','AI Lab · Set up company context')} ↗</a>
    </details>`
  const find=s=>section.querySelector(s)
  note.querySelector('.hypothesis').textContent=blocked?t('供貨條件仍有缺口。先核對可接受的批量、價格和交期，再決定是否投入。','Supply gaps remain. Confirm volume, price and lead time first.'):idea
  find('.basis').textContent=t('名單線索 · ','Record · ')+profile
  if(!row.observation)find('select').disabled=true
  const input=find('label textarea'),mode=find('select'),out=find('.handoff'),box=find('.handoff textarea')
  input.value=state.instruction
  mode.value=state.mode
  function remember(){
    state.instruction=input.value
    state.mode=mode.value
    notes.set(id,state)
    out.hidden=true
    state.draft=null
  }
  const fold=find('details')
  fold.open=!!state.open
  fold.ontoggle=()=>{state.open=fold.open;notes.set(id,state)}
  if(state.draft&&state.draft.zh===zh){
    box.value=state.draft.text
    out.hidden=false
    if(state.draft.basis!==basis) find('[role=status]').textContent=t('查核或供貨條件已改，這份草稿還是舊的，請重新產生。','Checks or supply terms changed. This draft is older; prepare it again.')
  }
  box.oninput=()=>{if(state.draft)state.draft.text=box.value}
  input.oninput=mode.onchange=remember
  find('.compose').onclick=()=>{
    const openChecks=gate?.open?.length?gate.open.join(zh?'；':'; '):t('無尚待勾選項目；仍須覆核最新公開資料與買方身分。','No open checkboxes; still double-check current public records and buyer role.')
    const directionLine=eligibleProductQ&&gateReady
      ? t('確認新供應商審批窗口後，可詢問：','After confirming who reviews new suppliers, ask: ')+(row.entry?.[0]||ask[market])
      : t('先確認負責評選新供應商的窗口，以及貴公司是否直接採購此品類。','Confirm who reviews new suppliers and whether the team sources this category directly.')
    const checklistLines=[
      t('英文首次接洽準備清單（非完整信件）','English first-contact checklist (not a send-ready email)'),
      t('詢問方向：','Question direction: ')+directionLine,
      t('待確認事項：','Still to confirm: ')+(blocked?t('供貨缺口尚未排除；暫停對外接洽。','Supply gaps remain open; hold external contact.'):openChecks),
      eligibleProductQ&&!gateReady
        ? t('後續備用（未完成查核前不得放入對外接洽）：','Backup for later (do not include in outreach before verification): ')+(row.entry?.[0]||ask[market])
        : null,
      t('主管覆核：','Manager review: ')+t('確認接洽範圍、對象與核准狀態；未經覆核不得自行寄出、報價或承諾樣品。','Confirm scope, recipient and approval status; do not send, quote or promise samples without review.')
    ].filter(Boolean).join('\n- ')
    const tasks={
      research:t('核對登記主體、成立與營運日期、產品、通路及採購權。逐條附來源、日期與反證，缺資料就標待核。','Verify registration, operating history, products, distribution and purchasing authority. Cite dates and counterevidence. Mark gaps.'),
      pack:t('準備三頁提案大綱：買家用途、可供品項、試單待確認事項。只放有依據的規格，不先承諾價格與交期。','Outline three pages: buyer use, supported range and trial requirements. No unverified claims or commitments.'),
      email:checklistLines,
      follow:t('先核對是否已寄出報價、哪個版本有效、效期及最後回覆。若有新回信，整理改動與待批條件。未查到前不催單。','Check whether a quote was sent, its revision, validity and last response. Flag changes for review before following up.')
    }
    const gateLine=gate?[
      t('出手門檻','Readiness gate')+' — '+gate.badge+' ('+gate.done+'/'+gate.total+')',
      gate.verified.length?t('已人工核對','Manually checked')+' — '+gate.verified.join(zh?'；':'; '):null,
      gate.open.length?t('尚待確認','Still open')+' — '+gate.open.join(zh?'；':'; '):null
    ].filter(Boolean).join('\n'):null
    const extraLine=(mode.value!=='email'&&eligibleProductQ&&productQuestion!==question)
      ? (gateReady
          ? t('確認後，第一個產品問題','First product question once verified')+' — '+productQuestion
          : t('後續備用，未完成查核前勿對外接洽','Backup for later — do not put in outreach before verification')+' — '+productQuestion)
      : null
    box.value=[t('合成示範 · 僅供內部覆核','Synthetic example · For internal review'),row.name+' · '+product,
      profile,sources,t('待驗假設','Hypothesis')+' — '+idea,
      gateLine,
      t('主管補充','Manager note')+' — '+(input.value.trim()||t('未補充','None')),
      t('下一問','Next question')+' — '+question,
      extraLine,
      blocked?t('先處理供貨缺口，暫不對外接洽。','Resolve supply gaps before outreach.'):null,
      !row.observation?tasks.research:tasks[mode.value],t('先交主管核准，不得自行發送或報價。','Approval required. Do not send or quote.')].filter(Boolean).join('\n\n')
    out.hidden=false
    state.draft={text:box.value,basis,zh}
    notes.set(id,state)
    find('[role=status]').textContent=''
    box.focus()
  }
  find('.copy-handoff').onclick=async()=>{
    box.select()
    try{await navigator.clipboard.writeText(box.value);find('[role=status]').textContent=t('已複製','Copied')}
    catch{find('[role=status]').textContent=t('請手動複製','Copy the selection')}
  }
}
