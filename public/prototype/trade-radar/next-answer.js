// One question for the client, and what to do with the reply. Plain rules written in advance: no AI, no score,
// nothing sent. A company is only put aside when a person presses the button. Kept in memory for this visit.
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const n=v=>Number(v).toLocaleString('en-US')
const memory={}
const of=id=>memory[id]??={reply:'',aside:[]}
// The question last shown on each desk, so the answer card above asks the very same one.
const shown={}
export const askOf=id=>shown[id]
export const clearNext=id=>{delete memory[id]}

// say: the next question for the client. do: something to work out first. off: offer to put this company aside.
export const QUESTIONS={
  tools:{ask:c=>c.ask||['Who acts as US Importer of Record on DDP vs FOB trials, and can your broker confirm the actual Taiwan-origin HTS 8204.12.00 rate?','若走 DDP 或 FOB 試單，美國進口商由哪一方掛名？能否先請報關行核對台灣產地 HTS 8204.12.00 實際稅率？'],replies:()=>[
    {id:'fob',name:['We can review FOB Taiwan','可以改看台灣 FOB'],do:['Separate freight and US import duty so your contribution stays protected from tariff and FX swings.','把海運與美國進口關稅分開列示，可守住報價底線並降低匯率與稅率風險。'],say:['What 500-set target FOB price and delivery window work for your warehouse?','首批 500 組台灣 FOB 的目標單價與到倉時程怎麼安排？']},
    {id:'ddpOnly',name:['All-in DDP only','只收全包 DDP'],do:['Verify Importer of Record and actual HTS 8204.12.00 duty before quoting; hold if contribution drops below 15%.','報價前先核進口商與 HTS 8204.12.00 實際稅率；邊際貢獻率低於 15% 紅線時先暫緩。'],say:['Could we attach a 30-day FX validity band and split duty after broker confirmation?','能否附上 30 天匯率效期，待報關行核稅後再確認分攤比例？'],off:true},
    {id:'unknown',do:['Keep China mainland import clues separate from Taiwan-origin duty rates until a broker confirms HTS 8204.12.00.','在報關行確認 HTS 8204.12.00 稅率前，將自中國大陸進口線索與台灣適用稅率分開評估。']}]},
  flask:{ask:c=>c.ask,replies:()=>[
    {id:'yes',name:['We approve it','由我們核准'],do:['Check the written scope and who signs.','查書面授權範圍與簽署人。'],say:['Can you confirm who pays for the balance if the programme ends?','若專案停止，可否確認餘貨由誰付款？']},
    {id:'other',name:['Only the client can','只有終端客戶能核准'],do:['Find the approver before booking a production run.','先找到核准人，暫緩排產。'],off:true},
    {id:'unknown',do:['Keep the forecast separate from confirmed orders.','把預估和確認訂單分開列示。']}]},
  // A hotel-project route only takes 106 cm, so it gets a question about its own projects, not a choice of widths.
  wall:{ask:c=>c.hotel?['Do your hotel projects use the 106 cm width?','你們飯店工程用的是 106 公分寬嗎？']:['Do you mostly restock 53 cm or 106 cm rolls?','你們主力補貨是 53 公分，還是 106 公分寬？'],
    replies:c=>c.hotel?[
      c.width==='53'
        ?{id:'106',name:['Yes, 106 cm','是，106 公分'],do:['You cannot supply that width now. Ask the factory before you promise anything.','你現在供不了這個寬度。先問工廠，不要先答應。'],off:true}
        :{id:'106',name:['Yes, 106 cm','是，106 公分'],do:['You can supply that width. The fire report decides the rest.','這個寬度你供得上，剩下看防火報告。'],say:['Which fire test must the sample book carry?','樣冊要附哪一份防火測試報告？']},
      {id:'other',name:['Another width','用別的寬度'],do:['Ask which width before you promise anything.','先問清楚要哪個寬度，不要先答應。'],off:true},
      {id:'unknown',do:['Ask who specifies the wallcovering for their hotel projects.','問他們飯店案的壁布由誰指定。']}]
    :[...['53','106'].map(w=>c.width==='both'||c.width===w
      ?{id:w,name:[w+' cm',w+' 公分'],do:['You can supply that width.','這個寬度你供得上。'],say:['Who decides when you take on a new collection?','引進新系列，由誰決定？']}
      :{id:w,name:[w+' cm',w+' 公分'],do:['You cannot supply that width now. Ask the factory before you promise anything.','你現在供不了這個寬度。先問工廠，不要先答應。'],off:true}),
      {id:'unknown',do:['Look at the sample books on their website, or ask who buys for the showroom.','先看他們官網的樣本冊，或問展間由誰採購。']}]},
  curtain:{ask:c=>c.kind==='finished'?['How many pieces per colour can you take in a first order?','首批每色能收幾片？']:['How many metres per colour can you take in a first order?','首批每色能收多少直米？'],
    replies:c=>{const q=n(c.kind==='finished'?c.pieces:c.metres),u=c.kind==='finished'?['pieces','片']:['metres','直米'];return [
      {id:'enough',name:[`${q} ${u[0]} or more`,`${q} ${u[1]}以上`],do:['That covers your minimum.','夠你的起訂量。'],say:['How much shrinkage do you accept, and by which test?','縮水最多接受多少，用哪一種測法？']},
      {id:'less',name:[`Fewer than ${q}`,`不到 ${q} ${u[1]}`],do:['Do not lower the minimum yet.','先別急著降起訂量。'],say:['Could you start with fewer colours, so each colour reaches the minimum?','能不能先少做幾個顏色，讓每色湊到起訂量？'],off:true},
      {id:'unknown',do:['Ask what their last order per colour was. A real past order is better than a guess.','問他上一次每色進多少。真的進過的數量，比估的準。']}]}},
  luggage:{ask:()=>['When a wheel breaks, who deals with it?','輪子壞了，由誰處理？'],
    replies:()=>[
      {id:'them',name:['We repair it','我們自己修'],do:['Repair is on their side. Spare parts become the point to agree.','他們會修，要談的就是零件。'],say:['How many spare wheels and handles do you want with the goods?','要隨貨附幾組輪子和拉桿？']},
      {id:'you',name:['We send it back to you','退回給你們'],do:['Put returns and replacements into your cost before you quote.','報價前，先把退貨和換新算進成本。'],say:['Out of 100 cases, about how many come back in a year?','賣 100 個，一年大約退回幾個？']},
      {id:'unknown',do:['Ask how their present supplier handles it. That is the standard you will be compared with.','問他現在的供應商怎麼處理。他會拿那個標準跟你比。']}]},
  pack:{ask:c=>c.audit?[`Do you accept a current ${c.audit} factory audit?`,`你們認不認目前這份 ${c.audit} 驗廠報告？`]:[`Would you start with a trial of ${n(c.qty)}, your logo on an existing design?`,`願不願意先試做 ${n(c.qty)} 件，用現有版型印你們的標誌？`],
    replies:c=>c.audit?[
      {id:'yes',name:['Yes','認'],do:['Send the report number and its date, not only the name.','給他報告編號和日期，不要只說名稱。'],say:[`Would you start with ${n(c.qty)} pieces?`,`願不願意先做 ${n(c.qty)} 件？`]},
      {id:'no',name:['No','不認'],do:['Do not book a new audit yet.','先別急著重新驗廠。'],say:['Which factory audit do you accept?','你們認哪一種驗廠報告？'],off:true},
      {id:'unknown',do:['Ask who checks suppliers. It is often not the buyer.','問供應商由誰審核，常常不是採購本人。']}]:[
      {id:'yes',name:['Yes','願意'],do:['Count back from the day they need it, not from today.','從他要用的那天往回推，不要從今天算。'],say:['On which day must the goods reach you?','貨哪一天要到你們手上？']},
      {id:'no',name:['Not that quantity','這個數量不行'],do:['Find out if it is too many or too few.','先弄清楚是太多還是太少。'],say:['How many do you usually order at a time?','你們平常一次訂幾件？'],off:true},
      {id:'unknown',do:['Ask who approves a new overseas supplier, and what they need to see first.','問新的海外供應商由誰核准，要先看什麼。']}]},
  pet:{ask:()=>['Can the first order mix colours?','首批可以混色嗎？'],
    replies:c=>[
      c.mixed?{id:'yes',name:['Yes, mixed','要混色'],do:['You can supply mixed colours.','混色你供得上。'],say:['How many of each colour do you want?','每個顏色要幾件？']}
        :{id:'yes',name:['Yes, mixed','要混色'],do:['Your terms do not allow mixed colours. Ask the factory for its minimum per colour first.','你的條件是不混色。先問工廠每色最少幾件。'],off:true},
      {id:'no',name:['One colour is fine','單色就好'],do:[`One colour must then reach your minimum of ${n(c.moq)}.`,`那單一顏色就要達到你的起訂量 ${n(c.moq)} 件。`],say:['Which colour sells best in your shops?','你們店裡哪個顏色最好賣？']},
      {id:'unknown',do:['Ask who places the orders. Shop staff often cannot answer this one.','問店裡由誰進貨。店員常常答不了這一題。']}]},
  umbrella:{ask:()=>['Is a logo on a stock umbrella enough, or do you want a new design?','印在現貨傘上就可以，還是要新做一把？'],
    replies:()=>[
      {id:'stock',name:['Stock is fine','印現貨就好'],do:['This is the quicker way. The event date decides the rest.','這條路比較快，剩下的看活動日期。'],say:['On which day is the event?','活動是哪一天？']},
      {id:'made',name:['A new design','要新做'],do:['Work out sampling and production before you say yes.','先算打樣加生產來不來得及，再答應。'],say:['By which day must you approve the sample?','樣品最晚哪一天要核准？']},
      {id:'unknown',do:['Send a photo of each kind. It is easier to point than to describe.','兩種各給他看一張照片。用指的比用講的快。']}]}
}
const UNKNOWN=["They don't know yet",'他還不知道']

export const asideOf=id=>of(id).aside
// The first route that fits and has not been put aside.
export const firstOf=(id,rows,who)=>rows?.find(r=>!r.gaps.length&&!of(id).aside.includes(who(r)))

export function nextHtml(id,c,zh){
  const two=p=>esc(p[zh?1:0]),t=(en,cn)=>zh?cn:en,q=QUESTIONS[id],m=of(id),list=q.replies(c),r=list.find(x=>x.id===m.reply)
  const back=m.aside.length?`<p class="na-aside">${t(`Put aside: ${m.aside.length}.`,`已先放後面 ${m.aside.length} 家。`)} <button type="button" data-na="restore">${t('Bring back','放回來')}</button></p>`:''
  if(!c.company&&c.company!==undefined){delete shown[id];return `<div class="next-answer">${back||`<p>${t('No route fits yet. Change the terms first.','還沒有符合的通路，先調整條件。')}</p>`}</div>`}
  const copy=k=>`<button type="button" class="na-copy" data-na="${k}">${t('Copy this to ask the client','複製這句，拿去問客戶')}</button>`
  shown[id]={company:c.company??'',ask:q.ask(c)}
  return `<div class="next-answer"><p class="na-step">${t('Ask the client first','先問客戶這一句')}${c.company?` · ${esc(c.company)}`:''}</p>
    <p class="na-ask">${two(q.ask(c))}</p>${copy('copy-ask')}
    <p class="na-step">${t('What did they say?','他怎麼回答？')}</p>
    <div class="na-replies" role="group">${list.map(x=>`<button type="button" data-na="reply" data-v="${x.id}" aria-pressed="${x.id===m.reply}">${two(x.name??UNKNOWN)}</button>`).join('')}</div>
    <div class="na-then" role="status">${r?`<p>${two(r.do)}</p>${r.say?`<p class="na-step">${t('Then ask','接著問')}</p><p class="na-ask">${two(r.say)}</p>${copy('copy-say')}`:''}${r.off&&c.company?`<button type="button" data-na="aside">${t('Put this company aside, see the next','這家先放後面，看下一家')}</button>`:''}`:''}</div>${back}
    <p class="na-note">${t('Written in advance, for practice. Nothing is sent, and the list keeps its order.','預先寫好的建議，供練習用。不會寄出任何訊息，也不改名單排序。')}</p></div>`
}
// Returns true when the click was ours. redraw() draws the desk again; the button pressed keeps the focus.
export function nextClick(target,id,c,zh,redraw,el){
  const b=target.closest('[data-na]');if(!b) return false
  const m=of(id),k=b.dataset.na,t=(en,cn)=>zh?cn:en
  if(k.startsWith('copy')){
    const r=QUESTIONS[id].replies(c).find(x=>x.id===m.reply),line=(k==='copy-ask'?QUESTIONS[id].ask(c):r.say)[zh?1:0]
    navigator.clipboard.writeText(line).then(()=>{b.textContent=t('Copied. Paste it into your email or chat','已複製，貼到 email 或 LINE')},()=>{getSelection().selectAllChildren(b.previousElementSibling);b.textContent=t('Selected. Please copy it by hand','已選取，請手動複製')})
    return true
  }
  if(k==='reply') m.reply=m.reply===b.dataset.v?'':b.dataset.v
  if(k==='aside'){m.aside.push(c.key??c.company);m.reply=''}
  if(k==='restore'){m.aside=[];m.reply=''}
  redraw()
  ;(k==='reply'?el.querySelector(`[data-na=reply][data-v="${b.dataset.v}"]`):el.querySelector('[data-na=copy-ask],[data-na=restore]'))?.focus({preventScroll:true})
  return true
}
