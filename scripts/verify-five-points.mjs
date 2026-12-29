import test from 'node:test'
import assert from 'node:assert/strict'
import {agency, audit, book, channel, mill, parseNumber, quarter, receivable, rush} from '../public/prototype/five-points/model.js'
import {propose} from '../public/prototype/five-points/guide.js'

test('MG-01 · compare contributions at the same annual sales', () => {
  const r=audit(book(true))
  assert.deepEqual([r.expected,r.realized,r.shortfall,r.points],[25_000_000,20_000_000,5_000_000,500])
  assert.equal(r.shortfall/r.expected,0.2)
  assert.equal(r.explained,r.shortfall)
  assert.equal(r.remaining,0)
  assert.equal(r.pending,320000)
  assert.equal(r.error,null)
})

test('MG-01 · uncertain amounts are assigned but still unexplained', () => {
  const entry={...book(),sales:'125,000',plan:'22',actual:'18',amounts:{air:'900',unknown:'500',forecast:'850'},split:{self:'350'}}
  const r=audit(entry)
  assert.deepEqual([r.explained,r.unassigned,r.remaining,r.pending],[175000,275000,325000,55000])
  assert.equal(audit({...entry,split:{buyer:'901'}}).error,'overSplit')
  assert.equal(audit({...entry,split:{mill:'-1'}}).error,'split')
  assert.equal(audit({...entry,amounts:{fx:'4500.01',unknown:'500'}}).error,'excess')
  assert.equal(audit({...entry,amounts:{fx:''}}).error,'cause')
})

test('MG-01 · keep cent precision through losses and invalid or above-plan years', () => {
  for (const value of ['',null,'1.025','0,1','1,00','0.00e2','2x',Infinity])assert.equal(parseNumber(value),null)
  assert.equal(audit(book()).error,'input')
  const d={...book(),sales:'3.25',plan:'10',actual:'-10'}
  assert.equal(audit(d).shortfall,66)
  assert.equal(audit({...d,actual:'11'}).error,'noGap')
  assert.equal(audit({...d,actual:'10'}).error,'noGap')
  assert.equal(audit({...d,plan:'101'}).error,'input')
})

test('MG-01 · freight recovery and time-limited costs stay separate', () => {
  assert.deepEqual([rush(0).margin,rush(190000).margin],[20,25])
  assert.throws(()=>rush(190001),RangeError)
  assert.deepEqual([mill(true,true).unit,mill(true,false).unit,mill(false,false).unit],[1535,1510,1430])
  assert.equal(mill(true,true).total,1825000)
})

test('MG-01 · retroactive rebate cliff vs incremental bands', () => {
  assert.deepEqual([channel(5000).cut,channel(5000).grant,channel(5000).annual],[1325000,825000,1730000])
  assert.equal(channel(19999).annual,6159692)
  assert.equal(channel(20000).annual,5400000)
  assert.equal(channel(20000).stepped,665000)
  assert.equal(channel(20000).bands-channel(19999).bands,308)
  assert.throws(()=>channel(12.5),RangeError)
})

test('MG-01 · count the same new-season order once across two years', () => {
  assert.equal(agency('po').percent,100)
  for (const basis of ['ship','invoice','pay']) {
    assert.equal(agency(basis).percent,95)
    assert.equal(agency(basis).remaining,4500000)
    assert.equal(agency(basis).thisYear+agency(basis).next,agency('po').thisYear)
  }
})

test('MG-01 · no double counting the old balance after written offset', () => {
  const before=receivable(false,false), after=receivable(true,false), paid=receivable(true,true)
  assert.deepEqual([before.credit,before.open,after.open,after.deposit,after.needed],[58000,842000,0,3908000,842000])
  assert.equal(before.advance+before.open,after.advance)
  assert.equal(after.advance,3217000)
  assert.equal(paid.advance,2375000)
  assert.equal(paid.coverage.toFixed(2),'66.67')
})

test('MG-01 · advice depends on evidence, party and recurrence', () => {
  const route=(id,pattern,owner)=>propose(id,pattern,owner,zh=>zh).route
  assert.equal(route('air','once','self'),'process')
  assert.equal(route('air','once','buyer'),'terms')
  assert.equal(route('air','once'),'watch')
  assert.equal(route('late','recurring'),'credit')
  assert.equal(route('fx','recurring'),'terms')
  assert.equal(route('cost','recurring'),'pricing')
  assert.equal(route('cost','verify'),'watch')
  assert.equal(route('unknown','strategy'),'watch')
  assert.equal(quarter(new Date(2027,10,30)),'2028-02-29')
})
