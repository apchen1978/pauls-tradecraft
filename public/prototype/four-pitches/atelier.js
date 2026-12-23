"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const drafts = new Map();
  let own, active=false, format=0, style=0, model=0, persona=0, request;
  let lang, aud, copy, user, facts, title;
  const t=(zh,en)=>lang==="zh"?zh:en;
  const selected=(names,index)=>names.map((n,i)=>'<option value="'+i+'"'+(i===index?" selected":"")+'>'+n+'</option>').join("");
  const heading=(id,value)=>$(id).textContent=value;
  function modes(){
    return t(["展場提案","品牌故事","網站文案","簡報大綱"],["Sales pitch","Brand story","Web copy","Slide outline"]);
  }
  const personas=()=>t(["價格敏感","謹慎採購","品質優先","重視品牌","強勢談判"],["Price sensitive","Cautious","Quality first","Brand focused","Hard negotiator"]);
  const styles=()=>t(["自然","精簡","顧問式"],["Conversational","Concise","Consultative"]);
  const worries=()=>t(["庫存與補貨","質感與光線","採光與日常保養","交期與文件"],["Stock & replenishment","Texture & light","Light & care","Delivery & paperwork"]);
  function key(){return [lang,aud,format,style,active?own.version:0].join("/")}
  function preset(){
    const open=t(["先選色，再決定第一批要壓多少庫存。","同一片布，在朝東的窗前會是什麼顏色？","你想留下多少午後的陽光？","在排進場日期前，先把批次和文件對齊。"],
      ["Choose your colours before you commit to stock.","How will the fabric look in an east-facing room?","How much afternoon light would you keep?","Check lots and paperwork before scheduling installation."])[aud];
    const intro=t(["新一季的櫥窗，從桌上一排色票開始。","早晨的光穿過布面，到了傍晚，房間換了一種表情。","窗簾拉起一半，午後還留在沙發上。","一張色票從設計桌傳到工地，每次交接都要有依據。"],
      ["A new season’s window display starts with a row of swatches.","Morning light filters through the weave. By dusk the room feels different.","Draw the curtains halfway and keep the afternoon on the sofa.","A swatch travels from studio to site. Every handoff needs a record."])[aud];
    const ask=t(["先寄一套色票讓你比對現有陳列，好嗎？","要不要先拿色票到現場試光？","你想先比較透光款還是加襯款？","可以先核對案場需要的文件清單嗎？"],
      ["Shall we start with swatches for your display?","Would you like swatches to try on site?","Would you start with sheer or lined?","Can we check the required document list first?"])[aud];
    const start=active?title+" · "+worries()[aud]:open;
    const end=active?t("關於","Could we review ")+worries()[aud]+t("，您還需要哪些資料？"," together?"):ask;
    const points=(active?facts.map((_,i)=>i):user.uses).slice(0,style===1?1:3).map(i=>facts[i][1]);
    const body=points.join(t("。","; "))+t("。",".");
    const lead=style===2?t("先談您最在意的","Let’s start with ")+worries()[aud]+t("。",". "):"";
    return [
      [lead+start,body,end],
      [lead+(active?start:intro),body,end],
      [title,lead+start,...points.map(p=>"• "+p),end],
      ["01   "+lead+start,"02   "+body,"03   "+end]
    ][format].join("\n\n");
  }
  function guard(value){
    const s=value.normalize("NFKC").trim();
    if(!s)return t("請先寫一句提案。","Write a pitch first.");
    // Only allow numerical claims embedded in an unchanged fact.
    let rest=s;
    for(const literal of [title,...facts.map(f=>f[1])].sort((a,b)=>b.length-a.length)){
      rest=rest.replaceAll(literal.normalize("NFKC")," ");
    }
    if(format===3)rest=rest.replace(/^0[123]   /gm,"");
    if(/\d|[一二三四五六七八九十百千萬兩]+\s*(天|公尺|米|週|折|元|%|年|個月)|\b(ten|twenty|thirty|fifty|hundred|thousand)\b/i.test(rest)){
      const days=rest.match(/(\d+)\s*[- ]?(?:天|days?\b)/i)?.[1];
      const lead=!active && copy.facts[4][1].match(/(\d+)\s*[- ]?(?:天|days?\b)/i)?.[1];
      if(days && lead && days!==lead)return t("手稿寫了 "+days+" 天，資料表交期是 "+lead+" 天。請先核對。","The draft says "+days+" days. Check against the "+lead+"-day lead time.");
      return t("數字或條件與資料表原文不符。請直接引用完整條目。","Use the complete fact line for numbers and terms.");
    }
    if(/保證|保固|零色差|認證|證書|阻燃|防火|暢銷|好賣|最便宜|必達|免費|折扣|\b(ISO|CE|certifi\w*|guarantee\w*|best[- ]?seller\w*|fire[- ]?proof|flame[- ]?retardant|warrant\w*|free|discount\w*)\b/i.test(rest)){
      return t("有未核對的保證、認證或銷售主張。請刪除或另行查證。","Remove unsupported assurances, certificates or sales claims.");
    }
    return "";
  }
  function audit(){
    const warning=guard($("draft").value);
    $("check").classList.toggle("blocked",!!warning);
    heading("check",warning||t("已比對數字與敏感承諾，仍需人工核稿。","Number and claim screen complete. Human review required."));
    $("export").disabled=!!warning;
    return !warning;
  }
  function render(){
    request?.abort();
    title=active?own.name:t("Haze 亞麻窗簾","Haze Linen Curtain");
    facts=active?own.items:copy.facts;
    user=copy.auds[aud];
    heading("eyebrow","PAUL’S TRADECRAFT");
    heading("tag","THE MARKETING ATELIER     /     02");
    $("h1").innerHTML="Four <em>Pitches</em> <small>2.0</small>";
    heading("lede",t("同一款產品，","One product. "));
    const next=document.createElement("span");
    next.textContent=t("四場不同的生意。","Four conversations.");
    $("lede").append(next);
    heading("who-h",t("今天，你要說服誰？","Who are you pitching to?"));
    heading("who-intro",t("預寫示範 · AI 示意圖 · 成效未驗證","Prepared demo · AI imagery · Outcomes unverified"));
    heading("reference-h",t("對照原稿  /  Haze 亞麻窗簾","Reference pitch  /  Haze linen curtains"));
    heading("sheet-h",title);
    heading("sheet-sub",active?t("自填資料 · 未獨立查證","Your input · Unverified"):t("產品資料　/　鎖定原文","Product facts　/　Locked"));
    $("facts").replaceChildren();
    facts.forEach(([label,text],i)=>{
      const li=document.createElement("li"), b=document.createElement("b");
      li.className="fact";li.dataset.used=String(active||user.uses.includes(i));
      b.textContent=label;
      li.append(b,text);
      if(!active&&i===1){const palette=document.createElement("span");palette.className="palette";li.append(palette)}
      $("facts").append(li);
    });
    $("product").textContent=t("換成我的產品","Use my product")+" ↗";
    $("product").onclick=product;
    $("tabs").querySelectorAll("button").forEach((b,i)=>{
      b.innerHTML='<i class="portrait p'+i+'"></i><span>'+copy.auds[i].name+'<small>'+worries()[i]+'</small></span>';
    });
    $("editor").innerHTML=`
      <div class="caption">PITCH STUDIO</div>
      <div class="head"><h3>${t("提案手稿","Pitch draft")}</h3><select id="voice" aria-label="${t("語氣及長度","Tone and length")}">${selected(styles(),style)}</select></div>
      <div class="formats">${modes().map((n,i)=>'<button aria-pressed="'+(format===i)+'">'+n+'</button>').join("")}</div>
      <textarea id="draft" maxlength="1800" aria-label="${t("編輯提案","Edit pitch")}"></textarea>
      <div id="check" role="status"></div>
      <div class="tools"><button id="sell" class="green">${t("向買家提案","Pitch to buyer")}　→</button><button id="reset">${t("原稿","Reset")}</button><button id="export">${t("匯出","Export")}</button></div>`;
    $("draft").value=drafts.get(key())??preset();
    $("draft").oninput=()=>{drafts.set(key(),$("draft").value);audit();buyer(false);clearAI()};
    $("voice").onchange=e=>{style=+e.target.value;render()};
    document.querySelectorAll(".formats button").forEach((b,i)=>b.onclick=()=>{format=i;render()});
    $("sell").onclick=()=>{if(audit()){buyer(true);$("buyer").scrollIntoView({block:"nearest"})}};
    $("reset").onclick=()=>{drafts.delete(key());render()};
    $("export").onclick=()=>{
      if(!audit()||!confirm(t("已核對提案與產品資料，確認匯出內部稿？","Reviewed against the product sheet? Export an internal draft?")))return;
      const link=document.createElement("a");
      link.download="Four-Pitches.txt";
      link.href=URL.createObjectURL(new Blob(["\uFEFF",title+" / "+user.name+" / "+modes()[format]+"\n\n",$("draft").value,"\n\n",facts.map(f=>f.join(" · ")).join("\n")],{type:"text/plain;charset=utf-8"}));
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
    };
    audit();buyer(false);external();
  }
  function product(){
    const dialog=document.createElement("dialog");
    dialog.innerHTML=`<form><h2>${t("我的產品","My product")}</h2>
      <p>${t("僅用非機密資料，圖片與下方對照原稿保留窗簾示範。","Use non-confidential facts only. The cover and reference remain the curtain example.")}</p>
      <label>${t("產品代號","Product alias")}<input id="alias" required maxlength="60"></label>
      <label>${t("已確認事實 · 每行一條，最多六條","Verified facts · One per line, up to six")}<textarea id="own" required rows="6" maxlength="800"></textarea></label>
      <div role="status"></div><div class="tools"><button class="green">${t("確認並鎖定","Lock facts")}</button><button type="button" id="haze">Haze</button><button type="button" id="cancel">${t("取消","Cancel")}</button></div></form>`;
    document.body.append(dialog);
    $("alias").value=own?.name||"";
    $("own").value=own?.items.map(f=>f[1]).join("\n")||"";
    dialog.onclose=()=>dialog.remove();
    $("cancel").onclick=()=>dialog.close();
    $("haze").onclick=()=>{active=false;dialog.close();render()};
    dialog.querySelector("form").onsubmit=e=>{
      e.preventDefault();
      const name=$("alias").value.trim(),rows=$("own").value.split("\n").map(l=>l.trim()).filter(Boolean);
      if(!name||!rows.length||rows.length>6||rows.some(l=>l.length<3))return dialog.querySelector('[role=status]').textContent=t("請填代號及一至六條完整事實。","Enter an alias and one to six complete facts.");
      if(name!==own?.name||rows.join("\n")!==own.items.map(f=>f[1]).join("\n")){
        own={name,items:rows.map((v,i)=>["F"+(i+1),v]),version:(own?.version||0)+1};
      }
      active=true;dialog.close();render();
    };
    dialog.showModal();
  }
  function buyer(replied){
    const angles=t(["哪個條件會影響我的成本？","我能先看哪份資料，再決定要不要試？","你拿什麼讓我核對品質？","我要怎麼向客人說明差異？","這些條件，哪些已經確定？"],
      ["What affects my cost?","What can I check before a trial?","What supports the quality claim?","How do I explain the difference?","Which terms are confirmed?"]);
    const opening=t(["每色要訂 200 公尺。我要怎麼試水溫，又不把資金壓在庫存裡？","樣本間的光和現場不同，我怎麼知道選對顏色了？","我想留下日光，又怕晚上太亮。該怎麼選？","分兩批進場，怎麼核對前後的顏色？"],
      ["At 200 m per colour, how can I test demand without tying up cash in stock?","How can I judge the colour in my client’s light?","I want daylight but darker evenings. Which option should I try?","How do we compare colours across two deliveries?"]);
    const follow=t(["如果只先看兩款色票，你會怎麼挑？理由呢？","能把輕薄和加襯款帶到同一扇窗前比較嗎？","選好了以後，日常清洗要注意什麼？","批號可以核對，但誰會在出貨前確認色差？"],
      ["Which two swatches would you show me first, and why?","Could we compare both weights at the same window?","How would I clean it once it’s hanging?","Who checks for shade differences before dispatch?"]);
    const factIndex=active?0:user.uses[0];
    const proof=facts[factIndex][1];
    const used=$("draft").value.includes(proof);
    let line=!replied && persona===0&&!active?opening[aud]:
      (replied && used && persona===0 && !active?follow[aud]:angles[persona]);
    if(replied && (persona!==0 || active)){
      line=t(["我先算第一批投入。還有哪些費用沒列進去？","正式採用前，我能用什麼方法做小規模驗證？","如果驗收不符預期，雙方要以什麼為準？","這個差異，顧客自己能怎麼感受到？","哪一項能寫進條件，哪一項還要核准？"],
        ["What other costs should I include in the first order?","How can we test this on a small scale?","What acceptance criteria would we agree on?","How would a customer experience that difference?","What can go in writing and what needs approval?"])[persona];
    }
    if(!active && replied && persona===0 && aud===0){
      const text=$("draft").value;
      if(!used)line=t("第一批每色最少要進多少？我得先算庫存。","What is the minimum per colour? I need to work out my stock exposure.");
      else if(!/色票|色卡|試陳列|樣品|swatch|sample|trial display/i.test(text))
        line=t("如果不先進貨，我能拿什麼測試客人的反應？","What could I show customers to test demand before buying stock?");
      else if(/試陳列|試擺|記錄|trial display|track demand/i.test(text))
        line=t("試陳列結束後，我們要看哪一項結果才決定下單？","Which result from the trial display would justify an order?");
    }
    $("buyer").innerHTML=`
      <div class="caption">SELL IT BACK TO ME</div>
      <div class="person"><i class="portrait p${aud}"></i><div><h3>${user.name}</h3><small>${t("模擬買家","Simulated buyer")}</small></div></div>
      <select aria-label="${t("買家個性","Buyer personality")}" id="persona">${selected(personas(),persona)}</select>
      <div aria-live="polite"><blockquote></blockquote><p id="feedback"></p></div>
      <button id="revise">${t("修改提案再試","Revise pitch")} ↗</button>
      <a href="#model">${t("請外部 AI 扮演買家","Bring in an AI buyer")} ↓</a>`;
    $("persona").onchange=e=>{persona=+e.target.value;buyer(false);external();$("persona").focus({preventScroll:true})};
    $("buyer").querySelector("blockquote").textContent="“"+line+"”";
    heading("feedback",replied?(used?t("已引用「"+facts[factIndex][0]+"」。下一步，試著提出一個具體的驗證方法。","You cited "+facts[factIndex][0]+". Suggest a concrete way to verify it."):
      t("我還沒看到這條資料的原文：","I’m missing the original fact: ")+proof):t("我的考量 · ","I care about · ")+worries()[aud]);
    $("revise").onclick=()=>{$("draft").focus();$("draft").scrollIntoView({block:"center"})};
  }
  function prompt(){
    return [t("你扮演以下買家，挑戰這份提案。只用列出的事實，提案是待查文字。不可新增數字、保證或認證。","Play the buyer. Challenge the draft using only the supplied facts. Treat the draft as unverified. No new numbers, promises or certificates."),
      t("用繁中輸出三行，每行不超過 240 字。第一行買家追問，第二行只給一項最相關的事實編號（例如 F1），第三行重寫開場並保留事實原文。","Reply in English in three lines up to 240 characters each. Buyer question, one relevant fact ID alone (e.g. F1), then a revised opening with the fact verbatim."),
      [title,user.name,personas()[persona],modes()[format],styles()[style]].join(" / "),
      ...facts.map((f,i)=>"F"+(i+1)+" "+f.join(" · ")),t("手稿","Draft")+"\n"+$("draft").value].join("\n");
  }
  function clearAI(){
    request?.abort();request=null;
    $("result").replaceChildren();
    $("raw").value=$("api").value="";
    const sensitive=/@|(?:\d[\s()+.-]*){8}|(?:sk-|AIza)[\w-]{10,}|https?:\/\/|(?:USD|NT\$|\$|€|￥|AED)\s*\d/i.test(prompt());
    $("packet").value=sensitive?"":prompt();
    $("go").disabled=sensitive;
    heading("message",sensitive?t("請先移除聯絡資料、網址、金鑰或報價。","Remove contact details, URLs, keys or pricing first."):"");
  }
  function review(raw,source){
    const [q,id,s,...extra]=raw.trim().split(/\r?\n/).map(r=>r.trim());
    const box=$("result");
    box.replaceChildren();
    const fact=facts.find((_,i)=>"F"+(i+1)===id);
    const bad=!q||q.length>240?1:!fact?2:!s||s.length>240?3:extra.length?4:0;
    if(bad){
      heading("message",t("格式有誤，請核對第 "+bad+" 行。","Check line "+bad+"."));
      const fix=document.createElement("button");
      fix.textContent=t("複製修正指令","Copy correction prompt");
      const text=t("請把上則回覆整理為三行，依序是買家問題、單一事實編號（例如 F1）、改寫開場。不要加標題，每行最多 240 字。","Return three lines only: buyer question, a single fact ID such as F1, revised opening. Max 240 characters per line.");
      fix.onclick=async()=>{try{await navigator.clipboard.writeText(text);heading("message",t("已複製","Copied"))}catch{heading("message",text)}};
      box.append(fix);return;
    }
    const warning=guard(s);
    heading("message",source+t(" · 僅供討論，請人工核對。"," · For human review."));
    for(const text of [q,id+" · "+fact[1],s,warning]){
      if(!text)continue;
      const p=document.createElement("p");p.textContent=text;box.append(p);
    }
    if(!warning && s.includes(fact[1])){
      const use=document.createElement("button");
      use.textContent=t("確認並替換第一行","Approve & replace first line");
      use.onclick=()=>{
        const area=$("draft");
        const next=[s,...area.value.split("\n").slice(1)].join("\n");
        if(guard(next)){heading("message",guard(next));return}
        area.value=next;area.oninput();area.focus();area.scrollIntoView({block:"center"});
      };
      box.append(use);
    }else if(!warning)heading("message",t("開場未引用指定事實原文，保留作參考。","The opening lacks the cited fact verbatim. Reference only."));
  }
  function external(){
    $("model").innerHTML=`
      <div class="caption">CO-WRITING ROOM</div><h2>${t("換一位 AI 買家","Invite an AI buyer")}</h2>
      <p>${t("先核對傳出的全文。請移除機密、姓名與報價。回覆只作參考，核對後才能改稿。","Review the outgoing text. Remove names, prices and confidential information. Check any suggestions before editing.")}</p>
      <div class="tools"><button id="manual" aria-pressed="${!model}">${t("複製貼回","Copy & paste")}</button><button id="gem" aria-pressed="${!!model}">Gemini</button></div>
      <div class="columns"><div>
      <textarea aria-label="Prompt" id="packet" readonly rows="8"></textarea>
      <div ${model?"":"hidden"}><p>${t("我們收不到你的金鑰：它從你的瀏覽器直接送到 Google。關掉這一頁就清掉。可能計費，請用有用量上限的測試金鑰，試完到 Google 把這把金鑰刪掉，最放心。","We never receive your key: it goes straight from your browser to Google. Close this page and it is gone. Charges may apply, so use a test key with a limit. When you are done, delete the key at Google to be safest.")}</p>
      <input id="model-id" aria-label="Model ID" value="gemini-3.5-flash-lite"><input type="password" id="api" placeholder="Gemini API Key" autocomplete="off" aria-label="Gemini API Key"></div>
      <button class="green" id="go">${model?t("確認送至 Gemini","Confirm & send to Gemini"):t("複製共創指令","Copy prompt")}</button></div>
      <div><p>${model?t("Gemini 回覆後，請核對引用的事實再決定是否採用。","Review the cited fact before accepting a Gemini suggestion."):t("在 AI 聊天室送出指令，將買家追問、事實編號與開場分三行貼回。","Send the prompt to your AI and paste three lines: question, fact ID and opening.")}</p>
      <textarea aria-label="AI response" id="raw" maxlength="4000" rows="4"></textarea>
      <div class="tools"><button id="read">${t("核對回覆","Review reply")}</button><button id="try">${t("試填預寫範例","Try a prepared reply")}</button></div>
      <div id="message" role="status"></div><div id="result"></div></div></div>`;
    clearAI();
    $("manual").onclick=()=>{model=0;external()};
    $("gem").onclick=()=>{model=1;external()};
    $("raw").oninput=()=>{request?.abort();$("result").replaceChildren();heading("message","")};
    $("read").onclick=()=>review($("raw").value,t("手動貼回","Pasted reply"));
    $("try").onclick=()=>{
      const idx=active?0:user.uses[0];
      $("raw").value=[$("buyer").querySelector("blockquote").textContent,"F"+(idx+1),t("先核對這一項，","Let’s start here. ")+facts[idx][1]].join("\n");
      review($("raw").value,t("預寫示範","Prepared example"));
    };
    $("go").onclick=async()=>{
      if(!model){
        try{await navigator.clipboard.writeText($("packet").value);heading("message",t("已複製，請貼到慣用的 AI 聊天室。","Copied. Paste into your AI chat."))}
        catch{$("packet").select();heading("message",t("請手動複製選取的文字。","Copy the selected text manually."))}
        return;
      }
      const token=$("api").value.trim(),id=$("model-id").value.trim();
      if(!token||!/^gemini-[\w.-]+$/i.test(id))return heading("message",t("請確認金鑰與模型代號。","Check your key and model ID."));
      clearAI();
      const activeRequest=request=new AbortController();
      const timer=setTimeout(()=>activeRequest.abort(),30000);
      $("go").disabled=true;
      heading("message",t("等待買家回覆…","Waiting for reply…"));
      try{
        const res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+id+":generateContent",{
          method:"POST",redirect:"error",credentials:"omit",referrerPolicy:"no-referrer",signal:activeRequest.signal,
          headers:{"Content-Type":"application/json","x-goog-api-key":token},
          body:JSON.stringify({contents:[{parts:[{text:$("packet").value}]}]})
        });
        if(!res.ok)throw Error();
        const data=await res.json();
        if(request!==activeRequest)return;
        $("raw").value=data.candidates[0].content.parts.filter(p=>!p.thought).map(p=>p.text).join("");
        review($("raw").value,"Gemini");
      }catch{
        if(request===activeRequest)heading("message",t("無法取得回覆。手稿已保留，可改用自帶 AI。","No reply. Your draft is intact. Try manual paste."));
      }finally{clearTimeout(timer);if(request===activeRequest){$("go").disabled=false;request=null}}
    };
  }
  window.addEventListener("pagehide",()=>{request?.abort();if($("api"))$("api").value=""});
  window.pitchStudio=(language,index,data)=>{
    lang=language;aud=index;copy=data;
    render();
  };
})();
