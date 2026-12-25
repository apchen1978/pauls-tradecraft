import { expect, test } from "@playwright/test";

const act = (page, id) => page.locator(`[data-do="${id}"]`).click();
const fits = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Before Sailing · ${lang} · ${width}: poster, negotiation, replay and reservation`, async ({ page }) => {
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto("/?lang=" + lang);
      await expect(page.locator("#business-stories > #before-sailing:last-child")).toHaveCount(1);
      await fits(page);
      await page.goto("/?lang=" + lang + "&view=lab");
      await expect(page.locator("#animated-stories article").first()).toBeVisible();
      for (const card of await page.locator("#animated-stories article").all()) {
        const poster = await card.locator(".story-card__poster").boundingBox();
        const title = await card.locator("h3").boundingBox();
        expect(poster.x + poster.width <= title.x || poster.y + poster.height <= title.y).toBe(true);
      }
      await page.goto("/?lang=" + lang);
      await page.locator("#trade-radar a").scrollIntoViewIfNeeded();
      await expect(page.locator("#trade-radar a")).toBeInViewport();
      await page.locator("#before-sailing a").click();
      await expect(page).toHaveURL(new RegExp("/prototype/before-sailing/\\?lang=" + lang + "$"));
      await expect(page.locator("#ledger")).toContainText("$22,200");
      const desk = page.locator("#treasury > details");
      if (width === 390) await desk.locator("summary").first().click();
      const bars = desk.locator(".fd-peak-bars");
      await expect(bars).toBeVisible();
      await expect(desk.locator(".fd-chart")).toHaveCount(0);
      await expect(desk.locator(".fd-key")).toContainText("$22,200");
      const currentBar = bars.locator(".fd-cost-current");
      const proposedBar = bars.locator(".fd-cost-proposed");
      const paintedWidth = async locator => (await locator.boundingBox())?.width ?? 0;
      const originalWidth = await paintedWidth(currentBar);
      const depositWidth = await paintedWidth(proposedBar);
      expect(originalWidth).toBeGreaterThan(0);
      expect(depositWidth).toBeGreaterThan(0);
      expect(depositWidth / originalWidth).toBeCloseTo(13920 / 22200, 2);
      const track = await bars.locator(".fd-peak-track").first().boundingBox();
      const marker = await bars.locator(".fd-peak-limit").first().evaluate(el => {
        const point = el.ownerSVGElement.createSVGPoint();
        point.x = Number(el.getAttribute("x1"));
        point.y = Number(el.getAttribute("y1"));
        return point.matrixTransform(el.getScreenCTM()).x;
      });
      expect((marker - track.x) / track.width).toBeCloseTo(15000 / 22200, 2);
      await desk.locator("#fund-deposit").fill("0");
      expect(await paintedWidth(proposedBar)).toBeCloseTo(originalWidth, 1);
      await desk.locator("#fund-deposit").fill("30");
      expect(await paintedWidth(proposedBar)).toBeCloseTo(depositWidth, 1);
      await expect(desk.locator("#fund-results table")).toContainText("$22,200");
      await expect(desk.locator(".fd-unit")).toHaveCount(4);
      for (const unit of await desk.locator(".fd-unit").all()) await expect(unit).toBeVisible();
      const beforeRate = await desk.locator(".fd-cost-row").first().locator("b").textContent();
      expect(await paintedWidth(desk.locator(".fd-cost-track .fd-cost-current"))).toBeGreaterThan(0);
      expect(await paintedWidth(desk.locator(".fd-cost-track .fd-cost-proposed"))).toBe(0);
      expect(await desk.locator(".fd-chart-panel [style]").count()).toBe(0);
      await desk.locator("#fund-apr").fill("5");
      await expect(desk.locator(".fd-cost-row").first().locator("b")).not.toHaveText(beforeRate);
      expect(await paintedWidth(currentBar)).toBeCloseTo(originalWidth, 1);
      await desk.locator("#fund-transfer").fill("20000");
      await desk.locator("#fund-internal").fill("3");
      await desk.locator("#fund-apply").click();
      await expect(desk.locator("#fund-feedback")).toHaveText(lang === "zh" ? "試算已更新" : "Calculation updated");
      await expect(desk.locator("#fund-results table")).toContainText("$7,200");
      await expect(desk.locator("#fund-internal")).toHaveValue("3");
      await desk.locator("#fund-reset").click();
      await expect(desk.locator("#fund-apr")).toHaveValue("2.236");
      await expect(desk.locator("#fund-deposit")).toHaveValue("30");
      await expect(desk.locator("#fund-transfer")).toHaveValue("0");
      await expect(desk.locator("#fund-internal")).toHaveValue("");
      await expect(desk.locator("#fund-feedback")).toHaveText(lang === "zh" ? "已恢復示範數值" : "Demo values restored");
      expect(await paintedWidth(currentBar)).toBeCloseTo(originalWidth, 1);
      await fits(page);
      if (width === 390) await desk.locator("summary").first().click();
      await fits(page);
      await expect(page.locator("#sailing-next")).toHaveCount(0);
      await act(page, "buy");
      await act(page, "site");
      await page.locator("#pt-cost").fill("1250");
      await act(page, "bid");
      await expect(page.locator("#reject")).toContainText("$240");
      await page.locator("#pt-cost").fill("1240");
      await act(page, "bid");
      await expect(page.locator(".pt-voice")).toContainText("project site");
      await act(page, "translate");
      await expect(page.locator(".pt-voice")).toContainText("簽收");
      await act(page, "edited");
      await expect(page.locator(".pt-end")).toContainText("$11,400");
      await expect(page.locator("#ledger")).toContainText("$6,960");
      await expect(page.locator(".pt-delta")).toContainText("$14,880");
      await page.locator("#pt-day").fill("110");
      await expect(page.locator(".pt-delta")).toContainText("$0");
      await page.locator(".pt-act summary").click();
      await act(page, "dye-lock");
      await expect(page.locator("#batch")).toContainText("$13,860");
      if (width === 390) await desk.locator("summary").first().click();
      const timeline=desk.locator(".fd-chart");
      await expect(timeline).toBeVisible();
      await expect(timeline.locator(".fd-path-current")).not.toHaveAttribute("d", /NaN/);
      if (width === 390) await desk.locator("summary").first().click();
      await expect(page.locator(".pt-end")).toContainText(lang === "zh" ? "準時收款" : "With on-time payment");
      await page.locator("#delay").fill("14");
      await expect(page.locator("#funding-status")).toContainText(lang === "zh" ? "裝船日起算在 $15,000 額度內" : "Shipment-based terms stay within the $15,000 limit");
      await page.locator("#delay").fill("15");
      await expect(page.locator("#funding-status")).toContainText(lang === "zh" ? "兩案都超出 $15,000 額度" : "Both options exceed the $15,000 funding limit");
      await act(page, "stress");
      await expect(page.locator("#ledger")).toContainText("$22,800");
      await expect(page.locator("#funding-status")).toHaveText(lang === "zh" ? "晚收 30 天：兩案都超出 $15,000 額度。" : "Payment 30 days late: Both options exceed the $15,000 funding limit.");
      await expect(page.locator("#milestones button")).toHaveCount(4);
      expect(await page.locator("#milestones button").evaluateAll(chips => chips.map(chip => chip.dataset.do))).toEqual(["jump-0", "jump-105", "jump-120", "jump-140"]);
      await expect(page.locator("#batch")).toContainText("$23,100");
      await act(page, "clear");
      await expect(page.locator("#funding-status")).toContainText(lang === "zh" ? "準時收款" : "On-time payment");
      await act(page, "language");
      await expect(page.locator(".pt-act")).toHaveAttribute("open", "");
      await expect(page.locator("#batch")).toContainText("$13,860");
      await expect(page.locator("#pt-day")).toHaveValue("110");
      await fits(page);
      // The first pass tests language switching. Restore this case’s start language for the next pass.
      await act(page, "language");
      await act(page, "again");
      await expect(page.locator(".pt-choice")).toHaveCount(3);
      await page.locator("#back").click();
      await expect(page.locator("#before-sailing")).toBeInViewport();
      await page.locator("#before-sailing a").click();
      await act(page, "buy");
      await act(page, "site");
      await act(page, "bid");
      await act(page, "edited");
      const next = page.locator("#sailing-next");
      await expect(next).toContainText(lang === "zh" ? "獨立的付款條款案例" : "standalone exercise in payment terms");
      await expect(next.getByRole("link")).toHaveAttribute("href", "/?lang=" + lang + "#one-deal");
      await next.getByRole("link").click();
      await expect(page).toHaveURL(new RegExp("[?]lang=" + lang + "#one-deal$"));
      await expect(page.locator("#one-deal h2")).toBeInViewport();
      expect(errors).toEqual([]);
    });
  }
}

test("Credit terms, signing, declining and returning to the quote", async ({ page }) => {
  await page.goto("/prototype/before-sailing/?lang=zh");
  await act(page, "buy");
  await act(page, "mill");
  await expect(page.locator("#ledger")).toContainText("$13,860");
  await act(page, "bid");
  await act(page, "signed");
  await expect(page.locator(".pt-end")).toContainText("$7,500");
  await act(page, "undo");
  await act(page, "decline");
  await expect(page.locator("#ledger .pt-val")).toHaveText(["$0","$0"]);
  await act(page, "reprice");
  await expect(page.locator("#pt-cost")).toHaveValue("1180");
  await page.locator("#credit").uncheck();
  await expect(page.locator("#ledger")).toContainText("$22,200");
  await act(page, "undo");
  await expect(page.locator(".pt-choice")).toHaveCount(2);
});

test("Timeline rail, desk notes, PO redline, replay controls and strategy debrief", async ({ page }) => {
  const consoleErrors = [];
  page.on("console", m => { if (m.type() === "error") consoleErrors.push(m.text()); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/prototype/before-sailing/?lang=zh");
  await expect(page.locator("#progress .pt-step")).toHaveCount(5);
  await expect(page.locator("#ledger .pt-meter")).toHaveCount(2);
  await act(page, "buy");
  await expect(page.locator("#dossier .pt-badge.is-fact")).toHaveCount(1);
  await expect(page.locator("#dossier .pt-badge.is-open")).toHaveCount(2);
  await act(page, "site");
  await expect(page.locator(".pt-ceiling-pill")).toContainText("$12.40");
  await page.locator("#pt-cost").fill("1240");
  await act(page, "bid");
  await expect(page.locator(".pt-po-sheet .pt-clause-mark")).toBeVisible();
  await act(page, "edited");
  await act(page, "jump-90");
  await expect(page.locator("#pt-day")).toHaveValue("90");
  await act(page, "jump-105");
  await expect(page.locator("#pt-day")).toHaveValue("105");
  await page.locator(".pt-matrix-box summary").click();
  await expect(page.locator(".pt-matrix-table tbody tr")).toHaveCount(3);
  await expect(page.locator(".pt-matrix-table")).toContainText("$7,230");
  await fits(page);
  expect(consoleErrors).toEqual([]);
});

test("direct manipulation: call cards, price track drag, payment-clock pin and chart scrub", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/prototype/before-sailing/?lang=zh");
  await expect(page.locator(".pt-call")).toHaveCount(3);
  await expect(page.locator(".pt-tokens i")).toHaveCount(2);
  await act(page, "buy");
  await expect(page.locator(".pt-tokens i.is-used")).toHaveCount(1);
  await act(page, "site");
  // price track: dragging the dot moves the quote; beyond the unlocked ceiling it turns into a warning
  const track = page.locator("#pt-track");
  await track.scrollIntoViewIfNeeded();
  const box = await track.boundingBox();
  await page.mouse.move(box.x + 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator("#pt-cost")).toHaveValue("1250");
  await expect(track).toHaveClass(/is-over/);
  await page.mouse.click(box.x + box.width * 0.9, box.y + box.height / 2);
  await expect(page.locator("#pt-cost")).toHaveValue("1240");
  await expect(track).not.toHaveClass(/is-over/);
  // switch cards show their own cost and benefit
  await expect(page.locator('.pt-fx[data-fx="split"]')).toContainText("最高墊款");
  await act(page, "bid");
  // payment-clock pin: dragging to the left end amends the clause and moves the payment date
  await expect(page.locator("#pt-pin")).toHaveAttribute("data-pin", "receipt");
  await expect(page.locator(".pt-pin-read")).toContainText("第 110 天");
  const pin = await page.locator("#pt-pin-track").boundingBox();
  await page.mouse.move(pin.x + pin.width - 10, pin.y + 18);
  await page.mouse.down();
  await page.mouse.move(pin.x + 8, pin.y + 18, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator("#pt-pin")).toHaveAttribute("data-pin", "ship");
  await expect(page.locator(".pt-pin-read")).toContainText("第 90 天");
  await expect(page.locator(".pt-clause-mark.is-fixed")).toBeVisible();
  await expect(page.locator('[data-do="edited"]')).toHaveClass(/is-suggested/);
  await act(page, "edited");
  // cash chart scrub with the mouse
  await page.locator(".pt-cashchart").scrollIntoViewIfNeeded();
  const chart = await page.locator(".pt-cashchart").boundingBox();
  await page.mouse.move(chart.x + chart.width * 0.3, chart.y + chart.height / 2);
  await expect(page.locator("#pt-day")).not.toHaveValue("105");
  await page.mouse.move(chart.x + chart.width * 0.96, chart.y + chart.height / 2);
  const end = await page.locator("#pt-day").getAttribute("max");
  expect(Number(await page.locator("#pt-day").inputValue())).toBeGreaterThan(Number(end) * 0.85);
  expect(errors).toEqual([]);
});

test("ending: the step-by-step review opens one step at a time and survives the language switch", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/prototype/before-sailing/?lang=zh");
  await act(page, "buy");
  await act(page, "site");
  await page.locator("#pt-cost").fill("1240");
  await act(page, "bid");
  await act(page, "edited");
  const items = page.locator(".pt-rv-item");
  await expect(items).toHaveCount(5);
  await expect(items.nth(0)).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".pt-rv-body")).toHaveCount(1);
  await expect(page.locator(".pt-rv-body")).toContainText("$720");
  await items.nth(3).click();
  await expect(items.nth(3)).toHaveAttribute("aria-expanded", "true");
  await expect(items.nth(0)).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".pt-rv-body")).toContainText("第 110 天收款");
  await items.nth(4).click();
  await expect(page.locator(".pt-rv-body")).toContainText("你沒問");
  await act(page, "language");
  await expect(page.locator(".pt-rv-item").nth(4)).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".pt-rv-body")).toContainText("Unasked");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test("first screen: the call cards sit above the numbers on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/prototype/before-sailing/?lang=zh");
  const cards = await page.locator(".pt-call").first().boundingBox();
  const ledger = await page.locator("#ledger").boundingBox();
  expect(cards.y).toBeLessThan(ledger.y);
  expect(cards.y + 120).toBeLessThan(844);
  await act(page, "buy");
  const after = await page.locator("#ledger").boundingBox();
  const turn = await page.locator("#turn").boundingBox();
  expect(after.y).toBeLessThan(turn.y);
});

for (const lang of ["zh", "en"]) {
  test(`ending ${lang} 390px: the on-time / late switch and the conclusion are in the first screen and follow one scenario`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/prototype/before-sailing/?lang=${lang}`);
    await act(page, "buy");
    await act(page, "site");
    await page.locator("#pt-cost").fill("1240");
    await act(page, "bid");
    await act(page, "edited");
    const inFirstScreen = async sel => {
      const b = await page.locator(sel).boundingBox();
      expect(b.y).toBeGreaterThanOrEqual(0);
      expect(b.y + b.height).toBeLessThanOrEqual(844);
    };
    // on time: switch, headline and status are all visible without scrolling
    for (const sel of [".pt-end", '[data-do="stress"]', '[data-do="clear"]', "#funding-status"]) await inFirstScreen(sel);
    await expect(page.locator('[data-do="clear"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".pt-end")).toContainText("$11,400");
    await expect(page.locator(".pt-end")).toContainText(lang === "zh" ? "準時收款" : "on-time payment");
    // late 30 days: headline, status, ledger and the chart's end-of-day figure all move to the same scenario
    await act(page, "stress");
    await expect(page.locator('[data-do="stress"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".pt-end")).toHaveText(lang === "zh" ? "晚收 30 天：兩種條款都超出 $15,000 的資金額度。" : "30 days late: both clauses exceed the $15,000 funding limit.");
    await expect(page.locator("#funding-status")).toContainText(lang === "zh" ? "兩案都超出 $15,000 額度" : "Both options exceed the $15,000 funding limit");
    await expect(page.locator("#ledger")).toContainText("$22,800");
    await expect(page.locator(".pt-mode")).toContainText(lang === "zh" ? "晚收 30 天" : "30 days late");
    await expect(page.locator("#delay")).toHaveValue("30");
    await expect(page.locator("#wait")).toContainText("30");
    await inFirstScreen(".pt-end");
    // back to on time restores everything
    await act(page, "clear");
    await expect(page.locator(".pt-end")).toContainText("$11,400");
    await expect(page.locator("#ledger")).not.toContainText("$22,800");
    await expect(page.locator("#delay")).toHaveValue("0");
    await expect(page.locator('[data-do="clear"]')).toHaveAttribute("aria-pressed", "true");
    // the slider further down still drives the same scenario (one control model, no second state)
    await page.locator("#delay").fill("30");
    await expect(page.locator(".pt-end")).toContainText(lang === "zh" ? "晚收 30 天" : "30 days late");
    await expect(page.locator('[data-do="stress"]')).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("plain-words glossary: Before Sailing explains FOB, B/L, PO, peak funding and the start date in both languages", async ({ page }) => {
  for (const lang of ["zh", "en"]) {
    await page.goto("/prototype/before-sailing/?lang=" + lang);
    const gloss = page.locator(".pt-gloss");
    await expect(gloss).toHaveCount(1);
    await gloss.locator("summary").click();
    for (const term of lang === "zh" ? ["最高墊款", "FOB", "提單 B/L", "採購單 PO", "起算日"] : ["Peak funding", "FOB", "Bill of lading (B/L)", "Purchase order (PO)", "Start date"]) {
      await expect(gloss.locator("dt", { hasText: term }).first()).toBeVisible();
    }
  }
});

test("Funding follows the previewed clause and the last safe day", async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto("/prototype/before-sailing/?lang=zh");
  await expect(page.locator(".pt-stakes")).toContainText("$7,200");
  await act(page,"buy");
  await expect(page.locator(".pt-impact")).toContainText("$0.30");
  await act(page,"site");
  await expect(page.locator(".pt-impact")).toContainText("$10,800");
  await page.locator("#pt-cost").fill("1240");
  await act(page,"bid");
  await expect(page.locator("#ledger")).toContainText("$22,800");
  await act(page,"pin-ship");
  await expect(page.locator("#ledger")).toContainText("$11,400");
  await act(page,"edited");
  await act(page,"late-14");
  await expect(page.locator("#ledger")).toContainText("$11,400");
  await act(page,"late-15");
  await expect(page.locator("#ledger")).toContainText("$22,800");
  await act(page,"again");
  await act(page,"mill");
  await expect(page.locator(".pt-impact")).toContainText("$300");
  await act(page,"buy");
  await act(page,"bid");
  await act(page,"edited");
  await act(page,"late-9");
  await expect(page.locator("#ledger")).toContainText("$13,860");
  await act(page,"late-10");
  await expect(page.locator("#ledger")).toContainText("$22,500");
});

for (const width of [1440, 390]) for (const lang of ["zh", "en"]) {
  test(`Story depth: cross-call reactions, follow-up probes, live quote mood, red-pen traps and 5-ending codex · ${width} ${lang}`, async ({ page }) => {
    const issues = [];
    page.on("pageerror", e => issues.push("pageerror:" + e.message));
    page.on("console", m => { if (m.type() === "error") issues.push("console:" + m.text()); });
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    await page.goto("/prototype/before-sailing/?lang=" + lang);

    // Call Ms Lin first, probe deeper, verify desk ping & character dossier flip
    await act(page, "site");
    await expect(page.locator(".pt-ping")).toContainText("17:48");
    await act(page, "probe-site");
    await expect(page.locator(".pt-probe-body")).toContainText(lang === "zh" ? "色差" : "dye-lot");
    await page.locator(".pt-cast-box summary").click();
    await expect(page.locator(".pt-cast-box")).toContainText(lang === "zh" ? "已深挖底牌" : "Deep probed");
    await fits(page);

    // Call Mia second: triggers site->buy cross-call reaction + live quote mood transitions
    await act(page, "buy");
    await expect(page.locator(".pt-cross")).toContainText(lang === "zh" ? "林主任" : "Ms Lin");
    await page.locator("#pt-cost").fill("1250");
    await expect(page.locator("#pt-mood")).toHaveAttribute("data-tone", "over");
    await page.locator("#pt-cost").fill("1240");
    await expect(page.locator("#pt-mood")).toHaveAttribute("data-tone", "edge");
    await act(page, "bid");

    // Step 3 PO Red-Pen Trap Inspector: inspect trigger trap and preview on-board fix
    await expect(page.locator(".pt-ping")).toContainText("17:58");
    await act(page, "trap-trigger");
    await expect(page.locator(".pt-trap-detail")).toContainText("$11,400");
    await page.locator(".pt-trap-fix").click();
    await expect(page.locator(".pt-clause-mark.is-fixed")).toBeVisible();
    await fits(page);

    // Step 4 Ending Codex records Gatekeeper, then Act 2 unlocks Two-Act Closer
    await act(page, "edited");
    await expect(page.locator("#codex")).toContainText(lang === "zh" ? "提單守門人" : "The B/L Gatekeeper");
    await expect(page.locator(".pt-codex-count")).toContainText("1 / 5");
    await page.locator(".pt-act summary").click();
    await expect(page.locator(".pt-act2-call")).toContainText("08:15");
    await act(page, "dye-lock");
    await expect(page.locator("#codex")).toContainText(lang === "zh" ? "雙幕破局者" : "Two-Act Closer");
    await expect(page.locator(".pt-codex-count")).toContainText("2 / 5");
    await fits(page);
    expect(issues).toEqual([]);
  });
}
