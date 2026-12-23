// Germany curtain scenario. Caps, required documents and channels are synthetic assumptions, not buyer terms.
// caps: linear metres per colour for fabric, pieces per colour for finished curtains. No cap = not bought.
export const curtainRoutes=[
  {
    id:'curtain-dealer', buyer:'de0', company:'Linden Fold', caps:{fabric:300},
    title:['Fabric distributor','布料經銷商'],
    use:['Dealers cut from stock, so they need a repeatable colour in small dye lots.','經銷商從庫存剪布出貨，需要能小批補同一個顏色。'],
    next:['Which fabric widths do your dealers reorder, and how much per colour can you take at first?','你們的經銷商常補哪種幅寬？首批每色能收多少直米？']
  },
  {
    id:'curtain-import', buyer:'de2', company:'Elbe Loom', caps:{fabric:1000,finished:500},
    title:['Home-textile importer','家紡進口商'],
    use:['An importer can absorb a full dye lot and pass smaller lots to shops.','進口商接得住整缸訂染量，再拆小批給店家。'],
    next:['Do you buy curtain fabric by the dye lot, and which documents does a new mill need to provide?','你們會整缸採購窗簾布嗎？新布廠要先提供哪些文件？'],
    finished:{
      use:['An importer can take a larger lot of finished curtains and supply shops from its own stock.','進口商可以收較大批的成品簾，再從自己的庫存供貨給店家。'],
      next:['Do you import finished curtains, and which documents does a new factory need to provide?','你們會進口成品簾嗎？新工廠要先提供哪些文件？']
    }
  },
  {
    id:'curtain-label', buyer:'de8', company:'Havel Day', caps:{finished:200}, wash:true,
    title:['Private-label brand','自有品牌'],
    observation:['A private-label range offers muted linen tones. Fibre composition, double-width spec and care labelling are not specified.','自有品牌展示低飽和亞麻色系，未標明成分比例、寬幅規格或洗標要求。'],
    use:['A private label puts its own name on the care label, so it asks for wash results first.','自有品牌要在洗標上掛自己的名字，所以先看洗滌結果。'],
    next:['Which wash test method do you accept, and can sizes be mixed within one colour?','你們接受哪一種洗滌測試方法？同一個顏色可以混尺寸嗎？']
  },
  {
    id:'curtain-shop', buyer:'de3', company:'Birken Haus', caps:{finished:80}, wash:true,
    title:['Home-textile shop','家飾零售店'],
    use:['The shop sells single pieces. Check whether it imports at all or buys from a wholesaler.','店家按件零售。先查它自己進口，還是向批發商拿貨。'],
    next:['Do you import finished curtains yourselves, or buy them from a wholesaler?','你們自己進口成品簾，還是向批發商進貨？']
  },
  {
    id:'curtain-hotel', buyer:'de1', company:'Fadenlicht', caps:{fabric:400}, flame:true,
    title:['Hotel supplier','飯店供貨商'],
    use:['Hotel projects may need a flame test. Ask which one before sending swatches.','飯店案可能需要阻燃測試。寄布樣前，先問要哪一種。'],
    next:['Which flame test does the project specify, and who approves the report?','這個案子指定哪一種阻燃測試？報告由誰核准？']
  },
  {
    id:'curtain-fitout', buyer:'de9', company:'Berg Hall', caps:{fabric:400}, flame:true,
    title:['Hotel fit-out contractor','飯店裝修承包商'],
    use:['The contractor installs. Find out who actually buys the fabric.','承包商負責安裝。先查清楚布料由誰採購。'],
    next:['Do you buy the curtain fabric, or does the hotel or its designer?','窗簾布由你們採購，還是由飯店或設計師指定採購？']
  }
]

const SUPPLIES=['both','fabric','finished']
const count=n=>Number.isInteger(n)&&n>=1&&n<=1000000

// Pure: every route with its gaps for the current supply terms, best first. null when a needed number is missing.
// An open flame-test question is not a gap, but a route without one is checked first.
export function compareCurtain({supply,metres,pieces,wash}){
  if(!SUPPLIES.includes(supply)) return null
  const kinds=supply==='both'?['fabric','finished']:[supply]
  const lot={fabric:metres,finished:pieces}
  if(kinds.some(k=>!count(lot[k]))) return null
  return curtainRoutes.map(r=>{
    // A route that takes both forms is judged on the form that suits it best.
    const options=kinds.filter(k=>r.caps[k]).map(kind=>({kind,gaps:[
      ...(lot[kind]>r.caps[kind]?['moq']:[]),
      ...(r.wash&&kind==='finished'&&!wash?['wash']:[])
    ]})).sort((a,b)=>a.gaps.length-b.gaps.length)
    const {kind,gaps}=options[0]??{kind:Object.keys(r.caps)[0],gaps:['form']}
    return {...r,...r[kind],kind,cap:r.caps[kind],gaps}
  }).sort((a,b)=>Number(!!a.gaps.length)-Number(!!b.gaps.length)||Number(!!a.flame)-Number(!!b.flame)
    ||Number(b.kind==='fabric')-Number(a.kind==='fabric')||a.cap-b.cap)
}
