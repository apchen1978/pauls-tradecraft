// Visitors who arrive from a TradeRadar buyer get a way back to that product. Without ?from=radar-xx this does nothing.
const from=/^radar-(ae|de|jp)$/.exec(new URLSearchParams(location.search).get('from')??'')?.[1]
if(from){
  const product={ae:['Wallpaper','壁紙'],de:['Curtain','窗簾'],jp:['Pet bowls','寵物摺疊水碗']}[from]
  const bar=document.createElement('nav'), link=document.createElement('a')
  bar.id='radarReturn'
  Object.assign(bar.style,{position:'relative',zIndex:'5',background:'#0f3a35',textAlign:'center',padding:'0 12px'})
  Object.assign(link.style,{display:'inline-flex',alignItems:'center',minHeight:'44px',color:'#ffe3b0',font:'600 14px/1.35 Geist,system-ui,"Microsoft JhengHei",sans-serif',textDecoration:'none'})
  const write=()=>{
    const zh=document.documentElement.lang.startsWith('zh')
    link.textContent=zh?`← 回 TradeRadar · ${product[1]}`:`← Back to TradeRadar · ${product[0]}`
    link.href=`/prototype/trade-radar/?lang=${zh?'zh':'en'}&product=${from}`
    bar.setAttribute('aria-label',zh?'回到雷達':'Back to the radar')
  }
  write()
  // These pages switch language in place.
  new MutationObserver(write).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
  bar.append(link)
  document.body.prepend(bar)
}
