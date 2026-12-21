import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { COPY } from "../public/ai-lab/orchestration/app.js";

const PAGE = "/ai-lab/orchestration/";
const DIR = join(process.cwd(), "public", "ai-lab", "orchestration");
const trace = readFileSync(join(DIR, "trace.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line));
const AGENTS = ["researcher", "enricher", "qa", "writer"];

test("Orchestration page data: the public trace is anonymised and matches the written steps", () => {
  expect(trace).toHaveLength(18);
  expect(trace.map((row) => row.step)).toEqual([...Array(18).keys()]);
  const allowedKeys = new Set(["step", "ts", "agent", "round", "result", "codes", "rejected", "seconds", "toolCalls"]);
  const allowedCodes = new Set(Object.keys(COPY.zh.timeline.codes));
  const allowedAgents = new Set(Object.keys(COPY.zh.timeline.agents));
  for (const row of trace) {
    for (const key of Object.keys(row)) expect(allowedKeys.has(key), `unexpected key ${key}`).toBe(true);
    expect(allowedAgents.has(row.agent)).toBe(true);
    expect(["pass", "reject", "n/a"]).toContain(row.result);
    for (const code of row.codes ?? []) expect(allowedCodes.has(code), `unknown code ${code}`).toBe(true);
  }
  // no URLs and no free text can leak through the trace
  expect(readFileSync(join(DIR, "trace.jsonl"), "utf8")).not.toMatch(/https?:|www\./i);
  expect(COPY.zh.timeline.steps).toHaveLength(trace.length);
  expect(COPY.en.timeline.steps).toHaveLength(trace.length);
  expect(Object.keys(COPY.zh).sort()).toEqual(Object.keys(COPY.en).sort());
  for (const key of ["hero", "guide", "arch", "rethink", "specs", "timeline", "qa", "cards", "reflect", "links"]) expect(Object.keys(COPY.zh[key]).sort()).toEqual(Object.keys(COPY.en[key]).sort());

  // site rules: say "decision-maker" (負責人), never 老闆; no ROI or result claims
  const text = JSON.stringify(COPY);
  expect(text).not.toMatch(/老闆|前職|ROI|\bboss\b/i);
  // section 06 sits between the reflection and the specs, and names the same five roles in both languages
  expect(COPY.zh.rethink.roles.map(([, kind]) => kind)).toEqual(COPY.en.rethink.roles.map(([, kind]) => kind));
  expect(COPY.zh.rethink.roles.map(([name]) => name)).toEqual(["總管", "搜尋員", "補充員", "查核員", "撰稿員"]);
  expect(COPY.zh.specs.no).toBe("07");
});

test("Orchestration page: the four spec files are real agent specs with the required frontmatter", () => {
  for (const name of AGENTS) {
    const raw = readFileSync(join(DIR, "agents", `${name}.md`), "utf8").replace(/\r\n/g, "\n");
    const m = raw.match(/^---\n([\s\S]*?)\n---\n/);
    expect(m, `${name} frontmatter`).not.toBeNull();
    expect(m[1]).toMatch(/^name: /m);
    expect(m[1]).toMatch(/^description: /m);
    expect(m[1]).toMatch(/^tools: /m);
  }
});

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Orchestration page ${lang} ${width}px: architecture, specs, timeline, case, cards, reflection`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      const errors = [];
      page.on("pageerror", (error) => errors.push(String(error)));
      await page.goto(`${PAGE}?lang=${lang}&guide=0`);
      const c = COPY[lang];
      await expect(page.locator("#orch-guide")).not.toHaveAttribute("open", "");
      await expect(page.locator(".orch-summary li")).toHaveCount(3);
      await expect(page.locator("h1")).toHaveText(c.hero.title);
      await expect(page.locator(".orch-badges li")).toHaveCount(3);

      // architecture: eight nodes across two lanes, one loop note, the human gate is marked
      await expect(page.locator(".orch-node")).toHaveCount(8);
      await expect(page.locator(".orch-node-human")).toHaveCount(1);
      await expect(page.locator(".orch-loop")).toHaveText(c.arch.loop);

      // specs: folded at the end for technical readers; each tab shows the real file text, verbatim
      await expect(page.locator("#orch-specs-fold")).not.toHaveAttribute("open", "");
      await page.locator("#orch-specs-fold > summary").click();
      for (const name of AGENTS) {
        await page.locator(`#orch-tab-${name}`).click();
        const raw = readFileSync(join(DIR, "agents", `${name}.md`), "utf8").replace(/\r\n/g, "\n");
        const body = raw.replace(/^---\n[\s\S]*?\n---\n/, "").trim();
        await expect(page.locator(".orch-spec pre")).toHaveText(body);
        await expect(page.locator(".orch-chips li").first()).toBeVisible();
      }

      // timeline: one entry per trace row; opening a rejected step shows its count and codes
      await expect(page.locator(".orch-step")).toHaveCount(trace.length);
      await page.locator('.orch-step[data-step="3"]').click();
      await expect(page.locator("#orch-detail h3")).toContainText(c.timeline.steps[3][0]);
      await expect(page.locator("#orch-detail .orch-facts")).toContainText(c.timeline.rejected(12));
      await expect(page.locator("#orch-detail .orch-codes li")).toHaveText([c.timeline.codes.inference_as_fact]);
      await page.locator("#orch-detail .orch-nav button").last().click();
      await expect(page.locator("#orch-detail h3")).toContainText(c.timeline.steps[4][0]);
      await page.locator("#orch-detail .orch-nav button").first().click();
      await expect(page.locator("#orch-detail h3")).toContainText(c.timeline.steps[3][0]);
      await page.locator('.orch-step[data-step="0"]').click();
      await expect(page.locator("#orch-detail .orch-nav button").first()).toBeDisabled();
      await page.locator('.orch-step[data-step="17"]').click();
      await expect(page.locator("#orch-detail .orch-nav button").last()).toBeDisabled();
      const gates = await page.locator(".orch-step .orch-badge.is-human").count();
      expect(gates).toBe(2);

      // QA case, cards, reflection, links
      await expect(page.locator(".orch-case-col")).toHaveCount(3);
      await expect(page.locator(".orch-case-before p")).toHaveText(c.qa.before[1]);
      await expect(page.locator(".orch-card")).toHaveCount(c.cards.items.length);
      await expect(page.locator(".orch-list li")).toHaveCount(c.reflect.agent.length + c.reflect.human.length);
      await expect(page.locator("ul.orch-links a")).toHaveCount(4);
      await expect(page.locator("div.orch-links a").first()).toHaveAttribute("href", `/?lang=${lang}#contact`);
      await expect(page.locator("ul.orch-links a").first()).toHaveAttribute("href", `/?lang=${lang}#multi-agent-run`);

      // 06: re-split the five roles into one main agent plus an independent checker; a plan, sourced, not a result
      await expect(page.locator("#orch-rethink .orch-mine h3")).toHaveText(c.rethink.myTitle);
      await expect(page.locator("#orch-rethink .orch-role")).toHaveCount(5);
      await expect(page.locator("#orch-rethink .orch-role.is-keep")).toHaveCount(1);
      await expect(page.locator("#orch-rethink .orch-role.is-keep strong")).toHaveText(c.rethink.roles[3][0]);
      await expect(page.locator("#orch-rethink .orch-rethink-src")).toHaveAttribute("href", /claude\.com\/resources\/articles\/building-agents-when-to-fold-subagents/);
      await expect(page.locator("#orch-rethink .orch-rethink-src")).toHaveAttribute("rel", "noopener");

      // no real names or source addresses are visible, and nothing overflows
      const visible = await page.locator("#orch-main").innerText();
      expect(visible).not.toMatch(/https?:|www\.|\.com\b|\.ae\b/i);
      expect((await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }
}

test("Orchestration page: language links switch the page, and the AI Lab chapter 23 links here", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh&guide=0`);
  await expect(page.locator('[data-language-link="zh"]')).toHaveAttribute("aria-current", "page");
  await page.locator('[data-language-link="en"]').click();
  await expect(page.locator("h1")).toHaveText(COPY.en.hero.title);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  await page.goto("/ai-lab/?lang=en");
  await expect(page.locator("#c23 .p3-orch-link")).toHaveAttribute("href", "/ai-lab/orchestration/?lang=en");
  await page.goto("/ai-lab/?lang=zh");
  await expect(page.locator("#c23 .p3-orch-link")).toHaveAttribute("href", "/ai-lab/orchestration/?lang=zh");
});

for (const lang of ["zh", "en"]) {
  test(`Orchestration page ${lang}: the first-visit guide opens once, closes, reopens and jumps to a section`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const c = COPY[lang];
    await page.goto(`${PAGE}?lang=${lang}`);
    const guide = page.locator("#orch-guide");
    await expect(guide).toBeVisible();
    await expect(guide.locator("h2")).toHaveText(c.guide.title);
    await expect(guide.locator(".orch-guide-steps li")).toHaveCount(c.guide.steps.length);
    await guide.locator(".orch-guide-x").click();
    await expect(guide).toBeHidden();
    await page.reload();
    await expect(page.locator("#orch-guide")).toBeHidden();
    await page.locator("#orch-guide-open").click();
    await expect(guide).toBeVisible();
    await guide.locator(".orch-guide-alt").click();
    await expect(guide).toBeHidden();
    await expect(page.locator("#orch-timeline")).toBeInViewport();
    expect((await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))).toBeLessThanOrEqual(0);
  });
}

test("Orchestration page zh: the reading path uses Chinese role names, with the English specs kept for technical readers", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh&guide=0`);
  await expect(page.locator(".orch-step")).toHaveCount(trace.length);
  const main = page.locator("#orch-main > section:not(.orch-specs)");
  const text = (await main.allInnerTexts()).join("\n");
  expect(text).not.toMatch(/\b(researcher|enricher|writer|orchestrator|JSON|trace\.jsonl)\b/i);
  expect(text).not.toMatch(/\bQA\b/);
});
