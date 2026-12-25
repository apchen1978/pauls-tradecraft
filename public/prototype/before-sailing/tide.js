// The cash already paid out, drawn as water. It takes the peak from economics.js and works out nothing itself.
const NS = 'http://www.w3.org/2000/svg';
const ease = x => x < .5 ? 4*x**3 : 1-(-2*x+2)**3/2;

export function tide(host) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const svg = document.createElementNS(NS,'svg');
  svg.setAttribute('role','img');
  host.append(svg);
  let level = 0, from = 0, goal = 0, now = null, start = 0, frame = 0, W = 0, H = 146;

  function draw(time = 0, swell = 0) {
    if (!now || !W) return;
    const {limit,money,t} = now, floor = H-8, top = H < 120 ? 26 : 20, max = Math.max(26000, goal*1.12);
    const y = n => floor-(floor-top)*n/max;
    const surface = x => y(level)+Math.sin(x/46+time/420)*swell+Math.sin(x/19-time/610)*swell*.4;
    let wave = '';
    for (let x = 0; x <= W; x += 8) wave += `L${x} ${surface(x).toFixed(1)}`;
    const body = `M0 ${H}${wave}L${W} ${surface(W).toFixed(1)}V${H}Z`, line = y(limit), over = level-limit;
    // The ship rides on the money: the higher it floats, the more is out.
    // On a narrow screen it keeps clear of the words: left while over the line, right once back under it.
    const back = ease(Math.max(0,Math.min(1,(limit*1.1-level)/(limit*.25))));
    const sx = W < 460 ? 62+(W*.72-62)*back : W*.46, sy = surface(sx), tilt = (surface(sx+30)-surface(sx-30))/60*57;
    const label = (x,yy,text,fill,anchor='start') => `<text x="${x}" y="${yy.toFixed(1)}" fill="${fill}" text-anchor="${anchor}">${text}</text>`;
    svg.innerHTML = `<defs><clipPath id="tide-over"><rect x="0" y="0" width="${W}" height="${line.toFixed(1)}"/></clipPath>
      <linearGradient id="tide-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fa79a"/><stop offset="1" stop-color="#155a62"/></linearGradient></defs>
      <path d="${body}" fill="url(#tide-sea)"/>
      <path d="${body}" fill="#d8603f" clip-path="url(#tide-over)"/>
      <g transform="translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${W < 460 ? .78 : 1})"><path d="M-44 -9H46L38 5H-37Z" fill="#0a1c26"/><path d="M-44 -9H46" stroke="#f3cf8d" stroke-width="2"/>
        <path d="M-22 -18h13v9h-13zM-8 -18h13v9H-8zM6 -18h13v9H6zM-15 -27h13v9h-13z" fill="#e79a5a"/><path d="M-1 -27h13v9H-1zM20 -18h13v9H20z" fill="#8fd0c4"/><path d="M-40 -28h12v19h-12z" fill="#f7efdc"/></g>
      <path d="M0 ${line.toFixed(1)}H${W}" stroke="#fff3d2" stroke-width="2" stroke-dasharray="7 6"/>
      ${label(12,over > 0 ? line+18 : line-7,`${t('自有資金','Own cash')} ${money(limit)}`,'#fff7e2')}
      ${label(W-12,over > 0 ? y(level)-11 : Math.min(H-9,y(level)+22),`${t('先墊出去','Paid out first')} ${money(Math.round(level/10)*10)}`,'#fff','end')}
      ${over > 900 ? label(W-12,line+18,`${t('缺','Short')} ${money(Math.round(over/10)*10)}`,'#ffd9cb','end') : ''}`;
  }
  function tick(clock) {
    start ||= clock;
    const age = clock-start, k = Math.min(1,age/1500);
    level = from+(goal-from)*ease(k);
    // The water settles after a few seconds, so the page is still again.
    draw(clock, 4.2*Math.max(0,1-age/6000)+.2);
    if (age < 6000) frame = requestAnimationFrame(tick);
    else { level = goal; draw(); }
  }
  const seen = new IntersectionObserver(news => {
    if (!news.at(-1).isIntersecting || !now || level === goal) return;
    cancelAnimationFrame(frame); from = level; start = 0; frame = requestAnimationFrame(tick);
  }, {threshold:.6});
  new ResizeObserver(() => { W = host.clientWidth; H = W < 460 ? 90 : 146; svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.setAttribute('height',H); draw(); }).observe(host);

  // peak: the most cash out at once under the terms on the table. null hides the water.
  return (peak, limit, money, t) => {
    host.hidden = peak === null;
    if (peak === null) return;
    now = {limit,money,t};
    host.dataset.over = peak > limit;
    svg.setAttribute('aria-label', peak > limit
      ? t(`最高墊款 ${money(peak)}，超過自有資金 ${money(limit)}，缺 ${money(peak-limit)}。`,`Peak funding ${money(peak)} is over your own cash of ${money(limit)}, short by ${money(peak-limit)}.`)
      : t(`最高墊款 ${money(peak)}，在自有資金 ${money(limit)} 以內。`,`Peak funding ${money(peak)} is within your own cash of ${money(limit)}.`));
    if (calm.matches) { level = goal = peak; draw(); return; }
    if (peak === goal) { draw(); return; }
    goal = peak;
    seen.unobserve(host); seen.observe(host);
  };
}
