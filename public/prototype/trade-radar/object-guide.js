import {objects} from './negotiation/table-model.js'
import {buyerLink} from './negotiation/table-link.js'
import {storyLinks} from './object-stories.js'

// An editorial exit after the business answer. No current company or terms leave Radar.
export function objectGuide(host,id,zh){
  const obj=objects.find(x=>x.id===id)
  if(!obj){host.hidden=true;host.replaceChildren();delete host.dataset.key;return}
  const key=id+'-'+zh
  if(host.dataset.key===key)return
  const {title,song,image,story,music}=storyLinks(obj,zh)
  const name=zh?obj.zh:obj.en
  const buyer=obj.buyer.split(' ')[0]
  host.dataset.key=key
  host.hidden=false
  host.setAttribute('aria-label',zh?name+'的另一面':'Another side of '+name.toLowerCase())
  host.innerHTML=`<a class="og-story" href="${story}">
    <img src="${image}" alt="" loading="lazy" decoding="async" fetchpriority="low">
    <span><small>${zh?'我的貿易物件誌':'THE OBJECTS OF MY TRADE'}</small><strong>${title}　↗</strong></span>
  </a>
  <div><a href="${buyerLink(id,zh?'zh':'en')}" target="_blank" rel="noopener noreferrer">${zh?'與 '+buyer+' 練英文':'Practise with '+buyer} ↗</a>
  <a href="${music}"><span aria-hidden="true">♫　</span>${song}</a></div>`
}
