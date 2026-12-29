// Pass just the two public search fields, in memory, to one newly opened tab.
export function openProductPage(destination, zh, {product, market}) {
  const url = new URL(destination, location.href)
  url.searchParams.set('lang', zh ? 'zh' : 'en')
  url.hash = 'my-product'
  if (window.BroadcastChannel && crypto.randomUUID) {
    const channel = new BroadcastChannel('my-product-' + crypto.randomUUID())
    url.hash = channel.name
    const timeout = setTimeout(() => channel.close(), 30000)
    channel.onmessage = event => {
      if (event.data !== 'ready') return
      channel.postMessage({product, market})
      clearTimeout(timeout)
      channel.close()
    }
  }
  window.open(url, '_blank', 'noopener')
}

export function takeProduct() {
  if (!/^#my-product(?:-[a-f0-9-]{36})?$/.test(location.hash)) return null
  const name = location.hash.slice(1)
  history.replaceState(history.state, '', location.pathname + location.search)
  const empty = {product: '', market: ''}
  if (!window.BroadcastChannel || name === 'my-product') return empty
  return new Promise(resolve => {
    const channel = new BroadcastChannel(name)
    const finish = data => {
      clearTimeout(timeout)
      channel.close()
      resolve(data)
    }
    const timeout = setTimeout(() => finish(empty), 3000)
    channel.onmessage = ({data}) => {
      if (typeof data?.product !== 'string' || typeof data.market !== 'string') return
      finish({product: data.product.slice(0, 80), market: data.market.slice(0, 40)})
    }
    channel.postMessage('ready')
  })
}
