import { money, days } from '../case.js?v=auto'
import { bottleTrial } from '../../trade-radar/trial-model.js?v=auto'
import { wheelCosts } from '../../trade-radar/negotiation/terms.js?v=auto'

// Only the original, localized Station sample enters the exercise. The additional
// terms are hypothetical and never change the order, its approvals or its review book.
const fmt=n=>Number(n.toFixed(2)).toLocaleString('en-US',{maximumFractionDigits:2})
const usd=n=>(n<0?'−':'')+'US$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2})
const row=(title,details,value,math,pass,proof=false)=>({title,details,value,math,pass,proof})
const balance=(title,details,lot,expense,proof=false)=>{
  const left=Math.round((lot.left-expense)*100)/100
  return row(title,details,usd(left),usd(lot.left)+' − '+usd(expense),left>0,proof)
}

export function judgmentCase(c,zh){
  const t=(cn,en)=>zh?cn:en
  const lot=money(c), qty=lot.qty
  const common={
    id:c.id, name:c.title, image:c.product.image.replace('-1200.', '-800.'),
    basis:t('原案試算','Sample terms')+' · '+fmt(qty)+' '+c.product.unit+' × '+usd(c.inputs.price.v),
    measure:t('預估訂單貢獻','Estimated contribution')
  }
  switch(c.id){
    case 'jp-pet-bowl': {
      const fee=180
      return {...common,
        question:t('買方說有報告，還要再驗嗎？','Does the buyer’s existing report cover this bowl?'),
        draft:t('原單只剩 US$140。先查舊報告能不能沿用，再談誰付檢驗費。','Only US$140 remains. Check whether the report applies before agreeing who pays for a test.'),
        choices:[t('先核對報告','Check the report'),t('先談檢驗費','Negotiate the fee')],
        challenge:[t('同一種矽膠，換了色料，原報告還涵蓋這一色嗎？','Same silicone, different pigment. Does the report cover this colour?'),t('就算買方付錢，誰能證明送驗的就是這一款？','Even if the buyer pays, who confirms the tested item matches?')],
        rule:t('先拿到這一色的適用證明','Require evidence for this colour'),
        ask:t('請品管向實驗室核對色料、型號與報告適用範圍。','Ask quality to verify the pigment, model and report scope with the lab.'),
        rows:[
          balance(t('沿用舊報告','Existing report'),t('假設不另收費。舊報告只有材質名稱，尚未比對色號。','Assume no extra fee. The old report names the material but the colour is unchecked.'),lot,0),
          balance(t('換色重驗','New pigment'),t('實驗室確認要重驗。我方另付 US$180，原單的檢驗費仍保留。','The lab requires a new test. We pay an extra US$180 on top of the original costs.'),lot,fee),
          balance(t('雙方分攤','Split the fee'),t('新色報告已核對，雙方書面同意各付一半。','The report matches the new colour. A written agreement splits the fee equally.'),lot,fee/2,true)
        ]}
    }
    case 'de-curtain': {
      const wash=(title,before,shrink,proof=false)=>{
        const after=Math.round(before*(100-shrink))/100
        return row(title,proof?t('整片試洗已確認。追加用布成本仍須重報。','Full-panel test confirmed. Reprice the extra fabric.'):t('布樣推估，還沒有整片試洗紀錄。','Swatch estimate only. No full-panel test yet.'),
          fmt(after)+' cm',before+' cm × '+(100-shrink)+'%',Math.abs(after-245)<=2,proof)
      }
      return {...common,
        question:t('客戶要 245 公分，是洗前還是洗後？','Does 245 cm mean before or after washing?'),
        draft:t('假設買方要洗後 245 ± 2 公分。洗前做 250 公分，看來有留餘量。','Assume the buyer needs 245 ± 2 cm after washing. A 250 cm panel looks long enough.'),
        choices:[t('先留 5 公分','Allow 5 cm'),t('先問洗法','Check wash method')],
        challenge:[t('如果買方的洗法讓布縮 4%，多留 5 公分夠嗎？','If the buyer’s wash shrinks fabric by 4%, is the extra 5 cm enough?'),t('布樣過關，打孔、車縫後的整片也會一樣嗎？','Will a sewn panel with eyelets behave like the swatch?')],
        measure:t('洗後長度 · 驗收範圍 243–247 cm','Washed length · target 243–247 cm'),
        rule:t('先看整片試洗紀錄','Require a full-panel wash record'),
        ask:t('請工廠按買方洗法試洗成品，回傳前後量尺照片。','Ask the factory for before-and-after measurements using the buyer’s wash method.'),
        rows:[wash(t('縮 2%','2% shrink'),250,2),wash(t('縮 4%','4% shrink'),250,4),wash(t('改做 255 cm','Start at 255 cm'),255,4,true)]}
    }
    case 'ae-wallpaper': {
      const wall=(title,other,accepted,proof,details)=>{
        const usable=qty-other+accepted
        return row(title,details,fmt(usable)+t(' 卷',' rolls'),qty+' − '+other+' + '+accepted,usable>=qty,proof)
      }
      return {...common,
        question:t('卷數夠了，同一面牆能貼完嗎？','Enough rolls, but will the wall match?'),
        draft:t('工地需要 500 卷。先點數，再看每面牆能否用同一批號。','The site needs 500 rolls. Check how many are usable by wall, not just the delivery total.'),
        choices:[t('先點卷數','Count rolls'),t('先分牆面','Map the walls')],
        challenge:[t('其中 20 卷是另一染批，工地願意混貼嗎？','Twenty rolls are from another dye lot. Can the installer mix lots?'),t('分區貼能省下補貨時間，但誰簽認交界的色差？','Separate rooms may avoid a reorder. Who signs off the colour change?')],
        measure:t('可用卷數 · 需求 500 卷','Usable rolls · 500 needed'),
        rule:t('先看現場試貼簽認','Require signed site swatches'),
        ask:t('請施工方按牆面標批號，讓買方簽回試貼照片。','Have the installer map lots by wall and get written buyer acceptance of test panels.'),
        rows:[
          wall(t('同批到齊','One dye lot'),0,0,false,t('全為同批，尚未收到試貼簽認。','All rolls match the lot. Site sign-off is pending.')),
          wall(t('混入 20 卷','20 off-lot'),20,0,false,t('同一面牆不能混批，這 20 卷先不計。','One wall must use one lot. Exclude 20 rolls for now.')),
          wall(t('另室使用','Separate room'),20,20,true,t('買方簽認試貼，另室正好用完 20 卷，不混貼。','The buyer signs the test panel. A separate room takes the other 20 rolls.'))
        ]}
    }
    case 'us-carryon': {
      const wheels=(title,mode,labour,proof=false)=>{
        const {parts,shipping}=wheelCosts(mode,10)
        const logistics=parts+shipping
        return balance(title,t(`10 組備輪含寄送 ${usd(logistics)}，另計當地工資 ${usd(labour)}。不含退件。`,
          `Ten kits with shipping: ${usd(logistics)}. Local labour: ${usd(labour)}. Returns excluded.`),lot,logistics+labour,proof)
      }
      return {...common,
        question:t('輪子一組只要兩美元，保固能全包嗎？','Wheel kits cost US$2. Can we cover all repairs?'),
        draft:t('先試算 10 組。只看零件和郵資有餘額，還要問誰付當地維修。','Try ten kits. Parts and postage fit, but who pays for local repairs?'),
        choices:[t('逐件寄輪組','Post each kit'),t('找當地維修點','Use a local shop')],
        challenge:[t('寄到了，誰付拆輪、安裝與測試的工資？','After delivery, who pays for removal, fitting and testing?'),t('若每件工資 US$60，整批寄和分寄差多少？','At US$60 labour per repair, what does bulk shipping save?')],
        rule:t('先取得維修費與分寄責任書','Require written service terms'),
        ask:t('請售後向維修點索取工資表，請買方簽認當地分送責任。','Get a labour schedule from the repair shop and written local distribution terms from the buyer.'),
        rows:[wheels(t('買方付工資','Buyer pays labour'),0,0),wheels(t('我方付工資','We pay labour'),0,600),wheels(t('簽認整批寄','Bulk agreed'),1,600,true)]}
    }
    case 'sg-backpack': {
      const offer=(title,n,cut,details,proof=false)=>{
        const price=Math.round(c.inputs.price.v*(100-cut))/100
        const m=money(c,{qty:n,price})
        return row(title,details,usd(m.left),fmt(n)+' × '+usd(price)+' − '+usd(m.cost),m.left>0,proof)
      }
      return {...common,
        question:t('買方說會加到 500 個，今天能先折 5% 嗎？','Give 5% off now for a promise of 500 bags?'),
        draft:t('工廠有數量級距。先拆開今天下單的量和未來可能追加的量。','Factory prices change at volume breaks. Separate this order from possible reorders.'),
        choices:[t('先談折扣','Discuss the discount'),t('先要採購單','Ask for a PO')],
        challenge:[t('若採購單只寫 300 個，還拿得到 500 個的成本嗎？','Can a PO for 300 unlock the 500-unit cost?'),t('兩張不同規格的訂單，工廠一定同意合併嗎？','Would the factory pool two different specifications?')],
        measure:t('按已列成本 · 另核資金成本','Contribution before financing'),
        rule:t('先核對同規格數量與工廠回簽','Require matched PO and factory confirmation'),
        ask:t('請業務取得同規格採購單，再請工廠回簽數量級距與排程。','Get a matching PO and written factory confirmation of the price break and schedule.'),
        rows:[
          offer(t('原價','List price'),qty,0,t('先按 300 個估算，級距與排程待回簽。','Price 300 units for now. Factory confirmation pending.')),
          offer(t('口頭加量','Verbal forecast'),qty,5,t('書面只有 300 個。另 200 個未承購，先按 300 個算折價。','Only 300 in writing. Exclude 200 uncommitted units when costing the discount.')),
          offer(t('500 個回簽','500 confirmed'),500,5,t('假設同規格 500 個已回簽，工廠確認級距與排程。','Assume 500 matching units in writing, with factory pricing and schedule confirmed.'),true)
        ]}
    }
    case 'uk-umbrella': {
      const duration=days(c).total
      const deadline=85
      const buffer=(title,delay,local,proof=false)=>{
        const left=deadline-duration-delay-local
        return row(title,t(`活動距今 ${deadline} 天。原案到港 ${duration} 天，簽樣另延 ${delay} 天，清關與派送 ${local} 天。`,
          `Event in ${deadline} days. Port arrival takes ${duration} days, plus ${delay} for sign-off delay and ${local} for clearance and delivery.`),
          left<0?t(`晚 ${-left} 天`,`${-left} days late`):t(`剩 ${left} 天`,`${left} days left`),
          [deadline,duration,delay,local].join(' − '),left>=0,proof)
      }
      return {...common,
        question:t('活動前一週到港，能保證如期拿到傘嗎？','At port a week early. Will the umbrellas reach the event?'),
        draft:t('船期只到港。活動用傘得算到會場簽收。','The vessel schedule ends at port. The customer needs delivery at the venue.'),
        choices:[t('先看船期','Check sailing'),t('倒推簽樣日','Work back to sign-off')],
        challenge:[t('若買方晚一週簽傘面，還剩幾天清關？','What if canopy approval slips by a week?'),t('貨代保證到港，但誰確認最後一段派送？','The forwarder covers port arrival. Who confirms the last mile?')],
        measure:t('活動日之前的餘裕','Time left before the event'),
        rule:t('先取得到場時段與簽樣日','Require venue slot and approval date'),
        ask:t('請買方回簽傘面，請貨代書面確認清關與送抵會場的時段。','Get canopy sign-off and written clearance and venue delivery slots.'),
        rows:[buffer(t('如期簽樣','On time'),0,4),buffer(t('晚簽一週','Week late'),7,4),buffer(t('鎖定到場日','Slot confirmed'),2,3,true)]}
    }
    case 'au-flask': {
      const lids=(title,route,firm,details,proof=false)=>{
        const trial=bottleTrial(route,firm)
        return row(title,details,usd(trial.exposure/100),t(`備用 ${trial.parts} 個蓋 × US$0.80，先墊 ${usd(trial.heldCost/100)}`,
          `${trial.parts} extra lids × US$0.80, ${usd(trial.heldCost/100)} tied up`),trial.exposure===0,proof)
      }
      return {...common,
        question:t('首批 300 支，為了同色多備 700 個蓋，誰買單？','Who pays for 700 extra lids on a 300-bottle trial?'),
        draft:t('瓶蓋要做 1,000 個。全年預估量和書面承購量要分開。','Matching lids need a run of 1,000. Separate the annual forecast from firm purchases.'),
        choices:[t('先用現貨黑蓋','Start with black lids'),t('先談同色蓋','Discuss matching lids')],
        challenge:[t('黑蓋沒有餘料，買方卻指定品牌色，樣品誰簽？','Black lids avoid surplus. Who signs off a colour change?'),t('明年品牌換色，買方還願意接剩下的蓋子嗎？','If the brand changes colour next year, who takes the remaining lids?')],
        measure:t('未承購的庫存成本 · 非已實現損失','Uncovered inventory · not a realized loss'),
        rule:t('先核對簽色樣與取消責任','Require colour and cancellation terms'),
        ask:t('請買方簽回蓋色、提貨期限與換色後餘蓋的承購責任。','Ask the buyer to sign off the colour, collection date and liability for unused lids.'),
        rows:[
          lids(t('現貨黑蓋','Black lids'),'stock',300,t('無需預留，但買方尚未簽色樣。','No reserve required. Colour acceptance pending.')),
          lids(t('僅有預估','Forecast only'),'lids',300,t('指定色全年預估 1,200 支，目前只承購 300 支。','The annual forecast is 1,200 matching bottles. Only 300 are committed.')),
          lids(t('書面承購','Signed call-off'),'lids',1200,t('假設買方簽認同色 1,200 支與取消責任。仍有墊款，不提前認列收入。','Assume signed colour, cancellation and purchase terms for 1,200. Cash is still tied up. No early revenue.'),true)
        ]}
    }
    case 'us-tools': {
      const revise=(title,unit,details,proof=false)=>balance(title,
        details+t(` 每組重工費 ${usd(unit)}，共 ${qty} 組。`,` Extra cost: ${usd(unit)} × ${qty} sets.`),lot,unit*qty,proof)
      return {...common,
        question:t('都是 42 件組，英制和公制配錯要花多少？','Both have 42 pieces. What if the socket sizes are wrong?'),
        draft:t('先看套筒尺寸，不只核對總件數。原案是 CIF 美西，未含美國進口稅與倉派。','Match socket sizes as well as piece count. This CIF quote excludes US duty and local handling.'),
        choices:[t('先核件數','Check the count'),t('先核尺寸表','Check the size list')],
        challenge:[t('每盒都裝滿，買方指定的英制套筒卻少兩支，誰付重工費？','Two required SAE sizes are missing despite a full case. Who pays for rework?'),t('圖紙改了版號，工廠照哪一版裝盒？','The drawings changed. Which revision did the packing team use?')],
        rule:t('先拿到簽回的逐件配置表','Require the signed component list'),
        ask:t('請買方和工廠共同簽回 42 件尺寸表、版號及首盒照片。','Have buyer and factory confirm the 42 sizes, revision and first packed set photo.'),
        rows:[
          revise(t('只點件數','Count only'),0,t('先按無重工估算，尺寸表待簽。','Assume no rework. Size list unsigned.')),
          revise(t('裝錯兩支','Two wrong sizes'),4,t('每盒要換件、重貼彩套。','Replace parts and relabel every set.')),
          revise(t('裝盒前攔下','Caught early'),1,t('雙方簽回新版，裝盒前換料。','New revision signed. Swap parts before packing.'),true)
        ]}
    }
    default: return null
  }
}

export function verdict(item,strict) {
  if(!item.pass)return 'hold'
  if(strict && !item.proof)return 'check'
  return 'review'
}
