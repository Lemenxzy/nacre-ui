function inSiteFrame() {
  if (window.parent === window) return false
  try { return parent.location.origin === location.origin }
  catch { return false }
}

export function createHost(player) {
  const unsupported = (name) => { throw new Error(`Unsupported host call: ${name}`) }
  if (typeof document === 'undefined') return { call: unsupported }
  const query = new URLSearchParams(location.search)
  const embedded = query.get('nacre') === '1' && inSiteFrame()
  if (embedded) {
    const touch = query.get('mode') === 'touch'
    player.options.idiom = touch ? 'phone' : 'desktop'
    // 站点把触控预览放进 iPhone 外框（402×874）时，给运行时 iPhone 17 Pro 的安全区：
    // 运行时从 .nsh-probe 的 env(safe-area-inset-*) 读安全区，iframe 里恒为 0，这里直接盖上状态栏 62、Home 指示条 34
    if (touch && query.get('device') === 'iphone') {
      const inset = document.createElement('style')
      inset.textContent = '.nsh-probe { padding: 62px 0 34px 0 !important; }'
      document.head.append(inset)
    }
    const params = document.createElement('script')
    params.id = 'nsh-params'
    params.type = 'application/json'
    params.textContent = JSON.stringify({
      component: query.get('component'), example: query.get('example'), sample: query.get('scene') === 'sample' || query.get('scene') === 'doc', doc: query.get('scene') === 'doc', inline: query.get('inline') === '1',
      tile: query.get('scene') === 'tile',
      bench: query.get('scene') === 'bench', framed: query.get('device') === 'iphone', floor: Number(query.get('floor')) || 0, room: Number(query.get('room')) || 0, reach: Number(query.get('reach')) || 0, above: Number(query.get('above')) || 0, hug: query.get('hug') === '1',
      lang: query.get('lang'), scheme: query.get('scheme'), palette: query.get('palette'),
    })
    document.head.append(params)
    window.addEventListener('message', (event) => {
      if (event.origin !== location.origin || event.source !== parent) return
      const data = event.data
      if (data?.type === 'nacre.scheme') player.hostEvent('nacre.scheme', data.scheme)
      if (data?.type === 'nacre.tile') player.hostEvent('nacre.tile', data.tile)
      if (data?.type === 'nacre.step') player.hostEvent('nacre.step', data.step)
      if (data?.type === 'nacre.palette') player.hostEvent('nacre.palette', data.palette)
      if (data?.type === 'nacre.example' && typeof data.example?.fn === 'string') player.hostEvent('nacre.example', data.example)
      if (data?.type === 'nacre.tokens' && ['sample', 'bench'].includes(query.get('scene'))) {
        const keys = ['r-control-sm', 'r-control-inner-sm', 'r-pill', 'r-detail-sm', 'r-detail-md', 'r-detail-lg', 'control-h-sm', 'control-gap-sm', 'field-px-sm', 'field-inset-sm']
        const tokens = {}
        for (const key of keys) {
          const value = data.theme?.[key]
          if (typeof value !== 'string' || (!/^\d{1,2}px$/.test(value) && !(key === 'r-pill' && value === '9999px'))) return
          tokens[key] = value
        }
        player.hostEvent('nacre.tokens', tokens)
      }
    })
  }
  return {
    call: unsupported,
    post(name, key) {
      // 目录格子的步骤表，录制脚本从页面上取
      if (name === 'nacre.tiles') { window.__tiles = key; return }
      if (embedded && (name === 'nacre.ready' || name === 'nacre.size')) parent.postMessage({ type: name, key }, location.origin)
    },
  }
}
