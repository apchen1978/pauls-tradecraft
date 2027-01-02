import { test, expect } from "@playwright/test";
const ROOM_IDS = ["room01-alishan-forest-train", "room01-taipei-blue-hour-20261229", "room01-taipei-golden-hour-rain", "room01-taipei-window-101", "room02-la-coast-collection", "room01-corner-watercolour", "room02-city-new-york", "room02-city-san-francisco", "room02-city-brooklyn", "room03-bay-cable-car", "room03-ferry-building", "room03-marin-hills", "room01-amber-fig", "room02-blue-hour", "room03-lemons", "room04-rain-lane", "room01-taipei-xiangshan", "room04-shanghai-river-evening", "room03-golden-gate-mist", "room01-alishan-tea-mist", "room01-alishan-tea-garden"];
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { COLLECTION, LYRICS_COVERS, PIECES, validatePieces } from "../public/gallery/pieces.js";

const QA = resolve("docs/qa/human-ai-gallery");
mkdirSync(QA, { recursive: true });
const url = (lang) => `/gallery/?lang=${lang}`;
const openName = (lang, index) => COLLECTION[lang].open + PIECES[index].title[lang];
async function noOverflow(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
}
async function loaded(page) {
  await expect.poll(() => page.locator("#viewer-image").evaluate((im) => im.complete && im.naturalWidth > 0)).toBe(true);
}

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Gallery room links preserve the selected art and language at ${width}px ${lang}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url(lang));
      const label = lang === "zh" ? "到房間看這幅" : "See this painting in the room";
      const open = (id) => page.locator(`#room-collection [data-piece="${id}"] button, #harbours [data-piece="${id}"] button`).click();
      const roomLink = page.getByRole("link", { name: label });
      await open("room01-taipei-blue-hour-20261229");
      await loaded(page);
      await expect(page.locator("#viewer-room-link")).toHaveAttribute("href", "https://youtu.be/mLVw8rXFeKE");
      await page.keyboard.press("Escape");
      await open("room01-taipei-golden-hour-rain");
      await loaded(page);
      await expect(page.locator("#viewer-room-link")).toHaveAttribute("href", "https://youtu.be/mLVw8rXFeKE");
      expect(await page.locator("#viewer-image").evaluate(img => img.naturalWidth / img.naturalHeight)).toBe(16 / 9);
      await page.keyboard.press("Escape");
      await open("room01-alishan-forest-train");
      await expect(roomLink).toHaveAttribute("href", `/prototype/roomverse-3d/?mood=rain&print=alishan-forest-train&lang=${lang}`);
      await loaded(page);
      const evidence = process.env.GALLERY_LINK_QA;
      if (evidence) await page.locator("#viewer").screenshot({ path: resolve(evidence, `after-${lang}-${width}.png`) });
      await page.keyboard.press("Escape");
      await open("room01-alishan-tea-mist");
      await expect(roomLink).toHaveAttribute("href", `/prototype/roomverse-3d/?lang=${lang}&print=alishan-tea-mist`);
      await loaded(page);
      await page.keyboard.press("Escape");
      await open("imagined-harbor"); // a painting that has no room: its room link goes away
      await expect(roomLink).toHaveCount(0);
      await expect(page.locator("#viewer-room-link")).not.toHaveAttribute("href");
      await expect(page.locator("#close")).toBeFocused();
      await page.keyboard.press("Escape");
      await open(width === 390 ? "room01-alishan-forest-train" : "room04-rain-lane");
      const print = width === 390 ? "wall-print-alishan-forest-train-v1.webp" : "room04-print-rain-lane-v2.webp";
      if (width === 1440) await expect(roomLink).toHaveAttribute("href", `/prototype/roomverse-3d/cafe/?gallery=c&lang=${lang}`);
      await roomLink.click();
      await page.locator("#enter").click();
      if (width === 390) {
        await expect.poll(() => page.evaluate(() => window.__room?.framedPictures().sofa), { timeout: 20000 }).toBe(print);
      } else {
        await expect.poll(() => page.evaluate((file) => window.__room04?.info().art.includes(file), print), { timeout: 30000 }).toBe(true);
        expect(await page.evaluate(() => window.__room04.look().gallery)).toBe("c");
      }
    });
  }
}

test("collection: bilingual records, local images, provenance and required-field rejection", () => {
  expect(() => validatePieces(PIECES)).not.toThrow();
  expect(PIECES).toHaveLength(322);
  const walks = PIECES.filter(p => p.city);
  expect(walks).toHaveLength(225);
  expect(new Set(walks.map(p => p.city.en)).size).toBe(37);
  expect(walks.every(p => p.lesson)).toBe(true);
  expect(new Set(walks.map(p => p.lesson).filter(id => !id.startsWith("city-"))).size).toBe(148);
  const additions = {
    "Rio de Janeiro": ["city-rio", "rio", "bondinho", "ipanemalive", "ipanemalive", "ipanemalive", "sugarloaf", "city-rio", "city-rio", "city-rio"],
    "Kyoto": ["city-kyoto", "kyoto", "nishikiegg", "plumrib", "kamoreturn", "city-kyoto", "city-kyoto"],
    "Bali": ["city-bali", "bali", "paddybridge", "boatphoto", "city-bali", "oldprint", "city-bali"],
    "Vancouver": [
      "city-vancouver",
      "vancouver",
      "granvillemarket",
      "seawallwalk",
      "gastowntrial"
    ],
    "Beijing": [
      "city-beijing",
      "beijing",
      "paperlight",
      "paperbird",
      "inkedition",
      "city-beijing"
    ],
    "Naha": [
      "city-naha",
      "naha",
      "tsuboya",
      "naminoue",
      "ninthbowl",
      "city-naha"
    ],
    "New Taipei City": [
      "city-new-taipei",
      "city-new-taipei",
      "newtaipei",
      "linwindow",
      "sanchong",
      "jiufentape",
      "city-new-taipei"
    ],
    "Barcelona": [
      "city-barcelona",
      "barcelona",
      "gothiclane",
      "city-barcelona",
      "mosaicseat",
      "rosebooks",
      "city-barcelona",
      "city-barcelona"
    ],
    "Makati": [
      "city-makati",
      "makati",
      "city-makati",
      "greenbelt",
      "makatimeeting",
      "city-makati",
      "poblacion",
      "city-makati"
    ]
  };
  for (const [city, lessons] of Object.entries(additions)) {
    expect(walks.filter(p => p.city.en === city).map(p => p.lesson)).toEqual(lessons);
  }
  expect(walks.filter(p => p.city.en === "Cusco & Machu Picchu").map(p => p.lesson))
    .toEqual(["city-cusco", "cusco", "sanpedroweave", "sanpedroweave", "valleytrain", "valleytrain", "cloudridge", "cloudridge", "city-cusco"]);
  expect(walks.filter(p => p.city.en === "Prague").map(p => p.lesson))
    .toEqual(["city-prague", "prague", "twocoffees", "stonebird", "stonebird", "stonebird", "lastframe", "city-prague", "city-prague", "city-prague"]);
  expect(walks.filter(p => p.city.en === "Marrakech").map(p => p.lesson))
    .toEqual(["city-marrakech", "marrakech", "madder", "woollight", "woollight", "woollight", "woollight", "rugorder", "city-marrakech"]);
  expect(walks.filter(p => p.city.en === "Venice").map(p => p.lesson))
    .toEqual(["city-venice", "venice", "cicchetti", "squero", "soundrights", "city-venice"]);
  expect(walks.filter(p => p.city.en === "New Orleans").map(p => p.lesson))
    .toEqual(["city-new-orleans", "nola", "beignets", "linocut", "rainplan", "city-new-orleans"]);
  expect(walks.filter(p => p.city.en === "Mexico City").map(p => p.lesson))
    .toEqual(["city-mexico-city", "cdmx", "fresco", "dahlia", "pilotorder"]);
  expect(walks.filter(p => p.city.en === "Istanbul").map(p => p.lesson))
    .toEqual(["city-istanbul", "istanbul", "lokum", "mosaic", "lanterns", "city-istanbul"]);
  expect(walks.filter(p => p.city.en === "Lisbon").map(p => p.lesson))
    .toEqual(["city-lisbon", "lisbon", "nata", "azulejo", "forno", "city-lisbon"]);
  expect(walks.filter(p => p.city.en === "Buenos Aires").map(p => p.lesson))
    .toEqual(["city-buenos-aires", "baires", "baires", "dorrego", "milonga", "hemline"]);
  expect(walks.filter(p => p.city.en === "Kuala Lumpur").map(p => p.lesson))
    .toEqual(["city-kuala-lumpur", "kl", "manggis", "alor", "klcc"]);
  expect(walks.filter(p => p.city.en === "Rovaniemi").map(p => p.lesson))
    .toEqual(["city-rovaniemi", "rovaniemi", "arcticpost", "aurora", "cabin"]);
  expect(PIECES.some(piece => piece.id === "room04-shanghai-bund-dawn")).toBe(false);
  expect(PIECES.slice(6, 11).map((piece) => piece.id)).toEqual([
    "roomverse-room01-concept",
    "roomverse-room02-brooklyn-concept",
    "roomverse-room03-bay-area-kitchen-concept",
    "roomverse-room04-shanghai-slowly-concept",
    "roomverse-room04-shanghai-slowly-interior-concept",
  ]);
  expect(PIECES.filter((piece) => ROOM_IDS.includes(piece.id)).map((piece) => piece.id)).toEqual(ROOM_IDS);
  for (const id of ["winter-lamplight", "stage-after-show"]) expect(PIECES.some((piece) => piece.id === id)).toBe(true);
  expect(Object.keys(COLLECTION.zh).sort()).toEqual(Object.keys(COLLECTION.en).sort());
  const manifest = JSON.parse(readFileSync(`${QA}/asset-manifest.json`, "utf8"));
  for (const piece of PIECES) {
    expect(manifest.find((p) => p.id === piece.id)?.sourceSha256).toMatch(/^[a-f0-9]{64}$/);
    for (const key of ["image", "imageSmall", "thumbnail"]) expect(existsSync(resolve("public/gallery", piece[key].split("?")[0]))).toBe(true);
    for (const key of ["title", "alt", "caption", "made"]) {
      for (const lang of ["zh", "en"]) {
        const broken = structuredClone(PIECES);
        delete broken.find((p) => p.id === piece.id)[key][lang];
        expect(() => validatePieces(broken)).toThrow();
      }
    }
  }
  const taipeiEntrance = manifest.find((record) => record.id === "room01-taipei-window-101");
  const taipeiEntranceSource = readFileSync("public/prototype/roomverse-3d/taipei-2027-wide.webp");
  expect(readFileSync(taipeiEntrance.source).equals(taipeiEntranceSource)).toBe(true);
  expect(readFileSync("public/gallery/assets/room01-taipei-window-101.webp").equals(taipeiEntranceSource)).toBe(true);
  expect(createHash("sha256").update(taipeiEntranceSource).digest("hex")).toBe(taipeiEntrance.sourceSha256);
  for (const derivative of taipeiEntrance.derivatives) {
    const bytes = readFileSync(resolve("public/gallery/assets", derivative.file));
    expect(bytes.length).toBe(derivative.bytes);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(derivative.sha256);
    expect(Math.abs(derivative.width / derivative.height - 1800 / 858)).toBeLessThan(.005);
  }
  const laCoast = PIECES.find((piece) => piece.id === "room02-la-coast-collection");
  expect(laCoast).toBeDefined();
  const laRecord = manifest.find((record) => record.id === laCoast.id);
  expect(laRecord.source).toBe("docs/gallery/sources/roomverse-room02-la-coast-source.png");
  const sourcePath = resolve(laRecord.source);
  expect(existsSync(sourcePath)).toBe(true);
  expect(createHash("sha256").update(readFileSync(sourcePath)).digest("hex")).toBe(laRecord.sourceSha256);
  for (const derivative of laRecord.derivatives) {
    const path = resolve("public/gallery/assets", derivative.file);
    expect(statSync(path).size).toBe(derivative.bytes);
    expect(createHash("sha256").update(readFileSync(path)).digest("hex")).toBe(derivative.sha256);
  }
  const corner = PIECES.find((piece) => piece.id === "room01-corner-watercolour");
  const cornerRecord = manifest.find((record) => record.id === corner.id);
  expect(cornerRecord.source).toBe("docs/gallery/sources/roomverse-room01-corner-watercolour-source.png");
  expect(createHash("sha256").update(readFileSync(resolve(cornerRecord.source))).digest("hex")).toBe(cornerRecord.sourceSha256);
  for (const derivative of cornerRecord.derivatives) {
    const path = resolve("public/gallery/assets", derivative.file);
    expect(statSync(path).size).toBe(derivative.bytes);
    expect(createHash("sha256").update(readFileSync(path)).digest("hex")).toBe(derivative.sha256);
  }
  expect(cornerRecord.derivatives.map(({ width, height }) => width / height)).toEqual([4 / 3, 4 / 3, 4 / 3]);
  const room03 = PIECES.find((piece) => piece.id === "roomverse-room03-bay-area-kitchen-concept");
  const room03Record = manifest.find((record) => record.id === room03.id);
  expect(room03Record.source).toBe("docs/gallery/sources/roomverse-room03-bay-area-kitchen-concept-source.png");
  expect(createHash("sha256").update(readFileSync(resolve(room03Record.source))).digest("hex")).toBe(room03Record.sourceSha256);
  expect(room03Record.derivatives.map(({ width, height }) => [width, height])).toEqual([[1122, 1402], [800, 1000], [480, 600]]);
  expect(room03Record.derivatives.map(({ bytes }) => bytes)).toEqual(room03Record.derivatives.map(({ file }) => statSync(resolve("public/gallery/assets", file)).size));
  expect(room03Record.derivatives[0].bytes).toBeLessThan(350000);
  expect(room03Record.derivatives[1].bytes).toBeLessThan(200000);
  expect(room03Record.derivatives[2].bytes).toBeLessThan(65000);
  for (const derivative of room03Record.derivatives) {
    const path = resolve("public/gallery/assets", derivative.file);
    expect(createHash("sha256").update(readFileSync(path)).digest("hex")).toBe(derivative.sha256);
  }
  const room04 = PIECES.find((piece) => piece.id === "roomverse-room04-shanghai-slowly-concept");
  const room04Record = manifest.find((record) => record.id === room04.id);
  expect(room04Record.source).toBe("docs/gallery/sources/roomverse-room04-shanghai-slowly-concept-source.webp");
  const room04Source = resolve(room04Record.source);
  expect(existsSync(room04Source)).toBe(true);
  expect(statSync(room04Source).size).toBeLessThanOrEqual(3 * 1024 * 1024);
  expect(createHash("sha256").update(readFileSync(room04Source)).digest("hex")).toBe(room04Record.sourceSha256);
  expect(room04Record.derivatives.map(({ width, height }) => [width, height])).toEqual([[1122, 1402], [750, 937], [400, 500]]);
  expect(room04Record.derivatives.map(({ bytes }) => bytes)).toEqual(room04Record.derivatives.map(({ file }) => statSync(resolve("public/gallery/assets", file)).size));
  expect(room04Record.derivatives.map(({ bytes }) => bytes).every((bytes, index) => bytes <= [180000, 110000, 40000][index])).toBe(true);
  for (const derivative of room04Record.derivatives) {
    const path = resolve("public/gallery/assets", derivative.file);
    expect(createHash("sha256").update(readFileSync(path)).digest("hex")).toBe(derivative.sha256);
  }
  const interior = PIECES.find((piece) => piece.id === "roomverse-room04-shanghai-slowly-interior-concept");
  const interiorRecord = manifest.find((record) => record.id === interior.id);
  expect(createHash("sha256").update(readFileSync(resolve(interiorRecord.source))).digest("hex")).toBe(interiorRecord.sourceSha256);
  expect(interiorRecord.derivatives.map(({ width, height }) => [width, height])).toEqual([[1122, 1402], [750, 937], [400, 500]]);
  interiorRecord.derivatives.forEach((derivative, index) => {
    const path = resolve("public/gallery/assets", derivative.file);
    expect(statSync(path).size).toBe(derivative.bytes);
    expect(derivative.bytes).toBeLessThanOrEqual([180000, 110000, 40000][index]);
    expect(createHash("sha256").update(readFileSync(path)).digest("hex")).toBe(derivative.sha256);
  });
  expect(JSON.stringify({ title: corner.title, caption: corner.caption, alt: corner.alt })).not.toMatch(/Brooklyn|Bed-Stuy|布魯克林|貝德福德/i);
  const visible = JSON.stringify({ copy: COLLECTION, pieces: PIECES.map(({ title, caption, alt, made }) => ({ title, caption, alt, made })) });
  expect(visible).not.toMatch(/十二月的依依|玉仔|ROI|A2A|CDD|老闆|董事長|保證|guaranteed/i);
  const harbour = manifest.filter((p) => ["imagined-harbor", "modern-harbor"].includes(p.id));
  for (const record of harbour) {
    const full = record.derivatives[0];
    const source = record.id === "modern-harbor" ? "public/prototype/roomverse-3d/tex/right-wall-harbor-v2.webp" : null;
    if (source) expect(readFileSync(`public/gallery/assets/${full.file}`).equals(readFileSync(source))).toBe(true);
  }
});

for (const width of [390, 768, 1440]) {
  for (const lang of ["zh", "en"]) {
    test(`${lang} ${width}: full frames, lightbox, keyboard, focus and responsive assets`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      const problems = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => { if (message.type() === "error") problems.push(message.text()); });
      await page.goto(url(lang));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(COLLECTION[lang].title);
      await expect(page.locator("#subtitle")).toHaveText(COLLECTION[lang].subtitle);
      await expect(page.locator("#lyrics article.painting")).toHaveCount(13);
      const ids = await page.locator("article.painting").evaluateAll(cards => cards.map(card => card.dataset.piece));
      expect(ids.sort()).toEqual(PIECES.map(p => p.id).sort());
      await expect(page.locator("#harbours article").first()).toHaveAttribute("data-piece", "imagined-harbor");
      await expect(page.locator("#harbours article").last()).toHaveAttribute("data-piece", "modern-harbor");
      await expect(page.locator("#solo h3")).toHaveText([PIECES[2].title[lang], PIECES[3].title[lang]]);
      await expect(page.locator("#solo article").last()).toHaveAttribute("data-piece", "starry-departure");
      const [leftArt, rightArt] = await page.locator("#harbours .art-button").evaluateAll(buttons =>
        buttons.map(button => button.getBoundingClientRect().toJSON()));
      if (width === 390) {
        expect(leftArt.bottom).toBeLessThanOrEqual(844);
        expect(rightArt.top).toBeGreaterThan(leftArt.bottom);
      } else {
        expect(rightArt.top).toBeCloseTo(leftArt.top, 0);
      }
      await expect(page.locator("#pair-note")).toHaveText(COLLECTION[lang].pairNote);
      await expect(page.locator("#doors-title")).toHaveText(COLLECTION[lang].doorsTitle);
      await expect(page.locator("#doors-note")).toHaveText(COLLECTION[lang].doorsNote);
      await expect(page.locator("#doors article")).toHaveCount(2);
      await expect(page.locator("#doors article").first()).toHaveAttribute("data-piece", "ai-lab-digital-room");
      await expect(page.locator("#doors article").last()).toHaveAttribute("data-piece", "ai-lab-open-horizon");
      await expect(page.locator("#roomverse article")).toHaveCount(5);
      await expect(page.locator("#helsinki-pair article")).toHaveCount(2);
      await expect(page.locator("#sh-pair article h4")).toHaveText(
        lang === "zh" ? ["石庫門雨歇", "電車經過，貓還在睡"] : ["After Rain in the Lilong", "The Cat Sleeps Through It"]
      );
      await expect(page.locator("#tp-pair article h4")).toHaveText(
        lang === "zh" ? ["午後的兩幅畫", "窗外日落，畫裡台北"] : ["Two Pictures in the Afternoon", "Taipei in the Frame"]
      );
      await expect(page.locator("#bay-pair article h4")).toHaveText(
        lang === "zh" ? ["灣區晨光", "檸檬樹下"] : ["Golden Gate Morning", "Under the Lemon Tree"]
      );
      await expect(page.locator("#roomverse-title")).toHaveText(COLLECTION[lang].roomverseTitle);
      await expect(page.locator("#roomverse-note")).toHaveText(COLLECTION[lang].roomverseNote);
      await expect(page.locator("#room-collection-title")).toHaveText(COLLECTION[lang].roomCollectionTitle);
      await expect(page.locator("#room-collection article")).toHaveCount(ROOM_IDS.length);
      await expect(page.locator("#room-collection article").first()).toHaveAttribute("data-piece", "room01-alishan-forest-train");
      // the last room painting follows the data (paintings are added over time; #1252 appended one after the rain lane)
      await expect(page.locator("#room-collection article").last()).toHaveAttribute("data-piece", PIECES.filter((piece) => ROOM_IDS.includes(piece.id)).at(-1).id);
      await expect(page.locator("#room-collection article h4")).toHaveText(PIECES.filter((piece) => ROOM_IDS.includes(piece.id)).map((piece) => piece.title[lang]));
      const roomverseBoxes = await page.locator("#roomverse article").evaluateAll((articles) => articles.map((article) => article.getBoundingClientRect().toJSON()));
      if (width >= 1000) expect(roomverseBoxes.map(({ top }) => top)).toEqual(roomverseBoxes.map(() => roomverseBoxes[0].top));
      if (width === 390) {
        // Phones (2026-12-04): each theme is one sideways row; the cards share a top and the second one peeks in at the right edge.
        expect(roomverseBoxes.map(({ top }) => Math.round(top))).toEqual(roomverseBoxes.map(() => Math.round(roomverseBoxes[0].top)));
        expect(roomverseBoxes[1].left).toBeLessThan(390);
        expect(roomverseBoxes[1].right).toBeGreaterThan(390);
        expect(await page.locator("#roomverse").evaluate((row) => row.scrollWidth > row.clientWidth)).toBe(true);
      }
      const collectionBoxes = await page.locator("#room-collection article").evaluateAll((articles) => articles.map((article) => article.getBoundingClientRect().toJSON()));
      expect(Math.abs(collectionBoxes[1].top - collectionBoxes[0].top)).toBeLessThan(2);
      const doorBoxes = await page.locator("#doors article").evaluateAll((articles) => articles.map((article) => ({ left: article.getBoundingClientRect().left, top: article.getBoundingClientRect().top })));
      expect(Math.abs(doorBoxes[1].top - doorBoxes[0].top)).toBeLessThan(2);
      await noOverflow(page);
      const before = await page.evaluate(() => performance.getEntriesByType("resource").map((r) => r.name));
      // Match paths so a versioned thumbnail (e.g. -thumb.webp?v=2) counts as a thumbnail.
      const artwork = before.map(resource => new URL(resource).pathname).filter(path => path.startsWith("/gallery/assets/") && path.endsWith(".webp"));
      expect(artwork.length).toBeGreaterThanOrEqual(2);
      for (const path of artwork) expect(path).toMatch(/-thumb\.webp$/);
      for (const image of await page.locator(".art-button img").all()) {
        const city = await image.evaluate(img => img.closest("#city-wall > div[hidden]")?.getAttribute("aria-label"));
        if (city) await page.locator("#city-picker").getByRole("button", {name:city, exact:true}).click();
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((im) => im.complete && im.naturalWidth > 0)).toBe(true);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${QA}/gallery-${lang}-${width}.jpg`, fullPage: true, quality: 88 });
      await page.locator("#roomverse").scrollIntoViewIfNeeded();
      await page.locator("#roomverse").screenshot({ path: `${QA}/roomverse-three-concepts-${lang}-${width}.jpg`, quality: 90 });
      await page.locator("#room-collection").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${QA}/room-collection-${lang}-${width}.jpg`, quality: 90 });
      await page.locator("#room-collection").screenshot({ path: `${QA}/room-collection-pair-${lang}-${width}.jpg`, quality: 90 });

      const first = page.getByRole("button", { name: openName(lang, 0), exact: true });
      await first.focus();
      await page.keyboard.press("Enter");
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(page.locator("#close")).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(page.locator("#next")).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(page.locator("#close")).toBeFocused();
      await loaded(page);
      expect(await page.locator("#viewer-image").evaluate((im) => im.currentSrc)).toContain(width === 390 ? "-mobile.webp" : "imagined-harbor.webp");
      expect(await page.locator("#viewer-image").evaluate((im) => getComputedStyle(im).objectFit)).toBe("contain");
      await page.screenshot({ path: `${QA}/lightbox-gilt-${lang}-${width}.jpg`, quality: 90 });
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("#viewer-title")).toHaveText(PIECES[1].title[lang]);
      await loaded(page);
      await page.keyboard.press("ArrowLeft");
      await expect(page.locator("#viewer-title")).toHaveText(PIECES[0].title[lang]);
      // Native modal focus must not escape to the page behind it.
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => document.querySelector("#viewer").contains(document.activeElement))).toBe(true);
      }
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).not.toBeVisible();
      await expect(first).toBeFocused();
      for (let i = 0; i < PIECES.length; i++) {
        if (PIECES[i].city) {
          const city = page.locator("#city-picker").getByRole("button", {name: PIECES[i].city[lang], exact:true});
          if (await city.getAttribute("aria-pressed") !== "true") await city.click();
        }
        const area = PIECES[i].id.startsWith("lyrics-") ? "#lyrics" : "section:not(#lyrics-covers)";
        // A room and its record sleeve can share a title. Check the name on the exact artwork.
        const card = page.locator(area + ' article[data-piece="' + PIECES[i].id + '"]');
        await card.getByRole("button", { name: openName(lang, i), exact: true }).click();
        await loaded(page);
        await expect(page.locator("#viewer-caption")).toHaveText(PIECES[i].caption[lang]);
        await expect(page.locator("#viewer-made")).toHaveText(PIECES[i].made[lang]);
        const geometry = await page.locator("#viewer-image").evaluate((im) => ({ natural: im.naturalWidth / im.naturalHeight, declared: Number(im.getAttribute("width")) / Number(im.getAttribute("height")) }));
        expect(Math.abs(geometry.natural - geometry.declared)).toBeLessThan(.005);
        if (["room02-la-coast-collection", "room01-corner-watercolour"].includes(PIECES[i].id)) {
          await expect(page.locator("#viewer-title")).toHaveText(PIECES[i].title[lang]);
          await expect(page.locator("#viewer-image")).toHaveAttribute("alt", PIECES[i].alt[lang]);
          const name = PIECES[i].id === "room02-la-coast-collection" ? "roomverse-room02-la-coast" : "roomverse-room01-corner-watercolour";
          expect(await page.locator("#viewer-image").evaluate((im) => im.currentSrc)).toContain(`${name}${width === 390 ? "-mobile" : ""}.webp`);
          await page.screenshot({ path: `${QA}/${PIECES[i].id}-lightbox-${lang}-${width}.jpg`, quality: 90 });
          await page.locator("#previous").click();
          await expect(page.locator("#viewer-title")).toHaveText(PIECES[i - 1].title[lang]);
          if (PIECES[i].id === "room01-corner-watercolour") {
            await loaded(page);
            await page.screenshot({ path: `${QA}/room01-corner-watercolour-previous-${lang}-${width}.jpg`, quality: 90 });
          }
          await page.locator("#next").click();
          await expect(page.locator("#viewer-title")).toHaveText(PIECES[i].title[lang]);
          await page.locator("#next").click();
          await expect(page.locator("#viewer-title")).toHaveText(PIECES[i + 1].title[lang]);
          if (PIECES[i].id === "room01-corner-watercolour") {
            await loaded(page);
            await page.screenshot({ path: `${QA}/room01-corner-watercolour-next-${lang}-${width}.jpg`, quality: 90 });
          }
          await page.locator("#previous").click();
          await expect(page.locator("#viewer-title")).toHaveText(PIECES[i].title[lang]);
        }
        if (PIECES[i].id.startsWith("roomverse-shanghai-")) {
          await expect(page.locator("#viewer-room-link")).toHaveAttribute("href", "/prototype/roomverse-3d/cafe/?lang=" + lang);
          await expect(page.locator("#viewer-room-link")).toHaveText(COLLECTION[lang].shPairLink);
        }
        if (PIECES[i].id === "room01-taipei-window-101") {
          await expect(page.locator("#viewer-room-link")).toHaveAttribute("href", "/prototype/roomverse-3d/?lang=" + lang);
          await expect(page.locator("#viewer-room-link")).toHaveText(COLLECTION[lang].tpPairLink);
        }
        if (PIECES[i].id.startsWith("roomverse-taipei-")) {
          await expect(page.locator("#viewer-room-link")).toHaveAttribute("href", "/prototype/roomverse-3d/?lang=" + lang);
          await expect(page.locator("#viewer-room-link")).toHaveText(COLLECTION[lang].tpPairLink);
        }
        if (PIECES[i].id.startsWith("roomverse-bay-")) {
          await expect(page.locator("#viewer-room-link")).toHaveAttribute("href", "/prototype/roomverse-3d/kitchen/?lang=" + lang);
          await expect(page.locator("#viewer-room-link")).toHaveText(COLLECTION[lang].bayPairLink);
        }
        if (PIECES[i].id === "roomverse-room03-bay-area-kitchen-concept") {
          await expect(page.locator("#viewer-title")).toHaveText(PIECES[i].title[lang]);
          await expect(page.locator("#viewer-image")).toHaveAttribute("alt", PIECES[i].alt[lang]);
          expect(await page.locator("#viewer-image").evaluate((im) => im.currentSrc)).toContain(`roomverse-room03-bay-area-kitchen-concept${width === 390 ? "-mobile" : ""}.webp`);
          await page.screenshot({ path: `${QA}/room03-concept-lightbox-${lang}-${width}.jpg`, quality: 90 });
        }
        if (PIECES[i].id === "roomverse-room04-shanghai-slowly-concept") {
          await expect(page.locator("#viewer-title")).toHaveText(PIECES[i].title[lang]);
          await expect(page.locator("#viewer-image")).toHaveAttribute("alt", PIECES[i].alt[lang]);
          expect(await page.locator("#viewer-image").evaluate((im) => im.currentSrc)).toContain(`roomverse-room04-shanghai-slowly-concept${width === 390 ? "-mobile" : ""}.webp`);
          await page.screenshot({ path: `${QA}/room04-concept-lightbox-${lang}-${width}.jpg`, quality: 90 });
        }
        if (PIECES[i].id === "roomverse-room04-shanghai-slowly-interior-concept") {
          await expect(page.locator("#viewer-title")).toHaveText(PIECES[i].title[lang]);
          await expect(page.locator("#viewer-image")).toHaveAttribute("alt", PIECES[i].alt[lang]);
          expect(await page.locator("#viewer-image").evaluate((im) => im.currentSrc)).toContain(`roomverse-room04-shanghai-slowly-interior-concept${width === 390 ? "-mobile" : ""}.webp`);
        }
        if (i === 4) await page.screenshot({ path: `${QA}/lightbox-plain-${lang}-${width}.jpg`, quality: 90 });
        await page.locator("#close").click();
      }
      await noOverflow(page);
      await expect(page.locator("#back")).toHaveAttribute("href", `/ai-lab/?lang=${lang}#gallery-front`);
      expect(await page.evaluate(() => ({ stored: localStorage.length, cookie: document.cookie }))).toEqual({ stored: 0, cookie: "" });
      expect(problems).toEqual([]);
    });

    test(`${lang} ${width}: AI Lab front entry, return link, language switch`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/ai-lab/?lang=${lang}#gallery-front`);
      const entry = page.locator("#gallery-link");
      await expect(entry).toHaveAttribute("href", url(lang));
      expect((await entry.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await entry.scrollIntoViewIfNeeded();
      // AI Lab now uses a text link. Gallery artwork loads only after navigation.
      await expect(entry).toHaveAccessibleName(lang === "zh" ? "人機協作畫廊" : "The Human–AI Gallery");
      expect(await page.evaluate(() => performance.getEntriesByType("resource").filter((r) => r.name.includes("/gallery/assets/")).length)).toBe(0);
      await page.screenshot({ path: `${QA}/entry-${lang}-${width}.jpg`, quality: 88 });
      await entry.click();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(COLLECTION[lang].title);
      for (const id of ["stage-after-show", "trade-street", "nightglow-together", "mg-harbour"]) {
        const image = page.locator(`#collection [data-piece="${id}"] img`);
        await image.scrollIntoViewIfNeeded();
        await expect(image).toHaveAttribute("src", PIECES.find(piece => piece.id === id).thumbnail);
        await image.evaluate(im => im.decode());
        expect(await image.evaluate(im => im.naturalWidth)).toBeGreaterThan(0);
      }
      await page.locator(`.languages a[lang="${lang === "zh" ? "en" : "zh-Hant"}"]`).click();
      const other = lang === "zh" ? "en" : "zh";
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(COLLECTION[other].title);
      await page.locator("#back").click();
      await expect(page).toHaveURL(new RegExp(`/ai-lab/\\?lang=${other}#gallery-front$`));
    });
  }
}

test("reduced motion, mobile touch targets and measured first-load payload", async ({ browser }) => {
  const records = [];
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(url("zh"));
    await page.waitForLoadState("networkidle");
    const data = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0];
      const resources = performance.getEntriesByType("resource");
      return { requests: 1 + resources.length, encodedBodyBytes: nav.encodedBodySize + resources.reduce((n, r) => n + r.encodedBodySize, 0), resources: resources.map((r) => ({ url: new URL(r.name).pathname, bytes: r.encodedBodySize })) };
    });
    records.push({ width, ...data });
    expect(data.encodedBodyBytes).toBeLessThan(350000);
    expect(data.resources.some((r) => /fonts|\.woff/.test(r.url))).toBe(false);
    await page.getByRole("button", { name: openName("zh", 0), exact: true }).click();
    for (const id of ["close", "previous", "next"]) {
      const rect = await page.locator(`#${id}`).boundingBox();
      expect(rect.height).toBeGreaterThanOrEqual(44);
      expect(rect.width).toBeGreaterThanOrEqual(44);
    }
    expect(await page.locator(".art-button").first().evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s");
    await context.close();
  }
  writeFileSync(`${QA}/initial-load.json`, JSON.stringify({ method: "Fresh browser context; viewport remains at page top; networkidle; navigation plus ResourceTiming encodedBodySize (HTTP headers excluded). Local preview, no mobile CPU or bandwidth emulation.", records }, null, 2));
});

test("bay area section: three imagined Room 03 candidates with provenance, budgets and a labelled section", async ({ page }) => {
  const ids = ["bayarea-redwood-canopy", "bayarea-foggy-harbor", "bayarea-golden-oaks"];
  const pieces = ids.map((id) => PIECES.find((piece) => piece.id === id));
  expect(pieces.every(Boolean)).toBe(true);
  const manifest = JSON.parse(readFileSync(`${QA}/asset-manifest.json`, "utf8"));
  const records = [
    ["bay-redwood-canopy", "docs/gallery/sources/room03-human-touch-r1/room03-bay-redwood-canopy-source.png"],
    ["bay-foggy-harbor", "docs/gallery/sources/room03-bay-foggy-harbor-source.png"],
    ["california-golden-oaks", "docs/gallery/sources/room03-california-golden-oaks-source.png"],
  ];
  for (const [index, [stem, source]] of records.entries()) {
    expect(pieces[index].image).toBe(`assets/${stem}.webp`);
    const record = manifest.find((item) => item.id === pieces[index].id);
    expect(record.source).toBe(source);
    expect(createHash("sha256").update(readFileSync(resolve(source))).digest("hex")).toBe(record.sourceSha256);
    expect(statSync(resolve(source)).size).toBeLessThan(5 * 1024 * 1024);
    expect(record.derivatives.map(({ width, height }) => [width, height])).toEqual([[1200, 900], [800, 600], [480, 360]]);
    expect(record.derivatives.map(({ bytes }) => bytes).every((bytes, i) => bytes <= [150000, 100000, 45000][i])).toBe(true);
    for (const derivative of record.derivatives) {
      const path = resolve("public/gallery/assets", derivative.file);
      expect(statSync(path).size).toBe(derivative.bytes);
      expect(createHash("sha256").update(readFileSync(path)).digest("hex")).toBe(derivative.sha256);
    }
  }
  const visible = JSON.stringify({ copy: [COLLECTION.zh.bayTitle, COLLECTION.zh.bayNote, COLLECTION.en.bayTitle, COLLECTION.en.bayNote], pieces: pieces.map(({ title, caption, alt, made }) => ({ title, caption, alt, made })) });
  expect(visible).not.toMatch(/Golden Gate|金門|Alcatraz|惡魔島|Muir|Yosemite|優勝美地|\/Users\/|Desktop|桌面/i);
  for (const lang of ["zh", "en"]) {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url(lang));
      await expect(page.locator("#bay-title")).toHaveText(COLLECTION[lang].bayTitle);
      await expect(page.locator("#bayarea article")).toHaveCount(3);
      await expect(page.locator("#bayarea article h3")).toHaveText(pieces.map((piece) => piece.title[lang]));
      await noOverflow(page);
    }
  }
});

test("every painting names one of the six drawn frames, and the page applies that frame image", async ({ page }) => {
  const { FRAMES } = await import("../public/gallery/pieces.js");
  expect(FRAMES).toEqual(["gilt-classic", "walnut-gold", "ebony-brass", "pale-oak", "poster-black", "bezel-dark"]);
  for (const piece of PIECES) expect(FRAMES, piece.id).toContain(piece.frame);
  for (const name of FRAMES) expect(PIECES.some((piece) => piece.frame === name), `${name} is used`).toBe(true);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(url("en"));
  const frames = await page.locator("article.painting").evaluateAll((articles) => articles.map((article) => {
    const button = article.querySelector(".art-button");
    return { id: article.dataset.piece, cls: [...button.classList].find((c) => c.startsWith("frame-")), image: getComputedStyle(button).borderImageSource, band: parseFloat(getComputedStyle(button).borderTopWidth) };
  }));
  expect(frames).toHaveLength(PIECES.length); // each of the 14 shared Lyrics covers now hangs once, in its own section (Paul 2026-12-25 review)
  for (const item of frames) {
    const piece = PIECES.find((p) => p.id === item.id);
    expect(item.cls).toBe(`frame-${piece.frame}`);
    expect(item.image).toContain(`frames/${piece.frame}.svg`);
    expect(item.band).toBeGreaterThanOrEqual(8);
    expect(item.band).toBeLessThanOrEqual(30);
  }
  // the lightbox frame follows the painting too
  await page.locator(".art-button").first().click();
  await expect(page.locator("#viewer-art")).toHaveClass(/frame-gilt-classic/);
  expect(await page.locator("#viewer-art").evaluate((el) => getComputedStyle(el).borderImageSource)).toContain("frames/gilt-classic.svg");
});

test("album sleeves and existing Shanghai art lead to their own silent tracks", async ({ page }) => {
  for (const lang of ["zh", "en"]) {
    await page.goto(url(lang) + "#record-sleeves");
    await expect(page.locator('[aria-labelledby="roomverse-title"] + #record-sleeves #sleeves article')).toHaveCount(13);
    await expect(page.locator("#sleeves article").nth(2)).toHaveAttribute("data-piece", "sleeve-lights-at-the-landing");
    const artwork = page.locator('#sleeves [data-piece="sleeve-brooklyn-night-vinyl"]');
    await expect(artwork.locator(".sound-link")).toHaveCount(0);
    await artwork.locator("button").click();
    await expect(page.locator("#viewer-title")).toHaveText(lang === "zh" ? "布魯克林・雨夜黑膠" : "Brooklyn Rain & Vinyl");
    await expect(page.locator("#viewer-track")).toBeHidden();
    await loaded(page);
    await page.keyboard.press("Escape");
    for (const piece of PIECES.filter(item => item.track)) {
      const card = page.locator('section:not(#lyrics-covers) [data-piece="' + piece.id + '"]');
      const href = "/music-lounge/?lang=" + lang + "#" + piece.track;
      await expect(card.locator(".sound-link")).toHaveAttribute("href", href);
      await card.locator("button").click();
      await expect(page.locator("#viewer-track")).toHaveAttribute("href", href);
      await page.keyboard.press("Escape");
    }
    await page.locator("#sleeves .sound-link").first().click();
    await expect(page.locator("#first-train")).toBeInViewport();
    await expect(page.locator(".track-card.is-live")).toHaveCount(0);
  }
});

for (const [lang, width] of [["zh", 390], ["en", 1440]]) {
  test("Lounge sleeves open the matching artwork and return silently " + lang, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/music-lounge/?lang=" + lang);
    for (const piece of PIECES.filter(item => item.track)) {
      const card = page.locator("#" + piece.track);
      const version = await card.evaluate((el) => el.classList.contains("version-row"));
      if (version) await card.locator("xpath=ancestor::details[1]/summary").click();
      const link = card.locator(version ? "a.painting-link" : "a.track-cover");
      await expect(link).toHaveAttribute("href", "/gallery/?lang=" + lang + "#" + piece.id);
      await link.click();
      await expect(page.locator("#viewer-title")).toHaveText(piece.title[lang]);
      await expect(page.locator("#viewer")).toBeVisible();
      await loaded(page);
      await page.locator("#viewer-track").click();
      await expect(card).toBeInViewport();
      await expect(page.locator(".track-card.is-live, .version-row.is-live")).toHaveCount(0);
    }
    await expect(page.locator("#brooklyn-windowsill .painting-link")).toHaveAttribute("href", "/gallery/?lang=" + lang + "#brooklyn-blue-hour");
    await page.locator("#golden-tide a.track-cover").click();
    await page.locator("#close").click();
    await expect(page.locator('#sleeves [data-piece="sleeve-golden-tide"] button')).toBeFocused();
    await expect(page).toHaveURL(/#record-sleeves$/);
  });
}

for (const lang of ["zh", "en"]) {
  test("MG portrait deep link, full resolution and desk pet entry " + lang, async ({ page }) => {
    const mobile = lang === "zh";
    await page.setViewportSize(mobile ? { width: 390, height: 844 } : { width: 1440, height: 960 });
    await page.goto(url(lang) + "#mg-harbour");
    await loaded(page);
    const piece = PIECES.find(p => p.id === "mg-harbour");
    await expect(page.locator("#viewer-title")).toHaveText(piece.title[lang]);
    expect(await page.locator("#viewer-image").evaluate(img => img.currentSrc)).toContain(mobile ? piece.imageSmall : piece.image);
    await page.click("#zoom-open");
    await expect.poll(() => page.locator("#zoom-image").evaluate(img => img.naturalWidth)).toBe(1254);
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    const link = page.locator('[data-piece="mg-harbour"] a');
    await expect(link).toHaveAttribute("href", "/mg-mini-demo/?lang=" + lang);
    await link.click();
    await expect(page.locator("#pet")).toBeVisible();
  });
}

test("Berlin Morning joins the TradeRadar section with its source, budgets and a direct link", async ({ page }) => {
  const piece = PIECES.find((item) => item.id === "berlin-morning");
  const record = JSON.parse(readFileSync(`${QA}/asset-manifest.json`, "utf8")).find((item) => item.id === piece.id);
  expect(createHash("sha256").update(readFileSync(resolve(record.source))).digest("hex")).toBe(record.sourceSha256);
  expect(record.derivatives.map(({ width, height }) => [width, height])).toEqual([[1536, 1024], [800, 533], [480, 320]]);
  record.derivatives.forEach((derivative, index) => {
    const path = resolve("public/gallery/assets", derivative.file);
    expect(statSync(path).size).toBe(derivative.bytes);
    expect(derivative.bytes).toBeLessThanOrEqual([300000, 100000, 45000][index]);
    expect(createHash("sha256").update(readFileSync(path)).digest("hex")).toBe(derivative.sha256);
  });
  for (const lang of ["zh", "en"]) {
    await page.goto(`${url(lang)}#berlin-morning`);
    await expect(page.locator('#trade-wall article[data-piece="berlin-morning"]')).toHaveCount(1);
    await expect(page.locator("#viewer")).toBeVisible();
    await expect(page.locator("#viewer")).toContainText(piece.title[lang]);
  }
});

test("TradeRadar still lifes keep their proportions, links and viewing order", async ({ page }) => {
  const series = PIECES.filter(piece => piece.market);
  expect(series.map(piece => piece.market.id)).toEqual(["ae", "de", "us", "sg", "jp", "uk"]);
  const manifest = JSON.parse(readFileSync(resolve(QA, "asset-manifest.json"), "utf8"));
  for (const piece of series) {
    const record = manifest.find(item => item.id === piece.id);
    expect(createHash("sha256").update(readFileSync(record.source)).digest("hex")).toBe(record.sourceSha256);
    expect(record.derivatives).toHaveLength(3);
    for (const asset of record.derivatives) {
      const bytes = readFileSync(resolve("public/gallery/assets", asset.file));
      expect(bytes.length).toBe(asset.bytes);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(asset.sha256);
    }
  }
  for (const lang of ["zh", "en"]) for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(url(lang) + "#trade-stills");
    const buttons = page.locator("#trade-wall button");
    await expect(buttons).toHaveCount(6);
    await expect(page.locator("#trade-link")).toHaveAttribute("href", "/prototype/trade-radar/?lang=" + lang);
    await noOverflow(page);
    await buttons.first().focus();
    await page.keyboard.press("Enter");
    for (const [i, piece] of series.entries()) {
      if (i) await page.keyboard.press("ArrowRight");
      await expect(page.locator("#viewer-title")).toHaveText(piece.title[lang]);
      await loaded(page);
      const ratio = await page.locator("#viewer-image").evaluate(img => img.naturalWidth / img.naturalHeight);
      expect(Math.abs(ratio - piece.width / piece.height)).toBeLessThan(.005);
    }
    await page.keyboard.press("Escape");
    await expect(buttons.first()).toBeFocused();
  }
});

test("Lyrics exhibition registers 13 cover sources and reuses 14 existing paintings", () => {
  const manifest = JSON.parse(readFileSync(resolve(QA, "asset-manifest.json"), "utf8"));
  expect(new Set(LYRICS_COVERS).size).toBe(27);
  const added = LYRICS_COVERS.filter(id => id.startsWith("lyrics-"));
  expect(added).toHaveLength(13);
  for (const id of LYRICS_COVERS) {
    expect(PIECES.filter(piece => piece.id === id)).toHaveLength(1);
    expect(manifest.filter(item => item.id === id)).toHaveLength(1);
  }
  for (const id of added) {
    const record = manifest.find(item => item.id === id);
    const piece = PIECES.find(item => item.id === id);
    expect(record.sourcePath).toBe("covers/" + id.slice(7) + ".webp");
    expect(record.sourceRevision).toMatch(/^[a-f0-9]{40}$/);
    expect(createHash("sha256").update(readFileSync(record.source)).digest("hex")).toBe(record.sourceSha256);
    expect(record.derivatives.map(item => "assets/" + item.file)).toEqual([piece.image, piece.imageSmall, piece.thumbnail]);
    for (const asset of record.derivatives) {
      const bytes = readFileSync(resolve("public/gallery/assets", asset.file));
      expect(bytes.length).toBe(asset.bytes);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(asset.sha256);
    }
  }
});

test("business cover collection preserves four approved images and original proportions", () => {
  const series = PIECES.filter(piece => piece.id.startsWith("business-cover-"));
  expect(series.map(piece => piece.id)).toEqual(["business-cover-radar", "business-cover-decision", "business-cover-profit", "business-cover-supplier"]);
  const manifest = JSON.parse(readFileSync(resolve(QA, "asset-manifest.json"), "utf8"));
  for (const piece of series) {
    const record = manifest.find(item => item.id === piece.id);
    expect(createHash("sha256").update(readFileSync(record.source)).digest("hex")).toBe(record.sourceSha256);
    expect(record.derivatives.map(({width,height}) => [width,height])).toEqual([[1200,600],[800,400],[480,240]]);
    for (const asset of record.derivatives) {
      const bytes = readFileSync(resolve("public/gallery/assets", asset.file));
      expect(bytes.length).toBe(asset.bytes);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(asset.sha256);
    }
  }
});

const HELSINKI_IDS = ["roomverse-helsinki-blue-hour", "roomverse-helsinki-winter-morning"];
test("Helsinki source provenance and responsive assets", () => {
  const records = JSON.parse(readFileSync(`${QA}/asset-manifest.json`, "utf8"));
  for (const id of HELSINKI_IDS) {
    const piece = PIECES.find(p => p.id === id);
    expect(piece).toBeDefined();
    expect(piece.roomHref).toBe("/prototype/roomverse-3d/helsinki/?mood=" + (id === HELSINKI_IDS[0] ? "blue" : "day"));
    expect(piece.filmRoom).toBeUndefined();
    const record = records.find(p => p.id === id);
    expect(records.filter(p => p.id === id)).toHaveLength(1);
    expect(createHash("sha256").update(readFileSync(resolve(record.source))).digest("hex")).toBe(record.sourceSha256);
    expect(record.derivatives.map(({width,height}) => [width,height])).toEqual([[1600,900],[800,450],[480,270]]);
    for (const [index, derivative] of record.derivatives.entries()) {
      const bytes = readFileSync(resolve("public/gallery/assets", derivative.file));
      expect(bytes.length).toBe(derivative.bytes);
      expect(bytes.length).toBeLessThanOrEqual([350000,160000,60000][index]);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(derivative.sha256);
    }
  }
});
for (const lang of ["zh","en"]) for (const width of [390,1440]) {
  test(`Helsinki concept pair · ${lang} · ${width}`, async ({page}) => {
    await page.setViewportSize({width,height:900});
    const errors=[];page.on("pageerror",e=>errors.push(e.message));
    await page.goto(url(lang));
    const row=page.locator("#helsinki-pair");
    await expect(row.locator("article")).toHaveCount(2);
    await expect(page.locator("#helsinki-pair-note")).toHaveText(COLLECTION[lang].helsinkiPairNote);
    const boxes=await row.locator(".art-button").evaluateAll(buttons=>buttons.map(b=>b.getBoundingClientRect().toJSON()));
    if(width===1440){expect(boxes[0].top).toBeCloseTo(boxes[1].top,0);expect(boxes[0].width).toBeCloseTo(boxes[1].width,0)}
    else expect(boxes[1].top).toBeGreaterThan(boxes[0].bottom);
    for(const id of HELSINKI_IDS) {
      const button=row.locator(`[data-piece="${id}"] button`);
      await button.click();
      await loaded(page);
      await expect(page.locator("#viewer-title")).toHaveText(PIECES.find(p=>p.id===id).title[lang]);
      expect(await page.locator("#viewer-image").evaluate(img=>img.naturalWidth/img.naturalHeight)).toBeCloseTo(16/9,2);
      await expect(page.locator("#viewer-room-link")).toHaveAttribute("href", "/prototype/roomverse-3d/helsinki/?mood=" + (id === HELSINKI_IDS[0] ? "blue" : "day") + "&lang=" + lang);
      await expect(page.locator("#viewer-room-link")).toBeVisible();
      await page.keyboard.press("Escape");
    }
    await noOverflow(page);
    await page.goto(`${url(lang)}#${HELSINKI_IDS[0]}`);
    await expect(page.getByRole("dialog")).toBeVisible();
    await loaded(page);
    await expect(page.locator("#viewer-title")).toHaveText(PIECES.find(p=>p.id===HELSINKI_IDS[0]).title[lang]);
    await page.locator("#viewer-room-link").click();
    await expect(page).toHaveURL("/prototype/roomverse-3d/helsinki/?mood=blue&lang=" + lang);
    await expect(page.locator("#enter")).toBeVisible();
    expect(errors).toEqual([]);
  });
}
