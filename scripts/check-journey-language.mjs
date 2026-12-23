import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";
import { withDemoLang } from "../src/demoLinks.js";

let checks = 0;
for (const page of ["ai-native-overseas-customer-roadmap", "ai-native-commercial-conversion", "decision-adversary", "garage-rfq-workflow-001", "three-days-of-quiet", "one-container-12-steps", "same-factory-different-buyer", "worth-reading", "teammate-type", "code-words", "trade-street", "second-source-light-lesson", "garage-opportunity-reframing-002", "factory-secret-menu", "ai-funnel", "enterprise-ai-path", "feeling-to-room"]) {
  for (const lang of ["zh", "en"]) {
    const path = `/prototype/${page}/`;
    assert.equal(withDemoLang(path, lang), `${path}?lang=${lang}`);
    assert.equal(withDemoLang(`${path}?source=gbd&lang=${lang === "en" ? "zh" : "en"}#detail`, lang), `${path}?source=gbd&lang=${lang}#detail`);
    assert.equal(withDemoLang(`https://paulstradecraft.com${path}`, lang), `https://paulstradecraft.com${path}?lang=${lang}`);
    checks += 3;
  }
}
for (const page of ["four-pitches", "read-the-numbers", "launch-plan", "rfq-90-seconds"]) for (const lang of ["zh", "en"]) { // the marketing demos keep the visitor's language, and their inline scripts parse
  assert.equal(withDemoLang(`/prototype/${page}/`, lang), `/prototype/${page}/?lang=${lang}`);
  checks++;
}
for (const page of ["four-pitches", "read-the-numbers", "launch-plan", "rfq-90-seconds"]) {
  const html = readFileSync(new URL(`../prototype/${page}/index.html`, import.meta.url), "utf8");
  for (const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) { new Script(match[1], { filename: `${page}/index.html` }); checks++; }
}
// Some pages are single-language, but still need the portfolio language on return.
for (const page of ["the-witness-tag", "project-buyer", "trade-show-samples", "concession-map", "handback-sheet", "time-fit", "payback", "stock-left", "bible-chart", "quote-builder", "group-buy-catalog", "booking-reminders", "repeat-customers"]) {
  for (const lang of ["zh", "en"]) {
    const path = `/prototype/${page}/`;
    assert.equal(withDemoLang(path, lang), `${path}?lang=${lang}`);
    checks++;
  }
}
for (const url of ["#contact", "/files/guide.pdf", "/prototype/unknown/", "https://example.com/prototype/decision-adversary/", "mailto:paul@example.com"]) {
  assert.equal(withDemoLang(url, "en"), url);
  checks++;
}
assert.equal(withDemoLang("https://apchen1978.github.io/commercial-decision-desk/#mode-gap", "en"), "https://apchen1978.github.io/commercial-decision-desk/?lang=en#mode-gap");
checks++;
assert.equal(withDemoLang("https://apchen1978.github.io/quote-lens-demo/", "en"), "https://apchen1978.github.io/quote-lens-demo/?lang=en");
assert.equal(withDemoLang("https://apchen1978.github.io/quote-lens-demo/", "zh"), "https://apchen1978.github.io/quote-lens-demo/");
assert.equal(withDemoLang("https://apchen1978.github.io/quote-lens-demo/?lang=en", "en"), "https://apchen1978.github.io/quote-lens-demo/?lang=en");
checks += 3;
// Waste Time became bilingual on 2026-12-17: the English site links to its English version.
assert.equal(withDemoLang("https://apchen1978.github.io/wastetime/", "en"), "https://apchen1978.github.io/wastetime/?lang=en");
assert.equal(withDemoLang("https://apchen1978.github.io/wastetime/", "zh"), "https://apchen1978.github.io/wastetime/");
checks += 2;
for (const page of ["ai-native-overseas-customer-roadmap", "ai-native-commercial-conversion", "decision-adversary", "garage-rfq-workflow-001", "one-container-12-steps", "same-factory-different-buyer", "worth-reading", "teammate-type", "code-words", "second-source-light-lesson", "garage-opportunity-reframing-002", "factory-secret-menu"]) {
  const html = readFileSync(new URL(`../prototype/${page}/index.html`, import.meta.url), "utf8");
  for (const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    new Script(match[1], { filename: `${page}/index.html` });
    checks++;
  }
}
console.log(`PASS: ${checks} language-link and inline-script checks. Browser QA verifies rendering, toggles and navigation.`);
