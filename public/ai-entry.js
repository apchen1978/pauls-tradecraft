import {aiGuide, reveal} from "./ai-guide.js";

const entry=document.querySelector(".ai-entry");
const studio=document.querySelector("script[data-studio]").dataset.studio;
const $=id=>document.getElementById(id);
const t=(zh,en)=>document.documentElement.lang==="en"?en:zh;
function label(){entry.textContent=t("用自己的 AI","Use your AI")}
label();
new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});

function switchTo(button,field){
  if(button.getAttribute("aria-pressed")==="true")return true;
  if($(field).value&&!confirm(t("切換會清除目前貼回的內容，仍要繼續嗎？","Switching will clear the current reply. Continue?")))return false;
  button.click();
  return true;
}

function tea(){
  const connected=$("live-mode-btn").classList.contains("is-live");
  return {
    title:t("說說送禮對象，讓茶室依照現貨推薦。","Describe a gift recipient and ask for an in-stock tea."),
    gemini:{
      steps:[
        t("打開金鑰欄，貼入自己的 Gemini API Key。","Open the key field and paste your own Gemini API key."),
        t("按「啟用真實 AI 試聊」。之後送出的問題會使用你的額度。","Enable Gemini. Questions sent while connected use your quota."),
        t("試問「送給怕苦的長輩，哪款適合？」再查看商品表與店家規則。","Ask “What would you suggest for someone who dislikes bitter tea?” Then check the catalogue and rules.")
      ],
      cta:connected?t("回到試聊","Resume chat"):t("打開金鑰欄","Open key field")
    },
    sample:t("免金鑰使用本機規則。切回試用會中斷 Gemini 並清除金鑰。","The local demo uses shop rules. Switching back disconnects Gemini and clears the key."),
    note:t("送出時會分享問題、近期對話、商品與店家規則。請勿輸入個資。用完請中斷連線。","Google receives your question, recent chat, catalogue and shop rules. Omit private data and disconnect afterwards."),
    start(type){
      if(type==="demo"){
        $("live-disconnect-btn").click();
        $("live-gemini-bar").hidden=true;
        $("live-mode-btn").setAttribute("aria-expanded","false");
        reveal("demo");
      }else if(connected) reveal("demo","chat-input");
      else {
        if($("live-gemini-bar").hidden)$("live-mode-btn").click();
        reveal("live-gemini-bar","gemini-key-input");
      }
    }
  };
}

function sales(){
  const pitch=studio==="pitch";
  const prepare=pitch?t("選買家，修改提案，再核對指令中的產品資料。","Choose a buyer, edit your pitch and review the facts in the prompt."):
    t("用示範或填入去識別的背景和打算，先看指令預覽。","Try the example or enter an anonymous case and your plan. Review the prompt.");
  const review=pitch?t("核對追問和引用的事實，再決定是否改寫開場。","Check the objection and cited fact before revising the opening."):
    t("檢查反方觀點和下一問，自己決定是否跟進。","Check the counterpoint and question. You decide whether to follow up.");
  return {
    dark:!pitch,
    title:pitch?t("讓 AI 扮演買家，找出提案裡缺少的依據。","Let a buyer challenge the evidence in your pitch."):
      t("讓 AI 挑戰你想降價或催信的理由。","Ask AI to challenge a discount or follow-up."),
    manual:{
      steps:[prepare,t("複製指令，貼到 AI 聊天室送出。","Copy the prompt into your AI chat and send it."),
        pitch?t("把三行回覆貼回來，按「核對回覆」。","Paste all three lines here and select Review reply."):
          t("把四行回覆貼回來，按「檢視回覆」。","Paste all four lines here and select Review reply.")],
      cta:t("前往複製指令","Go to prompt")
    },
    gemini:{
      steps:[prepare,t("輸入金鑰，確認預覽內容後才送出。","Enter your key. Check the preview before sending."),review],
      cta:t("前往 Gemini 設定","Set up Gemini")
    },
    note:pitch?t("只送出預覽中的提案、產品資料及角色設定。請先移除個資與機密。","Only the previewed pitch, facts and role are sent. Remove private information."):
      t("只送出預覽中的背景、打算與指令，不包含英文信件草稿。請移除機密。","Only the previewed case, plan and instructions are sent. Email drafts stay out. Remove private details."),
    sample:pitch?t("免金鑰試用：按「向買家提案」，看看模擬追問。","Try the prepared buyer response with Pitch to buyer."):
      t("免金鑰試用：切換買家是否提過預算，看看反問怎麼變。","In the demo, toggle the budget signal and compare the questions."),
    start(type){
      if(type==="demo"){reveal(pitch?"editor":"signal",pitch?"draft":undefined);return}
      const manual=type==="manual";
      const button=pitch?$(manual?"manual":"gem"):$("mode").children[manual?0:1];
      if(!switchTo(button,pitch?"raw":"answer"))return;
      if(!pitch&&!$("notes").value&&!$("idea").value)$("again").click();
      if(pitch)reveal("model",button.id);
      else if($("packet").value)reveal("mode","packet");
      else reveal("lab","notes");
    }
  };
}
entry.onclick=()=>aiGuide(entry,{en:document.documentElement.lang==="en",...(studio==="tea"?tea():sales())});
