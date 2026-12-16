(() => {
  const copy = {
    zh: {
      title: '市場開發交接單', demo: '示範資料 · 成效未驗證', article: '閱讀原始範例 ↓',
      steps: ['排順序', '核對線索', '交接單'],
      questions: ['第一通電話，你打給誰？', '新消息來了，你會改順序嗎？', '你的市場開發交接單'],
      brief: '產品 X 已穩定出貨給老客戶。現在要開拓新市場，請依聯絡先後點選三位買家。',
      names: ['進口商', '設計顧問', '零售商'],
      clues: ['現有產品多在高價帶，中價位看似有空缺。','參與專案選材，能影響規格怎麼訂。','剛宣布增設門市，可能需要新供應商。'],
      notes: ['看見需求，也要問誰能拍板。','開新店，誰來下單？','先把未知的事問清楚。'],
      rank: '排第', next: '拆開補充情報', undo: '撤回上一步', review: '整理交接單', back:'返回調整', reset:'重新排序',
      update: '情境更新', news:'零售商確實在展店，但採購由海外總部統一決定。',
      hint: '展店消息能證明擴張，採購需求仍待確認。用箭頭調整順序，也可以維持原判斷。',
      up: '往前', down:'往後', why:'線索', log:'首通電話紀錄', fields:['對方確認的事','下一步與日期'], unknown:'待確認', ask:'下一步',
      retailUnknown:'總部何時評估新供應商？', retailAction:'請門市引介總部的選品窗口。',
      actions:['確認中價位是否仍開放新供應商。','先問誰訂規格、誰負責下單。'],
      original:'原先', first:'先聯絡', output:'列印或另存 PDF', end:'順序由你決定。這份練習不代表實際採購意向。',
      scope:'產品 X 有既有客戶的出貨紀錄，尚無新市場出貨紀錄或第三方認證。',
      pick:'選擇', notice:'補充情報是本次練習情境。下方保留原始範例。'
    },
    en: {
      title:'The Handback Sheet', demo:'Demo data · Outcomes unverified', article:'Read the original example ↓',
      steps:['Rank','Review','Handback'],
      questions:['Who gets your first call?', 'Would you change the order?', 'Your handback sheet'],
      brief:'Product X ships regularly to repeat customers. Pick all three buyers in the order you would approach them in a new market.',
      names:['Importer','Design consultant','Retailer'],
      clues:['The premium range looks strong. The middle looks open.','Helps specify materials for upcoming projects.','New stores have been announced. Will they need suppliers?'],
      notes:['Check the buying authority.','New stores. Who orders?','Ask what you still need to know.'],
      rank:'Rank',next:'Open the update',undo:'Undo last pick',review:'Prepare handback',back:'Adjust order',reset:'Start over',
      update:'Scenario update',news:'The retailer is expanding, but overseas headquarters makes all buying decisions.',
      hint:'Expansion is confirmed. Demand is still uncertain. Use the arrows to reorder, or keep your first choice.',
      up:'Move up',down:'Move down',why:'signal', log:'First call notes', fields:['What the buyer confirmed','Next step and date'],unknown:'Open question',ask:'Next step',
      retailUnknown:'When will HQ review new suppliers?',retailAction:'Ask the store for an introduction to the buying team at HQ.',
      actions:['Check whether the mid-price range is open to new suppliers.','Ask who sets specifications and who places orders.'],
      original:'Initial order',first:'Contact first',output:'Print or save PDF',end:'You set this order. No purchasing intent has been verified.',
      scope:'Product X has a shipping history with existing customers. No shipments to this new market or third-party certification yet.',
      pick:'Select',notice:'The update applies to this exercise only. The original example follows.'
    }
  };
  const root = document.getElementById('folder');
  let stage = 0, initial = [], order = [], t, buyers;
  const art = id => `<span class="vignette" style="background-position:${id*50}% center" aria-hidden="true"></span>`;
  const number = i => String(i+1).padStart(2,'0');
  const action = (id, label, disabled=false) =>
    `<button type="button" data-action="${id}" ${disabled?'disabled':''}>${label}</button>`;

  function choose() {
    return `<p class="context">${t.brief}</p>
      <div class="prospects">${t.names.map((name,id)=>{
        const pos = initial.indexOf(id);
        return `<button class="prospect" data-choice="${id}" aria-pressed="${pos>=0}">
          ${art(id)}<span><b>${name}</b><span class="clue">${t.clues[id]}</span></span>
          <span class="ink-number" aria-label="${pos>=0?t.rank+' '+(pos+1):t.pick}">${pos>=0?pos+1:'+'}</span>
        </button>`;
      }).join('')}</div>
      <div class="actions">${action('undo','↶ '+t.undo,!initial.length)}
        ${action('open',t.next+' →',initial.length<3)}</div>`;
  }

  function moveButton(id, index, direction) {
    const up = direction<0;
    return `<button data-move="${direction}" data-id="${id}" aria-label="${t.names[id]} · ${up?t.up:t.down}"
      ${index+direction<0||index+direction>=order.length?'disabled':''}>${up?'↑':'↓'}</button>`;
  }

  function evidence() {
    const final = stage===2;
    const rows = order.map((id,i)=>{
      const buyer = buyers[id];
      const question = id===2?t.retailUnknown:buyer.unk;
      return `<li><em>${number(i)}</em>${art(id)}
        <div class="fact"><b>${t.names[id]}</b><small>${buyer.ev}${t===copy.zh?"":" "}${t.why}</small>
        <p>${buyer.why}</p><p><strong>${t.unknown}</strong>　${question}</p>
        ${final?`<p class="follow"><strong>${t.ask}</strong>　${id===2?t.retailAction:t.actions[id]}</p>`:''}</div>
        ${final?'':`<div class="moves">${moveButton(id,i,-1)}${moveButton(id,i,1)}</div>`}</li>`;
    }).join('');
    return `${final?`<p class="context">${t.scope}</p>`:''}
      <div class="dispatch"><b>${t.update}</b> ${t.news}</div>
      ${final?`<p class="sequence">${t.original}　${initial.map(id=>t.names[id]).join(' → ')}</p>`:`<p class="context">${t.hint}</p>`}
      <ol class="records">${rows}</ol>
      ${final?`<p class="conclusion">${t.first} · ${t.names[order[0]]}</p><p class="fine">${t.end}</p>
        <div class="call-log"><strong>${t.log}</strong>${t.fields.map(label=>`<p>${label}</p>`).join("")}</div>`:''}
      <div class="actions">${final?action('back','← '+t.back)+action('print',t.output):action('reset','↶ '+t.reset)+action('finish',t.review+' →')}</div>
      ${final?action('reset',t.reset):''}`;
  }

  function draw() {
    root.dataset.stage = stage;
    root.innerHTML = `
      <div class="case">
        <aside class="cover">
          <div class="foil"><span>PAUL’S TRADECRAFT</span><p>${t.title}</p><small>MARKET DEVELOPMENT　/　X</small></div>
          <div class="memo"><span>FIELD NOTES　 /　0${stage+1}</span>
            <img src="./ink.svg" width="202" height="44" alt="Who signs off?">
            <p>${t.notes[stage]}</p></div>
        </aside>
        <div class="binding"><div class="leaf">
          <div class="print-head">PAUL’S TRADECRAFT　 /　 PRODUCT X　 ·　 ${t.demo}</div>
          <div class="index">${t.steps.map((name,i)=>`<span ${stage===i?'aria-current="step"':''}>${number(i)}　${name}</span>`).join('')}</div>
          <h1 tabindex="-1">${t.questions[stage]}</h1>
          ${stage===0?choose():evidence()}
          <div class="sr" role="status"></div>
        </div></div>
      </div>
      <div class="footnote"><span>${t.demo}　 ${stage?t.notice:''}</span><a href="#example">${t.article}</a></div>`;
  }
  root.addEventListener('click', e=>{
    const button = e.target.closest('button');
    if(!button) return;
    const {choice, action, move, id} = button.dataset;
    if(action==='print') return window.print();
    let focus = 'h1';
    if(choice!==undefined){
      const key = Number(choice);
      if(initial.includes(key)) initial = initial.filter(item=>item!==key);
      else initial.push(key);
      focus = `[data-choice="${key}"]`;
    }
    if(action==='undo'){
      const key = initial.pop();
      focus = `[data-choice="${key}"]`;
    }
    if(action==='open'){ order = [...initial]; stage = 1; }
    if(action==='reset'){ initial = []; order = []; stage = 0; }
    if(action==='finish') stage = 2;
    if(action==='back') stage = 1;
    if(move){
      const from = order.indexOf(Number(id)), to = from+Number(move);
      [order[from], order[to]] = [order[to], order[from]];
      focus = `[data-id="${id}"][data-move="${to===0?1:to===2?-1:move}"]`;
    }
    draw();
    const target = root.querySelector(focus);
    target.focus({preventScroll:true});
    if(focus==='h1') root.scrollIntoView({block:'start'});
    else if(move) target.scrollIntoView({block:'nearest'});
    root.querySelector('.sr').textContent = (stage?order:initial).map(id=>t.names[id]).join(' → ');
  });
  window.renderHandback = (article,lang)=>{
    t = copy[lang];
    buyers = article.buyers;
    draw();
  };
})();
