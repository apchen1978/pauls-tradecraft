// Shared by every lesson page: the visitor's own key, the printable report, and the follow-up questions.
// cfg: zh() language, prompt() the main text, title() of the report, start, unchecked, last, mustSearch,
// follow [{id,name,ask,zh(text),en(text)}], fields {ask: [label zh, label en, 'input'|'textarea']}, show {id: lang => [href, question, name]}
import { AI, ask, html } from './run.js?v=1'
export const $=s=>document.querySelector(s)
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])

export function lessonDesk(cfg){
const t=(a,b)=>cfg.zh()?a:b,two=p=>p[cfg.zh()?0:1]
let talk=[],pages=[],busy=null,tick=0,who='deepseek',next=cfg.follow.find(f=>f.id===cfg.first)?.id??cfg.follow[0].id
const words=Object.fromEntries(Object.keys(cfg.fields).map(k=>[k,'']))
const today=()=>new Date().toLocaleDateString(cfg.zh()?'zh-TW':'en-GB',{year:'numeric',month:'long',day:'numeric'})
const keyBox=()=>{const a=AI[who];return `<summary>${t('有自己的金鑰？可以在這裡直接跑','Have your own API key? Run it right here')}</summary>
  <div class="chips" role="group" aria-label="${t('用哪一家','Which AI')}">${Object.entries(AI).map(([k,x])=>`<button type="button" data-who="${k}" aria-pressed="${k===who}">${x.name}</button>`).join('')}</div>
  <p>${t(`<b>我們收不到你的金鑰：</b>它從你的瀏覽器直接送到 ${a.name}。關掉這一頁就清掉。可能計費，試完到 ${a.name} 把這把金鑰刪掉，最放心。`,`<b>We never receive your key:</b> it goes straight from your browser to ${a.name}. Close this page and it is gone. Charges may apply. When you are done, delete the key at ${a.name} to be safest.`)}${a.note?` <b>${a.note[cfg.zh()?0:1]}</b>`:''}</p>
  <p class="tried">${who==='deepseek'?t('這一家我們用真的金鑰跑過。','We have run this one with a real key.'):t(`${a.name} 是照官方說明做的，還沒有用真的金鑰跑過。跑不動，就用上面的複製貼上。`,`${a.name} follows the official documentation but has not been run with a real key yet. If it fails, copy and paste as above.`)}</p>
  <label><span>${a.name} ${t('金鑰','key')}</span><input id="key" type="password" autocomplete="off" spellcheck="false" maxlength="300" placeholder="${a.hint}"></label>
  <div class="go"><button type="button" id="run">${two(cfg.start)}</button><button type="button" id="stop" hidden>${t('停止','Stop')}</button></div><p id="state" role="status"></p>
  <p class="get"><a href="${a.keys}" target="_blank" rel="noopener noreferrer">${t(`到 ${a.name} 申請或刪除金鑰`,`Get or delete a key at ${a.name}`)} ↗</a></p>`}
const report=()=>pages.length?`<div class="bar"><b>${t('你的報告','Your report')}</b><button type="button" id="pdf">${t('列印，或存成 PDF','Print, or save as PDF')}</button><button type="button" id="copyReport">${t('複製文字','Copy the text')}</button></div>
  <article class="sheet"><h2>${esc(cfg.title())}</h2><p class="meta">${today()} · ${pages[0].by} ${two(cfg.unchecked)}</p>
  ${pages.map((p,i)=>`<section>${i?`<h3>${esc(p.title)}</h3>`:''}${cfg.mustSearch&&p.searches&&p.pages===0?`<p class="warn">${t('它只看了搜尋結果的摘要，沒有打開網頁。下面的公司要特別小心核對。','It only read search summaries and did not open the pages. Check these companies with extra care.')}</p>`:''}${p.searches||!cfg.mustSearch?'':`<p class="warn">${t('這次它沒有上網查，內容可能是憑記憶寫的，先不要相信。','It did not search the web this time and may be writing from memory. Do not rely on it.')}</p>`}${p.cut?`<p class="warn">${t('回答太長，後面被截掉了。','The answer was too long and the end is missing.')}</p>`:''}${html(p.text)}${p.links.length?`<h4>${t('它引用的網頁','Pages it cited')}</h4><ol class="links">${p.links.map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a> <small>${esc(x.url)}</small></li>`).join('')}</ol>`:''}<p class="meta">${t(`${p.by}：上網搜尋 ${p.searches} 次${p.pages===null?'':`，打開 ${p.pages} 個網頁`}。`,`${p.by}: ${p.searches} web searches${p.pages===null?'':`, ${p.pages} pages opened`}.`)}</p>${p.suggest?`<iframe class="suggest" sandbox="allow-popups allow-popups-to-escape-sandbox" title="Google" srcdoc="${esc('<base target="_blank">'+p.suggest)}"></iframe>`:''}</section>`).join('')}
  <p class="meta">${two(cfg.last)} paulstradecraft.com</p></article>`:''
async function run(text,title){
  const key=$('#key').value.trim(),state=x=>{if($('#state')) $('#state').textContent=x}
  if(!key){$('#own').open=true;$('#key').focus();return state(t('先貼上金鑰。沒有的話，用上面的複製貼上就好。','Paste a key first. If you have none, copy and paste as above.'))}
  if(busy) return
  busy=new AbortController();const from=Date.now(),mine=busy;let limit=setTimeout(()=>mine.abort(),480000)
  const lock=on=>{for(const id of ['#run','#runFollow']) if($(id)) $(id).disabled=on;if($('#stop')) $('#stop').hidden=!on}
  lock(true);const beat=()=>state(t(`AI 正在處理，通常要一到三分鐘。已經 ${Math.round((Date.now()-from)/1000)} 秒…`,`The AI is working. This usually takes one to three minutes. ${Math.round((Date.now()-from)/1000)} seconds so far…`));beat();tick=setInterval(beat,1000)
  $('#own').scrollIntoView({block:'nearest'})
  const next_=[...(title?talk:[]),{role:'user',text}]
  try{const a=await ask(who,key,next_,cfg.zh(),mine.signal);talk=[...next_,{role:'assistant',text:a.text,raw:a.raw}];pages=title?[...pages,{...a,title}]:[{...a}]
    $('#report').innerHTML=report();$('#follow').innerHTML=followBox();state(t('好了，報告在下面。','Done. The report is below.'));$('#report').scrollIntoView({block:'start'})}
  catch(e){state(e.message)}
  finally{clearTimeout(limit);clearInterval(tick);busy=null;lock(false)}
}
const clean=s=>String(s??'').replace(/[\u0000-\u0008\u000b-\u001f]/g,' ').trim().slice(0,2000)
const now=()=>cfg.follow.find(f=>f.id===next)
const followText=()=>now()[cfg.zh()?'zh':'en'](clean(words[now().ask]))
const followBox=()=>{const f=now(),x=cfg.fields[f.ask],[h,q,n]=cfg.show[next](cfg.zh()?'zh':'en');return `<div class="chips big" role="group" aria-label="${t('你想問什麼？','What do you want to ask?')}">${cfg.follow.map(x=>`<button type="button" data-follow="${x.id}" aria-pressed="${x.id===next}">${two(x.name)}</button>`).join('')}</div>
  ${x?`<label><span>${two(x)}</span>${x[2]==='textarea'?`<textarea id="${f.ask}" rows="3" maxlength="2000">${esc(words[f.ask])}</textarea>`:`<input id="${f.ask}" maxlength="80" value="${esc(words[f.ask])}">`}</label>`:''}
  <pre id="followText" tabindex="0" aria-label="${t('接著貼給 AI 的話','What to paste next')}">${esc(followText())}</pre><div class="go"><button type="button" id="copyFollow">${t('複製這段，接著問','Copy this and go on')}</button>${talk.length?`<button type="button" id="runFollow">${t('在這裡直接問','Ask right here')}</button>`:''}</div><a class="show" href="${h}"><small>${t('看我們做一次','See it done once')}</small><b>${two(n)} →</b><span>${two(q)}</span></a>`}
async function copy(b,text,from){try{await navigator.clipboard.writeText(text);b.textContent=t('✓ 已複製，去貼給你的 AI','✓ Copied. Now paste it into your AI')}catch{getSelection().selectAllChildren($(from));b.textContent=t('已選取，請手動複製','Selected. Please copy it by hand')}}
addEventListener('pagehide',()=>{busy?.abort();const k=$('#key');if(k) k.value=''})
return {
  own:()=>`<section class="own"><details id="own">${keyBox()}</details><div id="report">${report()}</div></section>`,
  follow:()=>`<div class="follow" id="follow">${followBox()}</div>`,
  copy,
  // Both return true when the event was ours.
  input(e){if(!(e.target.id in words)) return false;words[e.target.id]=e.target.value;$('#followText').textContent=followText();$('#copyFollow').textContent=t('複製這段，接著問','Copy this and go on');return true},
  click(b){
    if(b.dataset.who){if(!busy&&b.dataset.who!==who){who=b.dataset.who;talk=[];$('#own').innerHTML=keyBox();$('#follow').innerHTML=followBox();$(`[data-who=${who}]`).focus()}return true}
    if(b.id==='run'){run(cfg.prompt());return true}
    if(b.id==='runFollow'){run(followText(),two(now().name));return true}
    if(b.id==='stop'){busy?.abort();return true}
    if(b.id==='pdf'){print();return true}
    if(b.id==='copyReport'){navigator.clipboard.writeText($('.sheet').innerText).then(()=>{b.textContent=t('✓ 已複製','✓ Copied')},()=>getSelection().selectAllChildren($('.sheet')));return true}
    if(b.dataset.follow){next=b.dataset.follow;$('#follow').innerHTML=followBox();$(`[data-follow="${next}"]`).focus();return true}
    if(b.id==='copyFollow'){copy(b,followText(),'#followText');return true}
    return false
  },
  // Redraw in another language without losing the key that was typed.
  switching(redraw){if(busy) return;const k=$('#key').value,o=$('#own').open;redraw();$('#key').value=k;$('#own').open=o;$('#lang').focus()}
}}
