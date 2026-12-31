/** iPhone 17 Pro：屏幕 402×874pt，外框 12，屏幕圆角 55 */
const IPHONE = { width: 402, height: 874, bezel: 12, outerWidth: 426, outerHeight: 898 }

/** 外框放不下时等比缩小（最小 0.3），屏幕里仍按 402×874 排版 */
export function fitDevice(device: HTMLElement, box: HTMLElement): ResizeObserver {
  const fit = new ResizeObserver(() => {
    const scale = Math.min(1, (box.clientHeight - 24) / IPHONE.outerHeight, (box.clientWidth - 24) / IPHONE.outerWidth)
    device.style.setProperty('--iphone-scale', String(Math.max(0.3, scale)))
  })
  fit.observe(box)
  return fit
}

/** 9:41 的状态栏、灵动岛与 Home 指示条叠在屏幕上（装饰，读屏跳过）；颜色跟站点浅深色 */
export function iphone(frame: HTMLIFrameElement | HTMLImageElement): HTMLElement {
  const device = document.createElement('div')
  device.className = 'iphone'
  const screen = document.createElement('div')
  screen.className = 'iphone-screen'
  frame.width = String(IPHONE.width)
  frame.height = String(IPHONE.height)
  const chrome = document.createElement('div')
  chrome.className = 'iphone-chrome'
  chrome.setAttribute('aria-hidden', 'true')
  chrome.innerHTML = `<div class="iphone-status"><span class="iphone-time">9:41</span><span class="iphone-icons"><svg viewBox="0 0 18 12" width="18" height="12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 16 12" width="16" height="12"><path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.5 10.5 0 0 0 8 .4 10.5 10.5 0 0 0 .8 3.3L2 4.6c1.6-1.5 3.7-2.4 6-2.4Zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.2-1.3A6.8 6.8 0 0 0 8 4a6.8 6.8 0 0 0-4.6 1.8l1.2 1.3c.9-.8 2.1-1.3 3.4-1.3Zm0 3.6c.4 0 .8.2 1.1.4L8 11.2 6.9 9.8c.3-.2.7-.4 1.1-.4Z"/></svg><svg viewBox="0 0 27 13" width="27" height="13"><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2.5"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" opacity=".4"/></svg></span></div><div class="iphone-island"></div><div class="iphone-home"></div>`
  screen.append(frame, chrome)
  device.append(screen)
  return device
}
