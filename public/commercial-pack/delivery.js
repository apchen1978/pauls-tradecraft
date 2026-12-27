// Each selected incident adds one check to the next order for this product and channel.
export const incidents = [
  {
    id: 'missing',
    label: ['缺件', 'Missing document'],
    title: ['測報缺頁，買方退件', 'Buyer returned an incomplete test report'],
    response: ['向工廠補齊附件，請品管逐頁核對。', 'Collect the missing pages and have quality control verify the full report.'],
    owner: ['品管', 'Quality control'],
    when: ['送審前', 'Before submission'],
    check: ['比對樣品型號、報告編號與附件頁數，留存完整測報。', 'Match the sample model, report number and page count. File the complete report.']
  },
  {
    id: 'late',
    label: ['延誤', 'Delay'],
    title: ['樣品晚到，錯過選品會', 'Samples missed the buyer’s review meeting'],
    response: ['向買方取得下一場日期，與工廠重排寄樣。', 'Get the next review date from the buyer and reschedule dispatch with the factory.'],
    owner: ['業務與物流', 'Sales and logistics'],
    when: ['答應交期前', 'Before promising delivery'],
    check: ['取得買方最晚收樣日，倒推寄出日，核對工廠排程與快遞時效。', 'Get the buyer’s sample deadline. Work back to a ship date and check production and transit times.']
  },
  {
    id: 'change',
    label: ['臨時變更', 'Change request'],
    title: ['買方改規格，工廠仍用舊版', 'Factory used an outdated specification'],
    response: ['先暫停製作，收回舊版，請雙方書面確認新版。', 'Pause production, withdraw the old version and obtain written approval from both parties.'],
    owner: ['業務與生產', 'Sales and production'],
    when: ['開工前', 'Before production'],
    check: ['核對買方簽回的規格版次與工廠工單，確認改價與新交期已獲核准。', 'Match the buyer-approved revision to the work order. Verify approval for any price or schedule changes.']
  }
];

export function selectedChecks(ids) {
  return incidents.filter(item => Array.isArray(ids) && ids.includes(item.id));
}

export function deliveryGate(base, checks, completed, lang) {
  const pending = checks.filter(item => !completed.includes(item.id));
  const gate = { ...base, total: base.total + checks.length,
    done: base.done + checks.length - pending.length };
  if (!pending.length || base.level !== 'ready') return gate;
  const zh = lang === 'zh';
  return { ...gate, level: 'catalogue',
    badge: zh ? '先補查交付條件，暫緩寄樣' : 'Hold samples for delivery checks',
    note: zh ? '四項基本查核已完成。請逐項核對上次交付留下的提醒，再提報主管。'
      : 'The four basic checks are complete. Verify the extra delivery items before requesting approval.' };
}
