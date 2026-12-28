import { boardKpis, boardReading, boardWords, days, hours, story, target, type BoardWords } from '../../../docs/dashboard'
import { language } from '../language'
import { Mix, Trend, sparkline } from './board'

function mountFeature(section: HTMLElement) {
  const at = <T extends Element = HTMLElement>(selector: string, host: ParentNode = section) => host.querySelector<T>(selector)!
  const words: BoardWords = boardWords(language(document.documentElement.lang).t)
  const stage = at('.feature-stage')
  const plot = at('.board-plot')
  const spark = at('.board-spark')
  const trend = new Trend(plot, words.goal)
  const mix = new Mix(at('.board-donut'), words)
  const rows = new Map(Array.from(section.querySelectorAll<HTMLElement>('[data-agent]'), (row) => [row.dataset.agent!, row]))
  const dayButtons = section.querySelectorAll<HTMLButtonElement>('[data-day]')
  let day = 0
  let index = story.rest

  function select(next: number) {
    index = next
    trend.select(index)
    const now = boardReading(day, index, words)
    at('[data-read=hour]').textContent = now.hour
    at('[data-read=total]').textContent = String(now.total)
    at('[data-read=score]').textContent = now.score + '%'
    at('[data-read=gap]').textContent = now.gap
    at('[data-read=gap]').toggleAttribute('data-miss', now.miss)
    section.querySelectorAll('[data-read=channel]').forEach((value, i) => { value.textContent = String(now.channels[i]) })
    plot.setAttribute('aria-valuenow', String(index))
    plot.setAttribute('aria-valuetext', [
      now.hour, `${words.volume} ${now.total}`, ...words.channels.map((name, i) => `${name} ${now.channels[i]}`), `${words.score} ${now.score}%`, now.gap.replace('▼ ', ''),
    ].join(' '))
  }

  function setDay(next: number) {
    day = next
    const data = days[day]!
    for (const button of dayButtons) button.setAttribute('aria-pressed', String(Number(button.dataset.day) === day))
    for (const { key, value, than } of boardKpis(day, words)) {
      at(`[data-kpi=${key}] b`).textContent = value
      at(`[data-kpi=${key}] .board-than`).textContent = than
    }
    sparkline(spark, data.total)
    trend.to([...data.channels, data.score])
    mix.to(data.byChannel)
    data.ranking.forEach(({ name, value }, place) => {
      const row = rows.get(name)!
      row.style.setProperty('--place', String(place))
      row.style.setProperty('--fill', String(value / 100))
      row.toggleAttribute('data-miss', value < target)
      at('strong', row).textContent = value + '%'
      at('.sr-only', row).textContent = value < target ? words.below : ''
    })
    select(index)
  }

  // 播放只走三个小时，停在最后一格；指针、键盘、切日期接手就停
  const button = at<HTMLButtonElement>('.feature-play')
  let timer: number | undefined
  function showPlaying(on: boolean) {
    button.dataset.enabled = String(on)
    button.title = on ? words.pause : words.play
    button.setAttribute('aria-label', button.title)
  }
  function halt() {
    clearTimeout(timer)
    timer = undefined
    showPlaying(false)
  }
  function play(step: number) {
    select(story.hours[step]!)
    if (step === story.hours.length - 1) return halt()
    timer = window.setTimeout(() => play(step + 1), story.beat)
  }
  button.addEventListener('click', () => {
    if (timer !== undefined) return halt()
    showPlaying(true)
    play(0)
  })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function syncMotion() {
    halt()
    button.parentElement!.hidden = reduced.matches
  }
  reduced.addEventListener('change', syncMotion)
  document.addEventListener('visibilitychange', () => { if (document.hidden) halt() })
  syncMotion()

  function scrub(event: PointerEvent) {
    halt()
    const next = trend.indexAt(event.clientX)
    if (next !== index) select(next)
  }
  plot.addEventListener('pointerdown', (event) => { event.preventDefault(); scrub(event) })
  plot.addEventListener('pointermove', scrub)
  plot.addEventListener('keydown', (event) => {
    const keys: Record<string, number> = {
      ArrowRight: index + 1, ArrowUp: index + 1, ArrowLeft: index - 1, ArrowDown: index - 1, Home: 0, End: hours.length - 1,
    }
    if (!Object.hasOwn(keys, event.key)) return
    event.preventDefault()
    halt()
    select(Math.max(0, Math.min(hours.length - 1, keys[event.key]!)))
  })
  for (const item of dayButtons) item.addEventListener('click', () => {
    halt()
    if (Number(item.dataset.day) !== day) setDay(Number(item.dataset.day))
  })

  // 控件只改这一块的外观；页头换了配色或深浅，这一块跟着换回去
  const root = document.documentElement
  const dock = at('.feature-dock')
  const controls = dock.querySelectorAll<HTMLButtonElement>('button:not(.feature-play)')
  function syncDock() {
    for (const control of controls) {
      const { color, scheme, shape } = control.dataset
      const active = color ? color === stage.dataset.palette : scheme ? scheme === stage.dataset.theme : shape === stage.dataset.shape
      control.setAttribute('aria-pressed', String(active))
    }
  }
  function followSite(attrs: string[]) {
    if (attrs.includes('data-palette')) stage.dataset.palette = root.dataset.palette ?? 'whale'
    if (attrs.includes('data-theme')) stage.dataset.theme = root.dataset.theme ?? 'dark'
    syncDock()
  }
  const attrs = ['data-theme', 'data-palette']
  followSite(attrs)
  new MutationObserver((records) => followSite(records.map((record) => record.attributeName!)))
    .observe(root, { attributes: true, attributeFilter: attrs })
  for (const control of controls) control.addEventListener('click', () => {
    const { color, scheme, shape } = control.dataset
    if (color) stage.dataset.palette = color
    if (scheme) stage.dataset.theme = scheme
    if (shape) { stage.dataset.shape = shape; trend.repaint() }
    syncDock()
  })
  dock.hidden = false

  setDay(0)
  new ResizeObserver(() => sparkline(spark, days[day]!.total)).observe(spark)
  // 引线的长度按文字宽度算，字体到了再画一次
  document.fonts.ready.then(() => mix.repaint())
}

const feature = document.querySelector<HTMLElement>('.home-featured')
if (feature) mountFeature(feature)
