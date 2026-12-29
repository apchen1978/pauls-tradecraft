import { test, expect } from "@playwright/test"
import { reviewRows } from "../public/prototype/trade-radar/factory.js"

test("A factory lead stays a lead. Reject unsafe sources, missing values and invalid dates", () => {
  const example = "Sample mill | Slitting | https://sample.example/line | Coating? | 2026-12-30"
  const other = example.replace("Sample mill","Other mill")
  const samples = [
    example, example.replace("Sample mill","sample   MILL"), other, other.replace("https:", "http:"),
    other.replace("2026-12-30","2026-02-30"), example.replace("Coating?", ""), "extra field | "+example,
    other.replace("https://sample.example/line", "javascript:alert(1)")
  ]
  const {bad, duplicates, rows} = reviewRows(samples.join("\n"))
  expect(bad).toBe(5)
  expect(duplicates).toBe(1)
  expect(rows.map(r=>r[0])).toEqual(["Sample mill","Other mill"])
})

test("The homepage mill example takes precedence without replacing the saved buyer search", async ({page})=>{
  const url="/prototype/trade-radar/?lang=zh"
  await page.goto(url)
  await page.locator('#markets [data-market="7"]').click()
  await expect(page.locator("#tradeStudy")).toHaveText("套筒配對")
  await page.goto("/?lang=zh")
  await page.locator(".reverse-entry").click()
  await expect(page.locator("dialog[open] .sf-brief")).toHaveValue(/68\.6/)
  await page.goto(url)
  await expect(page.locator("#tradeStudy")).toHaveText("套筒配對")
  await expect(page.locator("dialog[open]")).toHaveCount(0)
})

for (const [width, lang] of [[390,"zh"],[1440,"en"]]) {
  test("home to mill, change width and return to buyers "+lang+" "+width, async ({page}) => {
    const zh = lang==="zh"
    await page.setViewportSize({width,height:width===390?844:900})
    await page.goto("/?lang="+lang)
    await expect(page.locator(".paths-life")).toHaveAttribute("href","#home-well-said")
    await expect(page.locator(".paths-arts")).toHaveAttribute("href","/?lang="+lang+"&view=arts")
    await page.locator(".reverse-entry").click()
    const pane = page.locator("dialog[open] .sf-panel")
    const brief = pane.locator(".sf-brief")
    const lead = page.locator("#steps .ans-who strong")
    await expect(pane.locator(".sf-advice")).toContainText(zh?"甲廠":"mill A")
    const name=await lead.innerText()
    await pane.locator("[data-route=oem]").click()
    await expect(pane.locator(".sf-advice h3")).toContainText(zh?"乙廠":"mill B")
    await expect(brief).toHaveValue(/68\.6/)
    await pane.locator(".sf-input summary").click()
    await pane.locator(".sf-input textarea").fill("Demo | <em>text</em> | https://mill.example/site | MOQ? | 2026-12-29")
    await pane.locator(".sf-check").click()
    const review=pane.locator(".sf-input [role=status]")
    await expect(review).toContainText("<em>text</em>")
    await expect(review.locator("em, a")).toHaveCount(0)
    await expect(brief).not.toHaveValue(/mill\.example/)
    await pane.locator("[data-route=catalogue]").click()
    await expect(review).toBeEmpty()
    await pane.locator("[data-back]").click()
    await page.locator('[data-option="0"][data-choice="3"]').click()
    await page.locator("[data-factory]").click()
    await expect(brief).toHaveValue(/420 ÷ 70 = 6/)
    await expect(brief).not.toHaveValue(/68\.6|mill\.example/)
    await page.keyboard.press("Escape")
    await expect(lead).toHaveText(name)
    expect(new URL(page.url()).searchParams.has("sourcing")).toBe(false)
  })
}
