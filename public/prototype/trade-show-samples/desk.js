(() => {
  const buyers = [
    ['Portland', 'Alder & Vale', 'Eleanor Reed', 'Distribution', 'M4 32 20 4l16 28H4Zm6 0L20 15l10 17M20 4v34M5 37h30'],
    ['Kyoto', 'Kinu Atelier', 'Hana Mori', 'Interior Design', 'M20 38V18m0 14Q0 30 5 13q12 0 15 19Zm0 0q20-2 15-19-12 0-15 19ZM20 18Q10 10 20 2q10 8 0 16Z'],
    ['Dubai', 'Dune Archive', 'Rami Noor', 'Materials', 'M2 30Q10 5 20 20T38 14M2 36Q10 11 20 26T38 20M2 24Q10-1 20 14T38 8']
  ];
  const names = ['Coated Paper', 'Vinyl (PVC)', 'Non-woven'];
  const grams = [800, 1400, 1100];
  const copy = {
    zh: {
      heading:'三位買家，寄哪幾本樣本？', buyers:'挑一張名片', books:'挑選壁紙樣本冊', pay:'這筆運費，誰來付？',
      cities:['美國','日本','阿聯酋'], roles:['大型經銷商','室內設計事務所','新買家'],
      note:['「想看深色幾何紋的 PVC。下季要鋪到各門市，能分批供貨嗎？」','「京都的客房想用紙質花鳥圖案。能先看看那本玉蘭嗎？」','「三本都很漂亮，能把全系列寄過來嗎？」'],
      labels:['純紙','PVC','不織布'], art:['玉蘭','金扇','山嵐'],
      demo:'示範資料 · 成效未驗證', skip:'看展後五步 ↓', clear:'重選', freight:'示意運費', parcel:'包裹',
      rates:'示意算法：起收 US$12，樣本每公斤加 US$8，不含包材。非快遞報價。',
      opts:['買家快遞帳號','工廠吸收','先問清楚'],
      advice:['先確認每批數量與交期，再承諾供貨。','先確認花型比例和色號，再決定要不要補寄其他版本。','還不知道用在哪種專案。先問用途、底材偏好與收件資料，再決定寄幾本。'],
      ask:['請買家確認收件地址，並授權使用快遞帳號。','先請有權核准的人確認這筆費用，再向買家承諾。','先保留包裹，等買家回覆再安排寄送。'],
      missing:['還沒放入對方點名的 PVC。','還沒放入對方點名的純紙玉蘭。',''], extra:'多選的樣本會增加運費，可以先確認對方是否需要。', next:'寄出前', count:' 本', unit:'展會筆記'
    },
    en: {
      heading:'Three buyers. Which books would you send?', buyers:'Choose a card', books:'Pack the wallpaper books', pay:'Who covers shipping?',
      cities:['USA','Japan','UAE'], roles:['Large distributor','Design studio','New buyer'],
      note:['“We liked the dark geometric vinyl. Can you supply our stores in batches next season?”','“For our Kyoto guest rooms, could we see the magnolia and bird design on paper?”','“Beautiful books. Could you send the entire collection?”'],
      labels:names, art:['Magnolia','Fan','Ridgeline'], demo:'Demo data · Outcomes unverified', skip:'See the five steps ↓', clear:'Reset', freight:'Demo freight', parcel:'Parcel',
      rates:'Example only. US$12 base + US$8/kg of books, excluding packaging. Not a courier quote.',
      opts:['Buyer’s account','Factory pays','Ask first'],
      advice:['Confirm quantities and delivery dates before promising supply.','Check motif scale and colour reference before adding other editions.','Ask about the project, preferred backing and address before sending the whole set.'],
      ask:['Confirm the address and permission to use the courier account.','Get spending approval before committing to cover freight.','Hold the shipment until the buyer replies.'],
      missing:['The requested vinyl is missing.','The requested magnolia paper is missing.',''],extra:'Extra books add freight. Check whether they are needed.', next:'Before shipping',count:'',unit:'Show notes'
    }
  };
  const root = document.getElementById('desk');
  const empty = () => ({ books:new Set(), pay:-1 });
  const orders = buyers.map(empty);
  let active = 0;

  function draw() {
    const zh = document.documentElement.lang.startsWith('zh');
    const t = zh ? copy.zh : copy.en;
    const order = orders[active];
    const n = order.books.size;
    const kg = [...order.books].reduce((sum,i) => sum+grams[i],0)/1000;
    const requested = [1,0,null][active];
    const missing = requested !== null && !order.books.has(requested);
    const check = missing ? t.missing[active] : (requested !== null && n>1 ? t.extra : '');
    const cards = buyers.map(([city,company,name,role,path],i)=>`
      <button class="calling" data-buyer="${i}" aria-pressed="${active===i}" aria-label="${t.cities[i]} · ${company} · ${t.roles[i]}">
        <span class="identity"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${path}"/></svg>
        <span>${company}<small>${role}</small></span></span>
        <span class="owner">${name}<span>${t.roles[i]}</span></span>
        <span class="location">${city} · ${t.cities[i]}</span>
      </button>`).join('');
    const books = names.map((name,i)=>`
      <button class="folio" data-book="${i}" aria-pressed="${order.books.has(i)}">
        <span class="cover" style="background-position:${i*50}% center"></span>
        <b>${t.labels[i]}</b><small>${zh?name:t.art[i]}</small>
        <span class="weight">${(grams[i]/1000).toFixed(1)} kg</span>
      </button>`).join('');
    const spines = [...order.books].map(id => `<span class="spine" data-id="${id}"></span>`).join("");
    const payments = t.opts.map((opt,i)=>`<button data-pay="${i}" aria-pressed="${order.pay===i}" ${!n && i!==2?'disabled':''}>${opt}</button>`).join('');
    root.innerHTML = `
      <div class="desk-top"><span>${t.demo}</span><a href="#chain-h">${t.skip}</a></div>
      ${zh ? '<a class="longer" href="/prototype/seven-days/"><b>展後七天</b><span>八張名片、一筆運費，看一週後誰會回信</span><i aria-hidden="true">→</i></a>' : ''}
      <h1>${t.heading}</h1>
      <div class="workspace">
        <div class="walnut">
          <h2><i>01</i> ${t.buyers}</h2>
          <div class="contacts">${cards}</div>
        </div>
        <div class="packing">
          <div class="memo" aria-live="polite"><small>${t.unit}　/　${buyers[active][0]} · ${t.roles[active]}</small>${t.note[active]}</div>
          <div class="step"><h2><i>02</i> ${t.books}</h2><button data-clear>${t.clear} ↺</button></div>
          <div class="books">${books}</div>
          <div class="ticket" aria-live="polite">
            <span class="parcel"><span class="bundle" aria-hidden="true">${spines}</span>${t.parcel}　<b>${n}${t.count} · ${kg.toFixed(1)} kg</b></span>
            <span>${t.freight}　<b>${n?'US$'+(12+8*kg).toFixed(2):'—'}</b></span>
          </div>
          <p class="rates">${t.rates}</p>
          <h2><i>03</i> ${t.pay}</h2>
          <div class="payments">${payments}</div>
          <div aria-live="polite">${order.pay<0?'':`<div class="advice"><strong>${t.next}</strong>　${check} ${t.advice[active]} ${t.ask[order.pay]}</div>`}</div>
        </div>
      </div>`;
  }
  root.addEventListener('click',event=>{
    const button = event.target.closest('button');
    if (!button) return;
    const order = orders[active];
    const {buyer,book,pay} = button.dataset;
    if (buyer!==undefined) active = Number(buyer);
    if (book!==undefined) {
      const id = Number(book);
      if (!order.books.delete(id)) order.books.add(id);
      order.pay = -1;
    }
    if (pay!==undefined) order.pay = Number(pay);
    if (button.hasAttribute('data-clear')) orders[active] = empty();
    const focus = [...root.querySelectorAll('button')].indexOf(button);
    draw();
    root.querySelectorAll('button')[focus].focus({preventScroll:true});
    if (pay!==undefined) root.querySelector(".advice").scrollIntoView({block:"nearest"});
  });
  document.querySelector('.lang').addEventListener('click',draw);
  draw();
})();
