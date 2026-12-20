import test from 'node:test'
import assert from 'node:assert/strict'
import { markets, mock, types } from '../public/prototype/trade-radar/providers.js'
import { assess, discover, weights, csv, researchBrief } from '../public/prototype/trade-radar/model.js'

import { comparePet } from '../public/prototype/trade-radar/pet.js'

const q={product:'Wallpaper',country:'UAE',type:'distributor',limit:100}
for(const market of markets.filter(m=>['ae','de','us','sg'].includes(m.id))) {
  test(market.id+' filters noise, merges www alias, keeps uncertainty visible',async()=>{
    const query={...q,product:market.synonyms[0],country:market.country[1]}
    const {rows,duplicates}=await discover(query)
    assert.equal(duplicates,1)
    assert.equal(rows.length,9)
    assert.equal(rows.some(r=>r.id===market.id+'7'),false)
    assert.deepEqual(rows.slice(0,3).map(r=>r.score),[100,92,75])
    assert.ok(rows.some(r=>r.score!==null && r.score<50))
    assert.ok(rows.every(r=>r.verification==='pending' && (!r.domain || r.domain.endsWith('.example'))))
    const last=rows.at(-1)
    assert.equal(last.score,null)
    assert.equal(last.confidence,'unknown')
    assert.equal(last.contact,null)
    assert.deepEqual(rows[1].parts.map(p=>p.points),[30,25,15,9,10,2.5])
    assert.equal(rows[1].confidence,'single')
    assert.equal(rows[2].confidence,'paired')
    assert.equal('score' in researchBrief(rows[0]),false)
  })
}
test('search applies each filter, including exact buyer role and user exclusions before limit',async()=>{
  const find=async(delta,hidden)=> (await discover({...q,...delta},hidden)).rows.map(r=>r.id)
  assert.deepEqual(await find({product:'壁紙',strict:true}),['ae0','ae1'])
  assert.deepEqual(await find({size:'250+'}),['ae1'])
  assert.deepEqual(await find({extra:'hotel, projects',exclude:'Tamar'}),['ae1'])
  assert.deepEqual(await find({country:'Canada'}),[])
  assert.deepEqual(await find({product:'window motors'}),[])
  assert.deepEqual(await find({limit:1},['ae0']),['ae1'])
  for(const type of Object.keys(types)) {
    const ids=await find({type,strict:true,product:type==='other'?'tiles':q.product})
    assert.ok(ids.length)
    for(const id of ids) assert.equal((await mock.enrichment.company(id)).type,type)
  }
})
test('adjustable weights and omitted dimensions do not inflate unknowns',async()=>{
  const {rows}=await discover(q)
  assert.equal(assess(rows[2],q,{...weights,type:0}).score,100)
  assert.equal(assess(rows[2],{...q,type:'',country:''}).total,60)
  assert.throws(()=>assess(rows[2],q,{...weights,contact:-1}))
  assert.equal(assess(rows.at(-1),q,{...weights,type:0}).score,null)
})
test('replacement ports work with a new market and category',async()=>{
  const ports={
    search:{find:async()=>['z']},enrichment:{company:async id=>({id,country:['Chile','智利'],aliases:[],
      categories:[['Sensors','感測器']],tags:[],type:'importer',signal:1})},
    evidence:{sources:async()=>[]},contacts:{business:async()=>null},
  }
  const {rows}=await discover({...q,country:'Chile',product:'sensors'},[],ports)
  assert.equal(rows[0].score,60)
  assert.equal(rows[0].confidence,'unknown')
})
test('Excel CSV escapes formulas, quotes, commas, line breaks and preserves CJK',()=>{
  assert.equal(csv([['中文','a,"b"',' =1','x\ny']]),'\uFEFF"中文","a,""b""","\' =1","x\ny"\r\n')
})

test('backpack ranking applies the same route without changing the default fit or bypassing exclusions',async()=>{
  const {compare,defaults,routes}=await import('../public/prototype/trade-radar/supply.js')
  const query={...q,product:'Travel backpacks',country:'Singapore',limit:10}
  const rank=(offer,excluded=[],limit=10)=>discover({...query,limit},excluded,undefined,compare(offer,routes))
  const base=await discover(query)
  const trial=await rank(defaults)
  assert.deepEqual(trial.rows.map(x=>[x.id,x.score]),base.rows.map(x=>[x.id,x.score]))
  for (const change of [{moq:300},{price:7.01},{days:22}]){
    const result=await rank({...defaults,...change})
    assert.equal(result.rows[0].name,'Creek Parcel')
    assert.equal(result.rows[0].scenarioPreferred,true)
    assert.deepEqual(result.rows.find(x=>x.id==='sg0').supplyGaps,Object.keys(change))
    assert.equal(result.rows.find(x=>x.id==='sg0').score,49)
    assert.equal(result.rows[0].verification,'pending')
    assert.equal(result.rows.find(x=>x.id==='sg2').score,75)
    assert.equal(result.rows.find(x=>x.id==='sg2').supplyUnmodeled,true)
    assert.equal((await rank({...defaults,...change},[],1)).rows[0].name,'Creek Parcel')
  }
  const audited={...defaults,price:8.5,audit:'BSCI'}
  assert.deepEqual((await rank(audited)).rows[0].channel,['Audited supply','驗廠通路'])
  assert.ok(!(await rank({...audited,audit:'none'})).rows.some(x=>x.scenarioPreferred))
  assert.equal((await rank({...defaults,moq:300},['pack-ae0'])).rows.some(x=>x.id==='pack-ae0'),false)
})

test('fifth preset switches the synthetic pet buyer and caps mismatched routes',async()=>{
  assert.deepEqual(markets.map(m=>m.id),['ae','de','us','sg','jp'])
  const query={product:'寵物摺疊水碗',country:'日本',type:'retailer',limit:10}
  for(const [quantity,mixed,expected] of [[100,true,'pet0'],[300,true,'pet1'],[100,false,'pet1'],[601,true,null]]){
    const routes=comparePet(quantity,mixed)
    const {rows}=await discover(query,[],undefined,routes)
    assert.equal(rows.length,2)
    assert.equal(rows.find(r=>r.scenarioPreferred)?.id??null,expected)
    if(expected) assert.equal(rows[0].id,expected)
    for(const row of rows.filter(r=>r.supplyGaps.length)) assert.ok(row.score<=49)
    assert.ok(rows.every(r=>r.verification==='pending' && r.domain.endsWith('.example') && !r.contact))
  }
  assert.equal(comparePet(0,true),null)
  const {rows}=await discover(query,['pet1'],undefined,comparePet(300,true))
  assert.deepEqual(rows.map(r=>r.id),['pet0'])
})

test('every preset carries a plain who-buys line in both languages',()=>{
  assert.equal(markets.length,5)
  for(const m of markets){
    assert.equal(m.who?.length,2,m.id)
    for(const line of m.who) assert.ok(line.length>20&&line.length<=140,m.id+': '+line)
    assert.match(m.who[1],/^誰會買：/)
    assert.match(m.who[0],/^Who buys: /)
  }
})

test('method examples cover all five presets in both languages and clear unknown markets', async()=>{
  const {showMethod}=await import('../public/prototype/trade-radar/method.js')
  const panel={hidden:true,open:true,innerHTML:'',replaceChildren(){this.innerHTML=''}}
  for(const market of markets) for(const zh of [true,false]){
    showMethod(panel,market,zh)
    assert.equal(panel.hidden,false)
    assert.equal((panel.innerHTML.match(/<h3>/g)||[]).length,3)
    assert.match(panel.innerHTML,zh?/採購意願仍待確認/:/Buying intent remains unknown/)
    assert.equal(panel.innerHTML.includes(zh?'何時能談試單？':'When to discuss a trial order?'),market.id==='jp')
    if(market.id==='jp'){
      assert.match(panel.innerHTML,zh?/混色試單/:/mixed-colour trial/)
      assert.match(panel.innerHTML,zh?/採購權、上架核准流程及補貨能力/:/buying authority, listing approval and replenishment capacity/)
    }
  }
  showMethod(panel,undefined,true)
  assert.equal(panel.hidden,true)
  assert.equal(panel.open,false)
  assert.equal(panel.innerHTML,'')
})

test('priority lenses shift single-source vs two-source order without inflating unknowns', async()=>{
  const {lensConfig,lenses}=await import('../public/prototype/trade-radar/decision.js')
  assert.deepEqual(Object.keys(lenses),['balanced','evidence','channel'])
  const balanced=(await discover(q,[],undefined,null,lensConfig('balanced'))).rows
  const evidence=(await discover(q,[],undefined,null,lensConfig('evidence'))).rows
  const channel=(await discover(q,[],undefined,null,lensConfig('channel'))).rows
  // Under balanced weights Dune Meridian (single-source distributor) ranks above Oriel Bay (two-source importer)
  assert.equal(balanced[1].id,'ae1')
  assert.equal(balanced[2].id,'ae2')
  // Under evidence-first (40% source weight), two-source Oriel Bay overtakes single-source Dune Meridian
  assert.equal(evidence[1].id,'ae2')
  assert.equal(evidence[2].id,'ae1')
  assert.ok(evidence[1].score>evidence[2].score)
  // Under channel-first, target role distributor stays well ahead of importer
  assert.equal(channel[1].id,'ae1')
  assert.ok(channel.find(r=>r.id==='ae1').score>channel.find(r=>r.id==='ae2').score)
  // Unknown company stays null under every lens
  for(const list of [balanced,evidence,channel]) assert.equal(list.find(r=>r.id==='ae5').score,null)
})

test('pre-outreach readiness gate enforces supply gaps and unknown-company guardrails', async()=>{
  const {evaluateGate,CHECK_KEYS}=await import('../public/prototype/trade-radar/decision.js')
  const {rows}=await discover(q)
  const lead=rows[0]
  assert.equal(evaluateGate(lead,[],true).level,'hold')
  assert.equal(evaluateGate(lead,['entity'],true).level,'catalogue')
  assert.equal(evaluateGate(lead,['entity','authority'],false).level,'catalogue')
  assert.equal(evaluateGate(lead,CHECK_KEYS,true).level,'ready')
  // Supply conflict blocks outreach even if all three human checks are ticked
  assert.equal(evaluateGate({...lead,supplyGaps:['moq']},CHECK_KEYS,true).level,'blocked')
  // Unknown company never reaches catalogue or ready even if entity is ticked
  const unknown=rows.find(r=>r.score===null)
  assert.equal(evaluateGate(unknown,['entity'],true).level,'hold')
})

test('UAE wallpaper spec simulator re-ranks routes on width, fire rating and MOQ without altering default order', async()=>{
  const {compareWall,wallDefaults}=await import('../public/prototype/trade-radar/wallpaper.js')
  const {evaluateGate,CHECK_KEYS}=await import('../public/prototype/trade-radar/decision.js')

  // Default dual-width + fire cert keeps baseline UAE order and scores intact
  const base=(await discover(q)).rows
  const def=(await discover(q,[],undefined,compareWall(wallDefaults.moq,wallDefaults.width,wallDefaults.fire))).rows
  assert.deepEqual(def.map(r=>[r.id,r.score]),base.map(r=>[r.id,r.score]))
  assert.equal(def.some(r=>r.supplyUnmodeled),false)

  // 106 cm contract vinyl + 300 rolls + fire cert elevates Dune Meridian (hotel distributor) to #1 and caps Saffron Arch at 49
  const contract=(await discover(q,[],undefined,compareWall(300,'106',true))).rows
  assert.equal(contract[0].id,'ae1')
  assert.equal(contract[0].scenarioPreferred,true)
  const saffron=contract.find(r=>r.id==='ae0')
  assert.deepEqual(saffron.supplyGaps,['moq','width'])
  assert.ok(saffron.score<=49)
  assert.equal(evaluateGate(saffron,CHECK_KEYS,true).level,'blocked')

  // 53 cm residential + no fire cert blocks hotel routes (Dune Meridian & Tamar Court) with width + fire gaps
  const residential=(await discover(q,[],undefined,compareWall(100,'53',false))).rows
  assert.equal(residential[0].id,'ae0')
  assert.equal(residential[1].id,'ae2')
  const dune=residential.find(r=>r.id==='ae1')
  assert.deepEqual(dune.supplyGaps,['width','fire'])
  assert.ok(dune.score<=49)

  // Over 500 rolls exceeds every sample UAE route cap
  const high=compareWall(600,'both',true)
  assert.equal(high.find(r=>!r.gaps.length),undefined)
  assert.equal(compareWall(0,'both',true),null)
  assert.equal(compareWall(100,'999',true),null)
})

test('3-axis buyer anatomy keeps re-export/power/terms uninferred and powers researchBrief & live-blueprint v2', async()=>{
  const {deriveAnatomy,anatomyQuestions,formatAnatomyChips}=await import('../public/prototype/trade-radar/anatomy.js')
  const {buildLiveSearchBrief,buildLiveCsv,parseLiveGeminiPayload}=await import('../public/prototype/trade-radar/live-blueprint.js')

  const {rows}=await discover(q)
  const dist=rows.find(r=>r.id==='ae0')
  const unknown=rows.find(r=>r.id==='ae5')
  const contractor=rows.find(r=>r.id==='ae9')
  const maker=rows.find(r=>r.id==='ae4')
  const brand=rows.find(r=>r.id==='ae8')

  // Every sample lead keeps entrepot/re-export, channel power, and service terms unknown
  for(const row of [dist,unknown,contractor,maker,brand]){
    const a=deriveAnatomy(row)
    assert.equal(a.reexportHub,'unknown')
    assert.equal(a.channelPower,'unknown')
    assert.equal(a.serviceTerms,'unknown')
    assert.ok(anatomyQuestions(a,true).length>=1)
    assert.ok(anatomyQuestions(a,false).length>=1)
  }

  assert.equal(deriveAnatomy(dist).identified,'Y')
  assert.equal(deriveAnatomy(dist).roleStatus,'TYPED')
  assert.equal(deriveAnatomy(dist).takesTitle,true)
  assert.equal(deriveAnatomy(unknown).identified,'NOT_IDENTIFIED_THIS_ROUND')
  assert.equal(deriveAnatomy(unknown).roleStatus,'UNKNOWN')
  assert.equal(deriveAnatomy(contractor).demandEngine,'project_led')
  assert.equal(deriveAnatomy(contractor).roleStatus,'NEEDS_HUMAN')
  assert.deepEqual(deriveAnatomy(maker).sourcingTags,['maker_buyer'])
  assert.deepEqual(deriveAnatomy(brand).sourcingTags,['oem_private_label'])
  assert.ok(formatAnatomyChips(deriveAnatomy(brand),true).some(c=>c.includes('貼牌')))

  // Local print workshop in SG is flagged as needing human confirmation
  const sg=(await discover({...q,product:'Travel backpacks',country:'Singapore'})).rows
  assert.equal(deriveAnatomy(sg.find(r=>r.id==='sg1')).roleStatus,'NEEDS_HUMAN')

  // researchBrief carries anatomy & openQuestions while still omitting score
  const brief=researchBrief(dist)
  assert.equal('score' in brief,false)
  assert.equal(brief.identified,'Y')
  assert.equal(brief.roleStatus,'TYPED')
  assert.equal(brief.anatomy.reexportHub,'unknown')
  assert.ok(brief.openQuestions.length>=1)

  // Live blueprint v2 prompt & schema use the shared 3-axis anatomy contract
  const liveZh=buildLiveSearchBrief({query:q,zh:true})
  const liveEn=buildLiveSearchBrief({query:q,zh:false})
  assert.equal(liveZh.jsonSpec.schemaVersion,'trade-radar.live-brief.v2')
  assert.equal(liveZh.jsonSpec.guardrails.neverInferReexportFromCityOrShowroom,true)
  assert.ok(liveZh.jsonSpec.buyerAnatomyFramework.humanOnlyFields.includes('channelPower'))
  assert.match(liveZh.promptText,/買斷與位置/)
  assert.match(liveEn.promptText,/Demand engine/)

  // Gemini parser & CSV preserve new optional fields and stay backward-compatible
  const parsed=parseLiveGeminiPayload({candidates:[{content:{parts:[{text:'[{"company":"Demo Co","country":"UAE","channelType":"Authorized distributor","demandEngine":"project_led","sourcingTags":["oem_private_label"],"website":"https://demo.example"}]'}]}}]},true)
  assert.equal(parsed.items[0].demandEngine,'project_led')
  assert.equal(parsed.items[0].sourcingTags,'oem_private_label')
  assert.match(buildLiveCsv(parsed.items,true),/買斷與位置/)
  assert.match(buildLiveCsv(parsed.items,false),/Demand Engine/)
})
