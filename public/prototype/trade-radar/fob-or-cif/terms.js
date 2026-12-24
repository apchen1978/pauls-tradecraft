// The two terms, as plain data and plain sums. Stops: 0 factory, 1 port of loading (not on board yet), 2 at sea,
// 3 port of arrival, 4 the client's warehouse. pay and risk: the last stop the seller still pays for or answers for.
// Both terms pass the risk when the goods are on board, between stops 1 and 2.
export const TERMS={fob:{pay:1,risk:1},cif:{pay:3,risk:1}}

export const whose=(term,stop)=>stop<=TERMS[term].risk?'you':'client'

export const START={goods:3600,freight:300,insurance:15,profit:400,rise:20}
const ok=v=>Number.isFinite(v)&&v>=0&&v<=1e8
export const good=(k,v)=>ok(v)&&(k!=='goods'||v>0)&&(k!=='rise'||v<=200)

// Same goods, same profit at the factory gate. The only difference is who holds the freight when its price moves.
export function compare({goods,freight,insurance,profit,rise}){
  const extra=freight*rise/100
  return {fob:{quote:goods,left:profit},cif:{quote:goods+freight+insurance,left:profit-extra},extra,
    // The rise in freight that eats the whole profit under CIF.
    even:freight>0?Math.floor(profit/freight*100):null}
}
