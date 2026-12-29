// Counting back from a sailing. It knows no port's rules: every cut-off is a date the visitor types in from the forwarder's notice.
// Until then the sample dates below stand in, and each line that leans on one says so.
export const SAMPLE = { docs: 5, customs: 3, port: 3 }; // days before sailing: made up for the demonstration
export const START = { haul: 1, buffer: 2, lead: 21, transit: 20 };
const DAY = 864e5;
export const valid = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso ?? "") && !Number.isNaN(Date.parse(iso)) && new Date(iso + "T00:00:00Z").toISOString().slice(0, 10) === iso;
export const shift = (iso, n) => new Date(Date.parse(iso + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
export const gap = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);
export const weekday = iso => new Date(iso + "T00:00:00Z").getUTCDay();
export const show = (iso, zh) => { const [, m, d] = iso.split("-").map(Number), w = weekday(iso); return zh ? `${m}/${d}（${"日一二三四五六"[w]}）` : `${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][w]} ${d} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]}`; };
const whole = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;

// given: {sail, docs, customs, port} dates, {haul, buffer, lead, transit} whole days, typed: which cut-offs came from the visitor.
export function schedule(given, today) {
  const g = given, dates = ["sail", "docs", "customs", "port"];
  if (dates.some(k => !valid(g[k])) || !whole(g.haul, 30) || !whole(g.buffer, 30) || !whole(g.lead, 365) || !whole(g.transit, 120)) return null;
  const typed = g.typed ?? [], gate = shift(g.port, -g.buffer), load = shift(gate, -g.haul), arrive = shift(g.sail, g.transit);
  // step: which of the twelve it belongs to. cut: the hard stop behind it. from: the cut-off it leans on.
  const rows = [
    { id: "book", step: 2, on: shift(g.sail, -g.lead) },
    { id: "ready", step: 5, on: shift(load, -1), from: "port" },
    { id: "load", step: 5, on: load, from: "port" },
    { id: "docs", step: 11, on: shift(g.docs, -g.buffer), cut: g.docs, from: "docs" },
    { id: "gate", step: 6, on: gate, cut: g.port, from: "port" },
    { id: "customs", step: 7, on: shift(g.customs, -g.buffer), cut: g.customs, from: "customs" },
    { id: "sail", step: 10, on: g.sail },
    { id: "papers", step: 12, on: shift(arrive, -g.buffer) < g.sail ? g.sail : shift(arrive, -g.buffer) },
    { id: "arrive", step: 12, on: arrive },
  ].map((r, i) => ({ ...r, i, weekend: weekday(r.on) % 6 === 0 && r.id !== "sail" && r.id !== "arrive", past: r.on < today, sample: !!r.from && !typed.includes(r.from) }))
    .sort((a, b) => a.on < b.on ? -1 : a.on > b.on ? 1 : a.i - b.i);
  return { rows, ready: shift(load, -1), load, arrive, odd: ["docs", "customs", "port"].filter(k => g[k] > g.sail), late: rows.filter(r => r.past).map(r => r.id) };
}
// The factory finishes n days late: first the spare days go, then the ship.
export function slip(given, n) {
  const left = given.buffer - n;
  return { left: Math.max(0, left), missed: left < 0, over: Math.max(0, -left) };
}
export function calendar(rows, title, zh, stamp = new Date()) {
  const safe = s => String(s).replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n"), flat = iso => iso.replaceAll("-", "");
  const at = stamp.toISOString().replace(/[-:]|\.\d+/g, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Paul's Tradecraft//12 Steps//EN",
    ...rows.flatMap(r => ["BEGIN:VEVENT", `UID:${r.id}-${flat(r.on)}-${at}@paulstradecraft.com`, `DTSTAMP:${at}`, `DTSTART;VALUE=DATE:${flat(r.on)}`, `DTEND;VALUE=DATE:${flat(shift(r.on, 1))}`, `SUMMARY:${safe(title(r))}`, ...(r.cut ? [`DESCRIPTION:${safe((zh ? "截止日 " : "Cut-off ") + show(r.cut, zh))}`] : []), "END:VEVENT"]),
    "END:VCALENDAR"].join("\r\n") + "\r\n";
}
