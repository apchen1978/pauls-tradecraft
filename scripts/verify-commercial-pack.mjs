import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS, CHANNELS, GATE_ITEMS, buildPack, evaluatePackGate } from '../public/commercial-pack/pack-data.js';

const BANNED = ['虛構', '中間層', 'A2A', 'CDD', '老闆'];

test('all 9 product x channel combinations produce complete bilingual 4-part packs with zero banned terms', () => {
  assert.equal(PRODUCTS.length, 3);
  assert.equal(CHANNELS.length, 3);
  for (const lang of ['zh', 'en']) {
    for (const p of PRODUCTS) {
      for (const c of CHANNELS) {
        const pack = buildPack(p.id, c.id, {}, lang);
        assert.equal(pack.slides.length, 8);
        assert.ok(pack.specRows.some(r => r.status === 'fact'));
        assert.ok(pack.specRows.some(r => r.status === 'unknown'));
        // Demo products: a test report is something the supplier must provide, never a confirmed fact.
        const report = pack.specRows.find(r => r.label === (lang === 'zh' ? '測報與合規文件' : 'Test reports & compliance'));
        assert.equal(report.status, 'unknown');
        assert.match(report.value, lang === 'zh' ? /^須由供應商提供/ : /^Supplier to provide/);
        assert.equal(pack.jsonExport.product.certs, report.value);
        assert.equal(pack.specGroups.flatMap(g => g.rows).length, pack.specRows.length);
        // A checklist, never a letter: no outreach draft before there is a real client.
        assert.equal(pack.firstContact.length, 4);
        assert.deepEqual(pack.jsonExport.outreach.firstContact, pack.firstContact);
        assert.doesNotMatch(JSON.stringify(pack.jsonExport), /Subject:|Best regards|Hello |emailEnglish/);
        assert.ok(pack.followUp.every(step => /^(第 \d+ 天｜|Day \d+ \| )/.test(step)));
        assert.equal(pack.followUp.length, 3);
        assert.equal(pack.jsonExport.schemaVersion, 'commercial-pack.v1');
        assert.equal(pack.jsonExport.demo, true);
        const serialized = JSON.stringify(pack.jsonExport);
        for (const word of BANNED) {
          assert.equal(serialized.includes(word), false, `Found banned term "${word}" in ${p.id}/${c.id}/${lang}`);
        }
      }
    }
  }
});

test('the finished backpack deck says the same as the pack data', async () => {
  const { readFile, access } = await import('node:fs/promises');
  const script = await readFile(new URL('./build-backpack-deck.py', import.meta.url), 'utf8');
  const product = PRODUCTS.find(p => p.id === 'backpack');
  assert.equal(product.deck.length, 8);
  const flat = script.replaceAll('\\n', ' ').replace(/\s+/g, '');
  for (const slide of product.deck) for (const text of slide.title) assert.ok(flat.includes(text.replace(/\s+/g, '')), text);
  assert.ok(product.moq[1].startsWith('100 件') && script.includes('100 件起，21 天出廠') && product.leadTime[1].startsWith('21 天') && product.incoterm[1].includes('深圳'));
  for (const word of BANNED) assert.equal(JSON.stringify(product.deck).includes(word), false);
  for (const lang of ['zh', 'en']) for (const name of [`commercial-pack-backpack-${lang}.pdf`, `commercial-pack-backpack-${lang}.pptx`, ...product.deck.flatMap((_, i) => [800, 1600].map(w => `${lang}-0${i + 1}-${w}.webp`))])
    await access(new URL(`../public/commercial-pack/backpack/${name}`, import.meta.url));
});

test('callouts stay bilingual and never point at parts the photo does not show', () => {
  const { callouts } = PRODUCTS.find(p => p.id === 'backpack');
  assert.equal(callouts.length, 3);
  for (const c of callouts) {
    assert.ok(c.label.every(Boolean) && c.text.every(Boolean) && c.at.every(v => v > 0 && v < 1200));
    assert.doesNotMatch([...c.label, ...c.text].join(' '), /laptop|sleeve|pass-through|筆電|夾層|拉桿/);
  }
});

test('custom brief overrides propagate cleanly into deck, spec sheet and JSON export', () => {
  const pack = buildPack('curtain', 'distributor', {
    brand: 'Nordic Weave Co.',
    market: 'Austria & Switzerland',
    moq: '250 pairs',
    leadTime: '30 days'
  }, 'en');
  assert.equal(pack.brand, 'Nordic Weave Co.');
  assert.equal(pack.market, 'Austria & Switzerland');
  assert.ok(pack.specRows.some(r => r.value.includes('250 pairs') && r.value.includes('30 days')));
  assert.equal(pack.jsonExport.product.moq, '250 pairs');
});

test('pre-sample gate transitions cleanly from hold to digital pack to ready', () => {
  assert.equal(evaluatePackGate([], 'zh').level, 'hold');
  assert.equal(evaluatePackGate(['entity'], 'zh').level, 'catalogue');
  assert.equal(evaluatePackGate(['entity', 'compliance', 'approver'], 'en').level, 'catalogue');
  assert.equal(evaluatePackGate(GATE_ITEMS.map(i => i.id), 'zh').level, 'ready');
  // Unknown keys are ignored
  assert.equal(evaluatePackGate(['fake-key'], 'en').done, 0);
});

import { deliveryGate, selectedChecks } from '../public/commercial-pack/delivery.js';

test('delivery lessons deduplicate, ignore foreign keys and require fresh checks', () => {
  const checks = selectedChecks(['missing','missing','late','change','entity']);
  assert.deepEqual(checks.map(item => item.id), ['missing','late','change']);
  for (const lang of ['zh','en']) {
    for (let i=0;i<=4;i++) {
      const base = evaluatePackGate(GATE_ITEMS.slice(0,i).map(item=>item.id), lang);
      assert.deepEqual(deliveryGate(base, [], [], lang), base);
      for (let j=0;j<=3;j++) {
        const done = checks.slice(0,j).map(item=>item.id);
        const result = deliveryGate(base, checks, [...done,...done,'extra'], lang);
        assert.equal(result.total, 7);
        assert.equal(result.done, i+j);
        assert.equal(result.level === 'ready', i===4 && j===3);
        assert.deepEqual(result.valid,base.valid);
      }
    }
  }
});
