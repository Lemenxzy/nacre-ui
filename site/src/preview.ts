import { language } from './language'
import { tokenPanel } from './token-panel'
import { pageAliases } from './catalog.mjs'
type Mode = 'desktop' | 'touch'

/** iPhone 17 Pro：屏幕 402×874pt，外框 12，屏幕圆角 55 */
const IPHONE = { width: 402, height: 874, bezel: 12, outerWidth: 426, outerHeight: 898 }

/** 外框放不下时等比缩小（最小 0.3），屏幕里仍按 402×874 排版 */
function fitDevice(device: HTMLElement, box: HTMLElement): ResizeObserver {
  const fit = new ResizeObserver(() => {
    const scale = Math.min(1, (box.clientHeight - 24) / IPHONE.outerHeight, (box.clientWidth - 24) / IPHONE.outerWidth)
    device.style.setProperty('--iphone-scale', String(Math.max(0.3, scale)))
  })
  fit.observe(box)
  return fit
}

/** 9:41 的状态栏、灵动岛与 Home 指示条叠在屏幕上（装饰，读屏跳过）；颜色跟站点浅深色 */
function iphone(frame: HTMLIFrameElement | HTMLImageElement): HTMLElement {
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
const validPage = (value: unknown): value is string => typeof value === 'string' && /^(?:category\/)?[a-z][a-z0-9-]*$/.test(value)

class NacrePreview extends HTMLElement {
  connectedCallback() {
    const { t, specimen, url: route } = language(this.dataset.lang!)
    const sample = this.dataset.scene === 'sample'
    const doc = this.dataset.scene === 'doc'
    const slot = this.querySelector<HTMLElement>('.frame-slot')!
    const status = this.querySelector<HTMLElement>('.preview-status')!
    const run = this.querySelector<HTMLButtonElement>('.run')!
    const name = this.querySelector<HTMLElement>('[data-preview-name]')!
    const poster = this.querySelector<HTMLImageElement>('.poster-img')
    // 首页示例运行前的海报：桌面浏览器的触控模式换成 iPhone 外框里的整屏截图（scripts/touch-specimens.mjs 生成），与运行后同一台手机
    const posterBox = this.querySelector<HTMLElement>('.poster')
    let posterPhone: HTMLImageElement | undefined
    if (poster && posterBox && !matchMedia('(pointer: coarse)').matches) {
      posterPhone = document.createElement('img')
      posterPhone.className = 'poster-phone-img'
      posterPhone.alt = ''
      const device = iphone(posterPhone)
      device.classList.add('poster-iphone')
      posterBox.append(device)
      fitDevice(device, posterBox)
    }
    const choices = Array.from(this.closest('.home-lab')?.querySelectorAll<HTMLInputElement>('input[name=sample]') ?? [])
    const buttons = Array.from(this.querySelectorAll<HTMLButtonElement>('[data-mode]'))
    const phone = matchMedia('(pointer: coarse)').matches
    const scheme = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
    const palette = () => document.documentElement.dataset.palette ?? 'whale'
    const read = () => {
      const query = new URLSearchParams(location.search)
      const requested = query.get('mode')
      const mode: Mode = requested === 'touch' || requested === 'desktop' ? requested : phone ? 'touch' : 'desktop'
      const key = query.get('component')
      return { mode, key: validPage(key) ? (pageAliases.get(key) ?? key) : '' }
    }
    let { mode, key } = read()
    const onlyDevice = this.dataset.onlyDevice
    if (doc) {
      key = validPage(this.dataset.component) ? this.dataset.component! : ''
      if (onlyDevice === 'touch' || onlyDevice === 'desktop') mode = onlyDevice
    }
    if (sample) key = choices.find((choice) => choice.value === new URLSearchParams(location.search).get('sample'))?.value ?? 'select'
    let frame: HTMLIFrameElement | undefined
    // 桌面浏览器里的触控预览放进 iPhone 17 Pro 外框（屏幕 402×874pt，与模拟器同尺寸）；真手机上直接铺满，不套外框
    const framed = () => mode === 'touch' && !phone
    let fit: ResizeObserver | undefined
    let ready = false
    let focusOnReady = false
    let timer = 0
    const panel = this.closest('.home-lab')?.querySelector<HTMLElement>('.token-panel')
    const tokens = panel && tokenPanel(panel, () => {
      if (!frame) open()
      else syncTokens()
    })
    function syncTokens() {
      if (ready && tokens) {
        frame?.contentWindow?.postMessage({ type: 'nacre.tokens', theme: tokens.theme }, location.origin)
      }
    }
    const caption = () => {
      if (sample) return ready ? t('运行中', 'Running', '実行中', '執行中') : ''
      const device = mode === 'touch' ? t('触控', 'Touch', 'タッチ', '觸控') : t('桌面', 'Desktop', 'デスクトップ', '桌面')
      return name.textContent + t('，', ', ', '、', '，') + device
    }
    const update = () => {
      this.dataset.device = mode
      tokens?.setDevice(mode)
      for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.mode === mode))
      if (poster && key === 'select') poster.src = '/specimens/' + specimen + '-' + mode + '-' + scheme() + '.webp'
      if (posterPhone && key === 'select' && framed()) posterPhone.src = '/specimens/' + specimen + '-iphone-' + scheme() + '.webp'
      posterBox?.classList.toggle('has-iphone', !!posterPhone && framed())
      slot.setAttribute('aria-busy', String(!!frame && !ready))
      if (sample) this.dataset.ready = String(ready)
      this.dataset.running = String(ready || (sample && key !== 'select'))
      if (frame && !ready) status.textContent = t('正在加载…', 'Loading…', '読み込み中…', '正在載入…')
      else if (sample || (doc && frame)) status.textContent = caption()
      else if (doc) status.textContent = t('在浏览器里运行真实组件。', 'Runs the real component in your browser.', 'ブラウザーで実際に操作できます。', '在瀏覽器中執行真實元件。')
      else status.textContent = t('画廊已就绪', 'Gallery ready', '準備完了', '畫廊已就緒')
    }
    const address = () => {
      if (doc) return
      const url = new URL(location.href)
      url.searchParams.set('mode', mode)
      if (sample) {
        url.searchParams.set('sample', key)
        history.replaceState(history.state, '', url)
        return
      }
      if (key) url.searchParams.set('component', key)
      else url.searchParams.delete('component')
      if (url.href !== location.href) history.pushState(null, '', url)
    }
    const failed = () => {
      clearTimeout(timer)
      frame?.remove()
      frame = undefined
      ready = false
      this.dataset.failed = 'true'
      this.dataset.running = String(sample && key !== 'select')
      slot.setAttribute('aria-busy', 'false')
      status.textContent = t('示例加载失败。', 'Could not load the example.', '読み込めませんでした。', '範例載入失敗。')
      run.textContent = t('重试', 'Retry', '再試行', '重試')
      run.removeAttribute('aria-disabled')
      run.hidden = false
    }
    const open = (intent: 'auto' | 'switch' | 'run' = 'auto') => {
      const transferFocus = intent === 'run'
      clearTimeout(timer)
      const url = new URL('/runtime/', location.origin)
      url.search = new URLSearchParams({ nacre: '1', scene: this.dataset.scene!, mode, component: key, lang: this.dataset.lang!, scheme: scheme(), palette: palette(), ...(this.dataset.scene === 'gallery' ? { autofocus: '1' } : {}), ...(framed() ? { device: 'iphone' } : {}) }).toString()
      frame = document.createElement('iframe')
      frame.title = sample || doc
        ? t(name.textContent + ' 交互示例', 'Interactive ' + name.textContent, name.textContent + ' デモ', name.textContent + ' 互動範例')
        : t('Nacre UI 组件画廊', 'Nacre UI gallery', 'Nacre UI ギャラリー', 'Nacre UI 元件畫廊')
      frame.allow = 'clipboard-write'
      frame.src = url.href
      const pending = frame
      frame.addEventListener('error', () => { if (frame === pending && !ready) failed() }, { once: true })
      // 404 / 503 等错误页照样触发 load、不触发 error：同源时看页面里有没有 NSH 的启动清单，没有就立即进失败态，不等 15 秒超时
      frame.addEventListener('load', () => {
        if (frame !== pending || ready) return
        try { if (!pending.contentDocument?.getElementById('nsh-fetch')) failed() } catch { /* 跨源读不到时交给超时 */ }
      })
      ready = false
      focusOnReady = transferFocus
      this.dataset.failed = 'false'
      fit?.disconnect()
      if (framed()) {
        const device = iphone(frame)
        slot.replaceChildren(device)
        fit = fitDevice(device, slot)
      } else slot.replaceChildren(frame)
      this.style.removeProperty('--sample-height')
      slot.classList.toggle('has-iphone', framed())
      run.hidden = !transferFocus
      // Keep keyboard focus on the initiating button until the player can receive it.
      run.setAttribute('aria-disabled', 'true')
      timer = window.setTimeout(failed, 15000)
      update()
      // 手动运行时让卡片连同菜单展开区域进入视口。自动加载不能改变阅读位置。
      if (sample && intent !== 'auto') slot.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
    for (const button of buttons) button.addEventListener('click', () => {
      const next = button.dataset.mode as Mode
      if (next === mode) return
      mode = next
      address()
      if (frame || this.dataset.failed === 'true') open('switch')
      else update()
    })
    const showChoice = (choice: HTMLInputElement) => {
      choice.checked = true
      key = choice.value
      name.textContent = choice.dataset.name!
      for (const pane of this.closest('.home-lab')!.querySelectorAll<HTMLElement>('[data-code-sample], [data-sample-hint]')) {
        pane.hidden = (pane.dataset.codeSample ?? pane.dataset.sampleHint) !== key
      }
    }
    for (const choice of choices) {
      choice.addEventListener('change', () => {
        if (!choice.checked) return
        showChoice(choice)
        address()
        open('switch')
      })
    }
    run.addEventListener('click', () => { if (!frame || ready) open('run') })
    // 也允许直接点预览图启动。键盘和读屏沿用「运行示例」入口。
    posterBox?.addEventListener('click', () => {
      run.focus({ preventScroll: true })
      run.click()
    })
    window.addEventListener('message', (event) => {
      if (event.origin !== location.origin || !frame || event.source !== frame.contentWindow) return
      if (sample && !framed() && event.data?.type === 'nacre.size' && typeof event.data.key === 'number') {
        this.style.setProperty('--sample-height', event.data.key + 'px')
      }
      if (event.data?.type === 'nacre.ready') {
        clearTimeout(timer)
        ready = true
        update()
        syncTokens()
        // 整页画廊：页面上还没有别的焦点（刚打开、刚刷新）时把键盘交给画廊，直接按 ↑↓ 就能选组件
        if (this.dataset.scene === 'gallery' && (document.activeElement === document.body || document.activeElement === null)) frame.focus({ preventScroll: true })
        if (focusOnReady && document.activeElement === run) {
          const first = frame.contentDocument?.querySelector<HTMLElement>('[tabindex="0"]:not([aria-disabled="true"]),button:not([disabled])')
          if (first) first.focus({ preventScroll: true })
          else frame.focus({ preventScroll: true })
        }
        run.hidden = true
        run.removeAttribute('aria-disabled')
        if (!sample && key && key !== event.data.key)
          status.textContent = t('此设备没有该页面，已打开画廊目录。', 'This page is unavailable on this device. Showing the catalog.', 'この端末では利用できないため、一覧を表示しています。', '此裝置沒有該頁面，已開啟畫廊目錄。')
      }
      if (event.data?.type === 'nacre.palette' && typeof event.data.key === 'string' && event.data.key !== palette()) {
        const known = document.querySelector<HTMLInputElement>(`.nacre-palette input[value="${CSS.escape(event.data.key)}"]`)
        if (known) {
          if (event.data.key === 'whale') delete document.documentElement.dataset.palette
          else document.documentElement.dataset.palette = event.data.key
          try { localStorage.setItem('nacre-palette', event.data.key) } catch {}
        }
      }
      // 画廊精简组件页的「查看文档」：整页跳到站点的组件文档页（引入、API、键盘与无障碍在那里）
      if (event.data?.type === 'nacre.doc' && validPage(event.data.key) && !event.data.key.startsWith('category/')) {
        location.assign(route('components/' + event.data.key))
        return
      }
      if (!sample && event.data?.type === 'nacre.page' && validPage(event.data.key) && key !== event.data.key) {
        key = event.data.key
        address()
        update()
      }
    })
    window.addEventListener('popstate', () => {
      if (sample || doc) return
      const previous = read()
      mode = previous.mode
      key = previous.key
      open()
    })
    new MutationObserver(() => {
      frame?.contentWindow?.postMessage({ type: 'nacre.scheme', scheme: scheme() }, location.origin)
      frame?.contentWindow?.postMessage({ type: 'nacre.palette', palette: palette() }, location.origin)
      if (!frame && this.dataset.failed !== 'true') update()
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] })
    for (const button of buttons) button.disabled = !!onlyDevice && button.dataset.mode !== onlyDevice
    run.disabled = false
    const picker = this.closest('.home-lab')?.querySelector<HTMLFieldSetElement>('.sample-list')
    if (picker) picker.disabled = false
    const initialChoice = choices.find((choice) => choice.value === key)
    if (initialChoice) showChoice(initialChoice)
    if ((sample && key === 'select') || doc) {
      update()
      // 首页先呈现静态卡片。用户往下阅读、直达示例或手动运行时才需要下载运行时。
      const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
      if (!saveData && key) {
        const seen = new IntersectionObserver((entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return
          seen.disconnect()
          if (!frame && this.dataset.failed !== 'true') open()
        }, { rootMargin: sample ? '0px' : '200px' })
        if (!sample || location.hash === '#workbench') seen.observe(this)
        else {
          const intent = new AbortController()
          const readOn = () => {
            intent.abort()
            if (!frame) seen.observe(this)
          }
          const options = { signal: intent.signal, passive: true }
          window.addEventListener('wheel', readOn, options)
          window.addEventListener('touchmove', readOn, options)
          window.addEventListener('hashchange', () => { if (location.hash === '#workbench') readOn() }, options)
        }
      }
    } else open()
  }
}
customElements.define('nacre-preview', NacrePreview)

/**
 * 正文里每个示例的现场渲染：滚到附近才起运行时，离开两屏以外就卸掉（每份运行时各占一份 wasm 内存），留着量到的高度不让页面跳。
 * 高度由示例自己量了报上来（nacre.size）；带浮层的页面（菜单、弹窗）给够展开的地方。
 */
class NacreExample extends HTMLElement {
  connectedCallback() {
    const { t } = language(this.dataset.lang!)
    // 没限定设备的示例跟页首预览同一套默认：触屏（coarse 指针）跑触控版
    const mode: Mode = this.dataset.device === 'touch' || this.dataset.device === 'desktop' ? this.dataset.device : matchMedia('(pointer: coarse)').matches ? 'touch' : 'desktop'
    // 省流量模式同页首预览：不自动起运行时，点「运行示例」才跑
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
    const floor = Number(this.dataset.minHeight ?? 0)
    const scheme = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
    const palette = () => document.documentElement.dataset.palette ?? 'whale'
    let frame: HTMLIFrameElement | undefined
    let measured = 0
    const height = () => Math.max(measured, floor, 64) + 'px'
    // Reserve the iframe's content height before lazy mounting. Otherwise clicking
    // “View code” can land in the example as it enters the observer's margin.
    if (!saveData) this.style.minHeight = height()
    const fit = () => { if (frame) frame.style.height = height() }
    const mount = () => {
      if (frame) return
      const url = new URL('/runtime/', location.origin)
      url.search = new URLSearchParams({ nacre: '1', scene: 'doc', inline: '1', mode, component: this.dataset.component!, example: this.dataset.example!, lang: this.dataset.lang!, scheme: scheme(), palette: palette() }).toString()
      frame = document.createElement('iframe')
      frame.title = (this.dataset.title ?? '') + (t(' 示例', ' example', ' の使用例', ' 範例'))
      frame.allow = 'clipboard-write'
      frame.src = url.href
      fit()
      this.replaceChildren(frame)
    }
    const unmount = () => {
      if (!frame) return
      this.style.minHeight = frame.style.height
      frame.remove()
      frame = undefined
      if (saveData) offer()
    }
    const offer = () => {
      const run = document.createElement('button')
      run.type = 'button'
      run.className = 'run'
      run.textContent = t('运行示例', 'Run example', '実行', '執行範例')
      run.addEventListener('click', mount)
      this.replaceChildren(run)
    }
    window.addEventListener('message', (event) => {
      if (event.origin !== location.origin || !frame || event.source !== frame.contentWindow) return
      if (event.data?.type === 'nacre.size' && typeof event.data.key === 'number') {
        measured = event.data.key
        this.style.minHeight = ''
        fit()
      }
    })
    new MutationObserver(() => {
      frame?.contentWindow?.postMessage({ type: 'nacre.scheme', scheme: scheme() }, location.origin)
      frame?.contentWindow?.postMessage({ type: 'nacre.palette', palette: palette() }, location.origin)
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] })
    const near = new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) mount() }, { rootMargin: '400px 0px' })
    const far = new IntersectionObserver((entries) => { if (entries.every((entry) => !entry.isIntersecting)) unmount() }, { rootMargin: '200% 0px' })
    if (saveData) offer()
    else near.observe(this)
    far.observe(this)
  }
}
customElements.define('nacre-example', NacreExample)
