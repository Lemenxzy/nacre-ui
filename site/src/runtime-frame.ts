/** 站点当前的外观和配色，写在 <html> 上 */
export const scheme = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
export const palette = () => document.documentElement.dataset.palette ?? 'whale'

/** 新开一个运行时。起不来时调一次 failed；收到 nacre.ready 后调 settle() */
export function runtimeFrame(params: Record<string, string>, failed: () => void) {
  const frame = document.createElement('iframe')
  frame.allow = 'clipboard-write'
  frame.src = '/runtime/?' + new URLSearchParams({ nacre: '1', scheme: scheme(), palette: palette(), ...params })
  const timer = window.setTimeout(() => fail(), 15000)
  let settled = false
  const settle = () => {
    settled = true
    clearTimeout(timer)
  }
  const fail = () => {
    if (settled) return
    settle()
    failed()
  }
  frame.addEventListener('error', fail, { once: true })
  // 404 / 503 等错误页照样触发 load、不触发 error：同源时看页面里有没有 NSH 的启动清单，没有就立即进失败态，不等超时
  frame.addEventListener('load', () => {
    try { if (!frame.contentDocument?.getElementById('nsh-fetch')) fail() } catch { /* 跨源读不到时交给超时 */ }
  })
  return { frame, settle }
}

/** 站点换外观、配色时，运行中的示例跟着换 */
export function followTheme(frame: () => HTMLIFrameElement | undefined, changed?: () => void) {
  new MutationObserver(() => {
    frame()?.contentWindow?.postMessage({ type: 'nacre.scheme', scheme: scheme() }, location.origin)
    frame()?.contentWindow?.postMessage({ type: 'nacre.palette', palette: palette() }, location.origin)
    changed?.()
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] })
}
