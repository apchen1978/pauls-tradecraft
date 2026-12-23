// Shared interaction for the three independently hosted, static sites.
// Only the host can switch modes. No network, clipboard or storage access here.
export function aiGuide(trigger, config) {
  const {en, title, sample, manual, gemini, start, dark, note} = config;
  const t=(zh,english)=>en?english:zh;
  const el=(tag,text,cls)=>{
    const n=document.createElement(tag);
    if(text)n.textContent=text;
    if(cls)n.className=cls;
    return n;
  };
  const panel=el("dialog",null,"ai-help"+(dark?" ai-night":""));
  panel.setAttribute("aria-labelledby","guide-title");
  const head=el("div",null,"ai-help-head");
  const label=el("div");
  label.append(el("small","✦   AI COLLABORATION"),el("h2",t("用自己的 AI","Use your own AI")));
  label.lastChild.id="guide-title";
  const close=el("button","×");
  close.setAttribute("aria-label",t("關閉","Close"));
  close.onclick=()=>panel.close();
  head.append(label,close);
  const tabs=el("div",null,"ai-help-tabs");
  tabs.setAttribute("role","group");
  tabs.setAttribute("aria-label",t("選擇方式","Choose a mode"));
  const detail=el("div",null,"ai-help-detail");
  detail.setAttribute("aria-live","polite");
  const actions=el("div",null,"ai-help-actions");
  const go=el("button",null,"ai-go");
  const demo=el("button",t("免金鑰試用","Try the demo"));
  actions.append(go,demo);
  const items=manual ? [manual,gemini] : [gemini];
  function choose(item){
    [...tabs.children].forEach((btn,i)=>btn.setAttribute("aria-pressed",String(item===items[i])));
    const list=el("ol");
    for(const [i,step] of item.steps.entries()){
      const li=el("li");
      li.append(el("span",String(i+1)),el("div",step));
      list.append(li);
    }
    const intro=item===manual
      ? t("用平常的 AI 聊天室，例如 ChatGPT 或 Claude。這裡不用填 API Key。","Use your usual AI chat, such as ChatGPT or Claude. No API key needed here.")
      : t("用自己的 Gemini API Key 直接連線 Google，可能計費。請勿把金鑰貼進對話。","Use your Gemini API key to connect directly to Google. Charges may apply. Never paste a key into chat.");
    detail.replaceChildren(el("p",intro),list,el("p",item===manual
      ? t("只分享你選擇貼出的內容。請先移除個資與機密。","Share only the text you choose to paste. Remove private details first.")
      : note,"ai-help-note"));
    go.textContent=item.cta+"  →";
    go.onclick=()=>{panel.close();start(item===manual?"manual":"gemini")};
  }
  if(manual)for(const item of items){
    const btn=el("button",item===manual?t("複製貼回","Copy & paste"):t("連接 Gemini","Connect Gemini"));
    btn.onclick=()=>choose(item);tabs.append(btn);
  }
  demo.onclick=()=>{panel.close();start("demo")};
  panel.append(head,el("p",title,"ai-help-topic"),tabs,detail,actions,el("p",sample,"ai-help-demo"));
  panel.addEventListener("close",()=>{panel.remove();if(document.activeElement===document.body)trigger.focus()},{once:true});
  document.body.append(panel);
  choose(items[0]);
  panel.showModal();
}

export function reveal(id,focusId){
  const dest=document.getElementById(id);
  if(!dest)return;
  (document.getElementById(focusId)||dest).focus({preventScroll:true});
  dest.scrollIntoView({block:"start",behavior:"instant"});
}
