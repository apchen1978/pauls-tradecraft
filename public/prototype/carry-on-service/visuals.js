import {usd} from './analysis.js?v=auto'

export function wheelDiagram(t,open){
 const points=[
 [t('箱殼內外','Shell, inside and out'),t('拍下輪座周圍的裂痕或變形。','Photograph cracks or distortion around the mount.')],
 [t('批號標籤','Lot label'),t('另拍清晰標籤，核對是否同批。','Photograph the actual label and compare lot codes.')],
 [t('固定片與鎖點','Plate and fasteners'),t('請維修站確認是否鬆動或受損。','Ask the shop to check for loose or damaged fasteners.')],
 [t('輪組','Wheel assembly'),t('寄件前核對輪組型號與位置。','Verify the model, position and fit before shipping.')]
 ]
 return `<details id="inspection" ${open?"open":""}><summary>${t('查看檢查重點 · 輪座與箱殼','Inspection guide · wheel mount and shell')}</summary>
 <div class="wheel"><div class="cutaway"><img src="wheel.webp" loading="lazy" width="398" height="519" alt="${t('箱殼剖面、內部固定片和拆下的輪組','Cutaway of the shell, mounting plate and detached wheel assembly')}">
 <svg class="markers" viewBox="-94 0 586 519" aria-hidden="true">
 ${[[49,164,-44],[272,120,442],[254,227,442],[199,451,-44]].map(([x,y,badge],i)=>`<g>
   <line x1="${x}" x2="${badge}" y1="${y}" y2="${y}" stroke="#356861" stroke-width="3"/>
   <circle cx="${x}" cy="${y}" r="7" stroke="white" stroke-width="3" fill="#14584f"/>
   <circle cx="${badge}" cy="${y}" r="26" fill="#14584f"/>
   <text x="${badge}" y="${y+9}" text-anchor="middle" fill="white" font-size="27" font-weight="700">0${i+1}</text>
 </g>`).join('')}</svg></div>
 <svg viewBox="0 0 1000 450" aria-hidden="true"><g fill="none" stroke="#718482" stroke-width="1.3"><path d="M249 142H370 M752 104H563 M752 197H548 M249 391H500"/></g>
 ${[[370,142],[563,104],[548,197],[500,391]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" stroke="white" stroke-width="2" fill="#14584f"/>`).join('')}</svg>
 <ol>${points.map(([label,note])=>`<li><b>${label}</b><span>${note}</span></li>`).join('')}</ol></div>
 <p>${t('結構示意圖（非特定型號實拍）。實際標籤及固定方式依型號而異。','Illustrative cutaway, not a photograph of a specific model. Label locations and fittings vary.')}</p></details>`
}
export function comparison(m,r,wholesale,t){
 const units=m.allowance/m.unit
 const first=wholesale?t('整批申退扣款','Wholesale deductions'):t('零售價全扣','Retail deductions')
 const caption=m.cap
 ? t(`${first}是核實瑕疵上限的 ${(m.exposure/m.cap).toFixed(1)} 倍`,`${first} total ${(m.exposure/m.cap).toFixed(1)}× the verified cap`)
 : t('尚無核實瑕疵，不比較倍數','No verified defects. No multiple to compare.')
 const data=[
  [first,m.exposure,r.returns+' × '+usd(wholesale?m.unit:9999),'#a74732'],
  [t('固定瑕疵折讓','Fixed allowance'),m.allowance,(r.bps/100)+'% × '+usd(m.invoice),'#99601d'],
  [t('核實瑕疵上限','Verified defect cap'),m.cap,r.verified+' × '+usd(m.unit),'#10564e']]
 return `<section class="remedies" aria-live="polite" aria-label="${t('三案比較','Comparison')}"><small>${t('三案擇一 · 不加總','Alternatives · Do not add')}</small>
 <h2>${caption}</h2>
 ${data.map(([name,value,formula,color])=>`<div class="barline"><div><b>${name}</b><strong>${usd(value)}</strong></div>
 <svg aria-hidden="true" viewBox="0 0 10000 14" preserveAspectRatio="none"><rect width="10000" height="14" fill="#e9ebe7"/><rect class="amount" width="${value/100}" height="14" fill="${color}"/></svg>
 <div class="calc"><span>${formula}</span><span>${t('佔發票','Invoice share')} ${(100*value/m.invoice).toFixed(1)}%</span></div></div>`).join('')}
 <div class="scale"><span>US$0</span><span>5,000</span><span>10,000</span></div>
 <p class="allowance-units">${t(`按上幕每只 ${usd(m.unit)} 的報價，固定折讓 ${r.bps/100}% 等於 ${units} 只箱子的發票金額。總退貨 ${r.returns} 只，其中核實瑕疵 ${r.verified} 只。`,`At the previous quote of ${usd(m.unit)} per case, a ${r.bps/100}% allowance equals the invoice value of ${units} cases. Of ${r.returns} returns, ${r.verified} are verified defects.`)}</p>
 <p>${t('合成演練 · 固定刻度 · 折讓率待協商','Simulated case · Fixed scale. Allowance subject to negotiation. No approval implied.')}</p></section>`
}
