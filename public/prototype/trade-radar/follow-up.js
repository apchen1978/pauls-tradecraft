// Only reviewed sample outcomes enter the follow-up list. Input order is the desk's fit order.
export const stages = ['contacted','replied','quoted','won','lost']
export const reasons = ['price','timing','authority','other']
export const storageKey = 'trade-radar.follow-up.v1'

export function validOutcome(record) {
  return !!record && stages.includes(record.stage) &&
    (record.stage === 'lost' ? reasons.includes(record.reason) : record.reason === null)
}

export function followUp(row, record) {
  if (!validOutcome(record)) return 'new'
  if (record.stage === 'lost') return 'closed'
  if (row.hold || row.gate.level === 'blocked' || row.unmodeled) return 'paused'
  if (record.stage === 'won') return 'repeat'
  return row.gate.level === 'ready' ? 'follow' : 'verify'
}

export function shortlist(rows, records) {
  const groups = { verify:[], follow:[], repeat:[], paused:[], closed:[] }
  for (const row of rows) {
    const record = records[row.id]
    const group = followUp(row,record)
    if (group !== 'new') groups[group].push({ ...row, stage:record.stage, reason:record.reason })
  }
  // A quote needs a decision date, a reply needs qualification. Preserve fit order within each stage.
  for (const group of [groups.follow,groups.verify]) {
    group.sort((a,b) => stages.indexOf(b.stage) - stages.indexOf(a.stage))
  }
  return groups
}

// Use only current matches, in their original order. A past outcome can remove
// a company from new prospecting but cannot establish another buyer's authority.
export function nextProspect(rows, records) {
  return rows.find(row => ['A','B'].includes(row.fit) && !row.hold &&
    !row.unmodeled && row.gate.level !== 'blocked' && !validOutcome(records[row.id]))
}
