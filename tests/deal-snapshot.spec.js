import {test,expect} from '@playwright/test'

const root='/prototype/trade-radar/'
const A={client:'Tokyo A',product:'Tea',market:'Japan',friend:'no',special:'SpecialA',from:'PortA',to:'PortB',known:{freight:451,goods:4567,insurance:17,profit:532},six:Object.fromEntries(['fit','volume','power','pay','reach','reorder'].map(k=>[k,{v:5,by:'known'}]))}
const read=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('radar-deal')))
const write=(p,d)=>p.evaluate(x=>localStorage.setItem('radar-deal',JSON.stringify(x)),d)
async function empty(p){
  await expect(p.locator('#progress')).toContainText('0 / 6')
  expect(await read(p)).toMatchObject({six:{},known:{},friend:'',from:'',to:'',special:''})
  await expect(p.locator('#hex .none')).toHaveCount(6)
  await expect(p.locator('#next .files a')).toHaveCount(0)
  for(const id of ['#text','#paper','.ship']) await expect(p.locator(id)).not.toContainText(/SpecialA|PortA|US\$/)
  expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
}
for(const lang of ['zh','en']) for(const width of [320,390,1440]) test.describe(lang+' '+width,()=>{
  test.use({viewport:{width,height:844},hasTouch:width<900,reducedMotion:'reduce'})
  const url=route=>root+route+'/?lang='+lang
  test.beforeEach(async({page:p})=>{
    await p.goto(url('deal'))
    await write(p,A)
    await p.reload()
    await expect(p.locator('#next .verdict.go')).toBeVisible()
  })
  for(const [k,v] of [['client','Tokyo B'],['product','Towels'],['market','Germany']]){
    test('replace after editing '+k,async({page:p})=>{
      await p.fill('#'+k,v)
      await expect(p.locator('#identity-review')).toBeVisible()
      expect(await read(p)).toEqual(A)
      await expect(p.locator('#text')).toBeHidden()
      await expect(p.locator('.peek')).toBeHidden()
      await p.emulateMedia({media:'print'})
      await expect(p.locator('#paper')).toBeHidden()
      await p.emulateMedia({media:'screen'})
      expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
      if(width<900) await p.locator('#replace-deal').tap()
      else await p.click('#replace-deal')
      await empty(p)
      await p.reload()
      await expect(p.locator('#'+k)).toHaveValue(v)
      await empty(p)
      if(width<900){
        await p.locator('.peek').tap()
        await expect(p.locator('#next .verdict')).toBeInViewport()
        await p.locator('.back').tap()
        await expect(p.locator('.qs-head')).toBeInViewport()
      }
    })
  }
  test('same names, new order',async({page:p})=>{
    await p.click('#repeat-order')
    await p.keyboard.press('Escape')
    expect(await read(p)).toEqual(A)
    await p.click('#repeat-order')
    await p.click('#replace-deal')
    await empty(p)
    expect(await read(p)).toMatchObject({client:A.client,product:A.product,market:A.market})
  })
  test('stale pending edit reloads the newer card',async({page:p})=>{
    await p.fill('#client','Tokyo B')
    await write(p,{...A,client:'Tokyo C'})
    p.once('dialog',d=>d.accept())
    await p.click('#correct-deal')
    await expect(p.locator('#client')).toHaveValue('Tokyo C')
    expect((await read(p)).client).toBe('Tokyo C')
  })
  test('failed storage keeps the review open',async({page:p})=>{
    await p.fill('#client','Tokyo B')
    await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('full')}})
    p.once('dialog',d=>d.accept())
    await p.click('#replace-deal')
    await expect(p.locator('#identity-review')).toBeVisible()
    expect(await read(p)).toEqual(A)
    await p.click('#undo-edit')
    await expect(p.locator('#client')).toHaveValue(A.client)
  })
  test('Find can name a blank client, but a simultaneous market change needs confirmation',async({page:p})=>{
    const blank={...A,client:''}
    await write(p,blank)
    await p.goto(url('find'))
    await p.click('[data-follow=trust]')
    await p.fill('#company','Tokyo A')
    await p.fill('#market','Germany')
    const dialogs=[]
    p.on('dialog',d=>{dialogs.push(d.type());return d.dismiss()})
    await p.click('#carry')
    expect(dialogs).toEqual(['confirm'])
    expect(await read(p)).toEqual(blank)
    await p.fill('#market',A.market)
    await p.click('#carry')
    await expect(p.locator('#client')).toHaveValue('Tokyo A')
    expect(dialogs).toEqual(['confirm'])
    expect(await read(p)).toEqual(A)
  })
  test('Find with blank company does not inherit client or special',async({page:p})=>{
    await p.goto(url('find'))
    await p.fill('#market','Germany')
    p.once('dialog',d=>d.dismiss())
    await p.click('#carry')
    expect(await read(p)).toEqual(A)
    p.once('dialog',d=>d.accept())
    await p.click('#carry')
    await empty(p)
    expect((await read(p)).client).toBe('')
  })
  test('linked product locked and stale freight rejected',async({page:p})=>{
    await p.goto(url('fob-or-cif'))
    await expect(p.locator('#product')).toHaveAttribute('readonly','')
    await p.fill('#freight','800')
    const latest={...A,known:{},six:{}}
    await write(p,latest)
    p.once('dialog',d=>d.accept())
    await p.click('#carry')
    expect(await read(p)).toEqual(latest)
    await expect(p.locator('#carry')).toBeVisible()
  })
})
