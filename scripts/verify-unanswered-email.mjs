import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { FILES, EVIDENCE, file, facts } from '../public/prototype/the-unanswered-email/files.js'
import { ANSWER } from '../public/prototype/the-unanswered-email/answer.js'

test('dates and money, worked by hand',()=>{
  const f=facts()
  // 16 June → 12 September is 88 days, → 12 December is 91: 90 on average. 600 panels at 6.50. 12 and 80 panels at 5.10.
  assert.deepEqual([f.usual,f.since,f.waiting,f.value],[90,277,187,3900])
  assert.deepEqual([f.replace(12),f.replace(80),f.credit(12),f.credit(80)],[61,408,78,520])
  assert.ok(FILES.every((x,i)=>!i||x.date>=FILES[i-1].date)); assert.equal(FILES.length,21)
})
test('every highlighted line is really in its file, in both languages',()=>{
  for(const [id,zh,en] of EVIDENCE){const s=JSON.stringify(file(id));assert.ok(s.includes(zh)&&s.includes(en),id)}
})
test('words shown as the AI’s own are found in its answer',()=>{
  const said=readFileSync(new URL('../public/prototype/the-unanswered-email/app.js',import.meta.url),'utf8').match(/const SAID=\{([\s\S]*?)\n\s*more:.*\n?/)[0]
  const lines=[...said.matchAll(/^\s+\w+:\['([^']+)'/gm)].map(m=>m[1]); assert.equal(lines.length,5)
  for(const l of lines) assert.ok(ANSWER.replaceAll('**','').includes(l),l)
})
