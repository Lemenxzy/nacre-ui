import { language } from './language'
import { leaveForWall } from './wall-return'
import { fitDevice, iphone } from './iphone'
import { followTheme, runtimeFrame } from './runtime-frame'
import { playTiles } from './tile-film'
import { tokenSliders } from './token-panel'

type Mode = 'desktop' | 'touch'
type Knobs = Partial<Record<Mode, Record<string, string[]>>>
/** room 是点开以后要多高，whole 是舞台按它给足，reach 是菜单向下伸到哪，above 是上方留给通知的高度，hug 是按内容的宽居中 */
type Rooms = Partial<Record<Mode, Record<string, { room?: number; whole?: boolean; reach?: number; above?: number; hug?: boolean }>>>

/** 舞台按内容高，再小的示例也留这么高 */
const LEAST = 160
/** 快速就绪的示例不闪加载提示 */
const LOADING_DELAY = 1000

class NacreBench extends HTMLElement {
  connectedCallback() {
    const { t } = language(this.dataset.lang!)
    const find = <T extends HTMLElement>(selector: string) => this.querySelector<T>(selector)!
    const component = this.dataset.component!
    const only = this.dataset.onlyDevice as Mode | undefined
    const knobs: Knobs = JSON.parse(this.dataset.knobs!)
    const rooms: Rooms = JSON.parse(this.dataset.rooms!)
    const slot = find('.frame-slot')
    const stage = find('.bench-stage')
    const status = find('[role=status]')
    const retry = find('.bench-retry')
    const flat = this.querySelector<HTMLFieldSetElement>('.bench-flat')
    const picker = find<HTMLLabelElement>('.bench-picker')
    const count = find('.bench-count')
    const select = picker.querySelector('select')!
    const panel = find('.bench-adjust')
    const body = find('#bench-adjust')
    const skip = document.querySelector<HTMLAnchorElement>('.bench-skip')!
    const heading = document.querySelector<HTMLHeadingElement>('.bench-title h1')!
    const toggles = Array.from(this.querySelectorAll<HTMLButtonElement>('.bench-toggle'))
    const modes = Array.from(this.querySelectorAll<HTMLButtonElement>('[data-mode]'))
    const radios = Array.from(flat?.querySelectorAll('input') ?? [])
    const options = Array.from(select.options)
    const phone = matchMedia('(pointer: coarse)').matches
    const fits = (mode: Mode) => options.filter(option => !option.dataset.device || option.dataset.device === mode)

    const query = new URLSearchParams(location.search)
    const asked = options.find(option => option.value === query.get('example'))
    const defaultMode = only ?? (phone ? 'touch' : 'desktop')
    let requested = query.get('mode')
    let mode: Mode = only ?? (requested === 'touch' || requested === 'desktop' ? requested : (asked?.dataset.device as Mode | undefined) ?? defaultMode)
    let example = (asked && fits(mode).includes(asked) ? asked : fits(mode)[0]!).value

    let frame: HTMLIFrameElement | undefined
    let settle = () => {}
    let ready = false
    let fit: ResizeObserver | undefined
    let floor = 0
    // 桌面浏览器里的触控示例放进 iPhone 外框；真手机上直接铺满
    const framed = () => mode === 'touch' && !phone
    const tell = (message: object) => { if (ready) frame?.contentWindow?.postMessage(message, location.origin) }
    const sliders = tokenSliders(panel, () => {
      tell({ type: 'nacre.tokens', theme: sliders.theme })
      soon()
    })
    sliders.setDevice(mode)
    sliders.load(mode, param => query.get(param))

    // 切示例、换设备、拖滑条都就地更新链接，不多占历史。连着拖时攒一下再写：浏览器限制短时间内的改写次数
    let pending = 0
    const address = () => {
      clearTimeout(pending)
      const url = new URL(location.href)
      for (const name of ['example', 'mode', ...Array.from(panel.querySelectorAll('input'), input => input.dataset.param!)]) url.searchParams.delete(name)
      if (example !== fits(mode)[0]!.value) url.searchParams.set('example', example)
      // 不把当前浏览器或示例推断出的设备带给打开链接的人
      if (mode !== defaultMode && mode === requested) url.searchParams.set('mode', mode)
      for (const [name, value] of Object.entries(sliders.changes)) url.searchParams.set(name, value)
      if (url.href !== location.href) history.replaceState(history.state, '', url)
    }
    const soon = () => {
      clearTimeout(pending)
      pending = window.setTimeout(address, 150)
    }
    panel.addEventListener('change', address)

    const nameOf = () => options.find(option => option.value === example)!.text
    const render = () => {
      this.dataset.device = mode
      const available = fits(mode)
      const index = available.findIndex(option => option.value === example)
      for (const option of options) option.hidden = option.disabled = !available.includes(option)
      select.value = example
      count.querySelector('b')!.textContent = index + 1 + '/' + available.length
      select.setAttribute('aria-label', count.textContent!)
      select.title = nameOf()
      picker.querySelector('.bench-current')!.textContent = nameOf()
      for (const radio of radios) {
        radio.checked = radio.value === example
        radio.disabled = radio.parentElement!.hidden = !available.some(option => option.value === radio.value)
      }
      for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === mode))
      // 只留看得出变化的滑条，一条都没有就不留右栏
      const effective = knobs[mode]?.[example] ?? []
      const adjustable = effective.length > 0
      for (const input of panel.querySelectorAll('input')) input.closest('label')!.hidden = !effective.includes(input.name)
      panel.hidden = skip.hidden = toggles[0]!.hidden = !adjustable
      this.classList.toggle('has-adjust', adjustable)
      arrange()
    }
    /** 平铺放得下一行就平铺，放不下收成下拉 */
    const arrange = () => {
      if (!flat) return
      flat.hidden = false
      picker.hidden = true
      const labels = radios.map(radio => radio.parentElement!).filter(label => !label.hidden)
      flat.style.setProperty('--segments', String(labels.length))
      const room = flat.parentElement!.clientWidth
      if (flat.scrollWidth > room + 1) {
        flat.hidden = true
        picker.hidden = false
        return
      }
      const chosen = labels.find(label => label.querySelector('input')!.checked)!
      flat.style.setProperty('--at', chosen.offsetLeft + 'px')
      flat.style.setProperty('--size', chosen.offsetWidth + 'px')
    }
    new ResizeObserver(arrange).observe(find('.bench-examples'))

    /** 这个示例怎么摆。舞台在右栏旁边时至少和右栏一样高：内容居中按整块舞台算 */
    const placement = () => {
      const { room = 0, whole = false, reach = 0, above = 0, hug = false } = rooms[mode]?.[example] ?? {}
      const beside = !panel.hidden && panel.offsetTop < stage.offsetTop + stage.offsetHeight
      // 右栏被拉得和舞台一样高，量它里面的内容
      const need = body.offsetTop + body.offsetHeight - panel.offsetTop + parseFloat(getComputedStyle(panel).paddingBottom)
      return { fn: example, floor: Math.max(LEAST, whole ? room : 0, beside && !body.hidden ? Math.ceil(need) : 0), room, reach, above, hug }
    }
    const announce = () => {
      const available = fits(mode)
      const at = available.findIndex(option => option.value === example) + 1
      status.classList.add('sr-only')
      status.textContent = t(`示例：${nameOf()}，第 ${at} 个，共 ${available.length} 个`, `Example: ${nameOf()}, ${at} of ${available.length}`, `使用例：${nameOf()}、${available.length} 件中 ${at} 件目`, `範例：${nameOf()}，第 ${at} 個，共 ${available.length} 個`)
      if (frame) frame.title = title()
    }
    const title = () => t(`${heading.textContent}：${nameOf()}`, `${heading.textContent}: ${nameOf()}`, `${heading.textContent}：${nameOf()}`, `${heading.textContent}：${nameOf()}`)
    const open = () => {
      settle()
      retry.hidden = true
      status.textContent = ''
      status.classList.remove('sr-only')
      fit?.disconnect()
      ready = false
      slot.setAttribute('aria-busy', 'true')
      const loading = window.setTimeout(() => {
        status.textContent = t('正在加载…', 'Loading…', '読み込み中…', '正在載入…')
      }, LOADING_DELAY)
      const place = placement()
      floor = place.floor
      const runtime = runtimeFrame({
        scene: 'bench', mode, component, example, lang: this.dataset.lang!, floor: String(floor), room: String(place.room), reach: String(place.reach), above: String(place.above), hug: place.hug ? '1' : '',
        ...(framed() ? { device: 'iphone' } : {}),
      }, () => {
        clearTimeout(loading)
        slot.replaceChildren()
        frame = undefined
        slot.removeAttribute('aria-busy')
        status.textContent = t('示例加载失败。', 'Could not load the example.', '読み込めませんでした。', '範例載入失敗。')
        retry.hidden = false
      })
      frame = runtime.frame
      settle = () => {
        clearTimeout(loading)
        runtime.settle()
      }
      frame.title = title()
      slot.classList.toggle('has-iphone', framed())
      if (framed()) {
        const device = iphone(frame)
        slot.replaceChildren(device)
        fit = fitDevice(device, slot)
        stage.style.height = ''
      } else {
        slot.replaceChildren(frame)
        stage.style.height = floor + 'px'
      }
    }
    window.addEventListener('message', (event) => {
      if (event.origin !== location.origin || !frame || event.source !== frame.contentWindow) return
      if (event.data?.type === 'nacre.size' && typeof event.data.key === 'number' && !framed()) stage.style.height = Math.max(floor, event.data.key) + 'px'
      if (event.data?.type === 'nacre.ready') {
        settle()
        ready = true
        slot.removeAttribute('aria-busy')
        announce()
        tell({ type: 'nacre.example', example: placement() })
        if (Object.keys(sliders.changes).length) tell({ type: 'nacre.tokens', theme: sliders.theme })
      }
    })
    followTheme(() => frame)

    const choose = (next: string) => {
      if (next === example) return
      example = next
      render()
      address()
      // 通知挂在运行时的窗口上。切示例时换窗口，上一组的常驻横幅才不会盖到新的按钮。
      if (!frame || component === 'toast') return open()
      if (ready) announce()
      const place = placement()
      floor = place.floor
      tell({ type: 'nacre.example', example: place })
    }
    select.addEventListener('change', () => choose(select.value))
    for (const radio of radios) radio.addEventListener('change', () => { if (radio.checked) choose(radio.value) })
    for (const button of modes) button.addEventListener('click', () => {
      const next = button.dataset.mode as Mode
      if (next === mode) return
      requested = next
      mode = next
      sliders.setDevice(mode)
      if (!fits(mode).some(option => option.value === example)) example = fits(mode)[0]!.value
      render()
      address()
      open()
    })
    const fold = (open: boolean) => {
      body.hidden = !open
      this.classList.toggle('is-folded', !open)
      for (const toggle of toggles) toggle.setAttribute('aria-expanded', String(open))
    }
    for (const toggle of toggles) toggle.addEventListener('click', () => fold(body.hidden))
    skip.addEventListener('click', (event) => {
      event.preventDefault()
      fold(true)
      Array.from(panel.querySelectorAll('input')).find(input => input.offsetParent)?.focus()
    })
    retry.addEventListener('click', () => {
      open()
      heading.focus({ preventScroll: true })
    })
    leaveForWall(document.querySelector<HTMLAnchorElement>('.bench-back')!)
    playTiles(document.querySelectorAll<HTMLElement>('.bench-more li'))

    render()
    address()
    open()
    // 进页先念组件名，再往下走到「跳到调整」
    heading.focus({ preventScroll: true })
  }
}
customElements.define('nacre-bench', NacreBench)
