// Eight weeks of cash in a small factory, in NT$10,000. One big order arrives.
export const WEEKS = 8, OPENING = 120, ORDER = 300;
const FIXED = [[1, "廠房租金", -12], [2, "布料貨款（舊單）", -25], [2, "舊客戶付款", 50], [3, "貸款", -10], [4, "薪水", -60], [5, "廠房租金", -12], [5, "舊客戶付款", 45], [6, "保險", -6], [7, "貸款", -10], [8, "薪水", -60]];
export const DISCOUNT = { 0: 0, 30: 6, 50: 12 };

export function events({ take = false, deposit = 0, batch = false, supplier = false, late = false } = {}) {
  const list = FIXED.map(([week, label, amount]) => late && label === "舊客戶付款" && week === 5 ? [7, "舊客戶付款（晚了兩週）", amount] : [week, label, amount]);
  if (!take) return list;
  const rest = ORDER * (1 - deposit / 100) - DISCOUNT[deposit];
  if (deposit) list.push([2, `大單訂金 ${deposit}%`, ORDER * deposit / 100]);
  if (supplier) list.push([2, "大單布料，先付一半", -50], [6, "大單布料尾款，含 3 萬補貼", -53]);
  else list.push([2, "大單布料", -100]);
  list.push([4, "大單加工", -40], [6, "大單運費與報關", -20]);
  if (batch) list.push([4, "提早出第一批，多一趟運費", -8], [7, "第一批貨款", rest / 2]);
  return list;
}
export function balance(list, opening = OPENING, weeks = WEEKS) {
  let cash = opening;
  return Array.from({ length: weeks }, (_, i) => cash += list.filter(([week]) => week === i + 1).reduce((sum, e) => sum + e[2], 0));
}
export const lowest = levels => { const amount = Math.min(...levels); return { amount, week: levels.indexOf(amount) + 1 }; };
export const profit = ({ take, deposit = 0, batch, supplier } = {}) => take ? ORDER - 160 - DISCOUNT[deposit] - (batch ? 8 : 0) - (supplier ? 3 : 0) : 0;

export function verdict(plan) {
  const now = lowest(balance(events(plan))), bad = lowest(balance(events({ ...plan, late: true })));
  if (!plan.take) return ["safe", "這八週很安全，可是桌上沒有新單", `最低還有 ${now.amount} 萬。不接也是一種決定，只是要知道自己放掉了 140 萬的毛利。`];
  if (now.amount < 0) return ["broke", `第 ${now.week} 週，還缺 ${-now.amount} 萬`, "訂單是真的，利潤也是真的。只是錢還沒回來，薪水和貨款就先到了。"];
  if (bad.amount < 0) return ["thin", "過得去，但禁不起一個客戶晚付", `現在最低剩 ${now.amount} 萬。只要舊客戶晚兩週付款，第 ${bad.week} 週就會缺 ${-bad.amount} 萬。`];
  return ["safe", "這張單，錢撐得到收款那天", `最低還有 ${now.amount} 萬。就算舊客戶晚兩週付，也還有 ${bad.amount} 萬。`];
}

// The visitor's own order: monthly costs fall in weeks 4 and 8, order costs in week 2.
export function own({ cash, monthly, order, cost, deposit, payWeek }) {
  const list = pct => [[4, "", -monthly], [8, "", -monthly], [2, "", order * pct / 100 - cost], ...(payWeek <= WEEKS ? [[payWeek, "", order * (1 - pct / 100)]] : [])];
  const levels = balance(list(deposit), cash);
  let need = null;
  for (let pct = 0; pct <= 100; pct += 5) if (lowest(balance(list(pct), cash)).amount >= 0) { need = pct; break; }
  return { levels, ...lowest(levels), need };
}

// The story of the eight weeks, one step per week: what comes in, what goes out, where the water stands.
// A caption stays for as long as it takes to read: about eight Chinese characters a second, plus a second to take it in.
export const dwell = text => Math.max(2600, 1000 + Math.round(text.length / 8 * 1000));
const wan = n => `${n < 0 ? "−" : "＋"}${Math.abs(Math.round(n * 10) / 10)} 萬`;
export function playScript(list, levels, note = "") {
  const low = lowest(levels);
  const steps = levels.map((level, i) => {
    const week = i + 1, rows = list.filter(e => e[0] === week);
    const text = rows.length ? rows.map(([, label, amount]) => `${label} ${wan(amount)}`).join("，") : "這一週沒有進出";
    return { week, level, text, dwell: dwell(`${text} 水位剩 ${level} 萬`) };
  });
  const closing = low.amount < 0 ? `水位在第 ${low.week} 週見底，缺 ${-low.amount} 萬。` : `最低的一週是第 ${low.week} 週，水位還剩 ${low.amount} 萬。`;
  const full = note ? `${closing}${note}` : closing;
  return { steps, low, closing: full, closingDwell: dwell(full) + 1500 };
}
