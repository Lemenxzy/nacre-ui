import { language } from './language'
import { tokenPanel } from './token-panel'
import { fitDevice, iphone } from './iphone'
import { followTheme, runtimeFrame, scheme } from './runtime-frame'
type Mode = 'desktop' | 'touch'

class NacrePreview extends HTMLElement {
  connectedCallback() {
    const { t, specimen } = language(this.dataset.lang!)
    const sample = this.dataset.scene === 'sample'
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
    const query = new URLSearchParams(location.search)
    const requested = query.get('mode')
    const onlyDevice = this.dataset.onlyDevice
    const defaultMode = phone ? 'touch' : 'desktop'
    let mode: Mode = onlyDevice === 'touch' || onlyDevice === 'desktop' ? onlyDevice : requested === 'touch' || requested === 'desktop' ? requested : defaultMode
    let key = sample ? choices.find((choice) => choice.value === query.get('sample'))?.value ?? 'select' : this.dataset.component!
    let frame: HTMLIFrameElement | undefined
    // 桌面浏览器里的触控预览放进 iPhone 17 Pro 外框（屏幕 402×874pt，与模拟器同尺寸）；真手机上直接铺满，不套外框
    const framed = () => mode === 'touch' && !phone
    let fit: ResizeObserver | undefined
    let ready = false
    let focusOnReady = false
    let settle = () => {}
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
      else if (sample || frame) status.textContent = caption()
      else status.textContent = t('在浏览器里运行真实组件。', 'Runs the real component in your browser.', 'ブラウザーで実際に操作できます。', '在瀏覽器中執行真實元件。')
    }
    const address = (updateSample = true) => {
      if (!sample) return
      const url = new URL(location.href)
      if (mode === defaultMode) url.searchParams.delete('mode')
      else url.searchParams.set('mode', mode)
      if (updateSample) url.searchParams.set('sample', key)
      history.replaceState(history.state, '', url)
    }
    if (requested === defaultMode) address(false)
    const failed = () => {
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
      settle()
      const runtime = runtimeFrame({ scene: this.dataset.scene!, mode, component: key, lang: this.dataset.lang!, ...(framed() ? { device: 'iphone' } : {}) }, failed)
      frame = runtime.frame
      settle = runtime.settle
      frame.title = t(name.textContent + ' 交互示例', 'Interactive ' + name.textContent, name.textContent + ' デモ', name.textContent + ' 互動範例')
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
        settle()
        ready = true
        update()
        syncTokens()
        if (focusOnReady && document.activeElement === run) {
          const first = frame.contentDocument?.querySelector<HTMLElement>('[tabindex="0"]:not([aria-disabled="true"]),button:not([disabled])')
          if (first) first.focus({ preventScroll: true })
          else frame.focus({ preventScroll: true })
        }
        run.hidden = true
        run.removeAttribute('aria-disabled')
      }
    })
    followTheme(() => frame, () => { if (!frame && this.dataset.failed !== 'true') update() })
    for (const button of buttons) button.disabled = !!onlyDevice && button.dataset.mode !== onlyDevice
    run.disabled = false
    const picker = this.closest('.home-lab')?.querySelector<HTMLFieldSetElement>('.sample-list')
    if (picker) picker.disabled = false
    const initialChoice = choices.find((choice) => choice.value === key)
    if (initialChoice) showChoice(initialChoice)
    if (!sample || key === 'select') {
      update()
      // 首页先呈现静态卡片。用户往下阅读、直达示例或手动运行时才需要下载运行时。
      const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
      if (!saveData) {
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
    let frame: HTMLIFrameElement | undefined
    let measured = 0
    const height = () => Math.max(measured, floor, 64) + 'px'
    // Reserve the iframe's content height before lazy mounting. Otherwise clicking
    // “View code” can land in the example as it enters the observer's margin.
    if (!saveData) this.style.minHeight = height()
    const fit = () => { if (frame) frame.style.height = height() }
    const mount = () => {
      if (frame) return
      const runtime = runtimeFrame({ scene: 'doc', inline: '1', mode, component: this.dataset.component!, example: this.dataset.example!, lang: this.dataset.lang! }, () => {})
      runtime.settle()
      frame = runtime.frame
      frame.title = (this.dataset.title ?? '') + (t(' 示例', ' example', ' の使用例', ' 範例'))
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
    followTheme(() => frame)
    const near = new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) mount() }, { rootMargin: '400px 0px' })
    const far = new IntersectionObserver((entries) => { if (entries.every((entry) => !entry.isIntersecting)) unmount() }, { rootMargin: '200% 0px' })
    if (saveData) offer()
    else near.observe(this)
    far.observe(this)
  }
}
customElements.define('nacre-example', NacreExample)
