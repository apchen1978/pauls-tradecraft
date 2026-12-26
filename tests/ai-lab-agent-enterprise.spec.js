import { expect, test } from "@playwright/test";
import { fullDesk } from "./radar-full-desk.js";

test.use(fullDesk);

// On a phone the supply terms start folded.
const openTerms = async (page) => {
  const d = page.locator('#terms');
  if (await d.isVisible() && !(await d.evaluate((x) => x.open))) await d.locator(':scope>summary').click();
};

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`AI Lab enterprise chapter: ${lang}, ${width}px, both replies remain human-reviewed`, async ({ page }) => {
      const en = lang === "en";
      await page.setViewportSize({ width, height: 850 });
      await page.goto(`/ai-lab/?lang=${lang}`);
      const entry = page.locator("#agent-enterprise-entry a:visible");
      await expect(entry).toHaveCount(1);
      await expect(entry).toHaveAttribute("href", `agent-enterprise/?lang=${lang}`);
      await entry.click();
      await expect(page).toHaveURL(new RegExp(`/ai-lab/agent-enterprise/\\?lang=${lang}$`));
      await expect(page.locator("h1")).toHaveText(en ? "How should a business hand work to an agent?" : "企業如何把工作交給 Agent？");
      await expect(page.locator("#feedback:not([hidden]), #followup:not([hidden]), #reply:not([hidden])")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

      const review = page.locator('[data-choice="review"]');
      await review.focus();
      await page.keyboard.press("Enter");
      await expect(review).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#status-title")).toHaveText(en ? "Pending verification · Don’t commit" : "待查 · 先不要承諾");
      await expect(page.locator("#feedback-text")).toContainText(en ? "version numbers" : "兩份文件及版本");
      await expect(page.locator(".enterprise-draft")).toContainText(en ? "effective date" : "生效日");

      await page.locator('[data-answer="total"]').click();
      await expect(page.locator("#reply-title")).toHaveText(en ? "Minimum met. The order is not approved." : "起訂量符合，還不能接單");
      await expect(page.locator("#reply-body")).toContainText(en ? "price, capacity, and delivery" : "價格、產能和交期");
      await page.locator('[data-answer="color"]').click();
      await expect(page.locator("#reply-body")).toContainText("450");
      await expect(page.locator("#reply-title")).toContainText(en ? "Minimum not met" : "起訂量不符");

      const other = en ? "zh" : "en";
      await page.locator(`[data-lang="${other}"]`).click();
      await expect(page.locator('[data-answer="color"]')).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#reply-body")).toContainText("450");
      await expect(page.locator("#lab-return")).toHaveAttribute("href", `../?lang=${other}#agent-enterprise-entry`);

      await page.locator("#mode").click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await page.locator("#principles summary").click();
      await expect(page.locator("#principles li")).toHaveCount(5);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await page.locator("#reset").click();
      await expect(page.locator("#feedback:not([hidden]), #followup:not([hidden]), #reply:not([hidden])")).toHaveCount(0);
      await expect(page.locator('[data-choice="accept"]')).toBeFocused();

      // Wrong choices explain the trade-off and still route to verification.
      for (const choice of ["accept", "reject"]) {
        await page.locator(`[data-choice="${choice}"]`).click();
        await expect(page.locator(".enterprise-draft")).toBeVisible();
        await expect(page.locator("#reply")).toBeHidden();
      }
      await page.locator("#lab-return").click();
      await expect(page).toHaveURL(new RegExp(`/ai-lab/\\?lang=${other}#agent-enterprise-entry$`));
      await expect(page.locator("#agent-enterprise-entry a:visible")).toHaveCount(1);
    });
  }
}

test("Commercial Decision Handoff 2.0: per-colour 100/150/200 audit, buyer limit vs production split, invalid breakdown rejection, Options A/B/C, bi-directional links, reload, copy & print", async ({ page }) => {
  // 1. Unit-level checks via shared moq-rules.js & executive.js
  await page.goto("/ai-lab/agent-enterprise/?lang=zh");
  const logicCheck = await page.evaluate(async () => {
    const moqMod = await import("/prototype/trade-radar/moq-rules.js?v=3");
    const execMod = await import("/prototype/trade-radar/executive.js?v=6");
    const tz = (zh) => zh;
    const te = (_zh, en) => en;

    // 1a. Uneven 100/150/200 (total 450) still fails colour 1 < 150
    const skewed = moqMod.evaluateColorQuantities({
      totalMoq: 300,
      perColourMoq: 150,
      mixed: true,
      colourQuantities: [100, 150, 200],
      buyerLimit: 500,
    });
    const execSkewed = execMod.checkTrialTerms(
      { trial: { colourQuantities: [100, 150, 200], days: 30 } },
      { moq: "300", perColour: "150", mix: "yes", days: "30" },
      tz
    );

    // 1b. Factory 450, buyer limit 300, asking buyer to take 450 -> MUST flag exceeds buyer limit & fail pass
    const buyerOver = moqMod.evaluateColorQuantities({
      totalMoq: 300,
      perColourMoq: 150,
      mixed: true,
      colourQuantities: [150, 150, 150],
      buyerLimit: 300,
      buyerAcceptedQty: 450,
    });
    const execBuyerOverZh = execMod.checkTrialTerms(
      { trial: { colourQuantities: [150, 150, 150], buyerLimit: 300, buyerAcceptedQty: 450, days: 30 } },
      { moq: "300", perColour: "150", mix: "yes", days: "30" },
      tz
    );
    const execBuyerOverEn = execMod.checkTrialTerms(
      { trial: { colourQuantities: [150, 150, 150], buyerLimit: 300, buyerAcceptedQty: 450, days: 30 } },
      { moq: "300", perColour: "150", mix: "yes", days: "30" },
      te
    );

    // 1c. Factory 450, buyer takes 300 (within 300 limit), we carry 150 stock -> MUST flag inventory risk & approval, NEVER auto-pass
    const carryStock = moqMod.evaluateColorQuantities({
      totalMoq: 300,
      perColourMoq: 150,
      mixed: true,
      colourQuantities: [150, 150, 150],
      buyerLimit: 300,
      buyerAcceptedQty: 300,
    });
    const execCarryZh = execMod.checkTrialTerms(
      { trial: { colourQuantities: [150, 150, 150], buyerLimit: 300, buyerAcceptedQty: 300, days: 30 } },
      { moq: "300", perColour: "150", mix: "yes", days: "30" },
      tz
    );
    const execCarryEn = execMod.checkTrialTerms(
      { trial: { colourQuantities: [150, 150, 150], buyerLimit: 300, buyerAcceptedQty: 300, days: 30 } },
      { moq: "300", perColour: "150", mix: "yes", days: "30" },
      te
    );

    // 1d. Invalid per-colour inputs (negative, non-numeric, non-integer, declared total mismatch) -> NEVER drop & pass
    const badNeg = moqMod.evaluateColorQuantities({ totalMoq: 300, perColourMoq: 150, mixed: true, colourQuantities: [-10, 150, 200] });
    const badText = moqMod.evaluateColorQuantities({ totalMoq: 300, perColourMoq: 150, mixed: true, colourQuantities: ["abc", 150, 200] });
    const badFloat = moqMod.evaluateColorQuantities({ totalMoq: 300, perColourMoq: 150, mixed: true, colourQuantities: [100.5, 150, 200] });
    const badMismatch = moqMod.evaluateColorQuantities({ totalMoq: 300, perColourMoq: 150, mixed: true, colourQuantities: [100, 150, 200], declaredTotal: 400 });
    const execBadZh = execMod.checkTrialTerms(
      { trial: { colourQuantities: [-10, 150, 200], days: 30 } },
      { moq: "300", perColour: "150", mix: "yes", days: "30" },
      tz
    );
    const execMismatchEn = execMod.checkTrialTerms(
      { trial: { colourQuantities: [100, 150, 200], volume: 400, days: 30 } },
      { moq: "300", perColour: "150", mix: "yes", days: "30" },
      te
    );

    // 1e. Multi-colour order with unknown mixed-colour eligibility MUST NOT auto-pass (hold pending confirmation); single colour with unknown mix still passes
    const unknownMixMulti = moqMod.evaluateColorQuantities({
      totalMoq: 300,
      perColourMoq: 150,
      mixed: "unknown",
      colourQuantities: [150, 150, 150],
      buyerLimit: 500,
    });
    const unknownMixSingle = moqMod.evaluateColorQuantities({
      totalMoq: 300,
      perColourMoq: 150,
      mixed: "unknown",
      colourQuantities: [300],
      buyerLimit: 500,
    });
    const execUnknownMixZh = execMod.checkTrialTerms(
      { trial: { colourQuantities: [150, 150, 150], buyerLimit: 500, days: 30 } },
      { moq: "300", perColour: "150", mix: "unknown", days: "30" },
      tz
    );
    const execUnknownMixEn = execMod.checkTrialTerms(
      { trial: { colourQuantities: [150, 150, 150], buyerLimit: 500, days: 30 } },
      { moq: "300", perColour: "150", mix: "unknown", days: "30" },
      te
    );

    return {
      skewed: {
        total: skewed.total,
        totalMoqMet: skewed.totalMoqMet,
        allColoursMet: skewed.allColoursMet,
        failedCount: skewed.failedColours.length,
        firstFailedIndex: skewed.failedColours[0]?.index,
        firstFailedQty: skewed.failedColours[0]?.qty,
        firstFailedShortfall: skewed.failedColours[0]?.shortfall,
        overallPass: skewed.overallQuantityPass,
        execFlags: execSkewed.flags,
      },
      buyerOver: {
        productionTotal: buyerOver.productionTotal,
        buyerAcceptedQty: buyerOver.buyerAcceptedQty,
        inventoryCarry: buyerOver.inventoryCarry,
        withinBuyerLimit: buyerOver.withinBuyerLimit,
        exceedsBuyerLimit: buyerOver.exceedsBuyerLimit,
        overallPass: buyerOver.overallQuantityPass,
        flagsZh: execBuyerOverZh.flags,
        flagsEn: execBuyerOverEn.flags,
      },
      carryStock: {
        productionTotal: carryStock.productionTotal,
        buyerAcceptedQty: carryStock.buyerAcceptedQty,
        inventoryCarry: carryStock.inventoryCarry,
        withinBuyerLimit: carryStock.withinBuyerLimit,
        requiresInventoryApproval: carryStock.requiresInventoryApproval,
        overallPass: carryStock.overallQuantityPass,
        flagsZh: execCarryZh.flags,
        flagsEn: execCarryEn.flags,
      },
      invalids: {
        neg: { valid: badNeg.valid, reconfirm: badNeg.needsReconfirmation, pass: badNeg.overallQuantityPass, errs: badNeg.validationErrors },
        text: { valid: badText.valid, reconfirm: badText.needsReconfirmation, pass: badText.overallQuantityPass, errs: badText.validationErrors },
        float: { valid: badFloat.valid, reconfirm: badFloat.needsReconfirmation, pass: badFloat.overallQuantityPass, errs: badFloat.validationErrors },
        mismatch: { valid: badMismatch.valid, reconfirm: badMismatch.needsReconfirmation, pass: badMismatch.overallQuantityPass, errs: badMismatch.validationErrors },
        execBadZh: execBadZh.flags,
        execMismatchEn: execMismatchEn.flags,
      },
      unknownMix: {
        multi: {
          valid: unknownMixMulti.valid,
          mixed: unknownMixMulti.mixed,
          mixedEligible: unknownMixMulti.mixedEligible,
          requiresMixedConfirmation: unknownMixMulti.requiresMixedConfirmation,
          overallPass: unknownMixMulti.overallQuantityPass,
        },
        single: {
          valid: unknownMixSingle.valid,
          mixedEligible: unknownMixSingle.mixedEligible,
          requiresMixedConfirmation: unknownMixSingle.requiresMixedConfirmation,
          overallPass: unknownMixSingle.overallQuantityPass,
        },
        execZh: { gaps: execUnknownMixZh.gaps, label: execUnknownMixZh.label, overallPass: execUnknownMixZh.evalResult?.overallQuantityPass },
        execEn: { gaps: execUnknownMixEn.gaps, label: execUnknownMixEn.label, overallPass: execUnknownMixEn.evalResult?.overallQuantityPass },
      },
    };
  });

  expect(logicCheck.skewed.total).toBe(450);
  expect(logicCheck.skewed.totalMoqMet).toBe(true);
  expect(logicCheck.skewed.allColoursMet).toBe(false);
  expect(logicCheck.skewed.failedCount).toBe(1);
  expect(logicCheck.skewed.firstFailedIndex).toBe(0);
  expect(logicCheck.skewed.firstFailedQty).toBe(100);
  expect(logicCheck.skewed.firstFailedShortfall).toBe(50);
  expect(logicCheck.skewed.overallPass).toBe(false);
  expect(logicCheck.skewed.execFlags).toContain("不足每色底量");

  expect(logicCheck.buyerOver.productionTotal).toBe(450);
  expect(logicCheck.buyerOver.buyerAcceptedQty).toBe(450);
  expect(logicCheck.buyerOver.inventoryCarry).toBe(0);
  expect(logicCheck.buyerOver.withinBuyerLimit).toBe(false);
  expect(logicCheck.buyerOver.exceedsBuyerLimit).toBe(true);
  expect(logicCheck.buyerOver.overallPass).toBe(false);
  expect(logicCheck.buyerOver.flagsZh).toContain("超出買方上限");
  expect(logicCheck.buyerOver.flagsEn).toContain("Exceeds buyer limit");

  expect(logicCheck.carryStock.productionTotal).toBe(450);
  expect(logicCheck.carryStock.buyerAcceptedQty).toBe(300);
  expect(logicCheck.carryStock.inventoryCarry).toBe(150);
  expect(logicCheck.carryStock.withinBuyerLimit).toBe(true);
  expect(logicCheck.carryStock.requiresInventoryApproval).toBe(true);
  expect(logicCheck.carryStock.overallPass).toBe(false);
  expect(logicCheck.carryStock.flagsZh).toContain("我方承擔 150 件庫存，須負責人核准");
  expect(logicCheck.carryStock.flagsEn).toContain("We carry 150 units stock — approval required");

  for (const key of ["neg", "text", "float", "mismatch"]) {
    expect(logicCheck.invalids[key].valid).toBe(false);
    expect(logicCheck.invalids[key].reconfirm).toBe(true);
    expect(logicCheck.invalids[key].pass).toBe(false);
  }
  expect(logicCheck.invalids.neg.errs).toContain("negative-colour-quantity");
  expect(logicCheck.invalids.text.errs).toContain("non-numeric-colour-quantity");
  expect(logicCheck.invalids.float.errs).toContain("non-integer-colour-quantity");
  expect(logicCheck.invalids.mismatch.errs).toContain("declared-total-mismatch");
  expect(logicCheck.invalids.execBadZh).toContain("逐色明細異常，請重新確認");
  expect(logicCheck.invalids.execMismatchEn).toContain("Verify colour breakdown");

  // Multi-colour order with unknown mixed-colour eligibility must stay on hold (never auto-pass); single colour still passes
  expect(logicCheck.unknownMix.multi.valid).toBe(true);
  expect(logicCheck.unknownMix.multi.mixed).toBe("unknown");
  expect(logicCheck.unknownMix.multi.mixedEligible).toBeNull();
  expect(logicCheck.unknownMix.multi.requiresMixedConfirmation).toBe(true);
  expect(logicCheck.unknownMix.multi.overallPass).toBe(false);
  expect(logicCheck.unknownMix.single.valid).toBe(true);
  expect(logicCheck.unknownMix.single.mixedEligible).toBe(true);
  expect(logicCheck.unknownMix.single.requiresMixedConfirmation).toBe(false);
  expect(logicCheck.unknownMix.single.overallPass).toBe(true);
  expect(logicCheck.unknownMix.execZh.gaps).toContain("混色");
  expect(logicCheck.unknownMix.execZh.label).toBe("待補條件");
  expect(logicCheck.unknownMix.execZh.overallPass).toBe(false);
  expect(logicCheck.unknownMix.execEn.gaps).toContain("mixing");
  expect(logicCheck.unknownMix.execEn.label).toBe("Missing terms");
  expect(logicCheck.unknownMix.execEn.overallPass).toBe(false);

  // 2. Direct share link, reload persistence, Options A/B/C, UI 100/150/200 audit, copy handoff, and clean public copy
  for (const [width, lang] of [[390, "zh"], [1440, "en"]]) {
    const en = lang === "en";
    await page.setViewportSize({ width, height: 860 });
    await page.goto(`/ai-lab/agent-enterprise/?lang=${lang}&handoff=bowl-color150`);
    await expect(page.locator("#handoff-card")).toBeVisible();
    await expect(page.locator("#handoff-card")).toContainText(en ? "Option A" : "方案 A");
    await expect(page.locator("#handoff-card")).toContainText(en ? "Option B" : "方案 B");
    await expect(page.locator("#handoff-card")).toContainText(en ? "Option C" : "方案 C");
    await expect(page.locator("#handoff-card")).toContainText(en ? "150" : "150");
    await expect(page.locator("#handoff-card")).toContainText(en ? "To verify" : "待核");
    await expect(page.locator("#handoff-card")).toContainText(en ? "Resale limits" : "轉售限制");
    await expect(page.locator("#handoff-card")).toContainText(en ? "Working capital" : "資金占用");
    // No raw code or URL params leaked in visible card
    const cardText = await page.locator("#handoff-card").innerText();
    expect(cardText).not.toMatch(/bowl-color150|comparePet|perColour|handoff=|case=/);
    expect(cardText).not.toMatch(/老闆|虛構|中間層|A2A|CDD|Former role|前職/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    // Reload preserves direct-link handoff state
    await page.reload();
    await expect(page.locator("#handoff-card")).toBeVisible();
    await expect(page.locator('[data-answer="color"]')).toHaveAttribute("aria-pressed", "true");

    // Expand per-colour audit and test 100 / 150 / 200 (total 450)
    await page.locator("#handoff-audit summary").click();
    await page.locator('[data-audit-preset="skewed"]').click();
    await expect(page.locator("#handoff-audit-out")).toContainText("450");
    await expect(page.locator("#handoff-audit-out")).toContainText(en ? "Per-colour minimum failed" : "逐色不達標");
    await expect(page.locator("#handoff-audit-out li.is-fail")).toHaveCount(1);
    await expect(page.locator("#handoff-audit-out li.is-fail")).toContainText("100");

    // Copy handoff text includes original enquiry, active 100/150/200 audit test, and Options A/B/C distinctly
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.locator("#handoff-copy").click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain(en ? "UNAPPROVED" : "未核准");
    expect(copied).toContain(en ? "Original enquiry baseline" : "原始詢單基準");
    expect(copied).toContain("100 / 100 / 100");
    expect(copied).toContain("100 / 150 / 200");
    expect(copied).toContain(en ? "Per-colour minimum failed" : "逐色不達標");
    expect(copied).toContain(en ? "short by 50" : "尚缺 50");
    expect(copied).toContain(en ? "Option A" : "方案 A");
    expect(copied).toContain(en ? "Option B" : "方案 B");
    expect(copied).toContain(en ? "Option C" : "方案 C");

    // Print media preserves active 100/150/200 audit breakdown alongside original enquiry and negotiable options
    await page.emulateMedia({ media: "print" });
    await expect(page.locator("#handoff-audit")).toBeVisible();
    await expect(page.locator("#handoff-audit-out")).toBeVisible();
    await expect(page.locator(".handoff-audit-active")).toContainText("100 / 150 / 200");
    await expect(page.locator("#handoff-audit-out li.is-fail")).toContainText("100");
    await page.emulateMedia({ media: "screen" });

    // Back-to-TradeRadar link preserves lang + product=jp + whitelisted handoff
    await expect(page.locator("#radar")).toHaveAttribute(
      "href",
      `/prototype/trade-radar/?lang=${lang}&product=jp&handoff=bowl-color150`
    );
    await page.locator("#radar").click();
    await expect(page).toHaveURL(new RegExp(`/prototype/trade-radar/\\?lang=${lang}&product=jp&handoff=bowl-color150`));
    await expect(page.locator("#petDesk")).toBeVisible();
    await expect(page.locator(".pet-handoff-note")).toBeVisible();
    // User's default TradeRadar simulator settings MUST NOT be overwritten (stays 100 & checked)
    await expect(page.locator("#petMoq")).toHaveValue("100");
    await expect(page.locator("#petMixed")).toBeChecked();
    // Preserves Chapter 25 / team rules AND adds bowl conflict entry
    await expect(page.locator('#petDesk a[href*="#company-context-kit"]').first()).toBeVisible();
    await expect(page.locator('#petDesk a[href*="/ai-lab/agent-enterprise/"]').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    // Language toggle inside TradeRadar keeps product=jp and handoff
    const other = en ? "zh" : "en";
    await page.locator("#language").click();
    await expect(page).toHaveURL(new RegExp(`lang=${other}.*product=jp.*handoff=bowl-color150`));
    await expect(page.locator("#petMoq")).toHaveValue("100");

    // Round-trip back from TradeRadar to AI Lab conflict handoff
    await page.locator('#petDesk a.pet-conflict-link').click();
    await expect(page).toHaveURL(new RegExp(`/ai-lab/agent-enterprise/\\?lang=${other}&from=jp&handoff=bowl-color150`));
    await expect(page.locator("#handoff-card")).toBeVisible();
  }
});

test("TradeRadar Japan pet bowl preserves custom MOQ 275 & single-colour setting across AI Lab round-trip and reload, with explicit reset", async ({ page }) => {
  for (const [width, lang] of [[390, "zh"], [1440, "en"]]) {
    await page.setViewportSize({ width, height: 860 });
    await page.goto(`/prototype/trade-radar/?guide=0&lang=${lang}&product=jp`);
    await expect(page.locator("#petDesk")).toBeVisible();

    // User enters custom MOQ = 275 and unchecks mixed colours
    await openTerms(page);
    await page.locator("#petMoq").fill("275");
    await page.locator("#petMixed").uncheck();
    await expect(page.locator("#petMoq")).toHaveValue("275");
    await expect(page.locator("#petMixed")).not.toBeChecked();
    await expect(page.locator('[data-pet-reset]')).toBeEnabled();
    // Custom settings must stay tab-scoped (sessionStorage), never placed in URL
    expect(page.url()).not.toContain("275");

    // Navigate into AI Lab bowl conflict chapter, select 150 per colour, then return to TradeRadar
    await page.locator('#petDesk a.pet-conflict-link').click();
    await expect(page).toHaveURL(new RegExp(`/ai-lab/agent-enterprise/\\?lang=${lang}&from=jp`));
    await page.locator('[data-choice="review"]').click();
    await page.locator('[data-answer="color"]').click();
    await expect(page.locator("#handoff-card")).toBeVisible();
    await page.locator("#radar").click();
    await expect(page).toHaveURL(new RegExp(`/prototype/trade-radar/\\?lang=${lang}&product=jp&handoff=bowl-color150`));

    // Custom MOQ 275 & unchecked mixed colours MUST remain preserved (not reset to 100 & mixed)
    await expect(page.locator(".pet-handoff-note")).toBeVisible();
    await expect(page.locator("#petMoq")).toHaveValue("275");
    await expect(page.locator("#petMixed")).not.toBeChecked();
    expect(page.url()).not.toContain("275");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    // Reloading TradeRadar still preserves tab-scoped settings
    await page.reload();
    await expect(page.locator("#petMoq")).toHaveValue("275");
    await expect(page.locator("#petMixed")).not.toBeChecked();

    // Explicit Reset trial button restores defaults (100 & mixed) cleanly
    await openTerms(page);
    await page.locator('[data-pet-reset]').click();
    await expect(page.locator("#petMoq")).toHaveValue("100");
    await expect(page.locator("#petMixed")).toBeChecked();
    await expect(page.locator('[data-pet-reset]')).toBeDisabled();

    // Reload after reset stays at defaults
    await page.reload();
    await expect(page.locator("#petMoq")).toHaveValue("100");
    await expect(page.locator("#petMixed")).toBeChecked();
  }
});
