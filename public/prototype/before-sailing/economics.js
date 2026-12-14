// Unit prices in cents. Each cash movement for this exercise is a whole USD.
export const goal = 5000, limit = 15000;
export const ceiling = o => 1150 + (o.calls.includes('buy') ? 30 : 0) + (o.split ? 60 : 0);

export function quoteAllowed(o) {
  const calls = new Set(o.calls);
  return o.calls.length === 2 && calls.size === 2 && [...calls].every(x => ['buy','site','mill'].includes(x))
    && (!o.credit || calls.has('mill')) && (!o.split || calls.has('site'))
    && Number.isInteger(o.price) && o.price >= 1150 && o.price % 5 === 0 && o.price <= ceiling(o);
}

function ledger(flows) {
  // When a payment and receipt coincide, fund the payment first.
  flows.sort((a,b) => a.day - b.day || a.n - b.n);
  let net = 0, peak = 0, worst = 0;
  for (const event of flows) {
    net += event.n;
    event.cash = net;
    if (-net > peak) {
      peak = -net;
      worst = event.day;
    }
  }
  return {net, peak, worst, flows, ok: net >= goal && peak <= limit};
}

export function model(o, site = false, delay = 0) {
  const days = o.split ? [0,105] : [0];
  const qty = 2400 / days.length;
  const fee = o.credit ? 300 : 0;
  const flows = [];
  for (const [i,day] of days.entries()) {
    const lot = o.split ? i + 1 : 0;
    const cloth = qty * 9;
    const balance = o.credit ? cloth * 4 / 10 : 0;
    flows.push({day,lot,kind:'ship',n:-(cloth-balance+600+fee/days.length)});
    if (balance) flows.push({day:day+100,lot,kind:'mill',n:-balance});
    flows.push({day:day+(site ? 110 : 90)+delay,lot,kind:'in',n:o.price*qty/100});
  }
  return {...ledger(flows), qty, sales:o.price*24, handling:days.length*600, fee};
}

// The encore has fixed terms. Never reuse the player's mill credit or quoted price.
export function dye(choice, delay = 0) {
  if (choice === 'hold') return ledger([]);
  if (!['full','lock'].includes(choice)) throw new RangeError('Unknown dye-lot option');
  const reserve = choice === 'lock';
  return ledger([
    {day:0, lot:1, kind:'ship', n:-(10800+600+(reserve ? 2160+300 : 10800))},
    {day:105, lot:2, kind:'ship', n:-(600+(reserve ? 8640 : 0))},
    {day:90+delay, lot:1, kind:'in', n:14880},
    {day:195+delay, lot:2, kind:'in', n:14880}
  ]);
}

export function buffer(o) {
  for (let day=0; day<=30; day++) if (model(o,false,day).peak>limit) return day-1;
  return 30;
}
export function outstanding(m, day) {
  return Math.max(0, -(m.flows.filter(e => e.day <= day).at(-1)?.cash ?? 0));
}
