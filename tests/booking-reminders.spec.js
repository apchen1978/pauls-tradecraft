import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const shots = join(tmpdir(), "booking-reminders-pr");
const frozen = new Date("2026-12-09T09:00:00+08:00");
test.use({ timezoneId: "Asia/Taipei" });
async function open(page, lang = "zh") {
  await page.clock.install({ time: frozen });
  await page.clock.pauseAt(frozen);
  await page.goto(`/prototype/booking-reminders/?lang=${lang}`);
  // advanced settings are collapsed by default; tests that edit them open the panel first
  await page.locator("#advanced").evaluate((e) => { e.open = true; });
}
const slots = (page) => page.evaluate(() => slotList(chosenService()).map((d) => [d.getFullYear(), d.getMonth() + 1, d.getDate(), hm(d)]));

test("three templates: first slot, remaining day count, closed Sunday", async ({ page }) => {
  await open(page);
  const cases = [
    ["beauty", "11:00", 10, 0],
    ["tutor", "16:00", 8, 0],
    ["visit", "11:00", 11, 0],
  ];
  for (const [key, first, count, sunday] of cases) {
    await page.locator(`[data-template="${key}"]`).click();
    const found = await slots(page);
    expect(found[0][3], key).toBe(first);
    expect(found.filter((d) => d[0] === 2026 && d[1] === 12 && d[2] === 9), key).toHaveLength(count);
    expect(found.filter((d) => d[0] === 2026 && d[1] === 12 && d[2] === 13), key).toHaveLength(sunday);
  }
});

test("booking occupies duration plus buffer; deletion restores slots", async ({ page }) => {
  await open(page);
  await page.locator('[data-template="visit"]').click();
  await page.locator("#buffer").selectOption("30");
  const before = await slots(page);
  await page.locator('[data-slot="2026-12-09T03:00:00.000Z"]').click();
  await page.locator("#client").fill("示範客戶 D");
  await page.locator("#add-booking").click();
  await page.locator('[data-lang="en"]').click();
  await expect(page.locator("#booking-list article")).toHaveCount(4);
  await page.locator('[data-lang="zh"]').click();
  const after = await slots(page);
  for (const time of ["10:30", "11:00", "11:30", "12:00"]) expect(after.some((d) => d[2] === 9 && d[3] === time)).toBe(false);
  await page.locator("#buffer").selectOption("0");
  expect((await slots(page)).some((d) => d[2] === 9 && d[3] === "12:00")).toBe(false);
  await page.locator("#buffer").selectOption("30");
  await page.locator("#booking-list article").filter({ hasText: "示範客戶 D" }).getByRole("button", { name: "刪除" }).click();
  expect(await slots(page)).toEqual(before);
});

test("minimum notice, window, and past slots", async ({ page }) => {
  await open(page);
  await page.locator('[data-template="visit"]').click();
  expect((await slots(page)).some((d) => d[2] === 9 && d[3] < "11:00")).toBe(false);
  await page.locator("#notice").selectOption("24");
  expect((await slots(page)).some((d) => d[2] === 9)).toBe(false);
  await page.locator("#horizon").selectOption("7");
  const seven = await slots(page);
  expect(seven.every((d) => d[2] <= 15)).toBe(true);
  await page.locator("#horizon").selectOption("14");
  expect((await slots(page)).some((d) => d[2] > 15)).toBe(true);
});

for (const lang of ["zh", "en"]) {
test(`reminder time boundaries and short messages ${lang}`, async ({ page }) => {
    await open(page, lang);
    for (const time of ["08:00", "09:15", "09:30", "14:00", "19:30"]) {
      const result = await page.evaluate((time) => {
        const b = { start: `2026-12-10T${time}:00+08:00`, duration: 60, service: "基礎保養", client: "示範客戶", place: "示範地點", note: "備註" };
        return reminderTimes(b).map((r) => ({ kind: r.kind, time: r.when && hm(r.when), text: r.kind === "skip" ? tr("skip") : message(b, r.kind) }));
      }, time);
      for (const r of result.filter((x) => x.time)) expect(r.time >= "09:00" && r.time <= "20:00").toBe(true);
      expect(result.some((r) => r.kind === "skip")).toBe(time === "08:00" || time === "09:15");
      expect(result.find((r) => r.kind === "beforeDay").time).toBe(time === "08:00" ? "09:00" : time);
      for (const r of result.filter((x) => x.kind !== "skip")) {
        expect(r.text.split("\n").length).toBeLessThanOrEqual(3);
        expect(r.text).not.toMatch(/限時|最後機會|立刻|務必|倒數|優惠|訂金/);
      }
    }
});
}

function unfold(text) {
  expect(text.endsWith("\r\n")).toBe(true);
  expect(text.replace(/\r\n/g, "")).not.toContain("\n");
  const lines = text.split("\r\n").slice(0, -1);
  for (const line of lines) expect(Buffer.byteLength(line, "utf8")).toBeLessThanOrEqual(75);
  return lines.join("\r\n").replace(/\r\n /g, "").split("\r\n");
}
const decode = (value) => value.replace(/\\n/g, "\n").replace(/\\([\\;,])/g, "$1");
test("ICS parses as local floating time with distinct UIDs and two alarms", async ({ page }) => {
  await open(page);
  const text = await page.evaluate(() => makeIcs([
    { id: "one", start: "2026-12-11T02:00:00.000Z", duration: 60, service: "凝膠美甲,加長;\\測試", client: "示範客戶 A", note: "第一行\n第二行,分號;反斜線\\" },
    { id: "two", start: "2026-12-12T03:00:00.000Z", duration: 45, service: "基礎保養", client: "示範客戶 B" },
  ], new Date("2026-12-09T09:00:00+08:00")));
  const lines = unfold(text);
  expect(lines).toContain("BEGIN:VCALENDAR");
  expect(lines).toContain("VERSION:2.0");
  expect(lines.some((l) => l.startsWith("PRODID:"))).toBe(true);
  const events = text.split("BEGIN:VEVENT").slice(1);
  expect(events).toHaveLength(2);
  expect(new Set(lines.filter((l) => l.startsWith("UID:"))).size).toBe(2);
  for (const event of events) {
    const rows = unfold("BEGIN:VEVENT" + event);
    const start = rows.find((l) => l.startsWith("DTSTART:")).slice(8);
    const end = rows.find((l) => l.startsWith("DTEND:")).slice(6);
    expect(start).toMatch(/^\d{8}T\d{6}$/);
    expect(end).toMatch(/^\d{8}T\d{6}$/);
    expect(start < end).toBe(true);
    expect(rows.find((l) => l.startsWith("DTSTAMP:"))).toMatch(/Z$/);
    expect(rows.filter((l) => l === "BEGIN:VALARM")).toHaveLength(2);
    expect(rows).toContain("TRIGGER:-P1D");
    expect(rows).toContain("TRIGGER:-PT2H");
    expect(rows.filter((l) => l === "ACTION:DISPLAY")).toHaveLength(2);
  }
  expect(decode(lines.find((l) => l.startsWith("SUMMARY:")).slice(8))).toBe("凝膠美甲,加長;\\測試");
  expect(decode(lines.find((l) => l.startsWith("DESCRIPTION:")).slice(12))).toContain("第二行,分號;反斜線\\");
});

for (const lang of ["zh", "en"]) for (const width of [390, 1440]) {
  test(`layout, print, and local-only behavior ${lang} ${width}`, async ({ page }) => {
    const errors = [], external = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("request", (r) => { const u = new URL(r.url()); if (!["127.0.0.1", "localhost"].includes(u.hostname)) external.push(r.url()); });
    await page.setViewportSize({ width, height: 844 });
    await open(page, lang);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
    expect(errors).toEqual([]);
    expect(external).toEqual([]);
    mkdirSync(shots, { recursive: true });
    await page.screenshot({ path: join(shots, `${lang}-${width}.png`), fullPage: true });
    await page.emulateMedia({ media: "print" });
    await expect(page.locator("#settings")).toBeHidden();
    await expect(page.locator(".print-only .ledger")).toBeVisible();
    await expect(page.locator(".print-only article")).toHaveCount(3);
    await page.screenshot({ path: join(shots, `${lang}-${width}-print.png`), fullPage: true });
  });
}

test("edited opening hours are respected, including around the beauty lunch break", async ({ page }) => {
  await open(page);
  const wed = page.locator(".day").nth(3);
  await wed.locator("[data-start]").fill("15:00");
  await wed.locator("[data-end]").fill("19:00");
  const late = (await slots(page)).filter((d) => d[2] === 9).map((d) => d[3]);
  expect(late.length).toBeGreaterThan(0);
  expect(late.every((t) => t >= "15:00"), `no slot before the 15:00 opening: ${late}`).toBe(true);
  await page.locator("#notice").selectOption("0");
  await wed.locator("[data-start]").fill("10:00");
  await wed.locator("[data-end]").fill("12:00");
  const morning = (await slots(page)).filter((d) => d[2] === 9).map((d) => d[3]);
  // a 60 minute service plus the 10 minute buffer must finish by 12:00, so 11:00 is too late
  expect(morning).toEqual(["10:00", "10:30"]);
});

test("a message with no place and no note has no empty line", async ({ page }) => {
  await open(page);
  const texts = await page.evaluate(() => {
    const out = [];
    for (const lg of ["zh", "en"]) { lang = lg; for (const tone of ["warm", "brief", "formal"]) { $("tone").value = tone; for (const kind of ["confirm", "beforeDay", "sameDay", "after"]) out.push(message({ client: "示範客戶 A", service: "凝膠美甲", start: new Date(2026, 11, 15, 14, 0).toISOString(), duration: 60, place: "", note: "" }, kind)); } }
    return out;
  });
  for (const text of texts) { expect(text).not.toMatch(/\n\s*\n/); expect(text.trim()).toBe(text); }
});

test("slot list scrolls inside its own panel and keeps its place after a choice", async ({ page }) => {
  await open(page);
  await page.locator("#horizon").selectOption("30");
  const box = page.locator("#slots");
  const sizes = await box.evaluate((e) => [e.scrollHeight, e.clientHeight]);
  expect(sizes[0]).toBeGreaterThan(sizes[1]);
  await box.evaluate((e) => { e.scrollTop = 300; });
  await page.locator("#slots [data-slot]").nth(24).click();
  await expect(page.locator('#slots [aria-pressed="true"]')).toHaveCount(1);
  expect(await box.evaluate((e) => e.scrollTop)).toBeGreaterThan(250);
  expect(await page.evaluate(() => document.activeElement && document.activeElement.dataset.slot)).toBeTruthy();
});

test("advanced settings start collapsed", async ({ page }) => {
  await page.clock.install({ time: frozen });
  await page.goto("/prototype/booking-reminders/");
  await expect(page.locator("#advanced")).not.toHaveAttribute("open", "");
  await expect(page.locator("#buffer")).toBeHidden();
});

test("status flow: no-show and cancel free the slot, reschedule offers moves, share link and shop contact are in the text", async ({ page }) => {
  await open(page);
  await page.locator("#shop-contact").fill("示範：LINE @demo-shop");
  const before = await slots(page);
  await page.locator('#slots [data-slot]').first().click();
  await page.locator("#client").fill("示範客戶 Z");
  await page.locator("#add-booking").click();
  const article = page.locator("#booking-list article").filter({ hasText: "示範客戶 Z" });
  const afterAdd = await slots(page);
  expect(afterAdd.length).toBeLessThan(before.length);
  await article.getByLabel(/狀態/).selectOption("noshow");
  expect(await slots(page)).toEqual(before);
  const text = await article.locator(".reminder p").first().textContent();
  expect(text).toContain("示範：LINE @demo-shop");
  // body, up to three open slots, then the shop contact line
  expect(text.split("\n").length).toBeLessThanOrEqual(5);
  expect(await article.locator('a.linkbtn').first().getAttribute("href")).toMatch(/^https:\/\/line\.me\/R\/share\?text=/);
  await expect(article.locator(".rbtns button").first()).toBeVisible();
  await article.getByLabel(/狀態/).selectOption("cancelled");
  expect(await slots(page)).toEqual(before);
  await article.getByLabel(/狀態/).selectOption("reschedule");
  await article.locator(".rbtns button").first().click();
  await expect(article.getByLabel(/狀態/)).toHaveValue("confirmed");
});

test("print shows one list only, on a white page, and counts are labelled", async ({ page }) => {
  await open(page);
  await page.emulateMedia({ media: "print" });
  expect(await page.locator("#ledger").isVisible()).toBe(false);
  expect(await page.locator(".print-only article").count()).toBe(await page.locator("#booking-list article").count());
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe("rgb(255, 255, 255)");
  await page.emulateMedia({ media: "screen" });
  await expect(page.locator("#count")).toContainText("示範");
});
