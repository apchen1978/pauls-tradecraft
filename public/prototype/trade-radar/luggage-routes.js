// US carry-on scenario: what happens after the case is sold? Needs and channels are synthetic assumptions,
// not buyer terms. The 22 x 14 x 9 in limit is the one American, Delta and United publish (checked 2026-12-23).
// needs.spares: 'any' = parts on request are enough; 'with' = spare parts must travel with the goods.
export const luggageRoutes=[
  {
    id:'luggage-dealer', buyer:'us0', company:'Juniper Route', needs:{size:true,test:true,spares:'any'},
    title:['Travel-goods distributor','旅行用品經銷商'],
    use:['Dealers get the complaints first, so they need a way to order a wheel or a handle.','經銷商最先接到客訴，所以要有管道補一個輪子或一支拉桿。'],
    next:['When a wheel breaks, does the dealer repair the case, replace it, or send it back to you?','輪子壞了，是經銷商修、直接換新，還是退回給你們？']
  },
  {
    id:'luggage-import', buyer:'us2', company:'Lake Circuit', needs:{test:true,spares:'with'},
    title:['Luggage importer','行李箱進口商'],
    use:['An importer may take larger cases too, and can store spare parts next to its own stock.','進口商可能也收大尺寸，備品可以跟自己的庫存放在一起。'],
    next:['Which sizes do you import, and who keeps the spare parts?','你們進口哪些尺寸？備品由誰保管？']
  },
  {
    id:'luggage-label', buyer:'us8', company:'Aster Reach', needs:{size:true,test:true,spares:'with'},
    title:['Private-label brand','自有品牌'],
    observation:['A private-label range shows cabin suitcases in several shell colours. Shell resin, lock spec and factory source are unlisted.','自有品牌展示多色登機箱，未標明殼體材質、鎖具規格或製造廠。'],
    use:['The brand’s own name is on the case, so every broken wheel comes back to its service desk.','箱子上是自己的品牌，每個壞掉的輪子都會回到自家客服。'],
    next:['What does your warranty cover, and who pays to ship a replacement part?','你們的保固包含哪些？寄換零件的運費由誰付？']
  },
  {
    id:'luggage-shop', buyer:'us3', company:'Daybreak Mile', needs:{size:true,test:true,spares:'any'},
    title:['Online luggage shop','行李箱網路商店'],
    use:['The shop sells single cases. Check whether it imports at all or buys from a distributor.','店家單件零售。先查它自己進口，還是向經銷商拿貨。'],
    next:['Do you import cases yourselves, or buy them from a distributor?','你們自己進口行李箱，還是向經銷商進貨？']
  },
  {
    id:'luggage-kit', buyer:'us1', company:'Mesa Roam', needs:{size:true,test:true},
    title:['Travel-kit supplier','商旅套組供應商'],
    use:['A one-time gift is usually replaced whole, so the test report matters more than spare parts.','一次性的贈品，壞了多半整個換掉，所以測試報告比備品重要。'],
    next:['Is this a one-time gift, and who answers the phone if a case breaks?','這是一次性的贈品嗎？箱子壞了，由誰接電話？']
  },
  {
    id:'luggage-project', buyer:'us9', company:'Mesa Projects', needs:{size:true}, signoff:true,
    title:['Corporate-kit contractor','企業套組承包商'],
    use:['The contractor assembles kits. Find out who signs off on testing before you send samples.','承包商負責組裝。寄樣之前，先查清楚測試由誰簽核。'],
    next:['Who approves the test report on your travel kits, you or your client?','套組的測試報告由你們核准，還是由客戶核准？']
  }
]

export const SPARES=['with','request','none']

// Pure: every route with its gaps for the current terms, best first. null when the terms are invalid.
// An open sign-off question is not a gap, but a route without one is checked first.
export function compareLuggage({size,test,spares}){
  if(!SPARES.includes(spares)||typeof size!=='boolean'||typeof test!=='boolean') return null
  return luggageRoutes.map((r,order)=>({...r,order,gaps:[
    ...(r.needs.size&&!size?['size']:[]),
    ...(r.needs.test&&!test?['test']:[]),
    ...(r.needs.spares&&(spares==='none'||(r.needs.spares==='with'&&spares!=='with'))?['spares']:[])
  ]})).sort((a,b)=>Number(!!a.gaps.length)-Number(!!b.gaps.length)||Number(!!a.signoff)-Number(!!b.signoff)||a.order-b.order)
}
