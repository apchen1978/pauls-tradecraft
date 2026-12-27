import { incidents, selectedChecks, deliveryGate } from './delivery.js?v=auto';

export function deliveryReview(host, startOrder) {
  let key, raw, available, draft, completed, checks, locale;
  const t = (cn, en) => locale === 'zh' ? cn : en;
  const text = pair => t(...pair);
  const get = selector => host.querySelector(selector);

  function load(scope) {
    key = scope;
    available = true;
    completed = [];
    try {
      raw = localStorage.getItem(key);
      const ids = JSON.parse(raw ?? '[]');
      if (!Array.isArray(ids)) throw Error();
      checks = selectedChecks(ids);
    } catch {
      checks = [];
      available = false;
    }
    draft = new Set(checks.length ? checks.map(item => item.id) : ['missing']);
  }

  function save(clear) {
    const next = clear ? [] : selectedChecks([...draft]);
    const value = next.length ? JSON.stringify(next.map(item => item.id)) : null;
    try {
      if (!available || localStorage.getItem(key) !== raw) throw Error();
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    } catch {
      get('[role=status]').textContent = t('儲存失敗或其他分頁已更新，請重新載入核對。', 'Storage failed or another tab updated this checklist. Reload to review.');
      return;
    }
    raw = value;
    checks = next;
    if (clear) draft.clear();
    completed = [];
    get('details').open = false;
    startOrder();
  }

  function preview() {
    const tasks = selectedChecks([...draft]);
    host.querySelectorAll('[data-incident]').forEach(button => {
      button.setAttribute('aria-pressed', String(draft.has(button.dataset.incident)));
    });
    get('[data-preview]').innerHTML = tasks.map(item => `
      <li><div><strong>${text(item.title)}</strong><p>${text(item.response)}</p></div>
      <div><strong>${text(item.owner)} · ${text(item.when)}</strong><p>${text(item.check)}</p></div></li>`).join('');
    const action = get('[data-apply]');
    action.disabled = !available || !tasks.length;
    action.textContent = t(`已覆核，下一筆加查 ${tasks.length} 項 →`,
      `Reviewed · Add ${tasks.length} ${tasks.length === 1 ? 'check' : 'checks'} to next order →`);
    get('[role=status]').textContent = !available ? t('儲存區無法讀取，僅供試看。','Storage unavailable. Preview only.')
      : !tasks.length ? t('請選擇上次遇到的狀況。','Select an issue to review.') : '';
  }

  function render(product, channel, lang) {
    locale = lang;
    const scope = 'commercial-pack.delivery.v1/' + product.id + '/' + channel.id;
    const same = key === scope;
    const open = same && get('details')?.open;
    if (!same) load(scope);
    const count = checks.length - completed.length;
    host.innerHTML = `<details ${open ? 'open' : ''}>
      <summary><span><small>${t('交付回顧 · 示範資料','Delivery review · Sample data')}</small>
      <strong>${t('上次卡在哪裡？下一筆先查什麼？','What held up the last order?')}</strong></span>
      <b>${checks.length ? t(`待補查 ${count} 項`,`Extra checks left · ${count}`) : t('試做交付清單','Build a checklist')}</b></summary>
      <div class="delivery-body">
        <p data-scope></p>
        <div class="delivery-picks">${incidents.map(item=>`<button type="button" data-incident="${item.id}">${text(item.label)}</button>`).join('')}</div>
        <ol data-preview aria-live="polite"></ol>
        <p>${t('可複選。覆核後，這個瀏覽器會記住同產品、同通路的最新清單。開始下一筆會清空本次勾選，所有項目都要重新確認。',
          'Select all that apply. This browser keeps the latest checklist for this product and channel. Starting a new order clears all checkmarks for fresh review.')}</p>
        <div class="delivery-actions"><button type="button" data-apply></button>
          ${checks.length ? `<button type="button" data-clear>${t('移除提醒，重開基本清單','Remove reminders and start fresh')}</button>` : ''}
        </div><p role="status"></p>
      </div></details>`;
    get('[data-scope]').textContent = product.name[lang === 'zh' ? 1 : 0] + ' · ' + channel.name[lang === 'zh' ? 1 : 0];
    preview();
  }

  host.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const id = button.dataset.incident;
    if (id) {
      if (draft.has(id)) draft.delete(id);
      else draft.add(id);
      preview();
    } else if (button.hasAttribute('data-apply')) save(false);
    else if (button.hasAttribute('data-clear')) save(true);
  });

  function list(print = false) {
    if (!checks.length) return '';
    const title = t('上次交付留下的補查項目','Checks from the last order');
    const items = checks.map(item => {
      const done = completed.includes(item.id);
      const task = text(item.owner) + ' · ' + text(item.when) + ' — ' + text(item.check);
      if (print) return `<li>[${done?'X':' '}] ${task}</li>`;
      return `<label class="cp-gate-item ${done?'is-done':''}"><input type="checkbox" data-delivery="${item.id}" ${done?'checked':''}><span>${task}</span></label>`;
    }).join('');
    return print ? `<strong>${title}</strong><ul class="pr-list">${items}</ul>`
      : `<h3 class="delivery-title">${title}</h3><div class="cp-gate-list">${items}</div>`;
  }

  return { render, list, gate: base => deliveryGate(base, checks, completed, locale),
    reset() { completed = []; },
    mark(id, done) {
      completed = completed.filter(value => value !== id);
      if (done && checks.some(item => item.id === id)) completed.push(id);
    }
  };
}
