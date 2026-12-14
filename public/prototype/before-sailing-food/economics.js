// Small-order version: 30,000 paper food boxes. Unit prices are in cents per box. Each cash movement is a whole USD.
export const goal = 5000, limit = 15000;
export const PMIN = 92, PMAX = 100;
export const ceiling = o => PMIN + (o.calls.includes('buy') ? 3 : 0) + (o.split ? 4 : 0);

export function quoteAllowed(o) {
  const calls = new Set(o.calls);
  return o.calls.length === 2 && calls.size === 2 && [...calls].every(x => ['buy','site','mill'].includes(x))
    && (!o.credit || calls.has('mill')) && (!o.split || calls.has('site'))
    && Number.isInteger(o.price) && o.price >= PMIN && o.price <= ceiling(o);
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
  const qty = 30000 / days.length;
  const fee = o.credit ? 250 : 0;
  const flows = [];
  for (const [i,day] of days.entries()) {
    const lot = o.split ? i + 1 : 0;
    const cloth = qty * 73 / 100;
    const balance = o.credit ? cloth * 4 / 10 : 0;
    flows.push({day,lot,kind:'ship',n:-(cloth-balance+400+fee/days.length)});
    if (balance) flows.push({day:day+100,lot,kind:'mill',n:-balance});
    flows.push({day:day+(site ? 110 : 90)+delay,lot,kind:'in',n:o.price*qty/100});
  }
  return {...ledger(flows), qty, sales:o.price*300, handling:days.length*400, fee};
}

export function buffer(o) {
  for (let day=0; day<=30; day++) if (model(o,false,day).peak>limit) return day-1;
  return 30;
}
export function outstanding(m, day) {
  return Math.max(0, -(m.flows.filter(e => e.day <= day).at(-1)?.cash ?? 0));
}
