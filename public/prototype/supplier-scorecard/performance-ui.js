import { assess, reviewFlags, example, clean, followUp } from "./performance.js?v=auto";
import { gateStatus } from "./model.js?v=auto";

const key = "supplier-scorecard.performance.v1";
const ids = ["A","B","C"];
const $ = id => document.getElementById(id);

export function setupPerformance(suppliers, onChange) {
  const records = { pendingClosure: {} };
  let saved = null;
  let writable = true;
  try {
    saved = localStorage.getItem(key);
    const data = JSON.parse(saved || "{}");
    for (const id of ids) {
      if (!assess(data[id])) continue;
      records[id] = data[id];
      if (data.pendingClosure?.[id] === true) records.pendingClosure[id] = true;
    }
  } catch { writable = false; }

  const dialog = $("performance");
  function render(lang, leader) {
    const t = (zh,en) => lang === "zh" ? zh : en;
    const names = [t("交期","Delivery"),t("品質","Quality"),t("客訴","Complaints")];
    const units = [t("逾期天數","Days late"),t("不良率 %","Defects %"),t("未結客訴數","Open cases")];
    const issues = [t("最新一批不良率超過 2%","Latest defect rate above 2%"),t("連兩批遲交","Two late batches in a row"),t("仍有未結客訴","Complaints still open")];
    const keys = ["quality","late","complaints"];
    const held = ids.filter(id => reviewFlags(records, id)?.length);
    const summary = ids.filter(id => records[id]).map(id =>
      id + " · " + (reviewFlags(records, id).map(k=>issues[keys.indexOf(k)]).join(" / ") || t("未觸發警示","No alerts"))).join("　");
    $("history-open").innerHTML = `<span><small>${t("履約回顧　／　示範資料","PERFORMANCE REVIEW　/　SAMPLE DATA")}</small>
      <strong>${t("連兩批遲交，下一筆還交給它嗎？","Two late deliveries. Would you order again?")}</strong>
      ${summary ? "<span>"+summary+"</span>" : ""}</span><b>${t("看最近三批","Review 3 batches")} ↗</b>`;
    for (const el of document.querySelectorAll(".performance-summary")) {
      el.hidden = !summary;
      el.textContent = summary + (held.length ? t("。待複核的工廠暫不下單，請核對改善紀錄。"," · Hold orders for flagged suppliers pending review.") : "");
    }
    $("history-open").onclick = () => {
      let id = held[0] ?? leader ?? "A";
      const drafts = {};
      const pending = new Set(ids.filter(key => reviewFlags(records, key)?.includes("complaints")));
      dialog.innerHTML = `<header><div><small>${t("履約回顧　／　示範資料","PERFORMANCE REVIEW　/　SAMPLE DATA")}</small>
        <h2 id="performance-heading">${t("下一筆還交給這家嗎？","Would you trust them with the next order?")}</h2></div>
        <button id="history-close" type="button" aria-label="${t("關閉","Close")}">×</button></header>
        <div class="history-body"><div class="history-switch"></div>
        <div id="history-verdict" role="status"></div>
        <div class="history-grid"><section><h3>${t("最近三批，從左到右","Last three batches, oldest first")}</h3>
        <p>${t("準時填 0。新增一批會移出最早一批，未結客訴仍保留。","Enter 0 for on time. Adding a batch drops the oldest batch but keeps open complaints.")}</p>
        <div id="history-inputs"></div>
        <label id="history-closure" class="review-check" hidden>
          <input type="checkbox" id="history-resolved">
          ${t("我已核對這家工廠先前的客訴，確認全部結案。","I checked this supplier’s earlier complaints and confirmed all are closed.")}
        </label>
        <button id="history-roll">${t("新增一批","Add batch")}</button>
        <button id="history-clean">${t("試試改善後","Try improved results")}</button>
        <button id="history-reset">${t("還原範例","Reset example")}</button></section>
        <section class="history-checks"><h3>${t("下一筆先查什麼？","Before the next order")}</h3>
        <div id="history-tasks"></div>
        <p>${t("示範警示條件：最近兩批都遲交、最新一批不良率超過 2%，或任一批客訴未結案。符合一項就先暫緩。","Sample policy: pause for two consecutive late deliveries, over 2% defects on the latest batch, or any unresolved complaint.")}</p>
        </section></div>
        <footer><p>${t("覆核後只在本機保存這家最近三批及客訴待確認狀態。只影響示範選廠，不改分數、不驗證資格、不送出採購單。","Save only this supplier’s last three batches and pending complaint status in this browser. Demo decisions only. Scores and eligibility stay unchanged. No order is sent.")}</p>
        <button id="history-remove">${t("移除此廠紀錄","Remove records")}</button>
        <button id="history-apply">${t("已覆核，帶入下次選廠 →","Reviewed · Use for next selection →")}</button>
        <p id="history-error" role="alert"></p></footer></div>`;
      const inputs = $("history-inputs");
      const read = () => [0,1,2].map(batch => units.map((_,i)=>{
        const input = $("batch-"+batch+"-"+i);
        return input.validity.valid ? input.valueAsNumber : NaN;
      }));
      const resolved = $("history-resolved");
      const canConfirm = rows => pending.has(id) && rows.every(row => row[2] === 0);
      const needsClosure = rows => canConfirm(rows) && !resolved.checked;
      function update() {
        const rows = read();
        const flags = assess(rows, needsClosure(rows));
        $("history-closure").hidden = !flags || !canConfirm(rows);
        $("history-roll").disabled = !flags;
        for (const [i, row] of rows.entries()) {
          const highlight = [i > 0 && flags?.includes("late"), i === 2 && flags?.includes("quality"), row[2] > 0];
          highlight.forEach((on, j) => $("batch-"+i+"-"+j).classList.toggle("flagged", Boolean(flags && on)));
        }
        const gate = gateStatus(suppliers.find(s=>s.id === id));
        const eligible = gate.eligibility === "eligible";
        const box = $("history-verdict");
        $("history-apply").disabled = !flags || !writable;
        $("history-remove").hidden = !records[id];
        $("history-remove").disabled = !writable;
        if (!writable) $("history-error").textContent = t("無法讀取儲存區，僅供試算。","Storage unavailable. Preview only.");
        if (!flags) {
          box.textContent = t("請填齊三批紀錄。天數和件數用非負整數，不良率填 0 到 100。","Complete all batches. Use whole nonnegative counts and a defect rate from 0 to 100%.");
          $("history-tasks").replaceChildren();
          return;
        }
        const title = !eligible ? t("資格未通過，不能當主廠","Not cleared for the lead role")
          : flags.length ? t("先暫緩下單，等改善證據","Hold orders pending corrective action")
          : id === leader ? t("維持原主廠建議","Keep the current lead recommendation")
          : t("回到原評級，不自動升為主廠","Keep the original assessment");
        const reason = flags.map(k => k === "complaints" && needsClosure(rows)
          ? t("先前客訴尚未確認結案","Earlier complaints still need closure confirmation")
          : issues[keys.indexOf(k)]).join(" · ");
        box.dataset.hold = String(!eligible || !!flags.length);
        box.innerHTML = `<strong>${id} · ${title}</strong><p>${!eligible ? t("先核對資格文件，履約良好也不能補足認證。","Verify eligibility documents. Good performance cannot replace certification. ") : ""}${reason || t("三項均未觸發示範警示。","No performance alerts.")}</p>`;
        $("history-tasks").innerHTML = flags.map(k=>`<p><b>${issues[keys.indexOf(k)]}</b>${followUp([k],lang)}</p>`).join("") ||
          `<p>${eligible ? t("向工廠確認下一批的可供數量和排程。","Confirm available capacity and delivery dates.") : t("先向工廠索取有效認證與適用廠址。","Request current certificates and covered sites.")}</p>`;
      }
      function fill(rows) {
        resolved.checked = false;
        units.forEach((_,i)=>rows.forEach((r,j)=>$("batch-"+j+"-"+i).value = r[i]));
        update();
      }
      function select(next) {
        id = next;
        const buttons = dialog.querySelector(".history-switch");
        buttons.innerHTML = suppliers.map(s=>`<button data-factory="${s.id}" aria-pressed="${id===s.id}">${s.id} · ${s.type[lang]}</button>`).join("");
        inputs.innerHTML = `<div class="batch"><span></span>${[1,2,3].map(n=>`<span>${t("第 "+n+" 批","Lot "+n)}</span>`).join("")}</div>`+
          units.map((unit,i)=>`<div class="batch"><b>${names[i]}<small>${unit}</small></b>${[0,1,2].map(j=>`<input id="batch-${j}-${i}" aria-label="${t("第 "+(j+1)+" 批","Lot "+(j+1))} · ${unit}" type="number" min="0" ${i===1?'max="100" step="any" inputmode="decimal"':'step="1" inputmode="numeric"'} required>`).join("")}</div>`).join("");
        fill(drafts[id] ?? records[id] ?? example());
        buttons.onclick = e => {
          if (!e.target.dataset.factory) return;
          drafts[id] = read();
          select(e.target.dataset.factory);
          buttons.querySelector('[aria-pressed=true]').focus({preventScroll:true});
        };
      }
      function commit(remove) {
        const rows = read();
        if (!remove && !assess(rows)) return;
        if (remove && reviewFlags(records, id)?.includes("complaints") &&
            !window.confirm(t("移除這家工廠的示範紀錄會清除客訴警示，不代表結案。確定移除？","Removing this supplier’s demo records clears the alert without closing complaints. Remove records?"))) return;
        const next = {...records, pendingClosure: {...records.pendingClosure}};
        if (remove) delete next[id]; else next[id] = rows;
        if (!remove && needsClosure(rows)) next.pendingClosure[id] = true;
        else delete next.pendingClosure[id];
        try {
          if (localStorage.getItem(key) !== saved) throw Error();
          const raw = JSON.stringify(next);
          localStorage.setItem(key, raw);
          saved = raw;
        } catch {
          $("history-error").textContent = t("無法保存或另一分頁已更新。請重新載入核對。","Storage failed or another tab saved changes. Reload to check.");
          return;
        }
        records.pendingClosure = next.pendingClosure;
        if (remove) delete records[id]; else records[id] = rows;
        dialog.close();
        onChange();
        $("hero-primary").closest(".default-answer").scrollIntoView({block:"center"});
      }
      select(id);
      inputs.oninput = () => {
        resolved.checked = false;
        update();
      };
      resolved.onchange = update;
      $("history-close").onclick = ()=>dialog.close();
      $("history-roll").onclick = () => {
        const rows = read();
        if (!assess(rows)) return;
        if (rows[0][2] > 0) pending.add(id);
        fill([rows[1],rows[2],["","",""]]);
        $("batch-2-0").focus();
      };
      $("history-clean").onclick = ()=>fill(clean());
      $("history-reset").onclick = ()=>fill(example());
      $("history-apply").onclick = ()=>commit(false);
      $("history-remove").onclick = ()=>commit(true);
      dialog.showModal();
      dialog.scrollTop = 0;
    };
  }
  return { records, render };
}
