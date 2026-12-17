import test from 'node:test'
import assert from 'node:assert/strict'
import { markets, mock, types } from '../public/prototype/trade-radar/providers.js'
import { assess, discover, weights, csv, researchBrief } from '../public/prototype/trade-radar/model.js'

const q={product:'Wallpaper',country:'UAE',type:'distributor',limit:100}
for(const market of markets) {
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
