import {snapshot} from './deal-model.js?v=auto'
import {deskCopy} from './deal-book.js?v=auto'

export function script(id,t){
 const {title}=deskCopy(id,t)
 const say=(zh,en)=>zh.map((s,i)=>t(s,en[i]))
 switch(id){
 case 'de':return [t('柏林','Berlin'),title,t('同樣標示 270 公分，為什麼洗後不能驗收？','Both marked 270 cm. Which panel passes after washing?'),
 say(['270 公分裁長遇到 3% 縮率，離目標差多少？','多留九公分就能簽收嗎？手上只有布樣。','整片試洗後，再核洗標與量測位置。','複測換了烘法。上次的結果還能用嗎？'],['What does 3% shrinkage do to a 270 cm cut?','Nine extra centimetres. Is a swatch enough?','Check the care label and measurement points on the whole panel.','The dryer changed. Can the prior result stand?']),
 t('先約定洗程、烘法和量測點，再按整片成品驗收。','Agree the wash, dryer and measurement points before signing off a whole panel.')]
 case 'us':return [t('美國售後','US service'),title,t('備件一組兩美元，寄到誰手上才算完？','A two-dollar kit. Where does our service end?'),
 say(['十位客戶各寄一件，郵資占了多少？','如果只壞一組呢？','一組也走倉庫，運費反而變高。','累積十組再合寄，誰負擔倉庫到客戶這一段？','輪座少了一孔。郵資再低，能裝嗎？'],['Ten parcels. How much goes to postage?','Now try just one claim.','One kit through a hub costs more.','Batch ten kits. Who pays for the last mile?','A mounting hole is missing. Will the kit fit?']),
 t('先按批號確認備件版本，再按件數與末端成本選擇寄法。','Match the part to the lot before choosing a route by volume and last-mile cost.')]
 case 'sg':return [t('新加坡','Singapore'),title,t('客戶要改袋型，還是希望平板連套放得下？','A new pocket or simply a tablet that fits with its sleeve?'),
 say(['詢單只有 100 只，另開版還差多少？','改用現貨能加印，但能改袋型嗎？','試用原袋型。先拿客戶的平板套來試。','拉鍊卡在轉角。現在還能印上活動標誌嗎？'],['How far is a 100-bag enquiry from a custom run?','Stock takes a logo. Can it take a new pocket?','Try the stock pocket with the buyer’s sleeve.','The zip jams at the corner. Should printing start?']),
 t('先驗證使用情境。印標、改版和可拆內袋分開詢價。','Verify the use case. Price branding, a new pattern and a removable insert separately.')]
 case 'au':return [t('雪梨','Sydney'),title,t('首批 300 支，誰為剩下的 700 個蓋子付款？','300 bottles now. Who pays for the other 700 lids?'),
 say(['全年預估 1,200 支。先算首批讓價與餘蓋。','假設補償一半，仍有多少成本要承擔？','假設對方願意全額買斷。口頭答應能入帳嗎？','品牌換色，口頭補償落空。誰接手這批零件？'],['Forecast 1,200. Cost the first discount and spare lids.','What remains with half recovery?','Full buyout proposed. Is there a written commitment?','A rebrand wipes out the verbal offer. Who owns the stock?']),
 t('年度預估不抵首單，專色零件要先談取消與買斷條款。','Separate forecasts from orders. Agree cancellation and buyout terms for custom components.')]
 case 'tools-us':return [t('俄亥俄','Ohio'),title,t('客戶下週才簽，今天的報價還算數嗎？','Will today’s price hold if the buyer signs next week?'),
 say(['關稅對半分攤，在這個匯率下還有多少貢獻？','改用美元鎖價。確認報價和成本是否同一天到期。','鎖價到期，訂單還沒簽。原報價能繼續嗎？'],['Split duty equally. What contribution remains at spot?','Lock the dollar cost. Do the cost and offer expire together?','The lock expires before signature. Can the offer stand?']),
 t('報價有效期要對上成本鎖定期，分攤稅費和進口責任分開核對。','Align offer validity with the cost lock. Verify duty sharing and importer obligations separately.')]
 }
}

const label=(x,y,v,fill='#163944',size=13)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle">${v}</text>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const diagram=(body,caption)=>`<svg class="tp-art" viewBox="0 0 340 188" role="img" aria-label="${caption}">${body}</svg><p>${caption}</p>`
export function scene(id,s,r,t){
 if(id==='de'){
   const y=n=>94+(n-270)*4,end=y(r.length)
   return diagram(`<defs><linearGradient id="fold"><stop stop-color="#876c50"/><stop offset=".48" stop-color="#f5deba"/><stop offset="1" stop-color="#a4896a"/></linearGradient></defs>
   <rect x="18" y="12" width="165" height="139" fill="#fff5d5"/>
   <path d="M101 12v139M18 70h165" stroke="#b8cac7" stroke-width="5"/>
   ${repeat(7,i=>`<path fill="url(#fold)" d="M${18+i*19} 11h20v${end-11}q-10 4 -20 0Z"/>`)}
   <rect x="10" y="86" width="310" height="16" fill="#27826f" opacity=".2"/>
   <path d="M11 94H202" stroke="#266b60" stroke-dasharray="4 3"/>
   ${[260,265,270,275,280].map(n=>`<path d="M196 ${y(n)}h12" stroke="#285451"/>${label(225,y(n)+4,n)}`).join('')}
   <path d="M150 ${end}H208M251 ${end}H326" stroke="#a74726" stroke-width="2"/>
   ${label(288,end-6,r.metric,'#903917',14)}${label(170,175,r.cut+' × '+(100-r.rate)+'% = '+r.metric)}`,
    t('下襬局部放大。綠帶為 268–272 cm，紅線為預估洗後位置。','Hem detail. Green band 268–272 cm. Red line shows estimated length.'))
 }
 if(id==='us'){
   const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="4" fill="#f5cb83" stroke="#173b48"/>`
   return diagram(`<rect width="340" height="188" fill="#133744" rx="10"/>
   ${[0,1].map(m=>`<g transform="translate(${m*168},0)">${label(84,22,m?t('合寄到倉','Hub'):t('逐件直寄','Direct'),'#ffdfac')}
   ${m?'<path d="M24 86H84" stroke="#ffcb7b" stroke-width="4"/><rect x="76" y="78" width="16" height="16" fill="#edc486"/>':''}
   ${repeat(r.n,i=>{const y=86+(i-(r.n-1)/2)*Math.min(11,106/r.n);return `<path d="M${m?84:24} 86Q110 86 144 ${y}" stroke="${m?'#97bcb9':'#dfc18d'}" stroke-dasharray="${m?'3 3':'none'}" fill="none"/>${dot(144,y)}`})}
   ${dot(24,86)}${label(84,164,'US$'+(m?r.batch:r.direct),'#fffaf0',18)}</g>`).join('')}
   <path d="M168 17v154" stroke="#75918c"/>`,t('同案數比較，假設我方付國際郵資。虛線為未計入的當地分寄。','Same claims, seller pays international postage. Dashed local legs are excluded.'))
 }
 if(id==='sg'){
   const jam=s.event
   return diagram(`<rect width="340" height="188" fill="#153640" rx="10"/>
   <path d="M72 46V29Q72 18 85 18H130Q144 18 144 31V46" stroke="#c69b63" fill="none" stroke-width="9"/>
   <rect x="24" y="35" width="168" height="140" rx="31" fill="#ac672f" stroke="#f4c781" stroke-width="2"/>
   <rect x="36" y="44" width="144" height="119" rx="23" fill="#4d3328" stroke="#f7bd68" stroke-dasharray="3 3"/>
   <rect x="46" y="${jam?20:52}" width="${jam?136:119}" height="97" rx="10" fill="#9abebb" stroke="#eed3a2" stroke-width="5"/>
   <path d="M35 83Q107 99 181 83L177 151Q175 165 160 165H52Q38 164 37 151Z" fill="#c98845" stroke="#f0c68d"/>
   <path d="M37 93Q112 108 179 93" fill="none" stroke="#533e35" stroke-dasharray="3 2"/>
   <circle cx="179" cy="48" r="12" fill="none" stroke="${jam?'#ff755f':'#f6d896'}" stroke-width="3"/>
   <path d="M192 48H310" stroke="#f1c786"/>
   ${label(257,38,jam?t('卡住','Blocked'):t('試裝點','Test fit'),'#ffdda2')}
   ${label(260,98,r.qty+' / '+r.min,'white',20)}${label(260,121,t('詢量 / 起訂','Ask / MOQ'),'#d2e8de')}`,t('袋口剖面示意，未按實際尺寸繪製。以帶套實機檢查轉角。','Pocket schematic, not to scale. Check corners with the sleeved device.'))
 }
 if(id==='au'){
   const total=(300+r.spare)/10
   return diagram(`<rect width="340" height="188" fill="#fff9eb" rx="10"/>
   ${repeat(total,i=>{const x=22+i%10*15,y=21+Math.floor(i/10)*16;return `<circle cx="${x}" cy="${y}" r="6" fill="${i<30?'#11635e':i<30+r.cover/8?'#60899a':'#bd7434'}"/><path d="M${x-3} ${y}h6" stroke="#fff" opacity=".55"/>`})}
   ${label(250,34,t('裝瓶 300','Fitted 300'),'#11635e',15)}
   ${label(250,69,t('餘蓋 ','Extra ')+r.spare,'#935220',15)}
   ${label(250,112,t('餘蓋未收回','Unrecovered lids'))}${label(250,143,'US$'+r.loss,'#935220',23)}`,
    t('每點 10 個。綠色已裝瓶，藍色為試談補償的等值數，橙色未收回。','Ten per dot. Green = fitted, blue = proposed recovery equivalent, amber = unrecovered.'))
 }
 const at=(m,event)=>snapshot(id,{...s,maker:m,event},t).bars[0]
 const y=n=>146-n*4.3
 const vals=[at(0,0),at(1,0),at(1,1)]
 return diagram(`<rect width="340" height="188" fill="#123642" rx="10"/>
 <path d="M10 ${y(r.floor)}H330" stroke="#f6c87c" stroke-dasharray="4 3"/>
 ${label(170,16,t('示範底線 ','Demo floor ')+r.floor+'%','#ffda9a')}
 <polyline points="${vals.map((n,i)=>[50+i*120,y(n)].join(',')).join(' ')}" fill="none" stroke="#8cc5bc" stroke-width="2"/>
 ${vals.map((n,i)=>`<circle cx="${50+i*120}" cy="${y(n)}" r="${i===(s.maker?1+s.event:0)?7:4}" fill="${n<r.floor?'#fd9978':'#98dfb6'}"/>${label(50+i*120,y(n)+(n<r.floor?23:-13),n.toFixed(2)+'%','white',15)}${label(50+i*120,171,[t('即期','Spot'),t('鎖價','Lock'),t('到期','Expiry')][i],'#ffda9a')}`).join('')}`,
 t('同一分攤條件，比較即期、鎖價與到期。大點為本案，非匯率預測。','Same duty split across three scenarios. Larger dot = current terms. No FX forecast.'))
}