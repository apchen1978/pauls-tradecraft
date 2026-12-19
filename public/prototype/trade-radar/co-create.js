// Reconstruct one research decision. No network research or free-text inference.
const examples = {
  exact: {
    step:['只找同寬的現貨','Only consider matching widths'],
    result:['這家先不列入。','Set this company aside.'],
    why:['如果客戶要補同規格的貨，這樣篩很快。若目標是引進新系列，你可能漏掉一家具備進口能力的經銷商。','Useful for replenishing a specific item. For a new collection, this could hide an experienced importer.'],
    idea:['先找有同寬品項的品牌，再從品牌的阿聯經銷名錄往回查。要不要另留一份「能進口、寬度不同」的備查名單？','Start with brands carrying this width and trace their UAE dealers. Keep a separate list of importers carrying other widths?'],
    rule:['本輪只列有同寬住宅卷材證據的公司。不同寬度另記原因，不推論它沒有進口能力。','Require documented residential rolls of the same width. Record other widths separately without inferring lack of importing capability.']
  },
  import: {
    step:['先查進口能力，寬度留待核對','Check import capability first'],
    result:['保留線索，先別寄樣。','Keep the lead. Wait on samples.'],
    why:['53 公分不妨礙它引進新系列。但買得到海外貨，可能只是向本地代理補貨。','A 53 cm range need not rule out a new collection. A local agent might supply those imported goods.'],
    idea:['試著從家居零售商的壁紙品項反查。除了產地，還要找誰能換供應商。若只能經代理補貨，下一站該查誰？','Work back from the wallpaper range of home retailers. Who can change suppliers? If stock comes through an agent, who should we research next?'],
    rule:['先查成品壁紙進口能力。68.6 公分是供貨提案，不作初篩門檻。另核對能否引進新系列。','Check finished wallpaper import capability first. Treat 68.6 cm as the offer, not a discovery filter. Verify new collection approval separately.']
  },
  channel: {
    step:['從選品通路找能拍板的人','Trace who selects the range'],
    result:['沿著樣冊，往上找一層。','Follow the sample book upstream.'],
    why:['展間能讓設計師看到花色。要知道誰能把你的產品放進下一本樣冊，還得分清選材和下單的人。','A showroom can influence designers. Find out who signs the order and who decides what goes in the next sample book.'],
    idea:['查品牌經銷名錄，再對照展間的代理系列。若品牌名稱很像，怎麼確認一家做壁紙，另一家做的其實是石膏牆板？','Compare the maker’s dealer list with the showroom’s brands. Could a similarly named supplier actually sell plaster panels instead of wallpaper?'],
    rule:['從品牌與樣冊反查經銷關係。核對原廠網域、產品類別和授權地區，分開記錄選材人與下單人。','Trace distribution through brands and sample books. Verify manufacturer domain, category and territory. Separate specifiers from buyers.']
  }
}
const evidence = {
  catalogue:[['再找一份同款型錄','Find another catalogue'],['能再核對產品，仍不知道誰買貨。兩份型錄也可能來自同一品牌。','Useful for checking the product. Both catalogues may come from one brand and neither identifies the buyer.']],
  approval:[['查誰能批准新供應商','Identify the supplier approver'],['先找新品引進紀錄，再問由哪個部門核准。本例尚未取得答覆，不能寫成已確認。','Look for a range launch, then ask which department approved it. No reply has been received in this exercise.']],
  agent:[['查海外貨是誰進口的','Trace the importer'],['核對供貨鏈。代理代辦進口時，經銷商仍可能掌握採購權，兩個角色要分開記。','Trace the supply chain. A distributor may approve purchases while an agent handles the import. Record both roles.']]
}

export function coCreate(host,zh,state){
  const t=pair=>pair[zh?0:1]
  const {route,check}=state
  const selected=examples[route]
  const choices=(items,field)=>Object.entries(items).map(([id,row],i)=>
    `<button data-co="${field}" data-pick="${id}"><span>0${i+1}</span>${t(field==='route'?row.step:row[0])}<i aria-hidden="true">↗</i></button>`).join('')
  const intro=`<h1>${t(['你會怎麼帶一位<br>AI 海外業務助理？','How would you train<br>an AI sales assistant?'])}</h1>
    <p>${t(['你有一款 68.6 公分的住宅無紡壁紙，要在阿聯找第一批買家。助理交來一份搜尋計畫。','You want UAE buyers for a new 68.6 cm nonwoven wallpaper. Your assistant has a plan.'])}</p>
    <div class="co-note"><b>${t(['AI 的第一稿 · 模擬','AI first draft · Simulation'])}</b>${t(['「我只找已經在賣 68.6 公分壁紙的公司，這樣比較準。」','“I’ll narrow the search to companies already selling 68.6 cm wallpaper.”'])}</div>
    <h2>${t(['你會請它怎麼找？','How would you brief your assistant?'])}</h2>
    ${choices(examples,'route')}`
  let body=intro
  if(selected){
    body=`<h1>${t(selected.result)}</h1>
      <p>${t(selected.why)}</p>
      <div class="co-note"><b>${t(['AI 提議換個查法 · 模擬','A second route from AI · Simulation'])}</b>${t(selected.idea)}</div>
      <h2>${t(['如果只能再查一件事？','One more check. What matters most?'])}</h2>
      ${choices(evidence,'check')}`
    if(check){
      body=`<h1>${t(['寫給 AI 的下一個任務','Make the next search smarter.'])}</h1>
        <div class="co-note"><b>${t(evidence[check][0])}</b>${t(evidence[check][1])}</div>
        <label for="coBrief">${t(['你的 AI 工作指令 · 可以直接改寫','Your AI brief · Edit in place'])}</label>
        <textarea id="coBrief" rows="7" maxlength="2500"></textarea>
        <small>${t(['只在本頁編輯，不會送出。請勿填入客戶個資。','Edits stay on this page. Leave out private customer details.'])}</small>
        <div class="co-tools"><button data-co="copy">${t(['複製指令','Copy brief'])}</button><button data-case="replay">${t(['換背包，挑戰寄樣決策 →','Try the backpack decision →'])}</button></div>
        <span role="status"></span>`
    }
  }
  host.innerHTML=`<div class="co-board">
    <section class="co-left">
      <div class="co-label">TRADERADAR　/　${t(['第一張訂單之前','BEFORE THE FIRST ORDER'])}</div>
      <img src="wallpaper-800.webp?v=2" width="800" height="533" alt="${t(['半展開的植物紋壁紙','A partly unrolled botanical wallpaper'])}">
      <div class="co-paper">${!selected?
        `<b>PAUL × AI</b><p>${t(['帶業務團隊時，怎麼把自己選客戶的經驗教給新人？這次，換你帶 AI。','How do you pass your judgment on to a new sales rep? This time, train an AI assistant.'])}</p>`:
        check?`<b>${t(['Paul 的實際修正 · 摘意','Paul’s field note · Paraphrased'])}</b><p>${t(['68.6 公分是我們能賣的規格。開發新系列時，先看對方有沒有進口壁紙的能力。','68.6 cm is what we offer. For a new range, I first look for the ability to import wallpaper.'])}</p>`:
        `<b>${t(['杜拜展間 · 合成線索','Same company · Synthetic lead'])}</b><p>${t(['杜拜家居展間在賣歐洲製 53 公分成品壁紙。誰負責進口、誰能核准新品，資料沒寫。','A Dubai showroom sells European 53 cm wallpaper rolls. No importer or supplier approver is named.'])}</p>`}
      </div>
    </section>
    <section class="co-right">
      <div class="co-bar"><b>0${check?3:route?2:1} / 03　${t(check?['留下方法','Write the brief']:route?['追查證據','Test evidence']:['修正假設','Challenge the filter'])}</b>${route?`<button data-co="back">${t(['← 上一步','← Back'])}</button>`:''}</div>
      ${body}
    </section>
  </div>
  <div class="fo-foot"><span>${t(['據實際研究過程改編 · 線索與對話為示範 · 無即時搜尋','Based on a research exercise · Simulated leads and dialogue · No live search'])}</span><div>
    <button data-case="help">${t(['使用導覽','Guide'])}</button><button data-case="desk">${t(['直接進工作台 →','Open workspace →'])}</button>
  </div></div>`
  if(check){
    const area=host.querySelector('textarea')
    area.value=state.edits[route+check+zh]??[
      t(['為 68.6 公分住宅無紡壁紙研究阿聯買家。','Research UAE buyers for 68.6 cm nonwoven residential wallpaper.']),
      t(selected.rule),
      t(['優先查核','Check first'])+' — '+t(evidence[check][0])+(zh?'。':'.'),
      t(['另提一條我忽略的通路，說明什麼證據會推翻它。逐家列原始來源、日期、推論、未知及下一問。找不到就明說。由我決定是否聯絡、報價或寄樣。','Suggest one overlooked channel and a reason to reject it. For each lead give sources, dates, inferences, unknowns and one next question. Report gaps. Leave contact, quotes and samples to me.'])
    ].join('\n')
    area.oninput=()=>{state.edits[route+check+zh]=area.value}
  }
}
