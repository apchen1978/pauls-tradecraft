import test from 'node:test'
import {readFileSync} from 'node:fs'
import {refreshed} from './sync-object-studies.mjs'
import assert from 'node:assert/strict'
import { markets, mock, types } from '../public/prototype/trade-radar/providers.js'
import { assess, discover, weights, csv, researchBrief } from '../public/prototype/trade-radar/model.js'

import { comparePet } from '../public/prototype/trade-radar/pet.js'

test('The eight offline studies still match the live Radar calculators',()=>{
  const model=readFileSync(new URL('../public/prototype/trade-radar/negotiation/table-model.js',import.meta.url),'utf8')
  assert.equal(model.replaceAll('\r\n','\n'),refreshed(),'Run node scripts/sync-object-studies.mjs --write and verify the Well Said mirror')
})

const q={product:'Wallpaper',country:'UAE',type:'distributor',limit:100}
for(const market of markets.filter(m=>['ae','de','us','sg','uk','au'].includes(m.id))) {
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
    assert.equal(new Set(rows.map(r=>r.entry[0])).size,9)
    assert.equal(new Set(rows.map(r=>r.entry[1])).size,9)
    assert.equal(last.observation,null)
    const activeNotes=rows.filter(r=>r.id!==market.id+'5').map(r=>r.observation)
    assert.ok(activeNotes.every(n=>Array.isArray(n)&&n[0].length>20&&n[1].length>10))
    assert.equal(new Set(activeNotes.map(n=>n[0])).size,8)
    assert.equal(new Set(activeNotes.map(n=>n[1])).size,8)
    assert.equal(Object.keys(market.notes||{}).length,8)
    assert.equal(Object.keys(market.entries||{}).length,10)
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
  assert.deepEqual(markets.map(m=>m.id),['ae','de','us','sg','jp','uk','au','tools-us'])
  const query={product:'寵物摺疊水碗',country:'日本',type:'retailer',limit:10}
  for(const [quantity,mixed,expected] of [[100,true,'pet0'],[121,true,'pet2'],[300,true,'pet1'],[100,false,'pet1'],[601,true,null]]){
    const routes=comparePet(quantity,mixed)
    const {rows}=await discover(query,[],undefined,routes)
    assert.equal(rows.length,9)
    assert.equal(new Set(rows.map(row=>row.domain)).size,9)
    assert.equal(new Set(rows.map(row=>row.entry[0])).size,9)
    assert.equal(new Set(rows.map(row=>row.entry[1])).size,9)
    assert.equal(rows.find(r=>r.scenarioPreferred)?.id??null,expected)
    if(expected) assert.equal(rows[0].id,expected)
    for(const row of rows.filter(r=>r.supplyGaps.length)) assert.ok(row.score<=49)
    const expectedInboxes=['pet0','pet1','pet2','pet3','pet4','pet5']
    const expectedMultiSource=['pet0','pet1','pet3','pet4','pet6']
    assert.ok(rows.every(r=>r.verification==='pending' && r.domain.endsWith('.example')))
    assert.deepEqual(rows.filter(r=>r.contact).map(r=>r.id).sort(),expectedInboxes)
    assert.deepEqual(rows.filter(r=>!r.contact).map(r=>r.id).sort(),['pet6','pet7','pet8'])
    assert.ok(rows.filter(r=>expectedInboxes.includes(r.id)).every(r=>typeof r.contact==='string' && r.contact.endsWith('@'+r.domain)))
    assert.deepEqual(rows.filter(r=>r.evidence.length>=2).map(r=>r.id).sort(),expectedMultiSource)
  }
  assert.equal(comparePet(0,true),null)
  const {rows}=await discover(query,['pet1'],undefined,comparePet(300,true))
  assert.equal(rows.length,8)
  assert.deepEqual(rows.filter(r=>['pet0','pet1'].includes(r.id)).map(r=>r.id),['pet0'])
  assert.deepEqual(comparePet(300,true).filter(r=>!r.gaps.length).map(r=>r.buyer),['pet1','pet6','pet5','pet4','pet3'])
  assert.deepEqual((await discover({...query,product:'寵物水杯',type:'importer',strict:true})).rows.map(r=>r.id),['pet3'])
})

test('every preset carries a plain who-buys line in both languages',()=>{
  assert.equal(markets.length,8)
  for(const m of markets){
    assert.equal(m.who?.length,2,m.id)
    for(const line of m.who) assert.ok(line.length>20&&line.length<=140,m.id+': '+line)
    assert.match(m.who[1],/^誰會買：/)
    assert.match(m.who[0],/^Who buys: /)
  }
})

test('method examples cover all seven presets in both languages and clear unknown markets', async()=>{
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

test('3-axis buyer anatomy never infers title/auth/OEM/sub-dist/re-export and powers consistent handoff & live-blueprint v2', async()=>{
  const {deriveAnatomy,anatomyQuestions,formatAnatomyChips,renderAnatomyBlock}=await import('../public/prototype/trade-radar/anatomy.js')
  const {buildLiveSearchBrief,buildLiveCsv,parseLiveGeminiPayload,countIndependentSources,sourceHostKey,hasSubstantiveEvidence,mergeUnknowns}=await import('../public/prototype/trade-radar/live-blueprint.js')

  const {rows}=await discover(q)
  const dist=rows.find(r=>r.id==='ae0')
  const distProject=rows.find(r=>r.id==='ae1')
  const importer=rows.find(r=>r.id==='ae2')
  const wholesaler=rows.find(r=>r.id==='ae6')
  const unknown=rows.find(r=>r.id==='ae5')
  const contractor=rows.find(r=>r.id==='ae9')
  const maker=rows.find(r=>r.id==='ae4')
  const brand=rows.find(r=>r.id==='ae8')

  // Every synthetic lead keeps title, re-export, MOQ, channel power, and service terms unknown
  // and never claims authorized/sub-distributor, OEM outsourcing, or maker-buyer from type/signal/catalogue alone.
  for(const row of [dist,distProject,importer,wholesaler,unknown,contractor,maker,brand]){
    const a=deriveAnatomy(row)
    assert.equal(a.reexportHub,'unknown')
    assert.equal(a.channelPower,'unknown')
    assert.equal(a.serviceTerms,'unknown')
    assert.equal(a.moqStatus,'unknown')
    assert.notEqual(a.takesTitle,true)
    assert.notEqual(a.tradePosition,'authorized_distributor')
    assert.notEqual(a.tradePosition,'sub_distributor')
    assert.deepEqual(a.sourcingTags,[])
    assert.notEqual(a.roleStatus,'TYPED')
    assert.ok(anatomyQuestions(a,true).length>=1)
    assert.ok(anatomyQuestions(a,false).length>=1)
  }

  // Consistency guard: when title is unconfirmed, chips and detail block must NOT assert "takes title / 買斷" as confirmed
  for(const row of [dist,distProject,importer,brand]){
    const a=deriveAnatomy(row)
    assert.equal(a.titleStatus,'unknown')
    assert.ok(formatAnatomyChips(a,true).includes('買斷待核'))
    assert.ok(formatAnatomyChips(a,false).includes('Title TBD'))
    assert.doesNotMatch(renderAnatomyBlock(a,true),/已證實買斷/)
    assert.doesNotMatch(renderAnatomyBlock(a,false),/Takes title \(confirmed\)/)
  }

  // Conversely, when title IS explicitly confirmed, follow-up questions must NOT re-ask whether they take title
  const confirmedLead={
    ...dist,
    verifiedAnatomy:{takesTitle:true,roleConfirmed:true,tradePositionConfirmed:true,tradePosition:'authorized_distributor'},
  }
  const confirmedA=deriveAnatomy(confirmedLead)
  assert.equal(confirmedA.takesTitle,true)
  assert.equal(confirmedA.titleStatus,'confirmed')
  assert.equal(confirmedA.roleStatus,'TYPED')
  const confirmedQsZh=anatomyQuestions(confirmedA,true).join(' ')
  const confirmedQsEn=anatomyQuestions(confirmedA,false).join(' ')
  assert.match(confirmedQsZh,/已確認買斷條件下/)
  assert.doesNotMatch(confirmedQsZh,/買斷直接進口.*佣金代理/)
  assert.match(confirmedQsEn,/Given confirmed title transfer/)
  assert.doesNotMatch(confirmedQsEn,/or act on commission/)

  // Specific type-to-anatomy counterexample checks
  assert.equal(deriveAnatomy(dist).identified,'Y')
  assert.equal(deriveAnatomy(dist).roleStatus,'NEEDS_HUMAN')
  assert.equal(deriveAnatomy(dist).tradePosition,'distributor_candidate')
  assert.equal(deriveAnatomy(distProject).tradePosition,'distributor_candidate')
  assert.equal(deriveAnatomy(brand).tradePosition,'brand_operator')
  assert.equal(deriveAnatomy(brand).evidenceLevels.sourcingTags,'inferred')
  assert.deepEqual(deriveAnatomy(maker).sourcingTags,[])
  assert.ok(deriveAnatomy(maker).inferredHypotheses.includes('maker_external_buying_unconfirmed'))
  assert.equal(deriveAnatomy(unknown).identified,'NOT_IDENTIFIED_THIS_ROUND')
  assert.equal(deriveAnatomy(unknown).roleStatus,'UNKNOWN')
  assert.equal(deriveAnatomy(contractor).demandEngine,'project_led')
  assert.equal(deriveAnatomy(contractor).roleStatus,'NEEDS_HUMAN')
  assert.ok(formatAnatomyChips(deriveAnatomy(brand),true).some(c=>c.includes('品牌候選')))

  // Local print workshop in SG is flagged as needing human confirmation and keeps tradePosition unknown
  const sg=(await discover({...q,product:'Travel backpacks',country:'Singapore'})).rows
  assert.equal(deriveAnatomy(sg.find(r=>r.id==='sg1')).roleStatus,'NEEDS_HUMAN')
  assert.equal(deriveAnatomy(sg.find(r=>r.id==='sg1')).tradePosition,'unknown')

  // researchBrief aligns with v2 fields while still omitting score
  const brief=researchBrief(dist)
  assert.equal('score' in brief,false)
  assert.equal(brief.identified,'Y')
  assert.equal(brief.roleStatus,'NEEDS_HUMAN')
  assert.equal(brief.takesTitle,'unknown')
  assert.equal(brief.titleStatus,'unknown')
  assert.equal(brief.reexportHub,'unknown')
  assert.equal(brief.anatomy.reexportHub,'unknown')
  assert.ok(brief.openQuestions.length>=1)

  // Live blueprint v2 prompt & schema keep MOQ requirement and aligned fields
  const liveZh=buildLiveSearchBrief({query:q,zh:true})
  const liveEn=buildLiveSearchBrief({query:q,zh:false})
  assert.equal(liveZh.jsonSpec.schemaVersion,'trade-radar.live-brief.v2')
  assert.equal(liveZh.jsonSpec.guardrails.neverInferReexportFromCityOrShowroom,true)
  assert.equal(liveZh.jsonSpec.guardrails.sameSitePagesCountAsOneSource,true)
  assert.equal(liveZh.jsonSpec.guardrails.ignoreSelfReportedTier,true)
  assert.equal(liveZh.jsonSpec.guardrails.moqRequiresHumanVerification,true)
  assert.ok(liveZh.jsonSpec.buyerAnatomyFramework.humanOnlyFields.includes('moq'))
  assert.ok(liveZh.jsonSpec.buyerAnatomyFramework.humanOnlyFields.includes('channelPower'))
  for(const k of ['identified','roleStatus','takesTitle','titleStatus','reexportHub','independentSourceCount']){
    assert.ok(liveZh.jsonSpec.outputFields.includes(k),k)
  }
  assert.match(liveZh.promptText,/起訂量（MOQ）/)
  assert.match(liveEn.promptText,/\bMOQ\b/)
  assert.match(liveZh.promptText,/買斷狀態/)
  assert.match(liveZh.promptText,/同一網站的不同頁面只算 1 個來源/)
  assert.match(liveEn.promptText,/Multiple pages on the same website count as 1 source/)

  // Independent source counting treats subdomains/www/multi-part ccTLD pages of one site as 1 source
  assert.equal(sourceHostKey('https://www.demo.co.uk/about'),'demo.co.uk')
  assert.equal(sourceHostKey('https://shop.demo.co.uk/catalogue'),'demo.co.uk')
  assert.equal(countIndependentSources(['https://www.demo.example/a','https://shop.demo.example/b']),1)
  assert.equal(countIndependentSources(['https://demo.example/a','https://directory.example/demo']),2)

  // Counterexamples in parseLiveGeminiPayload:
  // 1) Self-reported Tier A with 2 same-site pages -> downgraded to B, roleStatus TYPED -> NEEDS_HUMAN
  const sameSite=parseLiveGeminiPayload({candidates:[{content:{parts:[{text:JSON.stringify([{
    company:'Same Site Co',country:'UAE',identified:'Y',roleStatus:'TYPED',channelType:'Distributor',
    takesTitle:true,demandEngine:'project_led',sourcingTags:['oem_private_label','invented_tag'],
    website:'https://www.samesite.example/home',sourceUrls:['https://shop.samesite.example/catalog'],
    confidenceTier:'A',
  }])}]}}]},true)
  assert.equal(sameSite.items[0].independentSourceCount,1)
  assert.equal(sameSite.items[0].tier,'B')
  assert.equal(sameSite.items[0].roleStatus,'NEEDS_HUMAN')
  // Uncited takesTitle=true is rejected back to unknown, and uncited OEM tag is filtered out
  assert.equal(sameSite.items[0].takesTitle,'unknown')
  assert.equal(sameSite.items[0].titleStatus,'unknown')
  assert.deepEqual(sameSite.items[0].sourcingTags,[])

  // 2) Self-reported Tier A with 0 valid URLs -> downgraded to C, NOT_IDENTIFIED_THIS_ROUND, UNKNOWN
  const noUrl=parseLiveGeminiPayload({candidates:[{content:{parts:[{text:JSON.stringify([{
    company:'Ghost Co',country:'UAE',identified:'Y',roleStatus:'TYPED',
    website:'javascript:alert(1)',sourceUrls:['not-a-url'],confidenceTier:'A',takesTitle:true,titleEvidence:'claim',
  }])}]}}]},false)
  assert.equal(noUrl.items[0].independentSourceCount,0)
  assert.equal(noUrl.items[0].tier,'C')
  assert.equal(noUrl.items[0].identified,'NOT_IDENTIFIED_THIS_ROUND')
  assert.equal(noUrl.items[0].roleStatus,'UNKNOWN')
  assert.equal(noUrl.items[0].takesTitle,'unknown')
  assert.match(noUrl.items[0].unknowns,/\bMOQ\b/)

  // 3) Truly independent 2 domains with model assertions & text notes:
  // Without human review, NO assertion (title, re-export, authorization, OEM, demandEngine)
  // is auto-promoted from text matching. All stay pending/unknown while preserving model claims as unverified clues.
  const twoDomains=parseLiveGeminiPayload({candidates:[{content:{parts:[{text:JSON.stringify([{
    company:'Verified Demo Co',country:'UAE',identified:'Y',roleStatus:'TYPED',
    channelType:'Authorized distributor',roleEvidence:'Brand official distributor locator lists Verified Demo Co',
    takesTitle:true,titleEvidence:'Published wholesale terms on dealer portal',
    reexportHub:'yes',reexportEvidence:'Bonded re-export licence listed on customs record',
    demandEngine:'project_led',
    sourcingTags:['oem_private_label'],sourcingEvidence:'Company catalogue offers OEM private label lines',
    website:'https://verified.example',sourceUrls:['https://official-directory.example/verified'],
  }])}]}}]},true)
  assert.equal(twoDomains.items[0].independentSourceCount,2)
  assert.equal(twoDomains.items[0].tier,'A')
  assert.equal(twoDomains.items[0].roleStatus,'NEEDS_HUMAN')
  assert.equal(twoDomains.items[0].channelType,'待查候選（授權待核）')
  assert.equal(twoDomains.items[0].takesTitle,'unknown')
  assert.equal(twoDomains.items[0].titleStatus,'unknown')
  assert.equal(twoDomains.items[0].reexportHub,'unknown')
  assert.equal(twoDomains.items[0].demandEngine,'unknown')
  assert.deepEqual(twoDomains.items[0].sourcingTags,[])
  assert.match(twoDomains.items[0].modelClues,/^模型線索，未核對：/)
  assert.match(twoDomains.items[0].modelClues,/Published wholesale terms on dealer portal/)
  assert.match(twoDomains.items[0].modelClues,/Bonded re-export licence/)
  assert.match(twoDomains.items[0].modelClues,/OEM private label lines/)
  assert.equal(twoDomains.items[0].modelCluesRaw.takesTitleClaim,true)
  assert.equal(twoDomains.items[0].modelCluesRaw.reexportHubClaim,'yes')
  assert.deepEqual(twoDomains.items[0].modelCluesRaw.sourcingTagsClaim,['oem_private_label'])

  // 3b) Contradicting evidence ("evidence negates claim") & irrelevant evidence in ZH and EN
  const contradictingAndIrrelevantZh=parseLiveGeminiPayload({candidates:[{content:{parts:[{text:JSON.stringify([
    {
      company:'Negating Proof Co',country:'UAE',identified:'Y',roleStatus:'TYPED',
      channelType:'Authorized distributor',roleEvidence:'官方名錄已將本公司移除，無授權關係',
      takesTitle:true,titleEvidence:'本頁明示不買斷，僅收佣金',
      reexportHub:'yes',reexportEvidence:'僅供本地門市零售，不辦理出口',
      sourcingTags:['oem_private_label'],sourcingEvidence:'全線外購現貨，不做 OEM 貼牌',
      website:'https://neg.example',sourceUrls:['https://dir.example/neg'],
    },
    {
      company:'Irrelevant Proof Co',country:'UAE',identified:'Y',roleStatus:'TYPED',
      channelType:'OEM Distributor',roleEvidence:'本店週一至週五營業並提供免費停車',
      takesTitle:true,titleEvidence:'店內備有咖啡與免費 Wi-Fi',
      reexportHub:'yes',reexportEvidence:'公司成立於 2005 年，鄰近捷運站',
      sourcingTags:['oem_private_label'],sourcingEvidence:'團隊友善且交通便利',
      website:'https://irr.example',sourceUrls:['https://dir.example/irr'],
    },
  ])}]}}]},true)
  for(const item of contradictingAndIrrelevantZh.items){
    assert.equal(item.roleStatus,'NEEDS_HUMAN',item.company)
    assert.equal(item.takesTitle,'unknown',item.company)
    assert.equal(item.titleStatus,'unknown',item.company)
    assert.equal(item.reexportHub,'unknown',item.company)
    assert.deepEqual(item.sourcingTags,[],item.company)
    assert.equal(item.demandEngine,'unknown',item.company)
    assert.match(item.channelType,/^待查候選（/,item.company)
    assert.match(item.modelClues,/^模型線索，未核對：/,item.company)
    assert.equal(item.requiredChecks.length,5,item.company)
  }
  assert.match(contradictingAndIrrelevantZh.items[0].modelClues,/本頁明示不買斷，僅收佣金/)
  assert.match(contradictingAndIrrelevantZh.items[1].modelClues,/免費停車/)

  const contradictingEn=parseLiveGeminiPayload({candidates:[{content:{parts:[{text:JSON.stringify([{
    company:'Negating Proof EN',country:'UAE',identified:'Y',roleStatus:'TYPED',
    channelType:'Authorized distributor',roleEvidence:'Showroom offers free Wi-Fi and weekend parking',
    takesTitle:true,titleEvidence:'Terms explicitly state no title transfer; commission agent only',
    reexportHub:'yes',reexportEvidence:'Domestic retail only; does not export',
    sourcingTags:['oem_private_label'],sourcingEvidence:'Founded in 2005 near the central station',
    website:'https://neg-en.example',sourceUrls:['https://dir.example/neg-en'],
  }])}]}}]},false)
  assert.equal(contradictingEn.items[0].takesTitle,'unknown')
  assert.equal(contradictingEn.items[0].reexportHub,'unknown')
  assert.deepEqual(contradictingEn.items[0].sourcingTags,[])
  assert.equal(contradictingEn.items[0].channelType,'Pending candidate (authorization unverified)')
  assert.match(contradictingEn.items[0].modelClues,/^Model clue \(unverified\):/)
  assert.match(contradictingEn.items[0].modelClues,/no title transfer/)

  // CSV keeps structured columns pending/unverified and puts raw model assertions under Model Clues (unverified)
  const csvZh=buildLiveCsv(contradictingAndIrrelevantZh.items,true)
  const csvEn=buildLiveCsv(contradictingEn.items,false)
  for(const col of ['識別狀態','角色判斷','貨物流位置','買斷狀態','需求驅動','轉口狀態','模型線索（未核對）','初篩分級（僅供初步線索）','不同網域數（初步）','必查確認項（待人工確認）','模型補充待查']){
    assert.ok(csvZh.includes(col),col)
  }
  for(const col of ['Identified','Role Status','Trade Position','Title Status','Demand Engine','Re-export Hub','Model Clues (unverified)','Preliminary Tier (clue only)','Distinct Domains (preliminary)','Mandatory Human Checks','Additional Unknowns']){
    assert.ok(csvEn.includes(col),col)
  }
  assert.match(csvZh,/買斷待核/)
  assert.match(csvZh,/轉口待核/)
  assert.match(csvZh,/模型線索，未核對：/)
  assert.doesNotMatch(csvZh,/推測買斷|true \(inferred\)|oem_private_label|project_led|NOT_IDENTIFIED_THIS_ROUND/)
  assert.match(csvEn,/Title unverified/)
  assert.match(csvEn,/Re-export unverified/)
  assert.match(csvEn,/Model clue \(unverified\):/)
  assert.doesNotMatch(csvEn,/Title inferred|true \(inferred\)|oem_private_label|project_led/)

  // Placeholder, negated, unknown, and hedged evidence strings must NOT validate takesTitle or reexportHub
  for(const junk of [
    'unknown','N/A','na','TBD','待查','未知','無資訊','無證據','—','?','yes','',
    'No clear evidence of title transfer found on the site',
    'Not confirmed whether they re-export',
    '官网未明确说明是否买断',
    '官網未明確說明是否買斷',
    '目前無法判定是否轉口',
    '可能為區域轉口中心',
    'May take title depending on order',
  ]){
    assert.equal(hasSubstantiveEvidence(junk),false,`should reject: ${junk}`)
  }
  assert.equal(hasSubstantiveEvidence('Published wholesale payment terms on dealer page'),true)
  const junkEvidence=parseLiveGeminiPayload({candidates:[{content:{parts:[{text:JSON.stringify([{
    company:'Junk Evidence Co',country:'UAE',identified:'Y',roleStatus:'TYPED',
    channelType:'Distributor',takesTitle:true,titleEvidence:'官網未明確說明是否買斷',
    reexportHub:'yes',reexportEvidence:'Not confirmed whether they re-export',
    website:'https://junk.example',sourceUrls:['https://dir.example/junk'],
  }])}]}}]},true)
  assert.equal(junkEvidence.items[0].takesTitle,'unknown')
  assert.equal(junkEvidence.items[0].titleEvidence,'')
  assert.equal(junkEvidence.items[0].reexportHub,'unknown')
  assert.equal(junkEvidence.items[0].reexportEvidence,'')

  // NOT_IDENTIFIED_THIS_ROUND and REFUTED must NOT be upgraded to Tier A or affirmative roles even with 2 distinct URLs
  const protectedStates=parseLiveGeminiPayload({candidates:[{content:{parts:[{text:JSON.stringify([
    {
      company:'Unidentified Two-URL Co',country:'UAE',identified:'NOT_IDENTIFIED_THIS_ROUND',roleStatus:'TYPED',
      channelType:'Authorized distributor',takesTitle:true,titleEvidence:'Wholesale page exists',
      reexportHub:'yes',reexportEvidence:'Dubai hub claim',sourcingTags:['oem_private_label'],
      demandEngine:'project_led',website:'https://a.example',sourceUrls:['https://b.example/entry'],confidenceTier:'A',
    },
    {
      company:'Refuted Two-URL Co',country:'UAE',identified:'REFUTED',roleStatus:'TYPED',
      channelType:'OEM Distributor',takesTitle:true,titleEvidence:'Old archive',
      reexportHub:'yes',reexportEvidence:'Old brochure',sourcingTags:['oem_private_label','maker_buyer'],
      demandEngine:'hybrid',website:'https://c.example',sourceUrls:['https://d.example/archive'],confidenceTier:'A',
    },
    {
      company:'No Source Affirmative Co',country:'UAE',identified:'Y',roleStatus:'TYPED',
      channelType:'Authorized exclusive OEM distributor',takesTitle:true,titleEvidence:'Claim only',
      reexportHub:'yes',reexportEvidence:'Claim only',sourcingTags:['oem_private_label'],
      website:'',sourceUrls:[],confidenceTier:'A',
    },
  ])}]}}]},true)
  for(const item of protectedStates.items){
    assert.equal(item.tier,'C',item.company)
    assert.equal(item.roleStatus,'UNKNOWN',item.company)
    assert.equal(item.takesTitle,'unknown',item.company)
    assert.equal(item.reexportHub,'unknown',item.company)
    assert.deepEqual(item.sourcingTags,[],item.company)
    assert.equal(item.demandEngine,'unknown',item.company)
    assert.doesNotMatch(item.channelType,/Authorized|OEM|授權|獨家/i,item.company)
  }
  assert.equal(protectedStates.items[0].identified,'NOT_IDENTIFIED_THIS_ROUND')
  assert.equal(protectedStates.items[1].identified,'REFUTED')
  assert.equal(protectedStates.items[2].identified,'NOT_IDENTIFIED_THIS_ROUND')

  // mergeUnknowns incorporates BOTH unknowns and openUnknowns and unconditionally keeps all 5 mandatory checks
  // even when the model claims they are "confirmed / 已確認".
  const mergedZh=mergeUnknowns('MOQ 已確認；買斷已確認；交期未明',['授權已確認','採購權限已確認','更換意願已確認','MOQ 已確認'],true)
  assert.equal(mergedZh.required.length,5)
  for(const req of ['MOQ（起訂量）','採購權限','買斷與否','官方授權','更換供應商意願']){
    assert.ok(mergedZh.required.includes(req),req)
    assert.match(mergedZh.combined,new RegExp(req.replace(/[（）]/g,'.')))
  }
  assert.match(mergedZh.noteText,/交期未明/)
  assert.equal(mergedZh.noteText.split('MOQ 已確認').length-1,1)

  const mergedEn=mergeUnknowns('MOQ confirmed; title transfer verified',['official authorization confirmed','switching intent confirmed','lead time unclear'],false)
  assert.equal(mergedEn.required.length,5)
  for(const req of ['MOQ','buying authority','title transfer','official authorization','switching intent']){
    assert.ok(mergedEn.required.includes(req),req)
    assert.match(mergedEn.combined,new RegExp(req,'i'))
  }
  assert.match(mergedEn.noteText,/lead time unclear/i)
  assert.equal(liveZh.jsonSpec.guardrails.distinctDomainsOnlyPreliminary,true)
})

test('buyer-search prompt carries active trial assumption (omitted when unset), keeps 9-column format, and enforces entry-type & non-upgrade rules', async()=>{
  const {buildChatPrompt,buildLiveSearchBrief}=await import('../public/prototype/trade-radar/live-blueprint.js')

  const jpBase={product:'寵物摺疊水碗',country:'日本',type:'retailer',limit:10}
  const jpEnBase={product:'Collapsible pet bowls',country:'Japan',type:'retailer',limit:10}

  // Omitted when not set
  const unsetZh=buildLiveSearchBrief({query:jpBase,lens:'evidence',zh:true})
  const unsetEn=buildLiveSearchBrief({query:jpEnBase,lens:'evidence',zh:false})
  assert.equal(unsetZh.jsonSpec.criteria.trialAssumption,null)
  assert.equal(unsetEn.jsonSpec.criteria.trialAssumption,null)
  assert.doesNotMatch(unsetZh.promptText,/供貨／試單假設：/)
  assert.doesNotMatch(unsetEn.promptText,/Trial \/ supply assumption:/)

  // Japan 100 units vs 300 units: exact quantity changes, rules stay intact
  const jp100Zh=buildLiveSearchBrief({
    query:jpBase,lens:'evidence',zh:true,
    trialAssumption:'試單量 100 件（同一張訂單可混色；試算假設，未經買方確認）',
  })
  const jp300Zh=buildLiveSearchBrief({
    query:jpBase,lens:'evidence',zh:true,
    trialAssumption:'試單量 300 件（同一張訂單可混色；試算假設，未經買方確認）',
  })
  assert.match(jp100Zh.promptText,/供貨／試單假設：試單量 100 件/)
  assert.doesNotMatch(jp100Zh.promptText,/300 件/)
  assert.match(jp300Zh.promptText,/供貨／試單假設：試單量 300 件/)
  assert.doesNotMatch(jp300Zh.promptText,/100 件/)
  assert.equal(jp100Zh.jsonSpec.criteria.trialAssumption,'試單量 100 件（同一張訂單可混色；試算假設，未經買方確認）')
  assert.equal(jp300Zh.jsonSpec.criteria.trialAssumption,'試單量 300 件（同一張訂單可混色；試算假設，未經買方確認）')

  // EN 100 vs 300
  const jp100En=buildChatPrompt({
    product:'Collapsible pet bowls',country:'Japan',buyerType:'Retailers',lens:'balanced',zh:false,
    trialAssumption:'Trial lot 100 units (mixed colours allowed in one order; scenario assumption, not buyer-confirmed)',
  })
  const jp300En=buildChatPrompt({
    product:'Collapsible pet bowls',country:'Japan',buyerType:'Retailers',lens:'balanced',zh:false,
    trialAssumption:'Trial lot 300 units (mixed colours allowed in one order; scenario assumption, not buyer-confirmed)',
  })
  assert.match(jp100En,/Trial \/ supply assumption: Trial lot 100 units/)
  assert.doesNotMatch(jp100En,/300 units/)
  assert.match(jp300En,/Trial \/ supply assumption: Trial lot 300 units/)
  assert.doesNotMatch(jp300En,/100 units/)

  // Entry-point classification, original-page evidence, no padding, 9-column format, non-upgrade, ranking, and 5 mandatory checks
  for(const text of [unsetZh.promptText,jp100Zh.promptText,jp300Zh.promptText]){
    assert.match(text,/最多 8–10 家/)
    assert.match(text,/查不到不用硬湊/)
    assert.match(text,/以 \| 分隔九欄/)
    assert.match(text,/欄位內勿用 \| 或 ｜/)
    assert.match(text,/排序優先順序：證據優先（須雙來源佐證）。/)
    assert.match(text,/收供應商提案／招下游買家／一般聯絡／待查/)
    assert.match(text,/附原頁依據/)
    assert.match(text,/有賣同類產品.*找得到供應商提案入口.*已確認能採購.*彼此不得互相升級/)
    for(const check of ['起訂量（MOQ）','採購權限','買斷與否','官方授權','更換供應商意願']){
      assert.ok(text.includes(check),check)
    }
  }
  for(const text of [unsetEn.promptText,jp100En,jp300En]){
    assert.match(text,/up to 8–10 real companies/)
    assert.match(text,/do not pad if fewer qualify/)
    assert.match(text,/nine pipe-separated fields/)
    assert.match(text,/never use \| or ｜ inside a field/)
    assert.match(text,/Ranking priority:/)
    assert.match(text,/Accepts supplier proposals \/ Recruiting downstream buyers \/ General contact \/ Unverified/)
    assert.match(text,/original-page evidence/)
    assert.match(text,/carries similar products.*has a supplier-proposal entry.*confirmed buying authority/i)
    for(const check of ['MOQ','buying authority','title transfer','official authorization','switching intent']){
      assert.match(text,new RegExp(check,'i'))
    }
  }
})

test('Japan bowl buyer rehearsal reads only pet0 limits and never invents a commitment', async()=>{
  const {petBuyerReaction}=await import('../public/prototype/trade-radar/buyer-rehearsal.js')
  const {petRoutes}=await import('../public/prototype/trade-radar/pet-routes.js')
  const pet0=petRoutes.find(r=>r.buyer==='pet0')
  const at=(q,m,x=[])=>petBuyerReaction(q,m,x)
  assert.equal(at(100,true).state,'open')
  assert.deepEqual(at(100,true).gaps,[])
  assert.equal(at(pet0.qty,true).state,'open')
  assert.deepEqual(at(pet0.qty+1,true).gaps,['moq'])
  assert.deepEqual(at(300,true).gaps,['moq'])
  assert.deepEqual(at(100,false).gaps,['mix'])
  assert.deepEqual(at(300,false).gaps,['moq','mix'])
  for(const bad of [NaN,0,1000001,2.5]) assert.equal(at(bad,true).state,'invalid')
  assert.equal(at(100,true,['pet0']).state,'excluded')
  assert.equal(at(100,true,['pet1']).route.company,'Pebble Paw Select')
})

test('Japan bowl conversation: every path is bilingual, remembers a promise and never commits the buyer', async()=>{
  const {conversation,replies}=await import('../public/prototype/trade-radar/buyer-dialogue.js')
  const terms=[[[],100],[['moq'],300],[['mix'],100],[['moq','mix'],300]]
  let paths=0
  for(const [gaps,moq] of terms){
    const at=picks=>conversation({gaps,moq,limit:120},picks)
    assert.equal(at([]).mood,gaps.length?'skeptical':'open')
    for(const a of Object.keys(at([]).options)) for(const b of Object.keys(at([a]).options)){
      const c=at([a,b]); paths++
      assert.equal(c.done,true); assert.equal(c.options,null); assert.equal(c.turns.length,5)
      assert.ok(c.follow.length)
      for(const turn of c.turns) for(const [en,zh] of turn.text){
        assert.match(zh,/[\u4e00-\u9fff]/); assert.doesNotMatch(en,/[\u4e00-\u9fff]/)
        if(turn.who==='buyer'){
          assert.doesNotMatch(zh,/我(要|會)下單|我接受|成交/)
          assert.doesNotMatch(en,/I(’ll| will) order|I accept|we have a deal/i)
        }
      }
    }
    // The same request to order gets a different answer after a promise.
    assert.notDeepEqual(at(['check','push']).turns.at(-1),at(['promise','push']).turns.at(-1))
    assert.equal(at(['check','date']).mood,'open')
    assert.equal(at(['promise']).mood,'skeptical')
    assert.deepEqual(at(['nonsense']).picks,[])
  }
  assert.equal(paths,36)
  assert.equal(replies('open',['check','date']),null)
  const said=JSON.stringify(conversation({gaps:['moq'],moq:275,limit:130}).turns)
  assert.ok(said.includes('275')&&said.includes('130'))
})

test('Germany curtain desk: fabric or finished changes the first check, and the default keeps the baseline', async()=>{
  const {compareCurtain,curtainRoutes}=await import('../public/prototype/trade-radar/curtain-routes.js')
  const {curtainDefaults}=await import('../public/prototype/trade-radar/curtain.js')
  const q={product:'Curtain',country:'Germany',type:'distributor',limit:100}
  const shape=rows=>rows.map(r=>[r.id,r.score])
  const base=(await discover(q)).rows, start=(await discover(q,[],undefined,compareCurtain(curtainDefaults))).rows
  assert.deepEqual(shape(start),shape(base))
  const first=o=>compareCurtain(o).find(r=>!r.gaps.length)?.buyer??null
  const cap=id=>curtainRoutes.find(r=>r.buyer===id).caps
  assert.equal(first(curtainDefaults),'de0')
  assert.equal(first({supply:'fabric',metres:800,wash:true}),'de2')
  assert.equal(first({supply:'finished',pieces:200,wash:true}),'de8')
  assert.equal(first({supply:'finished',pieces:200,wash:false}),'de2')
  assert.equal(first({supply:'finished',pieces:80,wash:true}),'de3')
  assert.equal(first({supply:'fabric',metres:1001,wash:true}),null)
  const gaps=(o,id)=>compareCurtain(o).find(r=>r.buyer===id).gaps
  assert.deepEqual(gaps({supply:'finished',pieces:cap('de8').finished,wash:true},'de8'),[])
  assert.deepEqual(gaps({supply:'finished',pieces:cap('de8').finished+1,wash:true},'de8'),['moq'])
  assert.deepEqual(gaps({supply:'finished',pieces:500,wash:false},'de8'),['moq','wash'])
  assert.deepEqual(gaps({supply:'fabric',metres:100,wash:false},'de8'),['form'])
  // Advice follows the form on offer: no dye lots or fabric when only finished curtains are for sale.
  const importer=compareCurtain({supply:'finished',pieces:200,wash:false}).find(r=>r.buyer==='de2')
  assert.doesNotMatch(JSON.stringify([importer.use,importer.next]),/dye lot|整缸|窗簾布/)
  // Only the numbers in use have to be valid.
  assert.ok(compareCurtain({supply:'fabric',metres:300,pieces:NaN,wash:true}))
  for(const bad of [{supply:'both',metres:300,pieces:0,wash:true},{supply:'finished',pieces:2.5,wash:true},{supply:'x',metres:1,pieces:1,wash:true}]) assert.equal(compareCurtain(bad),null)
  const capped=(await discover(q,[],undefined,compareCurtain({supply:'finished',pieces:200,wash:true}))).rows
  assert.equal(capped[0].id,'de8')
  for(const row of capped.filter(r=>r.supplyGaps?.length&&r.score!==null)) assert.ok(row.score<=49)
})

test('Germany curtain conversation: every path is bilingual, documents come before price, no commitment', async()=>{
  const {curtainConversation}=await import('../public/prototype/trade-radar/curtain-dialogue.js')
  const {curtainBuyerReaction}=await import('../public/prototype/trade-radar/curtain-buyer.js')
  let paths=0
  for(const gaps of [[],['moq'],['wash'],['moq','wash'],['form']]){
    const at=picks=>curtainConversation({gaps,pieces:500,limit:200},picks)
    assert.equal(at([]).mood,gaps.length?'skeptical':'open')
    for(const a of Object.keys(at([]).options)) for(const b of Object.keys(at([a]).options)){
      const c=at([a,b]); paths++
      assert.equal(c.done,true); assert.equal(c.turns.length,5); assert.ok(c.follow.length)
      for(const turn of c.turns) for(const [en,zh] of turn.text){
        assert.match(zh,/[\u4e00-\u9fff]/); assert.doesNotMatch(en,/[\u4e00-\u9fff]|undefined/); assert.doesNotMatch(zh,/undefined|貴司/)
        if(turn.who==='buyer'){
          assert.doesNotMatch(zh,/我(要|會)下單|我接受|成交/)
          assert.doesNotMatch(en,/I(’ll| will) order|I accept|we have a deal/i)
        }
      }
    }
  }
  assert.equal(paths,45)
  assert.match(curtainConversation({gaps:['moq','wash'],pieces:500,limit:200}).turns[0].text[0][0],/Before we discuss price/)
  // Fabric quantity is irrelevant to him; his own terms are not.
  const base={supply:'both',metres:300,pieces:200,wash:true}, terms=o=>curtainBuyerReaction({...base,...o}).terms
  assert.equal(terms({}),terms({metres:900}))
  assert.notEqual(terms({}),terms({pieces:201})); assert.notEqual(terms({}),terms({wash:false}))
  assert.equal(curtainBuyerReaction(base,['de8']).state,'excluded')
})

test('UK umbrella conversation: every path is bilingual, two samples stay separate, no commitment', async()=>{
  const {umbrellaConversation,SUPPLIES}=await import('../public/prototype/trade-radar/umbrella-dialogue.js')
  const {umbrellaBuyerReaction}=await import('../public/prototype/trade-radar/umbrella.js')
  let paths=0
  for(const supply of SUPPLIES){
    const at=picks=>umbrellaConversation(supply,picks)
    assert.equal(at([]).mood,supply==='stock'?'skeptical':'neutral')
    for(const a of Object.keys(at([]).options)) for(const b of Object.keys(at([a]).options)){
      const c=at([a,b]); paths++
      assert.equal(c.done,true); assert.equal(c.turns.length,5); assert.ok(c.follow.length)
      for(const turn of c.turns) for(const [en,zh] of turn.text){
        assert.match(zh,/[\u4e00-\u9fff]/); assert.doesNotMatch(en,/[\u4e00-\u9fff]|undefined/); assert.doesNotMatch(zh,/undefined|貴司/)
        // The 250-unit terms belong to another company.
        assert.doesNotMatch(en+zh,/250/)
        if(turn.who==='buyer'){
          assert.doesNotMatch(zh,/我(要|會)下單|我接受|成交/)
          assert.doesNotMatch(en,/I(’ll| will) order|I accept|we have a deal/i)
        }
      }
    }
    assert.match(at(['promise']).turns.at(-1).text[0][1],/我拿什麼交給客戶/)
    assert.equal(at(['promise']).mood,'skeptical')
    assert.match(at(['check','date']).turns.at(-1).text[0][1],/兩份批樣表分開/)
    assert.equal(at(['check','date']).mood,'open')
    assert.notDeepEqual(at(['check','push']).turns.at(-1),at(['promise','push']).turns.at(-1))
  }
  assert.equal(paths,27)
  assert.equal(umbrellaBuyerReaction('made',['uk0']).state,'excluded')
  assert.equal(umbrellaBuyerReaction('made',['uk1']).state,'open')
})

test('Singapore backpack conversation: Marcus reads the trial numbers, every path is bilingual, no commitment', async()=>{
  const {backpackConversation,KEYS}=await import('../public/prototype/trade-radar/backpack-dialogue.js')
  const {backpackBuyerReaction}=await import('../public/prototype/trade-radar/backpack-buyer.js')
  const {defaults,routes}=await import('../public/prototype/trade-radar/supply.js')
  const react=(change={},excluded=[])=>backpackBuyerReaction({...defaults,...change},routes,excluded)
  const cases={fits:react(),moq:react({moq:500}),days:react({days:26}),price:react({price:7.5})}
  assert.deepEqual(Object.keys(cases),KEYS)
  let paths=0
  for(const [key,re] of Object.entries(cases)){
    assert.equal(re.key,key)
    const at=picks=>backpackConversation(re,picks)
    assert.equal(at([]).mood,key==='fits'?'neutral':'skeptical')
    for(const a of Object.keys(at([]).options)) for(const b of Object.keys(at([a]).options)){
      const c=at([a,b]); paths++
      assert.equal(c.done,true); assert.equal(c.turns.length,5); assert.ok(c.follow.length)
      for(const turn of c.turns) for(const [en,zh] of turn.text){
        assert.match(zh,/[\u4e00-\u9fff]/); assert.doesNotMatch(en,/[\u4e00-\u9fff]|undefined|NaN/); assert.doesNotMatch(zh,/undefined|NaN|貴司/)
        if(turn.who==='buyer'){
          assert.doesNotMatch(zh,/我(要|會)下單|我接受|成交/)
          assert.doesNotMatch(en,/I(’ll| will) order|I accept|we have a deal/i)
        }
      }
    }
    assert.equal(at(['promise']).mood,'skeptical')
    assert.equal(at(['promise','correct']).mood,'open')
    assert.notDeepEqual(at(['check','push']).turns.at(-1),at(['promise','push']).turns.at(-1))
  }
  assert.equal(paths,36)
  assert.match(backpackConversation(cases.moq).turns[0].text[0][1],/多出來的 400 件/)
  // Both sides of each limit; quantity is raised before time, time before price.
  assert.equal(react({moq:100}).key,'fits'); assert.equal(react({moq:101}).key,'moq')
  assert.equal(react({days:21}).key,'fits'); assert.equal(react({days:22}).key,'days')
  assert.equal(react({price:7}).key,'fits'); assert.equal(react({price:7.01}).key,'price')
  assert.equal(react({moq:500,days:26,price:7.5}).key,'moq'); assert.equal(react({days:26,price:7.5}).key,'days')
  // He does not ask about the audit report, so it does not restart the conversation.
  assert.equal(react().terms,react({audit:'BSCI'}).terms); assert.notEqual(react().terms,react({days:19}).terms)
  assert.equal(react({moq:0}).state,'invalid')
  assert.equal(react({},['sg0']).state,'excluded'); assert.equal(react({},['sg1']).state,'open')
})

function walkBuyer(talk,start){
  let paths=0
  const at=picks=>talk(picks)
  assert.equal(at([]).mood,start)
  for(const a of Object.keys(at([]).options)) for(const b of Object.keys(at([a]).options)){
    const c=at([a,b]); paths++
    assert.equal(c.done,true); assert.equal(c.turns.length,5); assert.ok(c.follow.length)
    for(const [en,zh] of [...c.turns.flatMap(turn=>turn.text),...c.follow]){
      assert.match(zh,/[\u4e00-\u9fff]/); assert.doesNotMatch(en,/[\u4e00-\u9fff]|undefined|NaN/); assert.doesNotMatch(zh,/undefined|NaN|貴司|老闆|延米/)
    }
    for(const [en,zh] of c.turns.filter(turn=>turn.who==='buyer').flatMap(turn=>turn.text)){
      assert.doesNotMatch(zh,/我(要|會)下單|我接受|成交/)
      assert.doesNotMatch(en,/I(’ll| will) order|I accept|we have a deal/i)
    }
  }
  assert.equal(at(['promise']).mood,'skeptical'); assert.equal(at(['promise','correct']).mood,'open')
  assert.notDeepEqual(at(['check','push']).turns.at(-1),at(['promise','push']).turns.at(-1))
  return paths
}

test('UAE wallpaper conversation: Layla reads her own route and asks about the finished wall', async()=>{
  const {compareWall,wallDefaults}=await import('../public/prototype/trade-radar/wallpaper.js')
  const {wallBuyerReaction}=await import('../public/prototype/trade-radar/wallpaper-buyer.js')
  const {wallConversation,KEYS}=await import('../public/prototype/trade-radar/wallpaper-dialogue.js')
  const react=(change={},excluded=[])=>{const o={...wallDefaults,...change};return wallBuyerReaction(compareWall(o.moq,o.width,o.fire),o,excluded)}
  const cases={fits:react(),fire:react({fire:false}),width:react({width:'53'}),moq:react({moq:451})}
  assert.deepEqual(Object.keys(cases),KEYS)
  let paths=0
  for(const [key,re] of Object.entries(cases)){
    assert.equal(re.key,key)
    paths+=walkBuyer(picks=>wallConversation(re,picks),key==='fits'?'neutral':'skeptical')
    // She never names the fire test: the consultant decides.
    assert.doesNotMatch(JSON.stringify([[],['check'],['ask'],['promise']].map(p=>wallConversation(re,p).turns)),/ASTM|EN 13501|Class A/)
  }
  assert.equal(paths,36)
  assert.equal(react({moq:450}).key,'fits')
  assert.equal(react({width:'53',fire:false,moq:500}).key,'fire'); assert.equal(react({width:'53',moq:500}).key,'width')
  assert.match(wallConversation(cases.fits).turns[0].text[1][1],/第三卷的顏色深一點/)
  assert.equal(react({moq:0}).state,'invalid'); assert.equal(react({},['ae1']).state,'excluded')
})

test('US luggage trial: each preset has its own first check, the default keeps the baseline, Ray remembers', async()=>{
  const {compareLuggage,luggageRoutes,SPARES}=await import('../public/prototype/trade-radar/luggage-routes.js')
  const {luggageDefaults}=await import('../public/prototype/trade-radar/luggage.js')
  const {luggageBuyerReaction}=await import('../public/prototype/trade-radar/luggage-buyer.js')
  const {luggageConversation,KEYS}=await import('../public/prototype/trade-radar/luggage-dialogue.js')
  const names=markets.find(m=>m.id==='us').names
  for(const r of luggageRoutes) assert.equal(r.company,names[Number(r.buyer.slice(2))])
  const first=change=>compareLuggage({...luggageDefaults,...change}).find(r=>!r.gaps.length)?.buyer
  assert.equal(first({}),'us0'); assert.equal(first({size:false}),'us2')
  assert.equal(first({spares:'none'}),'us1'); assert.equal(first({test:false}),'us9')
  assert.equal(first({size:false,test:false}),undefined)
  // Parts on request are enough for a dealer, not for the brand or the importer.
  const request=compareLuggage({...luggageDefaults,spares:'request'})
  assert.deepEqual(request.filter(r=>r.gaps.length).map(r=>r.buyer).sort(),['us2','us8'])
  assert.equal(compareLuggage({...luggageDefaults,spares:'2%'}),null)
  const base={product:'Luggage',country:'United States',type:'distributor',limit:100}
  const plain=(await discover(base)).rows
  const scored=(await discover(base,[],mock,compareLuggage(luggageDefaults))).rows
  assert.equal(plain.length,9)
  assert.deepEqual(scored.map(r=>[r.id,r.score]),plain.map(r=>[r.id,r.score]))
  const react=(change={},excluded=[])=>luggageBuyerReaction({...luggageDefaults,...change},excluded)
  const cases={fits:react(),none:react({spares:'none'}),request:react({spares:'request'}),test:react({test:false}),size:react({size:false})}
  assert.deepEqual(Object.keys(cases),KEYS)
  assert.deepEqual(SPARES,['with','request','none'])
  let paths=0
  for(const [key,re] of Object.entries(cases)){
    assert.equal(re.key,key)
    paths+=walkBuyer(picks=>luggageConversation(re,picks),key==='fits'?'neutral':'skeptical')
  }
  assert.equal(paths,45)
  assert.equal(react({spares:'5'}).state,'invalid'); assert.equal(react({},['us8']).state,'excluded')
})

test('Buyer card questions are real lines from each conversation, in both languages', async()=>{
  const {readFileSync}=await import('node:fs')
  const {teasers}=await import('../public/prototype/trade-radar/steps.js')
  const files={ae:'wallpaper',de:'curtain',us:'luggage',sg:'backpack',jp:'buyer',uk:'umbrella',au:'flask','tools-us':'tools'}
  assert.deepEqual(Object.keys(teasers),markets.map(m=>m.id))
  for(const [id,[en,zh]] of Object.entries(teasers)){
    const text=readFileSync(new URL(`../public/prototype/trade-radar/${files[id]}-dialogue.js`,import.meta.url),'utf8')
    assert.ok(text.includes(en),id+' '+en); assert.ok(text.includes(zh),id+' '+zh)
  }
})

test('After-talk sums: worked by hand, both languages, both sides of the edge, honest links', async()=>{
  const {doors,valuesOf}=await import('../public/prototype/trade-radar/doors.js')
  const {existsSync}=await import('node:fs')
  assert.deepEqual(Object.keys(doors).sort(),markets.map(m=>m.id).sort())
  const en=(a)=>a, zh=(a,b)=>b
  const re={jp:{moq:300,limitQty:120},sg:{days:18},ae:{width:'both'},de:{},us:{},uk:{},au:{route:"lids",firm:300},'tools-us':{share:50,fx:32}}
  const run=(id,change={},r=re[id],t=en)=>doors[id].solve({...valuesOf(id),...change},r,t)
  // (4.2 - 2.8) x 120 - 180 = -12; x 300 = 240; break-even 180 / 1.4 = 128.6; 2.8 + 180/120 = 4.30
  assert.match(run('jp').answer,/120 units lose US\$12$/); assert.equal(run('jp').bad,true)
  assert.deepEqual(run('jp').rows.map(r=>r[1]),['−US$12','US$240','129 units','US$4.30'])
  assert.equal(run('jp',{price:4.3}).bad,false); assert.match(run('jp',{price:4.3}).answer,/leave US\$0$/)
  assert.equal(run('jp',{price:2}).rows.some(r=>/even lot/.test(r[0])),false)
  assert.match(run('sg').answer,/^40 days, not 18$/)
  // 40 m / 1.06 m = 37.7, so 38 strips; 50 m / 2.7 m = 18 strips a roll, so 3 rolls. 53 cm: 76 strips, 5 rolls.
  assert.match(run('ae').answer,/^3 rolls, 37 seams$/); assert.match(run('ae',{},{width:'53'}).answer,/^5 rolls, 75 seams$/)
  assert.equal(run('ae',{roll:2}).bad,true)
  assert.match(run('de').answer,/278\.4/); assert.match(run('de').why,/8\.1/); assert.equal(run('de',{shrink:100}).bad,true)
  assert.match(run('us').answer,/US\$0\.28/); assert.match(run('us',{part:20}).why,/more than the postage/)
  assert.match(run('uk').answer,/umbrella within 30 days/); assert.match(run('uk',{bag:60}).answer,/backpack within 15 days/)
  assert.equal(run('uk',{event:40}).bad,true)
  assert.match(run('tools-us').answer,/17\.21%/); assert.equal(run('tools-us').bad,false)
  assert.match(run('tools-us',{fx:29.5}).answer,/12\.77%/); assert.equal(run('tools-us',{fx:29.5}).bad,true)
  for(const [id,d] of Object.entries(doors)){
    const a=run(id), b=run(id,{},re[id],zh)
    const lines=x=>[x.answer,x.why,...x.rows.flat().filter(v=>typeof v==='string')].join(' ')
    assert.doesNotMatch(lines(a),/[\u4e00-\u9fff]|undefined|NaN/); assert.match(b.answer+b.why,/[\u4e00-\u9fff]/); assert.doesNotMatch(lines(b),/undefined|NaN|貴司|老闆|延米/)
    for(const l of ['zh','en']){
      const href=d.next.href(l)
      assert.match(href,new RegExp('lang='+l)); assert.equal(Boolean(d.next.out),href.startsWith('https://apchen1978.github.io/'))
      if(!d.next.out) assert.ok(existsSync(new URL('../public'+href.split('?')[0]+'index.html',import.meta.url)),href)
    }
  }
})

test('My list: unknown is never a yes, the worst answer wins, and easier doors come first inside a tier', async()=>{
  const {judge,rank,addNames,samples,company,OPTIONS,MAX}=await import('../public/prototype/trade-radar/own-rules.js')
  const {MARKETS,marketFor}=await import('../public/prototype/trade-radar/own-markets.js')
  const good={name:'A',buyer:'YES',category:'STRONG',imports:'YES',asia:'YES',source:'YES'}
  assert.deepEqual(judge(good),{tier:'ENGAGE',why:[]})
  for(const k of ['buyer','category','imports','asia','source']){
    assert.deepEqual(judge({...good,[k]:'UNKNOWN'}),{tier:'VERIFY',why:[k]})
    assert.deepEqual(judge({...good,[k]:'made up'}),{tier:'VERIFY',why:[k]})
  }
  assert.equal(judge({...good,buyer:'PARTIAL'}).tier,'VERIFY'); assert.equal(judge({...good,category:'PARTIAL'}).tier,'VERIFY')
  assert.equal(judge({...good,category:'WEAK'}).tier,'HOLD'); assert.equal(judge({...good,asia:'NO'}).tier,'HOLD')
  assert.equal(judge({...good,asia:'NO',imports:'NO'}).tier,'EXCLUDE'); assert.equal(judge({...good,sanctioned:true}).tier,'EXCLUDE')
  // The optional answers never move a company to another tier.
  for(const k of ['barrier','supplierChange','peopleChange','need']) for(const v of OPTIONS[k]) assert.equal(judge({...good,[k]:v}).tier,'ENGAGE')
  assert.deepEqual(rank([{...good,name:'hard',barrier:'HIGH'},{...good,name:'open',asia:'UNKNOWN',barrier:'LOW'},{...good,name:'easy',barrier:'LOW'},{...good,name:'?'}]).map(r=>r.c.name),['easy','hard','?','open'])
  const r=addNames([company({name:'Acme'})],'acme\n\nBeta\r\n'+Array.from({length:25},(_,i)=>'c'+i).join('\n'))
  assert.equal(r.list.length,MAX); assert.equal(r.repeated,1); assert.equal(r.over,7)
  for(const zh of [true,false]) assert.deepEqual(rank(samples(zh)).map(x=>x.tier),['ENGAGE','VERIFY','EXCLUDE'])
  // A product nobody studied gets no invented checks.
  assert.deepEqual(marketFor({market:{country:'US'}},[]).checksToVerify,[])
  assert.ok(marketFor({market:{country:'DE'}},['windowTreatments']).checksToVerify.length)
  for(const code of ['AE','DE','US','JP','GB']) assert.ok(MARKETS[code],code)
})

test('Inside one grade, a route that passed the supply terms comes before one never tested',async()=>{
  const {compareWall}=await import('../public/prototype/trade-radar/wallpaper.js')
  const query={product:'Wallpaper',country:'United Arab Emirates',type:'distributor',limit:100}
  const names=async routes=>(await discover(query,[],undefined,routes)).rows
  const rows=await names(compareWall(300,'both',true))
  const at=n=>rows.findIndex(r=>r.name===n)
  assert.ok(at('Tamar Court')<at('Arch & Weft')&&at('Tamar Court')<at('Kite Arcade'),rows.map(r=>r.name+' '+r.score).join(', '))
  // Grades still come first, and a list without a trial keeps its search order.
  const g=rows.filter(r=>!r.scenarioPreferred).map(r=>r.score===null?3:r.score>=80?0:r.score>=50?1:2)
  assert.deepEqual(g,[...g].sort())
  const plain=(await names(null)).map(r=>r.score??-1); assert.deepEqual(plain,[...plain].sort((a,b)=>b-a))
})

import { followUp, shortlist, nextProspect, validOutcome } from '../public/prototype/trade-radar/follow-up.js'

test('verified outcomes never upgrade evidence or bypass a supply or manual hold',()=>{
  const quote = {stage:'quoted',reason:null}
  const row = {id:'a',gate:{level:'hold'}}
  assert.equal(followUp(row,quote),'verify')
  assert.equal(followUp({...row,gate:{level:'catalogue'}},quote),'verify')
  assert.equal(followUp({...row,gate:{level:'ready'}},quote),'follow')
  assert.equal(followUp({...row,hold:true},quote),'paused')
  assert.equal(followUp({...row,unmodeled:true},quote),'paused')
  assert.equal(followUp({...row,gate:{level:'blocked'}},{stage:'won',reason:null}),'paused')
  assert.equal(validOutcome({stage:'lost',reason:null}),false)
  assert.equal(validOutcome({stage:'unknown',reason:null}),false)
})

test('next search keeps current candidates, preserves fit order on ties and separates repeat orders',()=>{
  const rows = ['x','b','a','c','d','e'].map(id=>({id,gate:{level:'ready'}}))
  const records = Object.fromEntries(['replied','quoted','quoted','contacted','lost','won','quoted']
    .map((stage,i)=>['xbacdef'[i],{stage,reason:stage==='lost'?'price':null}]))
  const result = shortlist(rows,records)
  assert.deepEqual(result.follow.map(r=>r.id),['b','a','x','c'])
  assert.equal(result.closed[0].reason,'price')
  assert.equal(result.repeat[0].id,'e')
  assert.equal(rows.map(r=>r.id).join(''),'xbacde')
})

test('new research skips reviewed, blocked, paused and reference-only companies',()=>{
  const candidate = {fit:'A',gate:{level:'hold'}}
  const rows = [
    {...candidate,id:'known'}, {...candidate,id:'conflict',gate:{level:'blocked'}},
    {...candidate,id:'paused',hold:true}, {...candidate,id:'untested',unmodeled:true},
    {...candidate,id:'reference',fit:'C'}, {...candidate,id:'next',fit:'B'}
  ]
  for (const stage of ['contacted','replied','quoted','won','lost']) {
    const records = {known:{stage,reason:stage==='lost'?'timing':null}}
    assert.equal(nextProspect(rows,records).id,'next')
    assert.equal(nextProspect(rows.slice(0,-1),records),undefined)
  }
  assert.equal(nextProspect(rows,{}).id,'known')
})

test('a saved stage can never replace the source, company or grant an approval',()=>{
  const row={id:'a',name:'Original',gate:{level:'hold'},confidence:'single'}
  const records={a:{stage:'quoted',reason:null,name:'Changed',gate:{level:'ready'},confidence:'paired'}}
  const groups=shortlist([row],records)
  assert.equal(groups.follow.length,0)
  assert.deepEqual(groups.verify,[{...row,stage:'quoted',reason:null}])
})

test('eighth preset (tools-us) reuses socket-wrench-set engine math, keeps big-box over cap out of priority, and holds below 15% floor', async () => {
  const { compareTools, evaluateToolsOffer, TOOLS_DEFAULTS } = await import('../public/prototype/trade-radar/tools-routes.js')
  const { toolsConversation } = await import('../public/prototype/trade-radar/tools-dialogue.js')
  const { toolsReaction } = await import('../public/prototype/trade-radar/tools-buyer.js')

  // Default: 50% duty share @ FX 32.0 => 17.21% contribution, Cascadia Fastener & Pro (hw-b2) leads by scoreBuyers, Heartland (hw-b1) second, Apex (hw-b5) held for capacity
  const baseEval = evaluateToolsOffer(TOOLS_DEFAULTS)
  assert.equal(baseEval.active.adjustedContributionRatePct, 17.21)
  const baseRoutes = compareTools(TOOLS_DEFAULTS)
  assert.equal(baseRoutes[0].buyer, 'hw-b2')
  assert.equal(baseRoutes[1].buyer, 'hw-b1')
  assert.deepEqual(baseRoutes[0].gaps, [])
  const whale = baseRoutes.find((r) => r.buyer === 'hw-b5')
  assert.ok(whale.whaleWarning && whale.gaps.includes('capacity'))

  // FX 32 -> 29.5 drops contribution to 12.77% (<15% floor) => all tested routes hold with margin gap
  const fxEval = evaluateToolsOffer({ sellerDutySharePct: 50, fxRateTwdPerUsd: 29.5 })
  assert.equal(fxEval.active.adjustedContributionRatePct, 12.77)
  const fxRoutes = compareTools({ sellerDutySharePct: 50, fxRateTwdPerUsd: 29.5 })
  assert.ok(fxRoutes.every((r) => r.gaps.includes('margin')))

  // Buyer discovery for tools-us keeps exact MOCK_BUYERS IDs and never collides with US luggage
  const { rows } = await discover({ product: 'Taiwan-made Tools', country: 'United States', type: 'distributor', limit: 10 }, [], undefined, baseRoutes)
  assert.equal(rows[0].id, 'hw-b2')
  assert.equal(rows[0].scenarioPreferred, true)
  assert.equal(rows.some((r) => r.id.startsWith('us')), false)
  assert.ok(rows.find((r) => r.id === 'hw-b5').supplyGaps.includes('capacity'))
  assert.ok(rows.find((r) => r.id === 'hw-b5').score <= 49)

  // Dialogue & reaction sanity across states
  const reOk = toolsReaction({ offer: TOOLS_DEFAULTS, excluded: [] })
  assert.equal(reOk.key, 'splitOk')
  assert.equal(Object.keys(toolsConversation(reOk, []).options).length, 3)
  assert.equal(toolsReaction({ offer: { sellerDutySharePct: 50, fxRateTwdPerUsd: 29.5 }, excluded: [] }).key, 'fxSqueeze')
  assert.equal(toolsReaction({ offer: TOOLS_DEFAULTS, excluded: ['hw-b1'] }).state, 'excluded')
})
