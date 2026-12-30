// An orientation aid, not a record of completed work or an approval.
export function progress(step,zh){
  const labels=zh?['找買家','找工廠','談條件','算資金','守利潤','做決策']:['Buyer','Factory','Terms','Funding','FX','Brief']
  const label=zh?'交易旅程':'Deal journey'
  return `<div class="dj-rail" role="list" aria-label="${label}">${labels.map((text,i)=>
    `<div role="listitem" ${step===i+1?'aria-current="step"':''}><b>0${i+1}</b>${text}</div>`).join('')}</div>`
}
// Reuse the existing worksheet action and its validation. The other stages are labels.
export function linkNext(target,zh){
  const rail=document.querySelector('#fund-route .dj-rail')
  if(!rail)return
  const destination=target.id==='fxDesk'?5:6
  const slot=rail.children[destination-1]
  let button=slot.querySelector('button')
  if(!button){
    button=document.createElement('button')
    button.type='button'
    button.className='dj-forward'
    button.innerHTML='<b>0'+destination+' →</b>'+(destination===5?(zh?'試匯率':'Try FX'):(zh?'看簡報':'Brief'))
    button.setAttribute('aria-label',destination===5?(zh?'前往第五站，試算匯率與讓價':'Go to stage five, test FX and discounts'):(zh?'前往第六站，開啟主管簡報':'Go to stage six, open the executive brief'))
    slot.replaceChildren(button)
  }
  button.disabled=target.disabled
  button.onclick=()=>{
    if(!target.isConnected||target.disabled)return
    target.click()
    if(destination===5)document.getElementById('home')?.focus({preventScroll:true})
  }
}
