// 首页看板的三张图：分时趋势、渠道占比、迷你走势。换数据时从此刻的形状过渡到新形状，减少动态效果时直接落位。
import { hours, target, type BoardWords } from '../../../docs/dashboard'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const round = (v: number) => Math.round(v * 100) / 100
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
const text = (x: number, y: number, value: string, anchor: string, cls = '') =>
  `<text x="${round(x)}" y="${round(y)}" text-anchor="${anchor}" class="${cls}">${value}</text>`
function node<K extends keyof SVGElementTagNameMap>(name: K, cls = '') {
  const element = document.createElementNS('http://www.w3.org/2000/svg', name)
  if (cls) element.setAttribute('class', cls)
  return element
}

/** 上边两角带圆角的一段柱子 */
function column(x: number, y: number, w: number, h: number, r: number) {
  if (h <= 0) return ''
  const c = Math.min(r, w / 2, h)
  return `M${round(x)} ${round(y + h)}V${round(y + c)}Q${round(x)} ${round(y)} ${round(x + c)} ${round(y)}H${round(x + w - c)}Q${round(x + w)} ${round(y)} ${round(x + w)} ${round(y + c)}V${round(y + h)}Z`
}

/** 单调三次曲线：过每个点，两点之间不越过它们 */
function smooth(points: { x: number; y: number }[]) {
  const slope = points.slice(1).map((p, i) => (p.y - points[i]!.y) / (p.x - points[i]!.x))
  const m = points.map((_, i) => {
    if (i === 0) return slope[0]!
    if (i === slope.length) return slope[i - 1]!
    return slope[i - 1]! * slope[i]! <= 0 ? 0 : (slope[i - 1]! + slope[i]!) / 2
  })
  slope.forEach((s, i) => {
    if (s === 0) { m[i] = m[i + 1] = 0; return }
    const size = (m[i]! / s) ** 2 + (m[i + 1]! / s) ** 2
    if (size > 9) { const t = 3 / Math.sqrt(size); m[i]! *= t; m[i + 1]! *= t }
  })
  return points.map((p, i) => {
    if (!i) return `M${round(p.x)} ${round(p.y)}`
    const q = points[i - 1]!
    const d = (p.x - q.x) / 3
    return `C${round(q.x + d)} ${round(q.y + m[i - 1]! * d)} ${round(p.x - d)} ${round(p.y - m[i]! * d)} ${round(p.x)} ${round(p.y)}`
  }).join('')
}

/** 换数据时逐帧画，返回停下的办法 */
function tween(from: number[][], to: number[][], draw: (now: number[][], done: boolean) => void) {
  if (reduced.matches) { draw(to, true); return () => {} }
  const start = performance.now()
  let frame = requestAnimationFrame(function step(time) {
    const t = Math.min(1, Math.max(0, time - start) / 300)
    const eased = 1 - (1 - t) ** 3
    draw(to.map((row, i) => row.map((v, k) => from[i]![k]! + (v - from[i]![k]!) * eased)), t === 1)
    if (t < 1) frame = requestAnimationFrame(step)
  })
  return () => cancelAnimationFrame(frame)
}

/** 分时趋势：柱读左轴，线读右轴，两边刻度共用五条水平线 */
export class Trend {
  private root = node('svg')
  private band = node('rect', 'band')
  private art = node('g')
  private axis = node('g')
  private marks = [node('g', 'mark'), node('g', 'mark')]
  private values: number[][] = []
  private index = 0
  private stop = () => {}
  private box = { left: 0, slot: 1, top: 0, bottom: 0, bar: 0, small: false, y: (_: number) => 0, line: (_: number) => 0 }
  constructor(private host: HTMLElement, private goal: string) {
    this.root.setAttribute('aria-hidden', 'true')
    this.root.append(this.band, this.art, this.axis, ...this.marks)
    host.append(this.root)
    new ResizeObserver(() => this.repaint()).observe(host)
  }
  /** 前四行是各渠道，最后一行是满意度 */
  to(values: number[][]) {
    this.stop()
    if (!this.values.length) return this.paint(values, true)
    this.root.toggleAttribute('data-moving', true)
    this.stop = tween(this.values, values, (now, done) => {
      this.root.toggleAttribute('data-moving', !done)
      this.paint(now, done)
    })
  }
  repaint() { if (this.values.length) this.paint(this.values, true) }
  select(index: number) { this.index = index; this.place() }
  indexAt(clientX: number) {
    const x = clientX - this.host.getBoundingClientRect().left - this.box.left
    return Math.max(0, Math.min(hours.length - 1, Math.floor(x / this.box.slot)))
  }
  private paint(values: number[][], settled: boolean) {
    this.values = values
    const [w, h] = [this.host.clientWidth, this.host.clientHeight]
    if (!w || !h) return
    this.root.setAttribute('viewBox', `0 0 ${w} ${h}`)
    const small = w < 460
    const left = small ? 32 : 36
    const right = w - (small ? 44 : 76)
    const [top, bottom] = [16, h - 28]
    const slot = (right - left) / hours.length
    const bar = Math.round(Math.min(36, slot * .62))
    // 停稳后每一段都落在整像素上，段间的缝才一样宽；过渡途中不取整，免得一格一格跳
    const snap = (v: number) => (settled ? Math.round(v) : v)
    const y = (v: number) => snap(top + (bottom - top) * (1 - v / 200))
    const line = (v: number) => top + (bottom - top) * (1 - v / 100)
    this.box = { left, slot, top, bottom, bar, small, y, line }
    const out: string[] = []
    for (let i = 0; i <= 4; i++) {
      // 窄图只留 0、一半和上限三条线，刻度和线一一对应
      if (small && i % 2) continue
      const at = Math.round(y(i * 50)) + (i ? .5 : -.5)
      out.push(`<path class="${i ? 'grid' : 'base'}" d="M${left} ${at}H${right}"/>`)
      out.push(text(left - 10, at + 4, String(i * 50), 'end'), text(right + 10, at + 4, i * 25 + '%', 'start'))
    }
    const corner = { square: 0, rounded: 3, soft: 6 }[this.host.closest<HTMLElement>('.feature-stage')!.dataset.shape!] ?? 3
    const score = values[4]!
    hours.forEach((_, i) => {
      const x = snap(left + slot * (i + .5) - bar / 2)
      let base = 0
      values.slice(0, 4).forEach((row, k) => {
        const from = y(base) - (k ? 1 : 0)
        base += row[i]!
        out.push(`<path fill="var(--c${k + 1})" d="${column(x, y(base), bar, Math.max(0, from - y(base)), k === 3 ? corner : 0)}"/>`)
      })
    })
    const goal = Math.round(line(target)) + .5
    out.push(`<path class="goal" d="M${left} ${goal}H${right}"/>`, text(right + 10, goal + 4, small ? target + '%' : this.goal, 'start', 'ink'))
    out.push(`<path class="score" d="${score.map((v, i) => `${i ? 'L' : 'M'}${round(left + slot * (i + .5))} ${round(line(v))}`).join('')}"/>`)
    score.forEach((v, i) => {
      if (v < target - .5) out.push(`<circle class="miss" cx="${round(left + slot * (i + .5))}" cy="${round(line(v))}" r="${small ? 4 : 5}"/>`)
    })
    this.art.innerHTML = out.join('')
    this.band.setAttribute('y', String(top))
    this.band.setAttribute('height', String(Math.max(0, bottom - top)))
    this.band.setAttribute('width', String(bar + (small ? 6 : 14)))
    this.band.setAttribute('rx', String(corner && corner + 1))
    this.place()
  }
  /** 选中的小时：竖带、加粗的时间、柱顶合计和线上的值。只有这一格写数 */
  private place() {
    const { left, slot, top, bottom, bar, small, y, line } = this.box
    if (!this.values.length || !bottom) return
    const i = this.index
    const x = left + slot * (i + .5)
    this.band.style.transform = `translateX(${round(Math.round(x - bar / 2) - (small ? 3 : 7))}px)`
    const total = sum(this.values.slice(0, 4).map((row) => row[i]!))
    const score = this.values[4]![i]!
    const miss = score < target - .5
    const marks: [string, number][] = [[String(Math.round(total)), y(total) - 8], [Math.round(score) + '%', miss ? line(score) + 21 : line(score) - 11]]
    // 数字压到线、目标线或图边时不写，下面的读数一直都有
    const free = [marks[0]![1] - 12 > line(score) + 6, miss ? marks[1]![1] < marks[0]![1] - 14 : marks[1]![1] - 10 > top - 14]
    marks.forEach(([value, at], k) => {
      const width = value.length * 7.6 + 4
      this.marks[k]!.innerHTML = !free[k] ? '' : small
        ? `<text text-anchor="middle" class="halo">${value}</text>`
        : `<rect x="${round(-width / 2)}" y="-11" width="${round(width)}" height="14"/><text text-anchor="middle">${value}</text>`
      this.marks[k]!.style.transform = `translate(${round(x)}px, ${round(at)}px)`
    })
    this.axis.innerHTML = hours.map((hour, k) => {
      if (k !== i && small && (k % 3 || Math.abs(k - i) * slot < 38)) return ''
      return text(left + slot * (k + .5), bottom + 21, hour, 'middle', k === i ? 'strong' : '')
    }).join('')
  }
}

/** 渠道占比：四段的说明固定在四角，文字贴着栏边，引线接到环上 */
export class Mix {
  private values: number[] = []
  private stop = () => {}
  constructor(private host: HTMLElement, private words: BoardWords) {
    new ResizeObserver(() => this.repaint()).observe(host)
  }
  to(values: number[]) {
    this.stop()
    this.host.setAttribute('aria-label', this.words.mix + ' ' + this.words.channels.map((name, i) => `${name} ${Math.round(values[i]! / sum(values) * 100)}%`).join(' '))
    if (!this.values.length) return this.paint(values)
    this.stop = tween([this.values], [values], ([now]) => this.paint(now!))
  }
  repaint() { if (this.values.length) this.paint(this.values) }
  private paint(values: number[]) {
    this.values = values
    const [w, h] = [this.host.clientWidth, this.host.clientHeight]
    if (!w || !h) return
    // 两边放不下说明时，说明挪到环的上下，用色块代替引线
    const tight = w < 290
    const outer = tight ? h / 2 - 28 : Math.min(66, h / 2 - 2)
    const inner = outer - 19
    const [cx, cy] = [w / 2, h / 2]
    const total = sum(values)
    const spot = (degree: number, r: number) => {
      const angle = (degree - 90) * Math.PI / 180
      return [round(cx + Math.cos(angle) * r), round(cy + Math.sin(angle) * r)] as const
    }
    const out: string[] = []
    const calls: { from: readonly [number, number]; y: number; side: number }[] = []
    // 从左上起笔，四段正好落在四个角附近
    let from = -50
    values.forEach((v, i) => {
      const to = from + v / total * 360
      const large = to - from > 180 ? 1 : 0
      out.push(`<path class="arc" fill="var(--c${i + 1})" d="M${spot(from, outer)}A${outer} ${outer} 0 ${large} 1 ${spot(to, outer)}L${spot(to, inner)}A${inner} ${inner} 0 ${large} 0 ${spot(from, inner)}Z"/>`)
      const side = i < 2 ? 1 : -1
      const y = cy + (i === 0 || i === 3 ? -1 : 1) * (tight ? h / 2 - 8 : outer * .84)
      calls.push({ from: spot(Math.max(from + 7, Math.min(to - 7, [48, 132, 228, 310][i]!)), outer + 4), y, side })
      out.push(`<path class="${tight ? 'key' : 'call'}"${tight ? ` fill="var(--c${i + 1})"` : ''}/><text class="share" x="${side > 0 ? w : tight ? 13 : 0}" y="${round(y + 4)}" text-anchor="${side > 0 ? 'end' : 'start'}">${this.words.channels[i]}\u2002<tspan>${Math.round(v / total * 100)}%</tspan></text>`)
      from = to
    })
    out.push(`<text class="sum" x="${round(cx)}" y="${round(cy + 4)}" text-anchor="middle">${Math.round(total)}</text>`, text(cx, cy + 21, this.words.chats, 'middle'))
    this.host.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${out.join('')}</svg>`
    // 引线拐一下再接到文字：文字多宽由语言定，量出来再画
    const labels = this.host.querySelectorAll<SVGTextElement>('.share')
    this.host.querySelectorAll('.key, .call').forEach((path, i) => {
      const { from: [x, startY], y, side } = calls[i]!
      if (tight) return path.setAttribute('d', `M${side > 0 ? round(w - labels[i]!.getComputedTextLength() - 13) : 0} ${round(y - 4)}h8v8h-8Z`)
      const width = labels[i]!.getComputedTextLength() + 7
      const end = side > 0 ? w - width : width
      const bend = side > 0 ? Math.min(end, x + Math.abs(y - startY)) : Math.max(end, x - Math.abs(y - startY))
      path.setAttribute('d', `M${x} ${startY}L${round(bend)} ${round(y)}H${round(end)}`)
    })
  }
}

/** 会话量旁边的迷你走势，只有一条线 */
export function sparkline(host: HTMLElement, values: number[]) {
  const [w, h] = [host.clientWidth, host.clientHeight]
  if (!w) { host.innerHTML = ''; return }
  const low = Math.min(...values)
  const span = Math.max(...values) - low || 1
  const points = values.map((v, i) => ({ x: 1 + (w - 2) * i / (values.length - 1), y: 2 + (h - 4) * (1 - (v - low) / span) }))
  host.innerHTML = `<svg viewBox="0 0 ${w} ${h}"><path d="${smooth(points)}"/></svg>`
}
