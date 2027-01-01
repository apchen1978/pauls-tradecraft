import {example,assess} from './turn-model.js?v=auto'
import {photos} from './opportunity.js?v=auto'
import {invitation} from './deal-invitation.js?v=auto'
import {saveLesson,showLessons} from './find/counter-notes.js?v=auto'

// Compare two points on the existing worked path. Neither changes the user's live worksheet.
const briefs={
 ae:[1,
 ['300 卷的訂單，哪家工廠比較省？','Which mill costs less for 300 rolls?'],
 ['每卷 18 美元，但要做 350 卷。另一家每卷 20 美元，剛好做 300 卷。','One mill quotes $18 but requires 350 rolls. The other charges $20 for exactly 300.'],
 ['保留 50 卷作備品，先談誰付。','Keep 50 spares and negotiate who pays.'],['少墊 300 美元，另談同批補卷。','Tie up $300 less and reserve matching stock separately.'],
 ['飯店開幕在即，第三卷顏色偏深。','Opening day is close. Roll three is darker.'],
 ['靠多備幾卷就能救場嗎？','Will extra rolls save the installation?'],
 ['先隔離異色卷，核對同牆染批、簽樣與卷號，再定補卷和重貼責任。','Isolate off-shade rolls. Match dye lots to walls and signed samples before agreeing who replaces and rehangs them.']],
 de:[1,
 ['只有 3% 縮水，敢照原長裁嗎？','Only 3% shrinkage. Cut to length?'],
 ['買家要洗後 270 ± 2 公分。兩個裁長都先用布樣縮率估算。','The buyer needs 270 ± 2 cm after washing. Both estimates use a swatch.'],
 ['省了布，洗後卻短了 8.1 公分。','You save cloth but lose 8.1 cm.'],['多裁 9 公分，估計合格，仍要整片試洗。','Nine extra centimetres put the estimate in range. Wash a full panel.'],
 ['買方把晾乾改成烘乾。','The buyer switches to tumble drying.'],
 ['原來的測試報告還能用嗎？','Does the original test still apply?'],
 ['先寫明洗烘條件和尺寸容差，換洗程就重驗整片成品。','Agree the wash cycle, drying method and tolerance. Retest a finished panel if any change.']],
 us:[3,
 ['兩美元的輪子，值得一次寄十組嗎？','Ship ten $2 wheel kits together?'],
 ['十筆維修。比較國際郵資加零件，當地分寄和工時還沒報價。','Ten claims. Compare parts and international postage before local delivery and labour.'],
 ['直寄到客人手上，免去倉庫二次分寄。','Direct shipping avoids warehouse dispatch.'],['帳面省 100 美元，每案再花 10 美元就打平。','The $100 saving disappears at $10 extra per claim.'],
 ['維修點發現輪座少一個孔。','The repair shop finds a mounting hole missing.'],
 ['寄得便宜，裝不上去呢？','What if the cheaper shipment will not fit?'],
 ['先核對出貨批號和輪座孔距，再把分寄、工時與二次到府算進保固成本。','Match lot and mounting pattern first. Include local delivery, labour and return visits in warranty cost.']],
 sg:[2,
 ['100 只背包，要為內袋重開版嗎？','Redesign a pocket for 100 bags?'],
 ['客戶希望帶套平板能放進去。海外打版要做 500 只，現貨只能加印。','The tablet must fit with its case. A new pattern requires 500 bags. Stock only allows printing.'],
 ['能改袋型，先談多出的 400 只誰收。','A custom fit leaves 400 units to allocate.'],['免開版，仍須確認現成袋型可用。','Stock avoids tooling but still needs a fit test.'],
 ['平板寬度過關，拉鍊轉角卻卡住。','The width checks out but the zip catches.'],
 ['客人要新袋型，還是要方便拿取？','Does the customer need a new pattern or easier access?'],
 ['印標前先借帶套實機試裝，拍下拉鍊轉角；改內袋要重新確認起訂量。','Test the actual sleeved device and zip before printing. Recheck minimums for a custom insert.']],
 jp:[1,
 ['買家收 300 件，工廠為何做 450 件？','Why make 450 bowls for a 300-unit order?'],
 ['買方想試三色。工廠每色至少 150 件，買方總量先不變。','The buyer wants three colours. The factory needs 150 per colour. Keep the order at 300.'],
 ['三色齊全，先釐清多做的 150 件歸誰。','Keep the range and assign the 150 surplus units.'],['剛好做完 300 件，但買方還沒同意刪色。','Exactly 300 units, subject to dropping a colour.'],
 ['下次只補 50 件藍色，其他顏色不能抵。','The next request is 50 blue bowls only.'],
 ['誰有權動用那批藍色庫存？','Who controls the blue stock?'],
 ['總量、每色底量、餘貨所有權分開談，再問單色補單量和交期。','Separate total volume, per-colour minimums and title to surplus. Check single-colour reorder quantity and lead time.']],
 uk:[1,
 ['活動不能延期，四天從哪裡拿回來？','The event is fixed. Where can you win back four days?'],
 ['雨傘和背包要合裝。工廠都不加班，只換簽樣順序，第 50 天必須出貨。','Umbrellas and bags ship together by day 50. No overtime. Only the approval order changes.'],
 ['等背包簽完再開傘，出貨晚四天。','Waiting on the bag pushes dispatch four days past deadline.'],['先開長工序，爭取三天緩衝。','Starting the longer job first buys three days of slack.'],
 ['品管要求加驗四天。先簽傘也得等到第 51 天。','Quality needs four more days. Even umbrella-first moves to day 51.'],
 ['客戶要的是準時出廠，還是活動前拿到貨？','Does the buyer need dispatch or delivery before the event?'],
 ['倒推到場日，分開確認兩廠簽樣、複驗、合包與運輸，才談交期。','Work back from arrival. Confirm both approvals, reinspection, packing and transit before promising a date.']],
 au:[2,
 ['客戶說會補單，專色蓋可以先做嗎？','Can a forecast pay for custom lids?'],
 ['首批 300 支，剩 700 個專色蓋。讓價 5% 不變，試算有無餘蓋補償。','300 bottles, 700 spare lids. Compare the same 5% discount with and without reimbursement.'],
 ['你承擔讓價與全部餘蓋成本。','You carry the discount and all spare lids.'],['只有收到補償，才真的少負擔 560 美元。','The $560 reduction depends on actual payment.'],
 ['品牌換色，原來的口頭補單落空。','A rebrand wipes out the verbal reorder.'],
 ['代存、承購和已付款，差在哪裡？','Storage, purchase or payment?'],
 ['專色件開工前，寫清取消或換色的買回金額、付款日與責任人。','Before making branded parts, agree a buyout amount, payer and due date for cancellation or rebranding.']],
 'tools-us':[1,
 ['報價有利潤，簽回時還有嗎？','Will the margin survive sign-off?'],
 ['500 組工具，DDP 每組 28 美元，示範稅費各半。比較兩種成本條件，示範底線 15%。','500 kits at $28 DDP. Split duty equally and compare two cost terms against a simulated 15% floor.'],
 ['換匯後低於示範底線，先重談分攤。','Below the demo floor after conversion. Reopen cost sharing.'],['暫時高於底線，要核對鎖價期限。','Above the floor only while the lock holds.'],
 ['買家拖到鎖價失效才簽回。','The buyer signs after the lock expires.'],
 ['哪一天起，這份報價就不再適用？','On what date does this offer stop working?'],
 ['讓報價效期對齊成本鎖定日，另列匯率與稅費變動的重議條件。','Align offer validity with the cost lock. Agree FX and duty triggers for repricing.']]
}


export function direct(id,lens,zh,meeting,guide){
 const route=example(id),d=document.createElement('dialog')
 let step=0,choice=0,call=0
 d.className='ad-film'
 d.setAttribute('aria-labelledby','ad-head')
 const t=(z,e)=>zh?z:e
 const btn=(key,name)=>`<button type="button" data-ad="${key}">${name}</button>`
 function draw(){
  const v=invitation(id,lens,zh),[index,...copy]=briefs[id]
  const [headline,setup,left,right,event,question,rule]=copy.map(pair=>t(...pair))
  const pair=[route[0],route[index]].map(s=>assess(id,s,t))
  const issue=assess(id,route.at(-1),t)
  const titles=[t('先選一案','Make the call'),t('情況有變','New evidence'),t('老手看見了什麼？','What an experienced trader sees')]
  const calls=[t('保留方案，先補證據','Keep the plan pending evidence'),t('暫停承諾，另談條件','Pause and renegotiate')]
  const decision=pair[choice]
  const probe=t('你是業務主管。請根據這筆示範交易，挑戰我的選擇。列出最可能推翻判斷的一份證據，以及誰該取得它。不要編造報價、承諾或買意。','Review my choice in this simulated deal. Identify one record that could overturn it and who should obtain it. Never invent prices, commitments or buying intent.')
  d.lang=zh?'zh-Hant':'en'
  d.innerHTML=`<div class="ad-top">${btn('exit',t('← 回交易桌','← Deal desk'))}<small>THE ART OF THE DEAL</small>${btn('lang',t('English','中文'))}</div>
  <div class="ad-stage"><header><img alt="" src="${photos[id]}-800.webp"><div><small>${t('三分鐘，做一次業務總監','RUN A DEAL IN 3 MINUTES')}</small>
  <h2 tabindex="-1" id="ad-head">${step===0?headline:step===1?question:titles[2]}</h2>
  <p>${v.buyer}　/　${v.firm}</p></div></header>
  <section><div class="ad-ribbon">${titles.map((x,i)=>`<span ${i===step?'aria-current="step"':''}>0${i+1}　${i===2?t('帶走準則','Takeaway'):x}</span>`).join('')}</div>
  ${!step?`<p>${setup}</p><small>${t('你會先談哪一案？','Which would you negotiate first?')}</small>
  <div class="ad-picks">${pair.map((x,i)=>btn('pick'+i,`<small>${'0'+(i+1)}　/　${x.label}</small><b>${x.title}</b><strong>${x.metric}</strong><span>${t('試這案','Try this')} →</span>`)).join('')}</div>
  <p class="ad-status">${v.title} · ${v.note} ${id==='ae'?v.rule:''}</p>`:`<div class="ad-line"><small>${t('我的選擇','MY PICK')} · ${'0'+(choice+1)}</small><b>${decision.title}　${decision.metric}</b></div>
  ${step===1?`<p>${choice?right:left}</p>`:''}<aside><small>${t('新消息','UPDATE')}</small>${event}</aside>
  ${step===1?`<h3>${t('現在你會怎麼做？','Your next move?')}</h3><div class="ad-next">${calls.map((x,i)=>btn('call'+i,x)).join('')}</div>`:
  `<p class="ad-call"><b>${calls[call]}</b> · ${call?t('先談交換條件','Compare concessions'):t('文件待核','Proof pending')}</p>
  <div class="ad-rule"><small>MY TRADE PLAYBOOK</small><h3>${rule}</h3>
  <div class="ad-next">${btn('save',t('收藏這條準則','Save this rule'))}${btn('meet',t('接受主管挑戰 →','Defend my choice →'))}</div><span role="status"></span></div>
  <p class="ad-status">${t('開會時，你選的方案作為基準 A，B 是示範終局。原試算保留。','Meeting A is your pick. B is the worked ending. Your worksheet stays intact.')}</p>
  <details class="ad-extra"><summary>${t('完整推演、已存準則與 AI 追問','Walkthrough, saved rules & AI prompts')}</summary>
  <p>${choice?right:left} ${call?t('先問對方哪個條件能換，再重算。','Find a negotiable term and rerun the numbers.'):t('原案先留作比較，文件未齊不放行。','Keep the baseline for comparison. Hold release pending proof.')}</p>
  ${btn('guide',t('看完整推演','See the full story'))}
  <details><summary>${t('查看已存準則','Saved rules')}</summary><div class="ad-saved"></div></details>
  <details class="ad-team"><summary>${t('AI 能幫到哪裡？','Where can AI help?')}</summary>
  <p>${t('請 AI 比較兩案，列出還缺哪份文件。這裡用示範試算，不會送出資料。','Ask AI to compare both offers and identify missing records. This demo uses local calculations.')}</p>
  <p>${t('你來追問','You ask')} · ${question}</p><p>${t('主管複核示範終局','Review the worked ending')} · ${issue.action}</p>
  <label>${t('給自己的 AI · 只含示範條件','For your AI · demo terms only')}<textarea readonly rows="4"></textarea></label>
  ${btn('copy',t('複製追問指令','Copy prompt'))}</details>
  </details>
  <blockquote>${t('AI 能給你更多選擇，經驗讓你知道該追問什麼。','AI can give you options. Experience tells you which questions to ask.')}</blockquote>`}`}
  <footer>${step?btn('back',t('← 上一步','← Back')):''}${t('獨立示範 · 未承諾 · 成效未驗證','Practice only · No commitment or verified results')}</footer></section></div>`
  if(step===2){
   showLessons(d.querySelector('.ad-saved'),t)
   d.querySelector('.ad-team textarea').value=[probe,setup,decision.title,decision.label+' '+decision.metric,event,calls[call],question].join('\n')
  }
  d.scrollTop=0
  d.querySelector('h2').focus({preventScroll:true})
 }
 d.onclick=e=>{
  const k=e.target.closest('button')?.dataset.ad
  if(!k)return
  if(k==='exit')return d.close()
  if(k==='meet'||k==='guide'){d.close();return k==='meet'?meeting(zh,route[choice?briefs[id][0]:0]):guide(zh)}
  if(k==='copy'){
   const field=d.querySelector('textarea'),button=e.target.closest('button')
   const fallback=()=>{field.select();button.textContent=t('請手動複製','Copy selection manually')}
   if(navigator.clipboard)navigator.clipboard.writeText(field.value).then(()=>button.textContent=t('已複製，貼到你的 AI 對話','Copied. Paste into your AI chat.')).catch(fallback)
   else fallback()
   return
  }
  if(k==='save'){
   d.querySelector('[role=status]').textContent=saveLesson(d.querySelector('.ad-rule h3').textContent,t)
   showLessons(d.querySelector('.ad-saved'),t)
   return
  }
  if(k==='lang')zh=!zh
  if(k==='back')step--
  if(k.startsWith('pick')){choice=+k.at(-1);step=1}
  if(k.startsWith('call')){call=+k.at(-1);step=2}
  draw()
 }
 d.onclose=()=>d.remove()
 document.body.append(d);d.showModal();draw()
}