import { pendingCheck } from './own-checks.js?v=auto'
import {traits,traitFields} from './own-traits.js?v=auto'
import {units,measured} from './own-model.js?v=auto'

const format = n=>n.toLocaleString('en-US',{maximumFractionDigits:4})
const initial = {minimum:'2500',setup:'200',width:'53',length:'10',extra:'5',reserve:'100',
  per:'2',stock:'3800',make:'28',transit:'12',limit:'35',service:'120',
  shipping:'300',duty:'0',days:'60',rate:'8',twd:'32',stress:'29.5',share:'70',
  mix:'1000 600 400',colorMin:'600',nominal:'270',actual:'270.63',tolerance:'2',
  customPer:'1',partMin:'2500',partCost:'0.80'}

export function optionsPanel(t) {
  return `<details id="oq-options">
    <summary>${t('選商業特性與額外費用','Add product terms & costs')}<span id="oq-count"></span></summary>
    <button type="button" data-q-jump></button>
    <p class="oq-note">${t('只選這筆用得到的項目。單位成本已包含的費用請勿重加。','Pick what applies. Skip costs already in your unit cost.')}</p>
    <div class="oq-choices">${Object.entries(traits).map(([id,item])=>
      `<button type="button" data-trait="${id}" aria-pressed="false">${t(...item.title)}</button>`).join('')}</div>
    <div id="oq-extra-fields"></div>
    <button type="button" data-q-clear>${t('取消所有選項','Clear selections')}</button>
  </details>`
}

export function showOptions(dialog,d,t,locked) {
  const active=d.traits||{}
  const unit=t(...units[d.unit])
  const selected=Object.keys(traits).filter(id=>active[id])
  dialog.querySelector('#oq-count').textContent=selected.length?' · '+selected.length:''
  dialog.querySelector('[data-q-clear]').hidden=!selected.length
  for(const btn of dialog.querySelectorAll('[data-trait]')){
    btn.setAttribute('aria-pressed',String(!!active[btn.dataset.trait]))
  }
  dialog.querySelector('#oq-extra-fields').innerHTML=selected.map(id=>{
    const fields=traitFields(id,d.unit,measured(d.unit)).filter(f=>f.key!=='customPer'||!active.parts)
    const hints = {
      colors:t('每色填一個數，合計須等於訂量。例如 100 100 100。預留量另加。','One quantity per colour, e.g. 100 100 100. Match the order total. Reserves are additional.'),
      custom:active.parts
        ? t('沿用組裝用量與現貨。只計補購後剩下的零件。','Uses the assembly quantities and stock. Only surplus purchases tie up extra cash.')
        : t('假設沒有現貨，成品單位成本已含裝上的零件。','Assumes no stock on hand. Unit cost includes installed parts.'),
      quality:t('依買方約定方式量同一個尺寸。','Measure the same dimension using the agreed method.'),
      fx:t('只換算請填第一格。測匯率變動時，再填後兩格。','For conversion, enter just the first rate. Add both fields below to test a change.')
    }
    return `<div class="oq-option"><b>${t(...traits[id].title)}</b>
    ${hints[id] ? `<p class="oq-hint">${hints[id]}</p>` : ''}
    <div class="oq-fields">${fields.map(({key,cn,en,precision})=>{
      const suffix=['reserve','minimum'].includes(key)?' · '+unit:''
      if (key === 'mix') return `<label class="oq-mix">${t(cn,en)}<input data-q="mix" maxlength="256" autocomplete="off" placeholder="100 100 100"></label>`
      return `<label>${t(cn,en)}${suffix}<input data-q="${key}" maxlength="18" autocomplete="off" inputmode="${precision?'decimal':'numeric'}"></label>`
    }).join('')}</div>
    <p data-feedback="${id}"></p></div>`
  }).join('')
  for(const el of dialog.querySelectorAll('#oq-extra-fields input')){
    el.value=d[el.dataset.q]??''
    el.disabled=locked
  }
}

export function toggleOption(d,id,example){
  d.traits??={}
  if(id==='clear')d.traits={}
  else{
    d.traits[id]=!d.traits[id]
    if(example)for(const key of Object.keys(traits[id].fields))d[key]??=initial[key]
  }
}

export function optionError(d,error,t){
  if(error==='size')return t('尺寸請改用件、片、個、卷、直米或平方公尺。','Choose pieces, panels, items, rolls, linear or square metres for dimensions.')
  if(error==='mix')return t('請用空格分開至少兩色的正整數訂量，合計須等於訂單數量。','Enter two or more positive whole quantities separated by spaces. Match the order total.')
  if(error==='partCostExceedsUnit')return t('每件裝上的零件成本超過單位成本，請核對兩者。','Installed parts exceed unit cost. Check both amounts.')
  if(error==='colors'||error==='custom')return t('請選用可按整件計算的單位。','Choose a whole-unit quantity for this check.')
  if(error==='parts')return t('零件請按整件計，不能用重量、直米或面積。','Assembly requires a whole-unit quantity, not weight, length or area.')
  for(const id of Object.keys(traits)){
    const f=traitFields(id,d.unit,measured(d.unit)).find(field=>field.key===error)
    if(!f)continue
    const lower=f.zero?'0':String(10**-f.precision)
    return t(`請填「${f.cn}」：${lower} 至 ${format(f.max)}。`,`Enter ${f.en} between ${lower} and ${format(f.max)}.`)
  }
}

export function showEffects(dialog,d,r,t,usd) {
  const line=(id,msg)=>{const p=dialog.querySelector('[data-feedback="'+id+'"]');if(p)p.textContent=msg}
  for(const p of dialog.querySelectorAll('[data-feedback]'))p.textContent=''
  if(r.error){
    for(const [id,trait] of Object.entries(traits)){
      if (!d.traits?.[id]) continue
      const message = r.error === id || (id==='custom' && r.error==='partCostExceedsUnit') || Object.hasOwn(trait.fields,r.error) ? optionError(d,r.error,t) + ' ' : ''
      line(id, message + pendingCheck(id,d.standards,t))
    }
    return
  }
  const {extra:x,fees}=r
  const unit=t(...units[d.unit])
  if(x.short!==undefined){
    const msg=x.short?t(`距起訂量差 ${format(x.short)} ${unit}，先談併單或小量加價。`,`Short by ${format(x.short)} (${unit}). Ask about pooling orders or a small-lot fee.`):t('已達起訂量。','Minimum order met.')
    line('print',msg)
  }
  if(x.area!==undefined){
    const reserve=x.tied===undefined?'':t(`含預留 ${format(x.productionArea)} m²。`,`Including reserves: ${format(x.productionArea)} m². `)
    line('size',t(`訂單 ${format(x.metres)} 直米，${format(x.area)} m²。${reserve}另加備料後 ${format(x.prepared)} m²。材料費未另計。`,
      `Order: ${format(x.metres)} linear m, ${format(x.area)} m². ${reserve}Allow ${format(x.prepared)} m² with extra material. No extra cost added.`))
  }
  if(x.tied!==undefined){
    const msg=t(`預留占用 ${usd(x.tied)}，另談承購期限，未列為損失。`,`Reserve ties up ${usd(x.tied)}. Agree a purchase deadline. No loss booked.`)
    line('batch',msg)
  }
  if (x.colors) {
    const {excess} = x.colors
    line('colors', t(`共做 ${format(r.measures.ordered+excess)} ${unit}，其中多做 ${format(excess)} ${unit}。另計預留。`, `Produce ${format(r.measures.ordered+excess)} (${unit}), including ${format(excess)} extra, before separate reserves.`))
  }
  if (x.quality) {
    const {deviation,outside} = x.quality
    const delta = (deviation > 0 ? '+' : '') + format(deviation)
    line('quality', t(`偏差 ${delta} cm，${outside?'超出買方公差，先複測':'在買方公差內，仍須簽認'}。`, `Deviation ${delta} cm. ${outside?'Outside buyer tolerance. Retest.':'Within buyer tolerance. Get sign-off.'}`))
  }
  if (x.custom) {
    const {needed,purchase,unused} = x.custom
    line('custom',t(`需補 ${format(needed)} 個，採購 ${format(purchase)} 個，剩 ${format(unused)} 個。`, `Need ${format(needed)} more. Buy ${format(purchase)}, leaving ${format(unused)} unused.`))
  }
  if(x.parts!==undefined){
    const msg=t(`含預留共需 ${format(x.parts)} 個零件，${x.missing?'還缺 '+format(x.missing)+' 個，請採購確認到料日。':'數量足夠。'}`,
      `${format(x.parts)} parts needed including reserves. ${x.missing?format(x.missing)+' short. Check the supply date.':'Enough on hand.'}`)
    line('parts',msg)
  }
  if(x.buffer!==undefined){
    const msg=x.buffer<0?t(`晚 ${-x.buffer} 天，先問能否提前出貨。`,`${-x.buffer} days late. Check earlier dispatch.`):t(`交期餘裕 ${x.buffer} 天。`,`${x.buffer} days to spare.`)
    line('event',msg)
  }
  line('warranty',t('整批只計一次，請先釐清保固範圍。','Counted once per order. Agree warranty coverage.'))
  line('freight',t('只填賣方負擔的整批金額。','Include only the seller’s share for the whole order.'))
  if(x.interest!==undefined)line('credit',t(`按整批已列成本全額墊付，以 365 天單利估算 ${usd(x.interest)}。`,`Financing ${usd(x.interest)}, assuming all listed costs are advanced, simple interest over 365 days.`))
  if(x.fxTest) {
    const delta = x.fxTest.contribution-r.now
    line('fx',t(`匯率 ${x.twd} → ${x.fxTest.rate}，${x.fxTest.share}% 的單位成本以台幣支付。貢獻變動 ${usd(delta)}。`, `USD/TWD ${x.twd} → ${x.fxTest.rate}. ${x.fxTest.share}% of unit cost is in TWD. Contribution change ${usd(delta)}.`))
  } else if(x.twd!==undefined)line('fx',t('只換算美元貢獻，不改變原報價。','Converts the USD contribution only. The quote is unchanged.'))
  const lines=[]
  if(fees)lines.push([t('其中額外費用','Includes added fees'),usd(fees)])
  if(x.interest!==undefined)lines.push([t('其中資金成本','Includes financing'),usd(x.interest)])
  if(x.tied!==undefined)lines.push([t('另列庫存占用','Cash tied up in stock'),usd(x.tied)])
  if(x.colors)lines.push([t('多做成品占用','Extra finished stock'),usd(x.colors.held)])
  if(x.custom)lines.push([t('剩餘零件占用','Spare parts tied up'),usd(x.custom.tied)])
  if(x.twd!==undefined)lines.push([t(`原貢獻折台幣（${x.twd}）`,`Base in TWD at ${x.twd}`),'NT$'+format(Math.round(r.now*x.twd)/100)])
  if (x.fxTest) {
    lines.push([t(`匯率 ${x.fxTest.rate} 時的貢獻`, `Contribution at ${x.fxTest.rate}`),usd(x.fxTest.contribution)])
  }
  dialog.querySelector('#oq-breakdown').innerHTML=lines.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')
  dialog.querySelector('#oq-breakdown').hidden=!lines.length
}
