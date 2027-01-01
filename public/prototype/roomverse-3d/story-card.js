// A small story card at the foot of a room: a title, one line, a button to the next page and a close button. Shared by Room 01 (notes on the pot) and Room 02 (the whiteboard).
export function createStoryCard({ stage, getLang, onNext, onClose, id, key, order, pages, ui: labels, dockVar, hide = "" }) {
  const style = document.createElement("style");
  style.textContent = `#${id}{position:absolute;z-index:6;left:50%;bottom:16px;transform:translateX(-50%);box-sizing:border-box;width:min(430px,calc(100% - 24px));padding:12px 14px 10px 18px;border-radius:16px;background:#fffdf8f5;color:#24302c;box-shadow:0 8px 28px #0004;font-size:16px;line-height:1.55}
#${id}[hidden]{display:none}#${id} div{display:flex;align-items:center;justify-content:space-between;gap:8px}#${id} b{font-size:15px;color:#a92c2c}#${id} p{margin:0 4px 6px 0}
#${id} button{min-width:44px;min-height:44px;border:0;border-radius:999px;font:700 15px system-ui,"Noto Sans TC",sans-serif;cursor:pointer}#${id} [data-${key}-close]{background:transparent;color:#4b5752;font-size:20px;margin:-6px -6px -6px 0}#${id} [data-${key}-next]{display:block;margin-left:auto;padding:0 18px;background:#24302c;color:#fff}
#${id} button:focus-visible{outline:3px solid #c98a2b;outline-offset:2px}
@media (max-width:640px){#${id}{bottom:10px}.room:not(.is-immersive):has(#${id}:not([hidden])) :is(#immersiveEnter,#tvShort){visibility:hidden}}.room.is-immersive #${id}{bottom:calc(var(${dockVar},0px) + 66px)}
@media (max-height:480px){.room.is-immersive #${id}{left:auto;right:calc(12px + env(safe-area-inset-right));bottom:12px;transform:none;width:min(300px,38%)}.room.is-immersive:has(#${id}:not([hidden])) :is(.immersive-controls,.dock-toggle,#tvShort){visibility:hidden}}${hide ? `.room:has(#${id}:not([hidden])) :is(${hide}){visibility:hidden}` : ""}`;
  document.head.append(style);
  const card = document.createElement("section"); card.id = id; card.hidden = true;
  card.innerHTML = `<div><b data-${key}-title></b><button type="button" data-${key}-close>×</button></div><p data-${key}-line aria-live="polite"></p><button type="button" data-${key}-next></button>`;
  stage.append(card);
  const $ = (name) => card.querySelector(`[data-${key}-${name}]`); let mood = order[0];
  const fill = () => { const lang = getLang() === "en" ? "en" : "zh", [title, line] = pages[mood][lang], i = order.indexOf(mood), ui = labels[lang];
    card.setAttribute("aria-label", ui.label); $("title").textContent = title.includes(" · ") ? title : `${i + 1}/${order.length} · ${title}`; $("line").textContent = line;
    $("next").textContent = i === order.length - 1 ? ui.again : ui.next; $("close").setAttribute("aria-label", ui.close); };
  $("next").onclick = () => onNext(order[(order.indexOf(mood) + 1) % order.length]); $("close").onclick = onClose;
  return { open: () => !card.hidden, show(name) { mood = name; fill(); card.hidden = false; }, turn(name) { mood = name; fill(); }, hide() { card.hidden = true; }, refresh: fill };
}
