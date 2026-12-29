import { pendingCheck } from './own-checks.js?v=auto'
import {traits,traitFields} from './own-traits.js?v=auto'
import {units,measured} from './own-model.js?v=auto'

const format = n=>n.toLocaleString('en-US',{maximumFractionDigits:4})
const initial = {minimum:'2500',setup:'200',width:'53',length:'10',extra:'5',reserve:'100',
  per:'2',stock:'3800',make:'28',transit:'12',limit:'35',service:'120',
  shipping:'300',duty:'0',days:'60',rate:'8',twd:'32'}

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
    const fields=traitFields(id,d.unit,measured(d.unit))
    return `<div class="oq-option"><b>${t(...traits[id].title)}</b>
    <div class="oq-fields">${fields.map(({key,cn,en,precision})=>{
      const suffix=['reserve','minimum'].includes(key)?' · '+unit:''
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
      const message = r.error === id || Object.hasOwn(trait.fields,r.error) ? optionError(d,r.error,t) + ' ' : ''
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
  if(x.twd!==undefined)line('fx',t('只換算美元貢獻，不改變原報價。','Converts the USD contribution only. The quote is unchanged.'))
  const lines=[]
  if(fees)lines.push([t('其中額外費用','Includes added fees'),usd(fees)])
  if(x.interest!==undefined)lines.push([t('其中資金成本','Includes financing'),usd(x.interest)])
  if(x.tied!==undefined)lines.push([t('另列庫存占用','Cash tied up in stock'),usd(x.tied)])
  if(x.twd!==undefined)lines.push([t('貢獻折合台幣','Contribution in TWD'),'NT$'+format(Math.round(r.now*x.twd)/100)])
  dialog.querySelector('#oq-breakdown').innerHTML=lines.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')
  dialog.querySelector('#oq-breakdown').hidden=!lines.length
}
