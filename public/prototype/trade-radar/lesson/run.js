// The visitor's own key: from this browser straight to the AI company they chose, which does the web search itself.
// The key is read from the box each time. It is never stored, logged or put in a web address.
const J=(url,headers,body)=>({url,init:{method:'POST',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',headers:{'content-type':'application/json',...headers},body:JSON.stringify(body)}})
const plain=talk=>talk.map(m=>({role:m.role,content:m.text}))
const cites=l=>[...new Map(l.filter(c=>safe(c?.url)).map(c=>{const url=c.url.replace(/#\d+$/,'');return [url,{url,title:String(c.title||new URL(url).hostname).slice(0,120)}]})).values()].slice(0,40)

// talk: [{role,text,raw}]. raw is only kept for DeepSeek, which asks for its search steps back unchanged.
export const AI={
  deepseek:{name:'DeepSeek',hint:'sk-…',keys:'https://platform.deepseek.com/api_keys',
    ask:(key,talk)=>J('https://api.deepseek.com/chat/completions',{authorization:'Bearer '+key},{model:'deepseek-flash',thinking:{type:'enabled'},tools:[{type:'deepseek_web_search'},{type:'deepseek_read_url'}],messages:talk.map(m=>m.raw??{role:m.role,content:m.text}),max_tokens:32000}),
    read:d=>{const m=d.choices?.[0]?.message,u=d.usage?.server_tool_use??{};return {raw:m,text:m?.content,links:cites((m?.annotations??[]).map(a=>a.url_citation)),searches:Number(u.tool_search)||0,pages:Number(u.tool_fetch)||0,cut:d.choices?.[0]?.finish_reason==='length'}}},
  openai:{name:'ChatGPT',hint:'sk-proj-…',keys:'https://platform.openai.com/api-keys',
    note:['ChatGPT 的月費不包含金鑰，金鑰要另外儲值。','A ChatGPT subscription does not cover the key. The key is billed separately.'],
    ask:(key,talk)=>J('https://api.openai.com/v1/responses',{authorization:'Bearer '+key},{model:'gpt-6.1-terra',store:false,tools:[{type:'web_search'}],input:plain(talk)}),
    read:d=>{const out=d.output??[],parts=out.filter(o=>o.type==='message').flatMap(o=>o.content??[]).filter(p=>p.type==='output_text'),did=k=>out.filter(o=>o.type==='web_search_call'&&(o.action?.type??'search')===k).length
      return {text:parts.map(p=>p.text).join('\n'),links:cites(parts.flatMap(p=>p.annotations??[]).filter(a=>a.type==='url_citation')),searches:did('search'),pages:did('open_page')+did('find_in_page'),cut:d.status==='incomplete'}}},
  gemini:{name:'Gemini',hint:'AIza…',keys:'https://aistudio.google.com/apikey',
    note:['Google 的免費方案不能連網搜尋，要先開通付費。','Google’s free plan cannot search the web. Billing must be on.'],
    ask:(key,talk)=>J('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',{'x-goog-api-key':key},{contents:talk.map(m=>({role:m.role==='user'?'user':'model',parts:[{text:m.text}]})),tools:[{google_search:{}}]}),
    read:d=>{const c=d.candidates?.[0],g=c?.groundingMetadata??{};return {text:(c?.content?.parts??[]).filter(p=>!p.thought).map(p=>p.text??'').join(''),links:cites((g.groundingChunks??[]).map(x=>({url:x.web?.uri,title:x.web?.title}))),searches:(g.webSearchQueries??[]).length,pages:null,cut:c?.finishReason==='MAX_TOKENS',suggest:String(g.searchEntryPoint?.renderedContent??'')}}},
  claude:{name:'Claude',hint:'sk-ant-…',keys:'https://platform.claude.com/settings/keys',
    note:['Claude 的月費不包含金鑰，金鑰要另外儲值。','A Claude subscription does not cover the key. The key is billed separately.'],
    ask:(key,talk,paused=[])=>J('https://api.anthropic.com/v1/messages',{'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},{model:'claude-sonnet-5-5',max_tokens:16000,tools:[{type:'web_search_20250305',name:'web_search',max_uses:12}],messages:[...plain(talk),...paused.map(content=>({role:'assistant',content}))]}),
    read:(d,before=[])=>{const b=[...before.flat(),...(d.content??[])].filter(x=>x.type==='text');return {text:b.map(x=>x.text).join(''),links:cites(b.flatMap(x=>x.citations??[])),searches:[...before.flat(),...(d.content??[])].filter(x=>x.type==='server_tool_use'&&x.name==='web_search').length,pages:null,cut:d.stop_reason==='max_tokens'}}}
}

export async function ask(id,key,talk,zh,signal){
  const t=(a,b)=>zh?a:b,ai=AI[id],send=async paused=>{
    const {url,init}=ai.ask(key,talk,paused);let r
    try{r=await fetch(url,{...init,signal})}catch(e){throw Error(e?.name==='AbortError'?t('已停止。','Stopped.'):t(`連不上 ${ai.name}。請檢查網路，再試一次。`,`Could not reach ${ai.name}. Check your connection and try again.`))}
    if(!r.ok){
      let more='';try{more=String((await r.json())?.error?.message??'').slice(0,200)}catch{}
      const money=r.status===402||/balance|credit|quota|billing/i.test(more),bad=r.status===401||r.status===403||/api.?key/i.test(more)
      const say=money||(id==='gemini'&&r.status===429)?[`${ai.name} 說這把金鑰沒有餘額或沒有開通。${ai.note?.[0]??'請先儲值。'}不想開通，就用上面的複製貼上。`,`${ai.name} says this key has no balance or is not enabled. ${ai.note?.[1]??'Top it up first.'} If you would rather not, copy and paste as above.`]
        :bad?[`${ai.name} 不認得這把金鑰。看看是不是選錯家，或複製時少了字、多了空格。`,`${ai.name} does not know this key. Check that you chose the right company and copied all of it, with no spaces.`]
        :r.status===429?['問得太快了。等一分鐘再試。','Too many requests. Wait a minute and try again.']
        :r.status>=500?[`${ai.name} 現在很忙，過幾分鐘再試。`,`${ai.name} is busy. Try again in a few minutes.`]
        :[`${ai.name} 不接受這次的請求，多半是我們這邊要更新，不是你的金鑰。請先用上面的複製貼上。`,`${ai.name} refused this request. We probably need to update this page; it is not your key. Please copy and paste instead.`]
      throw Error(t(...say)+`（${r.status}${more?'：'+more:''}）`)
    }
    try{return await r.json()}catch(e){throw Error(e?.name==='AbortError'?t('已停止。','Stopped.'):t('回覆不完整，請再試一次。','The reply was cut off. Please try again.'))}
  }
  const paused=[];let d=await send(paused)
  // Claude may stop half way through a long search and asks to be sent on.
  for(let n=0;id==='claude'&&d.stop_reason==='pause_turn'&&n<4;n++){paused.push(d.content);d=await send(paused)}
  const a=ai.read(d,paused);a.text=String(a.text??'').trim()
  if(!a.text) throw Error(t('AI 沒有回覆內容，請再試一次。','The AI sent nothing back. Please try again.'))
  return {...a,by:ai.name}
}
export const safe=u=>{try{return new URL(u).protocol==='https:'||new URL(u).protocol==='http:'}catch{return false}}

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
// A small, safe subset of markdown. Everything is escaped first; only http(s) links become links.
function inline(s){
  const kept=[],keep=h=>`\u0001${kept.push(h)-1}\u0001`,a=(u,x)=>safe(u)?keep(`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(x)}</a>`):x
  s=s.replace(/\u0001/g,'').replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,(_,x,u)=>a(u,x)).replace(/https?:\/\/[^\s<>()（）「」，。；、|]+/g,u=>a(u,u))
  return esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'$1').replace(/\u0001(\d+)\u0001/g,(_,i)=>kept[i])
}
export function html(text){
  const out=[];let list='',rows=[]
  const end=()=>{if(list){out.push(`</${list}>`);list=''}if(rows.length){const [h,...b]=rows;out.push(`<table><tr>${h.map(c=>`<th>${inline(c)}</th>`).join('')}</tr>${b.map(r=>`<tr>${r.map(c=>`<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</table>`);rows=[]}}
  for(const raw of text.split(/\r?\n/)){const l=raw.trim();let m
    if(/^\|.*\|$/.test(l)){if(list) end();if(!/^\|[\s:|-]+\|$/.test(l)) rows.push(l.slice(1,-1).split('|').map(c=>c.trim()));continue}
    if(rows.length) end()
    if(!l||/^([-*_])\1{2,}$/.test(l)){continue}
    if(m=l.match(/^#{1,6}\s+(.*)/)){end();out.push(`<h4>${inline(m[1])}</h4>`);continue}
    if(m=l.match(/^(\d+)[.、)]\s+(.*)/)){if(list!=='ol'){end();list='ol';out.push(`<ol start="${Number(m[1])}">`)}out.push(`<li value="${Number(m[1])}">${inline(m[2])}</li>`);continue}
    if(m=l.match(/^[-*•]\s+(.*)/)){if(list==='ol'){out.push(`<li class="sub">${inline(m[1])}</li>`);continue}if(!list){list='ul';out.push('<ul>')}out.push(`<li>${inline(m[1])}</li>`);continue}
    end();out.push(`<p>${inline(l)}</p>`)}
  end();return out.join('')
}
