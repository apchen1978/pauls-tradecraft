"use strict";
(() => {
  const root = document.getElementById("partner");
  const $ = id => document.getElementById(id);
  const t = (zh,en) => document.documentElement.lang==="en" ? en : zh;
  const glyph = (paths) => '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>';
  const mark = glyph('<path d="M10 3Q10 12 2 13Q10 13 10 22Q11 13 19 13Q11 12 10 3ZM19 2v6m-3-3h6"/>');
  const briefcase = glyph('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V4h8v3M2 12q10 4 20 0M12 13v3"/>');
  const mail = glyph('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m2 6 10 8L22 6"/>');
  const tabs = (id,labels,selected) => '<div class="tabs" id="'+id+'">'+labels.map((label,i)=>'<button aria-pressed="'+(i===selected)+'">'+label+'</button>').join("")+'</div>';
  const onTab = (id,callback) => [...$(id).children].forEach((button,i)=>button.onclick=()=>{
    for (const b of $(id).children) b.setAttribute("aria-pressed",String(b===button));
    callback(i);
  });
  let price=false, plan=0, tone=1, mode=0, request;
  let notes="", idea="", edited={};
  const actions=()=>[t("我想先降價 5%，讓對方願意回信。","I’d offer 5% off to get a reply."),t("我想再寄一次報價，提醒對方。","I’d resend the quote as a reminder."),t("我想等到下週再聯絡。","I’d wait until next week.")];
  function insight(){
    if(price && plan===0) return [
      t("買家說超出預算，差距真的是 5% 嗎？","The buyer is over budget. Is the gap really 5%?"),
      t("價格已是線索。先核對同一規格、數量與運費口徑，再談有條件的讓步。","Price is now a signal. Compare the same specification, volume and freight basis before discussing a concession."),
      t("若首批數量能確定，哪一系列最接近你們的目標預算？","For the initial volume, which collection comes closest to your target budget?")
    ];
    if(plan===0) return [
      t("如果問題不在價格，這 5% 能換回什麼？","What would that 5% buy if price isn’t the issue?"),
      t("索取樣本和詢價代表對方願意比較。三天沒回，還看不出買家嫌貴。先查哪一款進了候選名單。","A sample request and a quote show interest in comparing options. Silence alone tells us nothing about price. Find out what made the shortlist."),
      t("三個系列裡，哪一款最接近這次專案的需求？","Which of the three collections best fits the project?")
    ];
    if(plan===1) return [
      t("重寄同一份報價，能替他解決哪個問題？","What would resending the same quote solve?"),
      price?t("對方已提到預算，重寄原價仍缺少比較基準。","They raised a budget concern. Another copy won’t establish a fair comparison."):t("收件人可能正等內部意見。先問能否提供一頁比較，讓對方容易轉交。","They may be waiting for an internal review. Offer a short comparison that’s easy to share."),
      price?t("要比較的是單價，還是包含運費的總額？","Are you comparing unit prices or the total including freight?"):t("內部評估還需要哪一項資料？","What would help your team review the quote?")
    ];
    return [
      t("等到下週，會錯過哪個決定？","Which decision could you miss by waiting?"),
      price?t("已知預算卡住，還不知道調整預算的期限。","The budget is an issue. The review deadline is still unknown."):t("尚未確認評選日期。等候前，先找出下一次選材會議的時間。","The review date is unknown. Find out when materials will be shortlisted."),
      t("下一次選材會議預計何時舉行？","When is the next materials review?")
    ];
  }
  function render(){
    $("story-link").textContent=t("原版故事 ↘","Original story ↘");
    $("to-desk").textContent=t("↑ 回到業務工作台","↑ Back to the sales desk");
    document.title=t("三天沒回","Three Days of Quiet")+" 2.0 · Paul’s Tradecraft";
    root.innerHTML=`
      <div class="panorama">
        <div class="cap">SALES PARTNER　 /　 VOL. 02</div>
        <h1>${t("三天沒回","Three Days of Quiet")} <small>2.0</small></h1>
        <div class="sub">${t("報價寄出三天了。你會先降價嗎？","Three days without a reply. Would you cut the price?")}</div>
        <div class="stamp">${t("杜拜　 /　 壁紙經銷商","Dubai　 /　 Wallcovering distributor")}</div>
      </div>
      <div class="rail"><b>${t("業務工作台","Sales desk")}</b><span>${t("預寫示範 · 成效未驗證","Prewritten demo · Outcomes unverified")}</span></div>
      <div class="work">
        <section class="casefile">
          <h2>${briefcase}${t("交易背景","Deal brief")}</h2>
          <div class="compact">${t("展會上，買家索取兩本壁紙樣本冊。週一寄出三個系列的報價，至今三天沒回。","Two sample books requested at the fair. Three collections quoted on Monday. No reply in three days.")}</div>
          <div class="timeline">
            <div><small>${t("展會當天","At the fair")}</small><strong>${t("買家索取兩本壁紙樣本冊","Buyer requested two sample books")}</strong></div>
            <div><small>${t("週一　16:40","Monday　16:40")}</small><strong>${t("已回覆三個系列的詢價","Quote sent for three collections")}</strong></div>
            <div><small>${t("週四　16:40","Thursday　16:40")}</small><strong>${t("三天未收到回覆","Three days without a reply")}</strong></div>
          </div>
          <fieldset><legend>${t("報價前，買家有提過預算嗎？","Did the buyer mention budget before the quote?")}</legend>
          ${tabs("signal",[t("沒提過","No mention"),t("曾說超出預算","Over budget")],+price)}</fieldset>
          <p class="uncertain">${t("待確認　首批數量、採購權、評選日期","Open　Order size, buying authority, review date")}</p>
        </section>
        <section class="debate">
          <h2>${mark} Challenge Me <small>${t("挑戰我的判斷","Second opinion")}</small></h2>
          ${tabs("action",[t("先降 5%","Cut 5%"),t("再催一次","Follow up"),t("再等等","Wait")],plan)}
          <div class="thought" id="thought"></div>
          <div class="challenge" aria-live="polite">
            <h3 id="counter"></h3><p id="reason"></p>
            <div class="question"><b>${t("先問這一句","Ask first")}</b><span id="ask"></span></div>
          </div>
          <div class="next"><a class="gold" href="#drafts">${t("比較英文跟進稿","Compare drafts")}　↓</a>
          <button id="consult">${t("帶入我的案例","Use my case")}　↗</button></div>
        </section>
      </div>
      <section class="sheet" id="drafts">
        <h2>${mail}${t("英文跟進稿","Follow-up studio")}<small>${t("內部試寫 · 不寄信","For review · No sending")}</small></h2>
        <p class="explain">${t("只跟進已寄出的報價。付款、價格、交期維持原條件，變更由負責人核准。","Existing quote only. Changes to payment, price or delivery require decision-maker approval.")}</p>
        ${tabs("tone",[t("溫和提醒","Gentle"),t("商務確認","Commercial"),t("重新切入","Re-engage")],tone)}
        <textarea id="letter" lang="en" rows="6" aria-label="English follow-up draft"></textarea>
        <div class="next"><button id="copy-letter" class="gold">${t("確認並複製草稿","Review & copy")}</button><button id="revert">${t("還原這版","Reset take")}</button><span id="receipt" role="status"></span></div>
      </section>
      <section class="sheet" id="lab">
        <h2>${mark}${t("帶入我的案例","Bring your own case")}</h2>
        <p class="explain">${t("用代號描述一筆報價。請移除姓名、聯絡方式、未公開報價與機密。只在本頁暫留。","Use aliases. Remove names, contact details, confidential terms and nonpublic prices. Entries last only on this page.")}</p>
        <label>${t("客戶背景與已知事實","Background and known facts")}<textarea id="notes" rows="3" maxlength="1500"></textarea></label>
        <label>${t("我的下一步","My proposed move")}<textarea id="idea" rows="2" maxlength="500"></textarea></label>
        <button id="again">${t("填入上方示範","Use the demo above")}</button>
        ${tabs("mode",[t("複製貼回","Copy & paste"),"Gemini"],mode)}
        <label>${t("核對將分享的全文","Review everything you’ll share")}<textarea id="packet" readonly rows="5"></textarea></label>
        <div id="outside">
          <button id="copy-packet" class="gold">${t("複製指令","Copy prompt")}</button>
          <p>${t("貼到你的 AI 聊天室送出，再把四行回答貼回來。","Send the prompt in your AI chat and paste the four lines here.")}</p>
          <textarea id="answer" aria-label="AI response" maxlength="3000" rows="4"></textarea>
          <button id="review">${t("檢視回覆","Review reply")}</button> <button id="sample">${t("試用預寫回覆","Try prewritten reply")}</button>
        </div>
        <div id="gemini">
          <p>${t("確認後，上方全文會傳給 Google，可能計費。我們收不到你的金鑰：它從你的瀏覽器直接送到 Google，送出後欄位就清空。試完到 Google 把這把金鑰刪掉，最放心。","Once you confirm, the text above goes to Google. Charges may apply. We never receive your key: it goes straight from your browser to Google, and the box is emptied when you send. When you are done, delete the key at Google to be safest.")}</p>
          <input aria-label="Gemini model" id="model" value="gemini-3.5-flash-lite">
          <input type="password" autocomplete="off" id="token" placeholder="Gemini API Key" aria-label="Gemini API Key">
          <button id="send-ai" class="gold">${t("確認並請 Gemini 挑戰我","Confirm & challenge with Gemini")}</button>
        </div>
        <div id="notice" role="status"></div>
        <div id="analysis"></div>
      </section>
      <p class="limits">${t("解讀僅供討論。回覆不會自動寫入草稿、變更交易條件或寄出郵件。","Consider these hypotheses only. AI output cannot update the draft, change terms or send email.")}</p>`;
    function change(fn){
      const linked=notes===demoText() && idea===actions()[plan];
      fn();
      update();
      if(linked){
        $("notes").value=demoText();
        $("idea").value=actions()[plan];
        $("notes").oninput();
      }
    }
    onTab("signal",i=>change(()=>{price=!!i}));
    onTab("action",i=>change(()=>{plan=i}));
    onTab("tone",i=>{tone=i;letter()});
    $("letter").oninput=()=>{edited[takeKey()]=$("letter").value;$("receipt").textContent=""};
    $("revert").onclick=()=>{delete edited[takeKey()];letter()};
    $("copy-letter").onclick=()=>{
      if(confirm(t("已人工核對草稿，沒有未核准的承諾？","Have you checked the draft for unapproved commitments?")))copy("letter","receipt");
    };
    $("consult").onclick=()=>{
      if(!notes&&!idea)$("again").click();
      $("lab").scrollIntoView();$("notes").focus({preventScroll:true});
    };
    update();
    connect();
  }
  function update(){
    $("thought").textContent="“"+actions()[plan]+"”";
    const result=insight();
    ["counter","reason","ask"].forEach((id,i)=>$(id).textContent=result[i]);
    letter();
  }
  const takeKey=()=>[price,plan,tone].join("-");
  function letter(){
    const question=plan===2?"When is your next materials review?":price?
      (plan===1?"Are you comparing unit prices or delivered costs?":"Which collection is closest to your target budget for the initial volume?"):
      (plan===1?"What would help your team review the quote?":"Which of the three collections is closest to your project needs?");
    const opening=["I hope your week is going well. I wanted to check whether Monday’s quote reached you.",
      "I’m following up on Monday’s quote for the three wallpaper collections.",
      "Would a one-page comparison of the three wallpaper collections help your team narrow the choice?"][tone];
    $("letter").value=edited[takeKey()]??("Hello,\n\n"+opening+"\n"+question+"\n\nBest regards,");
    $("receipt").textContent="";
  }
  async function copy(id,status){
    const area=$(id);
    try{await navigator.clipboard.writeText(area.value);$(status).textContent=t("已複製","Copied")}
    catch{area.select();$(status).textContent=t("已選取，請手動複製。","Selected. Copy manually.")}
  }
  function demoText(){
    return t("杜拜經銷商在展會索取兩本壁紙樣本冊，詢問三系列價格。週一報價，三天未回。","A Dubai distributor requested two wallpaper books and prices for three collections. No reply three days after Monday’s quote. ")+
      (price?t("報價前曾說超出預算。","They previously raised a budget concern."):t("未提過預算。","No budget discussion."));
  }
  const labels=()=>t(["已知線索","反方觀點","待查證","下一問"],["Signal","Counterpoint","Unknown","Question"]);
  const sample=()=>[t("索取兩本樣本冊","Requested two sample books"),insight()[0],
    price?t("預算缺口、比較基準、評選日期","Budget gap, basis for comparison, review date"):t("是否進入候選名單、數量與採購權","Shortlist, volume and buying authority"),insight()[2]];
  function connect(){
    const note=$("notes"), move=$("idea"), key=$("token");
    note.value=notes; move.value=idea;
    function refresh(){
      request?.abort();request=null;
      $("send-ai").disabled=false;
      key.value="";
      notes=note.value; idea=move.value;
      $("answer").value="";
      $("analysis").replaceChildren();
      $("notice").textContent="";
      $("gemini").hidden=!mode;$("outside").hidden=!!mode;
      const text=notes+"\n"+idea;
      const sensitive=/@|(?:\d[\s()+.-]*){8}|(?:sk-|AIza)[\w-]{10,}|https?:\/\/|(?:USD|NT\$|\$|€|￥|AED)\s*\d/i.test(text);
      const valid=notes.trim() && idea.trim() && !sensitive;
      $("packet").value=valid?[
        t("擔任國際業務同事，挑戰我的判斷。只依資料，不臆測買家意願，不寫信、不承諾優惠或交付。","Challenge my sales decision. Use only the supplied facts. Do not infer intent, write mail or authorize any terms."),
        t("以繁體中文只回四行，每行不超過 160 字，依下列格式，缺資料寫待查：","Return exactly four lines in English, max 160 characters per line. Use Unknown if missing. Format:"),
        ...labels().map(l=>l+" | ..."), t("背景","Background")+" · "+notes,t("我的打算","Plan")+" · "+idea
      ].join("\n"):"";
      $("packet").placeholder=sensitive?t("請先刪除可能的聯絡資料、網址、金鑰或金額。","Remove potential contact details, links, keys or prices."):t("填入背景和下一步，或試用上方示範。","Fill both fields or use the demo.");
      for(const id of ["copy-packet","send-ai","review"]) $(id).disabled=!valid;
    }
    $("again").onclick=()=>{
      if((note.value||move.value)&&!confirm(t("用示範取代目前的背景與打算？","Replace these inputs with the demo?"))) return;
      note.value=demoText();move.value=actions()[plan];refresh();
    };
    note.oninput=move.oninput=refresh;
    onTab("mode",i=>{mode=i;refresh()});
    $("copy-packet").onclick=()=>copy("packet","notice");
    function display(text,source){
      const box=$("analysis");
      box.replaceChildren();
      const rows=text.trim().split(/\r?\n/);
      const values=labels().map((l,i)=>{
        const [label,...rest]=(rows[i]||"").split(/[|｜]/);
        return label.trim()===l && rest.length===1 && rest[0].trim().length<=160 && rest[0].trim();
      });
      if(rows.length!==4||values.some(v=>!v)){
        const bad=values.findIndex(v=>!v);
        $("notice").textContent=t("格式待修正，請核對第 "+(bad<0?5:bad+1)+" 行。","Check line "+(bad<0?5:bad+1)+". ");
        const fix=document.createElement("textarea");
        fix.readOnly=true;fix.id="repair";fix.rows=5;
        fix.value=t("請將上一則回答重排成四行，每行最多 160 字。例：已知線索 | 已收到詢價。請依序用以下欄名：","Reformat the previous answer as four lines, max 160 characters each. Example: Signal | Quote requested. Use these labels in order:")+"\n"+labels().map(l=>l+" | …").join("\n");
        const btn=document.createElement("button");btn.textContent=t("複製修正指令","Copy correction");btn.onclick=()=>copy("repair","notice");
        box.append(fix,btn);return;
      }
      $("notice").textContent=source+t(" · 請核對原始往來，再由人決定下一步。"," · Verify against correspondence before acting.");
      values.forEach((v,i)=>{
        const p=document.createElement("p"),b=document.createElement("b");
        b.textContent=labels()[i]+"　";p.append(b,v);box.append(p);
      });
    }
    $("answer").oninput=()=>{$("analysis").replaceChildren();$("notice").textContent=""};
    $("review").onclick=()=>display($("answer").value,t("手動貼回","Pasted text"));
    $("sample").onclick=()=>{
      if((notes||idea||$("answer").value)&&!confirm(t("載入杜拜示範並取代目前的內容？","Load the Dubai demo and replace the current inputs?")))return;
      note.value=demoText();move.value=actions()[plan];refresh();
      $("answer").value=labels().map((l,i)=>l+" | "+sample()[i]).join("\n");
      display($("answer").value,t("預寫示範","Prewritten example"));
    };
    $("send-ai").onclick=async()=>{
      const model=$("model").value.trim(),secret=key.value.trim();
      if(!secret||!/^gemini-[a-z0-9.-]+$/i.test(model)){$("notice").textContent=t("請填入模型代號與金鑰。","Check model ID and key.");return}
      key.value="";
      const active=request=new AbortController();
      const timer=setTimeout(()=>active.abort(),30000);
      $("send-ai").disabled=true;$("analysis").replaceChildren();
      $("notice").textContent=t("正在等候回覆…","Waiting for a reply…");
      try{
        const res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent",{
          method:"POST",signal:active.signal,redirect:"error",credentials:"omit",referrerPolicy:"no-referrer",
          headers:{"Content-Type":"application/json","x-goog-api-key":secret},
          body:JSON.stringify({contents:[{parts:[{text:$("packet").value}]}]})
        });
        if(!res.ok)throw Error();
        const data=await res.json();
        if(active===request)display(data.candidates[0].content.parts.filter(p=>!p.thought).map(p=>p.text).join(""),"Gemini");
      }catch{
        if(active===request)$("notice").textContent=t("未取得回覆，請檢查額度與金鑰，或改用手動貼回。","Check your quota and key or use manual paste.");
      }finally{
        clearTimeout(timer);
        if(active===request){request=null;$("send-ai").disabled=false}
      }
    };
    refresh();
  }
  document.querySelectorAll(".lang button").forEach(b=>b.addEventListener("click",render));
  window.addEventListener("pagehide",()=>{request?.abort();$("token").value=""});
  render();
})();
