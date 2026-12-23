// Run a new case with any AI: build one instruction, then read back what the AI answers. The AI only looks things
// up; every sum stays in case.js. Anything without a source is marked as a guess, whatever the AI called it.
import { SCHEMA, check } from './case.js?v=1'

const KEYS={
  qty:[['第一批件數','first order quantity'],1000],price:[['你開的單價（美元，含海運到目的港）','your unit price (US$, sea freight included)'],null],goods:[['工廠單價（美元）','factory unit price (US$)'],null],packing:[['每件包裝（美元）','packing per unit (US$)'],0.15],
  cbmPerUnit:[['每件裝箱體積（立方米）','packed volume per unit (m³)'],null],freightPerCbm:[['每立方米海運（美元）','sea freight per m³ (US$)'],90],papers:[['出口文件和報關（美元）','export papers and customs (US$)'],180],test:[['檢驗報告（美元）','test report (US$)'],0],
  shelf:[['當地零售價，含稅（當地貨幣）','shelf price with tax (local currency)'],null],tax:[['當地增值稅或消費稅（%）','local VAT or sales tax (%)'],null],shopShare:[['零售商毛利（%）','shop margin (%)'],45],importerShare:[['進口商毛利（%）','importer margin (%)'],25],
  duty:[['進口關稅（%）','import duty (%)'],null],fx:[['1 美元換多少當地貨幣','local currency per US$1'],null],approveDays:[['買方核准樣品（天）','days for sample approval'],7],seaDays:[['海運（天）','days at sea'],null]
}
const ANSWERS={buyer:['YES','PARTIAL','NO'],category:['STRONG','PARTIAL','WEAK'],imports:['YES','NO'],asia:['YES','NO'],barrier:['LOW','MEDIUM','HIGH']}
const text=(v,max)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,max)

export function instruction({product,market,from,price,goods},zh=true){
  if(!zh) return english({product,market,from,price,goods})
  const shape={title:'產品，賣到市場',unit:'件或片',moq:500,spec:'尺寸、重量、材質',port:'目的港',currency:'當地貨幣中文名',
    inputs:{goods:{v:0,basis:'found 或 assumed',src:'s1',note:'一句話說明'}},
    companies:[{name:'公司名',role:'類型 · 城市',buyer:'YES/PARTIAL/NO/UNKNOWN',category:'STRONG/PARTIAL/WEAK/UNKNOWN',imports:'YES/NO/UNKNOWN',asia:'YES/NO/UNKNOWN',barrier:'LOW/MEDIUM/HIGH',facts:[{t:'查到的事實',src:'s2'}],ask:'第一個要問的問題'}],
    contact:{say:['開口說的三件事'],fair:{name:'最近的專業展',note:'日期和入場條件',src:'s3'}},samplePack:['樣品要附什麼'],
    shipFacts:[{t:'進口規定',src:'s4'}],open:[{stop:'deal/make/ship',t:'還沒有答案的事',who:'該問誰'}],
    sources:[{id:'s1',title:'網頁標題',url:'https://…',kind:'官方/工廠網站/零售價格/參考價'}]}
  return `你是外貿研究助理。請上網查資料，整理一個出口案子。只回覆一段 JSON，不要加其他文字。

產品：${text(product,80)}
賣到：${text(market,40)}
出貨地：${text(from,40)||'台灣'}
${goods?`工廠單價：${goods} 美元（使用者提供）\n`:''}${price?`想開的單價：${price} 美元，含海運到目的港（使用者提供）\n`:''}
規則：
1. 找 3 到 5 家真實公司，要有公司自己的網站。找不到就少列，不要湊數。
2. 每個事實和數字都要有 https 來源，放進 sources。沒有來源的數字 basis 寫 assumed。
3. 查不到的答案寫 UNKNOWN，不要猜。
4. moq 是工廠每次最少訂量，查不到寫 0。不要計算利潤、總價或天數，也不要寫開發信。
5. 不要收集個人姓名、電話或信箱。
6. inputs 的項目：${Object.entries(KEYS).map(([k,[n]])=>k+'＝'+n[0]).join('；')}。
7. 文字用繁體中文，每句 40 字以內。

格式：
${JSON.stringify(shape,null,1)}`
}

function english({product,market,from,price,goods}){
  const fact={t:'a fact you found',src:'s2'}
  const shape={title:'Product to market',unit:'plural unit, such as umbrellas',moq:500,spec:'size, weight, material',port:'arrival port',currency:'local currency name',inputs:{goods:{v:0,basis:'found or assumed',src:'s1',note:'one short sentence'}},
    companies:[{name:'company',role:'type · city',buyer:'YES/PARTIAL/NO/UNKNOWN',category:'STRONG/PARTIAL/WEAK/UNKNOWN',imports:'YES/NO/UNKNOWN',asia:'YES/NO/UNKNOWN',barrier:'LOW/MEDIUM/HIGH',facts:[fact],ask:'the first question for them'}],
    contact:{say:['three things to say first'],fair:{name:'next trade fair',note:'dates and entry rules',src:'s3'}},samplePack:['what goes in the sample pack'],shipFacts:[{t:'an import rule',src:'s4'}],open:[{stop:'deal/make/ship',t:'something still unknown',who:'who to ask'}],sources:[{id:'s1',title:'page title',url:'https://…',kind:'official/factory site/retail price/reference price'}]}
  return `You are an export research assistant. Search the web and prepare one export case. Reply with one block of JSON and nothing else.

Product: ${text(product,80)}
Selling to: ${text(market,40)}
Shipping from: ${text(from,40)||'Taiwan'}
${goods?`Factory unit price: US$${goods} (given by the user)\n`:''}${price?`Asking price: US$${price} a unit, sea freight included (given by the user)\n`:''}
Rules:
1. Find 3 to 5 real companies that have their own website. List fewer if you cannot find them. Do not fill the list.
2. Every fact and number needs an https source listed in sources. A number without a source has basis assumed.
3. Write UNKNOWN when you cannot find an answer. Do not guess.
4. moq is the factory’s minimum order, or 0 if you cannot find it. Do not work out profit, totals or days, and do not write a sales letter.
5. Do not collect personal names, phone numbers or email addresses.
6. Items for inputs: ${Object.entries(KEYS).map(([k,[n]])=>k+' = '+n[1]).join('; ')}.
7. Write in plain English, at most 20 words a sentence.

Format:
${JSON.stringify(shape,null,1)}`
}

// Turns an AI's answer into a case file, or says in plain words what is missing.
export function read(answer,given={},zh=true,today=new Date().toISOString().slice(0,10)){
  const t=(a,b)=>zh?a:b
  const from=answer.indexOf('{'),to=answer.lastIndexOf('}')
  if(from<0||to<=from) throw Error(t('找不到 JSON。請把 AI 的整段回覆貼上來。','No JSON found. Paste the whole answer from the AI.'))
  let a;try{a=JSON.parse(answer.slice(from,to+1))}catch{throw Error(t('JSON 不完整。請 AI 重新輸出一次完整的 JSON。','The JSON is cut off. Ask the AI to print all of it again.'))}
  const sources=(Array.isArray(a.sources)?a.sources:[]).filter(s=>s?.id&&/^https:\/\/[^\s"'<>]+$/.test(s.url??'')).slice(0,40)
    .map(s=>({id:text(s.id,12),title:text(s.title,90)||new URL(s.url).hostname,url:s.url,kind:text(s.kind,20)||t('AI 提供','from the AI')}))
  const known=new Set(sources.map(s=>s.id)),lacking=[]
  const inputs={}
  for(const [k,[name,usual]] of Object.entries(KEYS)){
    const g=Number(given[k]),x=a.inputs?.[k],v=typeof x==='object'&&x?x.v:x
    if(given[k]!==undefined&&given[k]!==''&&Number.isFinite(g)&&g>=0) inputs[k]={v:g,basis:'yours',note:''}
    else if(typeof v==='number'&&Number.isFinite(v)&&v>=0) inputs[k]=x.basis==='found'&&known.has(x.src)?{v,basis:'found',src:x.src,note:text(x.note,60)}:{v,basis:'assumed',note:text(x?.note,60)||t('AI 沒有附來源，當作先估','The AI gave no source, so this is a guess')}
    else if(usual!==null) inputs[k]={v:usual,basis:'assumed',note:t('AI 沒查到，先用一般值','The AI found nothing, so we use a common value')}
    else lacking.push(name[zh?0:1])
  }
  if(lacking.length) throw Error(t('還缺這些數字：'+lacking.join('、')+'。請 AI 補上，或自己填。','These numbers are missing: '+lacking.join(', ')+'. Ask the AI to add them.'))
  if(!Number.isInteger(inputs.qty.v)||inputs.qty.v<1) throw Error(t('第一批件數要是 1 以上的整數。','The first order must be a whole number of 1 or more.'))
  if(!inputs.fx.v) throw Error(t('匯率不能是 0。','The exchange rate cannot be 0.'))
  const facts=l=>(Array.isArray(l)?l:[]).filter(f=>known.has(f?.src)&&text(f.t,1)).slice(0,4).map(f=>({t:text(f.t,80),src:f.src}))
  const all=Array.isArray(a.companies)?a.companies:[]
  const companies=all.slice(0,8).map(x=>{
    const c={name:text(x?.name,60),role:text(x?.role,50),facts:facts(x?.facts),ask:text(x?.ask,80)||t('你們會向亞洲的新工廠採購這類產品嗎？','Would you buy this from a new factory in Asia?'),source:'YES'}
    for(const [k,ok] of Object.entries(ANSWERS)) c[k]=ok.includes(x?.[k])?x[k]:'UNKNOWN'
    return c
  }).filter((x,i,l)=>x.name&&x.facts.length&&l.findIndex(y=>y.name===x.name)===i)
  if(!companies.length) throw Error(t('沒有一家公司附上來源。請 AI 補上公司網站的網址。','No company came with a source. Ask the AI to add each company’s website.'))
  const open=(Array.isArray(a.open)?a.open:[]).filter(o=>['deal','make','ship'].includes(o?.stop)&&text(o.t,1)).slice(0,10).map((o,i)=>({id:'o'+i,stop:o.stop,t:text(o.t,60),who:text(o.who,50)}))
  for(const [id,stop,what,who] of [['pay','deal',t('付款條件：訂金多少，尾款何時付','Payment: how much deposit, and when the balance is due'),t('你決定底線','You set the limit')],['goods','make',t('工廠的正式報價和交期','A firm factory quote and delivery date'),t('問至少兩家工廠','Ask at least two factories')],['docs','ship',t('發票、裝箱單、提單上的名稱和數量一致','Names and quantities match on the invoice, packing list and bill of lading'),t('出貨前逐項核對','Check line by line before shipping')]]) open.push({id,stop,t:what,who})
  const fair=a.contact?.fair,ways=[{id:'site',name:t('從官網詢問頁聯絡','Write through their website'),note:t('先問這類產品由誰採購。','First ask who buys this kind of product.')}]
  if(text(fair?.name,1)) ways.push({id:'expo',name:t('約在展覽見面：','Meet at a fair: ')+text(fair.name,40),note:text(fair.note,80),...(known.has(fair.src)?{src:fair.src}:{})})
  const guess=t('費用和天數是一般情況的先估，請工廠確認。','Cost and days are a common guess. Ask your factory.')
  const c={schema:SCHEMA,id:'my-case',title:text(a.title,40)||t('我的案子','My case'),run:{date:today,by:t('訪客自己的 AI 查資料，程式計算','your own AI looked things up and a program did the sums')},
    product:{name:text(a.title,40),unit:text(a.unit,16)||t('件','pcs'),moq:Number.isInteger(a.moq)&&a.moq>0?a.moq:0,spec:text(a.spec,60),image:'/images/cover-trade-radar.webp'},
    market:{name:text(given.market??a.market,20),port:text(a.port,20)||t('目的港','the arrival port'),currency:text(a.currency,24)||t('當地貨幣','local currency')},inputs,companies,
    contact:{say:(Array.isArray(a.contact?.say)?a.contact.say:[]).slice(0,3).map(x=>text(x,60)).filter(Boolean),ways},
    sample:{pack:(Array.isArray(a.samplePack)?a.samplePack:[t('一份成品','One finished item'),t('一頁規格','A one-page spec'),t('標明是示意樣，還是量產樣','Say if it is a mock-up or a production sample')]).slice(0,4).map(x=>text(x,60)).filter(Boolean),
      ways:[{id:'answer',name:t('先回答問題，再寄樣品','Answer first, then send'),note:t('確認對方會下單，才花這筆錢。','Spend the money once you know they can order.')},{id:'send',name:t('直接寄樣品','Send samples now'),note:t('比較快，但可能寄給不下單的人。','Faster, but they may reach someone who never orders.')}]},
    routes:[{id:'plain',name:t('現成款，不印商標','Existing design, no logo'),means:t('用工廠現有的款式','What the factory already makes'),setup:0,mouldDays:0,sampleDays:7,makeDays:30,note:guess},{id:'label',name:t('現成款，加買方商標','Existing design, buyer’s logo'),means:t('自有品牌（private label）','Private label'),setup:300,mouldDays:0,sampleDays:7,makeDays:30,note:guess},{id:'new',name:t('重新設計一款','A new design'),means:t('買方出設計是 OEM，工廠出設計是 ODM','OEM if the buyer designs it, ODM if the factory does'),setup:1800,mouldDays:28,sampleDays:14,makeDays:45,note:guess}],
    open,ship:{facts:facts(a.shipFacts)},choices:{company:null,contact:null,sample:null,route:'label',closed:[],approved:false},sources}
  const bad=check(c);if(bad.length) throw Error(t('案件檔還不完整：','The case is not complete: ')+bad.slice(0,3).join(', '))
  return {c,dropped:all.length-companies.length}
}

// The visitor's own key. It is used for this one request, straight to the AI company, and is not kept.
export async function ask(key,model,prompt,zh=true){
  const t=(a,b)=>zh?a:b
  if(!/^[\w.-]{3,60}$/.test(model)) throw Error(t('模型名稱不對。','That model name does not look right.'))
  let r;try{r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}],tools:[{google_search:{}}]})})}
  catch{throw Error(t('連不上 Google。請檢查網路。','Could not reach Google. Check your connection.'))}
  if(!r.ok) throw Error(r.status===429?t('Google 沒有讓這把金鑰上網查。免費方案不能用連網搜尋，要先開通付費；已經開通的話，等一分鐘再試。','Google did not let this key search the web. The free plan cannot, so billing must be on. If it is, wait a minute and try again.'):r.status===404?t('找不到這個模型，請換一個名稱。','Google does not know that model. Try another name.'):t(`Google 沒有接受這次請求（${r.status}）。請檢查金鑰。`,`Google did not accept the request (${r.status}). Check the key.`))
  const out=((await r.json()).candidates?.[0]?.content?.parts??[]).map(p=>p.text??'').join('')
  if(!out) throw Error(t('AI 沒有回覆內容，請再試一次。','The AI sent nothing back. Please try again.'))
  return out
}
