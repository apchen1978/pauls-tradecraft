import {test, expect} from '@playwright/test'

// Exercise the Station side without depending on live GitHub Pages or production data.
for (const lang of ['zh','en']) {
  test('SG accepts only the current tool preview after explicit review · '+lang, async ({page})=>{
    await page.route('https://apchen1978.github.io/**', route=>route.fulfill({
      contentType:'text/html', body:`<script>
        addEventListener('message', ({origin,data:o}) => {
          const reply = (seq,balance) => parent.postMessage({
            type:'sg.v1.result',tool:o.tool,seq,height:175,
            value:{funding:10,balance}
          },origin)
          reply(o.seq-1,o.sales-o.cost-10)
          reply(o.seq,999999)
          if(o.payment==='net30') reply(o.seq,o.sales-o.cost-10)
        })
      </script>`
    }))
    await page.goto('/prototype/trade-station/?case=sg-backpack&stop=make&offer=5&rev=1&lang='+lang)
    const at = s=>page.locator(s)
    const open = ()=>at('#sg-tools [data-tool=profit]').click()
    await open()
    await expect(at('#sg-price')).toHaveValue('19.48')
    await at('#sg-pay').selectOption('net90')
    await at('#sg-price').fill('20.50')
    await expect(at('[data-return]')).toBeDisabled()
    await at('#sg-pay').selectOption('net30')
    await expect(at('[data-return]')).toBeEnabled()
    await at('[data-close-tool]').click()
    await expect(at('.sg-balance')).toContainText('36.00')
    await open()
    await at('#sg-price').fill('20.50')
    await at('#sg-pay').selectOption('net30')
    await at('[data-return]').click()
    await expect(at('#sg-tools')).toContainText('260.00')
    await expect(at('.sg-balance')).toContainText('270.00')
    await at('nav [data-stop=deal]').click()
    await at('[data-in=qty]').fill('500')
    await at('[data-in=qty]').press('Tab')
    await expect(at('#sg-tools')).not.toContainText('260.00')
    await at('[data-case=de-curtain]').click()
    await expect(at('#sg-tools')).toHaveCount(0)
  })
}
