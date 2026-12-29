import {factoryPane} from './factory.js?v=auto'
// These are independent merchandising examples. No study input enters the buyer model.
const widths = [53, 52.5, 68.6, 70, 106, 137]

// Scale the drops to the wall. The final narrow piece still needs another drop.
function dropDiagram(width,drops) {
  const strips = Array.from({length:drops},(_,i)=>{
    const x = width*i, size = Math.min(width,420-x)
    return `<rect x="${x}" y="0" width="${size}" height="32" fill="${size < width?'#ffda96':'#78b5a2'}" stroke="#0e3934" stroke-width="2"/>
      ${size<22?'':`<text x="${x+size/2}" y="21" text-anchor="middle" fill="#0b302c" font-size="16" font-weight="700">${i+1}</text>`}`
  }).join('')
  return `<svg class="study-wall" aria-hidden="true" viewBox="0 0 420 32">${strips}</svg>`
}

function packDiagram(packs,pack,panels) {
  return `<div class="study-packs" aria-hidden="true">${Array.from({length:packs},(_,i)=>
    `<span>${Array.from({length:pack},(_,j)=>`<i class="${i*pack+j>=panels?'spare':''}"></i>`).join('')}</span>`
  ).join('')}</div>`
}

function sizeDiagram(t,h,d) {
  const sizes=[[t('Height','高'),h,22],[t('Width','寬'),14,14],[t('Depth','深'),d,9]]
  return `<div class="study-size" aria-hidden="true">${sizes.map(([label,n,limit])=>
    `<span class="${n>limit?'over':''}">${label}<b>${n} / ${limit}</b></span>`).join('')}</div>`
}

function rollCase(t) {
  return {
    market: t('UAE · Wallpaper', '阿聯 · 壁紙'), image: 'wallpaper',
    title: t('Will six drops cover the wall?', '同一面牆，六幅貼得滿嗎？'),
    intro: t('Try 68.6 cm, then 70 cm on a 420 cm wall. One drop is one vertical strip.', '牆面寬 420 公分。先看 68.6，再試 70。每幅從上到下直貼。'),
    specs: [
      [t('Measure the roll', '卷寬與卷長'), t('Record width and length separately. 27 inches is 68.58 cm, or 68.6 to one decimal place.', '寬、長分開照錄。27 英吋等於 68.58 公分，取一位小數才是 68.6。')],
      [t('Check one SKU', '材質與對花'), t('Match face, backing, pattern repeat and dye lot to the same product code.', '表層、底材、花距及染批要對回同一款號，卷寬也要確認可用淨幅。')],
      [t('Find the buyer', '看誰進貨'), t('All six widths belong in a wallpaper search. The ranking trial covers only 53 and 106 cm.', '六種寬幅都屬壁紙範疇。名單只試算 53 和 106 公分。其他寬幅也值得追問誰負責進貨。')]
    ],
    options: [[t('Usable width per drop · cm', '每幅可用淨寬 · 公分'), widths, 68.6]],
    result([width]) {
      const drops = Math.ceil(4200 / Math.round(width * 10))
      const gap = Number((420 - 6 * width).toFixed(1))
      const why = gap > 0 ? t(`Six drops leave ${gap} cm uncovered.`, `六幅還差 ${gap} 公分。`) :
        gap === 0 ? t('Six drops fit exactly, with no trimming allowance.', '六幅剛好貼滿，沒有多留修邊量。') :
        t(`${drops} drops span ${width * drops} cm before trimming.`, `${drops} 幅合計 ${width * drops} 公分，再修去多餘的寬度。`)
      return [t(`${drops} drops`, `要 ${drops} 幅`), `420 ÷ ${width} ${4200 % Math.round(width * 10) ? '≈' : '='} ${Number((420 / width).toFixed(2))}`,
        why + t(' To quote rolls, also check wall height, roll length, trimming and pattern matching.', ' 幅數還不能當卷數。報卷數前另核牆高、卷長、修邊與對花耗損。'),dropDiagram(width,drops)]
    },
    ask: t('Do you import the rolls yourself, or replenish through a local distributor? Who approves a new range?', '你們自己進口，還是向當地代理補貨？要引進新系列，誰能決定？')
  }
}
function panelCase(t) {
  return {
    market: t('Germany · Curtains', '德國 · 窗簾'), image: 'curtain',
    title: t('Is the price for one panel or a pair?', '報價算一片，還是一對？'),
    intro: t('A 180 cm track, panels 145 cm wide when flat. The buyer wants the curtains to hang in folds.', '軌道寬 180 公分，每片攤平寬 145 公分。拉上後要留多少褶？'),
    specs: [
      [t('Width × drop', '成品寬 × 高'), t('Confirm flat width per panel, finished drop, heading and whether measurements are after washing.', '先問每片平鋪寬、完成高度和掛法，再確認是洗前或洗後尺寸。')],
      [t('Fullness', '褶量倍數'), t('Track width × fullness gives the minimum flat width. Check the style and the overlap.', '軌道寬乘上褶量倍數，才是需要的平鋪總寬。另核款式、搭接和縮水。')],
      [t('Pack and performance', '包裝與遮光'), t('Check the pack count and ask for a test method before promising a blackout level.', '每包片數會改變訂購量。買家要求遮光率時，先問測試方法和驗收值。')]
    ],
    options: [[t('Fullness', '褶量倍數'), [1.5, 2], 2, n => n+'×'],
      [t('Sold by', '銷售包裝'), [1, 2], 2, n => n===1?t('Single panel','單片裝'):t('Pair','兩片裝')]],
    result([ratio,pack]) {
      const required=180*ratio, panels=Math.ceil(required/145), packs=Math.ceil(panels/pack), pieces=packs*pack
      const difference=pieces>panels ? t(' A pair pack adds one extra panel.', ' 選兩片裝就要多買一片。') : ''
      return [t(`${packs} ${packs===1?'pack':'packs'} · ${pieces} panels`,`${packs} 包，共 ${pieces} 片`),
        `180 × ${ratio} = ${required} cm`,
        t(`At 145 cm each, you need at least ${panels} panels.`,`每片寬 145 公分，至少要 ${panels} 片。`)+difference+
        t(' Width only. Confirm whether the two sides must match.', ' 此處只估寬度，還要確認左右是否要對稱。'),packDiagram(packs,pack,panels)]
    },
    ask: t('Is the target price per panel or per pair? How full should the curtains look when closed?', '目標價是每片還是每對？拉上窗簾後，希望保留幾倍褶量？')
  }
}
function luggageCase(t) {
  return {
    market:t('US · Carry-on luggage','美國 · 登機箱'), image:'carryon',
    title:t('Will a 20-inch case fit the sizer?', '20 吋箱能進量箱架嗎？'),
    intro:t('Shell size is 20 × 14 × 9 in. The buyer’s limit is 22 × 14 × 9 in, wheels and handles included.', '箱體高、寬、深為 20 × 14 × 9 吋。買家要求含輪和提把最多 22 × 14 × 9 吋。'),
    specs:[
      [t('Measure all three sides','三邊量到最外緣'),t('Retract the trolley handle. Include wheels, fixed handles and any other protrusions.', '拉桿收妥，含輪子、固定提把、側腳與突出物，各量最外緣。')],
      [t('Check the configuration','擴充前後分開量'),t('Measure the packed bag both zipped and expanded. Allow for production variation.', '裝入物品後，收合與擴充各量一次。剛好壓線的尺寸還要考慮量產公差。')],
      [t('Agree on service','輪組與備件'),t('Record the wheel assembly, mounting holes and spare part number. Agree on labour and freight.', '核對輪組型號、孔距和替換料號，再談維修工資與寄件費由誰負擔。')]
    ],
    options:[[t('Added height · wheels and handle', '輪組與提把合計增加的高度'),[2,2.5],2.5,n=>t(`+${n} in`,`+${n} 英吋`)],
      [t('Expansion zip', '擴充拉鍊'),[0,1.5],0,n=>n?t('Open · +1.5 in','拉開 +1.5 吋'):t('Closed','收合')]],
    result([extra,zip]) {
      const h=20+extra, d=9+zip
      const over=[h>22?t(`Height +${h-22} in`,`高度超出 ${h-22} 吋`):'',d>9?t(`Depth +${d-9} in`,`深度超出 ${d-9} 吋`):''].filter(Boolean)
      return [over.length?t('Over the limit','超出要求'):t('At the limit','剛好壓線'),
        `${h} × 14 × ${d} in`,
        (over.length?over.join(t(', ','，')):t('No margin for variation','三邊都沒有餘量'))+
        t('. Check the buyer’s sizer and airline policy before making a promise.', '。各航空公司規定不同，先按指定量箱架實測，再回覆買家。'),sizeDiagram(t,h,d)]
    },
    ask:t('Which airline’s sizer applies? Must the case fit when expanded?', '要按哪家航空公司的量箱架驗收？擴充後也必須放得進去嗎？')
  }
}


// Clearances are dimensional screens only. A successful measurement still needs a fit test.
function clearance(t,limit,actual) {
  const spare=limit-actual
  return [spare<0?t(`${-spare} mm too wide`,`超出 ${-spare} mm`):
    spare===0?t('No clearance','沒有餘量'):t(`${spare} mm to spare`,`餘量 ${spare} mm`),
    `${limit} − ${actual} = ${spare} mm`]
}

function backpackCase(t) {
  return {
    market:t('SG + UAE · Backpack','新加坡＋阿聯 · 背包'), image:'backpack',
    title:t('Will the laptop clear the zip?', '放得下，拉鍊卻拉不上？'),
    intro:t('A staff laptop is 358 mm wide. Its sleeve adds 5 mm on each side. Try two clear opening widths.', '公司配發的筆電寬 358 mm，保護套左右各厚 5 mm。換個拉鍊淨開口，看看能否直放。'),
    specs:[
      [t('Device size','機身尺寸'),t('Screen diagonal alone cannot confirm fit. Measure the device with its sleeve on.', '螢幕吋數是對角線。帶套量機身長、寬、厚，別只看標示幾吋。')],
      [t('Usable opening','袋口淨寬'),t('Measure inside the zip stops and padding. Check corner clearance with the actual device.', '拉鍊拉到底，量兩端限位之間的淨寬，再看包邊與內墊是否卡住四角。')],
      [t('Production sample','量產樣'),t('Approve the fabric, padding and logo location on a loaded sample before bulk production.', '先定面料、內墊和商標位置，用實際負重的樣包檢查肩帶車縫與拉鍊。')]
    ],
    options:[[t('Zip opening','拉鍊淨開口'),[365,375],365,n=>n+' mm'],
      [t('Device','試裝方式'),[0,1],1,n=>n?t('With sleeve','連保護套'):t('Bare','裸機')]],
    result([opening,cover]){
      const width=358+10*cover
      return [...clearance(t,opening,width),width>opening?
        t('Too wide to slide straight in. Confirm the sleeve requirement before changing the pattern.', '直放會卡住。先問是否一定要連套收納，再決定要不要改版型。'):
        t('The width clears. Test the thickness, corners and zip closure on a sample.', '寬度有餘量。還要用樣包試厚度、四角及拉鍊能否順利拉合。')]
    },
    ask:t('Which laptop model will staff carry? Will they keep the sleeve on?', '員工配發哪款筆電？平常會連保護套一起放嗎？')
  }
}
function bowlCase(t) {
  return {
    market:t('Japan · Pet bowl','日本 · 摺疊水碗'), image:'bowl',
    title:t('Can 300 bowls ship in full cartons?', '300 個碗，分色後能裝整箱嗎？'),
    intro:t('The buyer wants 100 each of three colours. Each carton holds 12 bowls. Only full cartons can ship in this example.', '三色各 100 個，每箱裝 12 個。假設這次只出整箱，換個裝箱方式試試。'),
    specs:[
      [t('Folded size','摺疊尺寸'),t('Check open capacity, folded height and the dimensions of the packed bowl including the clip.', '攤開看容量，壓平看厚度。包裝連扣環一起量，才能核對外箱。')],
      [t('Body vs rim','碗身與硬圈'),t('Specify the body, rim and clip separately. Check the material before describing it as silicone.', '碗身、硬圈、扣環分開列材質。看到可摺疊，別直接填成矽膠。')],
      [t('Colour terms','三種條件'),t('An order may allow several colours but still require a minimum per colour and single-colour cartons.', '整單能混色、每色起訂量、同箱能否混色，三件事要分開確認。')]
    ],
    options:[[t('Carton rule','外箱要求'),[1,3],1,n=>n===1?t('One colour','一箱一色'):t('Mixed','允許混箱')]],
    result([mix]){
      const boxes=Math.ceil(100*mix/12)*(3/mix)
      return [t(`${boxes} cartons`,`${boxes} 箱`),`${boxes} × 12 = ${boxes*12}`,
        mix===1?t('Nine cartons per colour means 24 extra bowls. Ask to mix the remainders before changing the order.', '每色要 9 箱，會多 24 個。先談尾數混箱，不能擅自加單。'):
          t('Eight cartons per colour, then 4 of each colour in the last carton. Confirm labels and the per-colour minimum.', '每色先裝 8 箱，最後一箱三色各 4 個。另核箱標與每色起訂量。')]
    },
    ask:t('Can we mix colours in the last carton, and how should it be labelled?', '尾箱可以混色嗎？箱標要怎麼列色號和數量？')
  }
}
function umbrellaCase(t) {
  return {
    market:t('UK · Folding umbrella','英國 · 折疊傘'),image:'umbrella',
    title:t('Will the gift box close?', '傘收起來，禮盒能合上嗎？'),
    intro:t('The tray has a 300 mm slot. The supplier quotes the folded length without the sleeve. The sleeve adds 8 mm.', '禮盒內托的傘槽長 300 mm。工廠報的是裸傘收長，裝套後總長多 8 mm。'),
    specs:[
      [t('Open size','撐開尺寸'),t('Agree on straight canopy diameter or arc over the fabric. Also specify rib length and count.', '傘面直徑量兩端直線，弧長沿傘布量。另列傘骨長度與骨數。')],
      [t('Packed size','收傘尺寸'),t('Include the tip, handle, sleeve and strap. Check the thickest point against the tray.', '收長含傘頭及握把，套袋後再量最厚處，別漏掉手繩和包裝。')],
      [t('Artwork','印刷位置'),t('Approve the logo on an open panel and check the folded set in its final packaging.', '確認印幾片傘布、商標是否跨骨。收好後和背包一起試裝。')]
    ],
    options:[[t('Folded length without sleeve','裸傘收長'),[288,296],296,n=>n+' mm']],
    result([length]){
      const packed=length+8, gap=300-packed
      return [gap<0?t(`${-gap} mm too long`,`超長 ${-gap} mm`):t(`${gap} mm left`,`剩 ${gap} mm`),
        `${length} + 8 = ${packed} mm`,gap<0?t('Hold the tray order. Try a shorter model or change the slot before approving the tooling.', '先別開內托模具。改短傘型或加長傘槽，整套試裝後再定案。'):t('Length fits on paper. Check thickness and packing tolerance with a physical sample.', '長度初步合適。還要拿實物驗厚度和包裝公差。')]
    },
    ask:t('Does the size limit apply to the bare umbrella or to the packed gift?', '限長量裸傘，還是含傘套、吊牌的整份禮品？')
  }
}
function flaskCase(t) {
  return {
    market:t('Australia · Insulated bottle','澳洲 · 保溫瓶'),image:'flask',
    title:t('How much can you pour in and still close the lid?', '裝到哪裡，才算 500 mL？'),
    intro:t('A sample holds 520 mL to the brim. The buyer needs 500 mL with the lid fitted. Compare the headspace required by two lids.', '樣瓶滿口可盛 520 mL。買家要的是能蓋好蓋子的 500 mL。兩種蓋型需要不同的預留空間。'),
    specs:[
      [t('Usable volume','容量口徑'),t('Separate brimful volume from the agreed fill line. Test the specified bottle and lid together.', '滿口容量與約定裝水線分開記。用指定瓶身、瓶蓋一起量。')],
      [t('Heat retention','保溫條件'),t('Record start temperature, room temperature, fill volume, elapsed time and final reading.', '要談保溫幾小時，先定初溫、室溫、水量、時長和最低終溫。')],
      [t('Seal and finish','密封與外觀'),t('Check the gasket, leak test, body coating and logo on the approved assembly.', '瓶蓋另核密封圈與測漏方式，瓶身確認塗層、印刷和核准色樣。')]
    ],
    options:[[t('Headspace by lid','依蓋型預留空間'),[20,40],40,n=>n+' mL']],
    result([space]){
      const usable=520-space
      return [t(`${usable} mL usable`,`可裝 ${usable} mL`),`520 − ${space} = ${usable}`,
        usable<500?t('Short by 20 mL. Ask for a different lid or body before approving the capacity claim.', '比要求少 20 mL。先換蓋型或瓶身，再確認能否標示這個容量。'):
          t('Exactly at the target. Verify the fill line and leak test on production samples.', '剛好達標。量產樣仍要實測裝水線、旋蓋和漏水情況。')]
    },
    ask:t('Which fill line and lid will you use to verify the capacity?', '驗收容量時用哪一條裝水線、配哪一款蓋子？')
  }
}
function socketCase(t) {
  return {
    market:t('US · Socket set','美國 · 套筒組'),image:'tools',
    title:t('Which end is 3/8 inch?', '買家寫 3/8 吋，指的是哪一端？'),
    intro:t('One line on a 42-piece list calls for a 3/8-inch ratchet drive and a 10 mm hex opening. Check both ends of the socket.', '42 件組裡有一支套筒要接 3/8 吋棘輪扳手，另一端要套住對邊 10 mm 的六角螺帽。'),
    specs:[
      [t('Square drive','方孔端'),t('Match the square drive to the ratchet. Confirm any adapter separately.', '方孔接扳手，尺寸要相配。若靠轉接頭，另核轉接頭是否隨組附上。')],
      [t('Socket opening','工作端'),t('List metric or inch openings, point count and depth for each socket.', '逐支列公制或英制、開口尺寸、六角或十二角，以及長短套筒。')],
      [t('Packing list','套組明細'),t('Count sockets, extensions, bits and handles separately. Confirm what the stated count includes.', '套筒、接桿、批頭和手柄分開點數。件數相同，明細也可能不同。')]
    ],
    options:[[t('Square drive','方孔端'),['1/4','3/8'],'3/8',n=>n+'″'],[t('Hex opening','六角工作端'),['3/8″','10 mm'],'3/8″']],
    result([drive,hex]){
      const gaps=[drive!=='3/8'?t('drive','方孔端'):'',hex!=='10 mm'?t('opening','工作端'):''].filter(Boolean)
      return [gaps.length?t('Check the spec','規格不符'):t('Both ends match','兩端符合'),drive+'″ × '+hex,
        hex!=='10 mm'?t(`Mismatch on the ${gaps.join(' and ')}. A 3/8-inch opening measures 9.525 mm. The buyer specified 10 mm.`,`${gaps.join('與')}不符。3/8 吋換算為 9.525 mm，不能當成指定的 10 mm。`):
        drive!=='3/8'?t('Mismatch on the drive. The 10 mm opening fits, but the square drive must be 3/8 inch.', '方孔端不符。工作端 10 mm 合適，但扳手需要 3/8 吋方孔。'):
        t('This socket matches on both dimensions. Verify the other pieces against the list.', '這一支的兩個尺寸都對了，還得依明細逐項核對其他件。')]
    },
    ask:t('Can you list drive size and socket opening in separate columns for each item?', '能否逐支分兩欄列出方孔尺寸和工作端開口？')
  }
}

const studies={
  ae:rollCase, de:panelCase, us:luggageCase, sg:backpackCase, jp:bowlCase,
  uk:umbrellaCase, au:flaskCase, 'tools-us':socketCase
}
const names={ae:['Roll widths','卷寬實算'],de:['Pack sizes','片數實算'],us:['Case size','外尺寸實算'],
  sg:['Bag fit','背包試裝'],jp:['Packing','裝箱實算'],uk:['Gift fit','收傘試裝'],au:['Volume','容量實算'],'tools-us':['Sockets','套筒配對']}

// Each opening is a fresh standalone example with preset values only.
function openStudy(id,zh){
  const t=(en,cn)=>zh?cn:en
  const s=studies[id](t)
  const selected=s.options.map(o=>o[2])
  const dialog=document.createElement('dialog')
  dialog.className='study-sheet'
  dialog.setAttribute('aria-labelledby','study-title')
  dialog.setAttribute('closedby','any')
  dialog.innerHTML=`
    <div class="study-bar"><span>TRADE<span>RADAR</span>　/　${s.market}</span>
      <button type="button" autofocus aria-label="${t('Close','關閉')}" data-dismiss>×</button></div>
    <div class="study-body">
      <div class="study-spec">
        <img src="${s.image}-800.webp" alt="">
        <h3>${t('Before quoting','報價前先確認')}</h3>
        <dl>${s.specs.map(([key,line])=>`<div><dt>${key}</dt><dd>${line}</dd></div>`).join('')}</dl>
      </div>
      <div class="study-case">
        <small>${t('SPEC CHECK','規格實戰')}　/　${t('Worked example','情境示範')}</small>
        <h2 id="study-title">${s.title}</h2><p>${s.intro}</p>
        ${s.options.map(([title,choices,,format=String],i)=>`<fieldset><legend>${title}</legend><div>${choices.map((v,j)=>`<button type="button" data-option="${i}" data-choice="${j}" aria-pressed="${v===selected[i]}">${format(v)}</button>`).join('')}</div></fieldset>`).join('')}
        <div class="study-result" role="status" aria-atomic="true"></div>
        <div class="study-ask"><b>${t('Ask the buyer','下一句問買家')}</b><p>${s.ask}</p></div>
        <button type="button" data-factory class="sf-go">${t('Find a factory for these specs','帶著這組規格找工廠')} →</button>
        <footer>${t('Demo only. Outcomes unverified. Your shortlist stays unchanged.','示範資料，成效未驗證。這裡的試算不改動買家排名。')}</footer>
      </div>
    </div>`
  const update=()=>{
    const [headline,math,note,chart='']=s.result(selected)
    dialog.querySelector('.study-result').innerHTML=`<div><strong>${headline}</strong><span>${math}</span></div>${chart}<p>${note}</p>`
  }
  const body=dialog.querySelector('.study-body')
  const factory=document.createElement('div')
  factory.className='sf-panel'
  factory.hidden=true
  dialog.append(factory)
  const toggle=on=>{
    body.hidden=on
    factory.hidden=!on
    if(on)factoryPane(factory,id,t,s,selected)
    else factory.replaceChildren()
    dialog.setAttribute('aria-labelledby',on?'sf-title':'study-title')
    dialog.scrollTop=0
    dialog.querySelector(on?'#sf-title':'[data-factory]').focus()
  }
  dialog.onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    if(btn.hasAttribute('data-dismiss'))return dialog.close()
    if(btn.hasAttribute('data-factory'))return toggle(true)
    if(btn.hasAttribute('data-back'))return toggle(false)
    if(!btn.hasAttribute('data-option'))return
    const {option,choice}=btn.dataset
    selected[option]=s.options[option][1][choice]
    for(const b of btn.parentElement.children)b.setAttribute('aria-pressed',String(b===btn))
    update()
  }
  dialog.onclose=()=>dialog.remove()
  document.body.append(dialog)
  update()
  dialog.showModal()
}

export function showProductStudy(host,id,zh,easy){
  // Keep the original steps and their listeners in place when the desk rerenders.
  const present=host.querySelector('.study-entry')
  if(present && !studies[id])present.replaceWith(present.firstElementChild)
  if(!studies[id])return
  const anchor=host.querySelector(easy?'.ez-say':'ol')
  if(!anchor)return
  let button=host.querySelector('#tradeStudy')
  if(!button){
    const row=document.createElement('div')
    row.className='study-entry'
    button=document.createElement('button')
    button.type='button'
    button.id='tradeStudy'
    button.setAttribute('aria-haspopup','dialog')
    anchor.before(row)
    row.append(anchor,button)
  }
  button.textContent=names[id][zh?1:0]
  button.onclick=()=>openStudy(id,zh)
}
