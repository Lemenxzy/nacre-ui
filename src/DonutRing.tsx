import { Canvas, Text, View, cleanup, computed, effect, signal, untracked } from 'nsh'
import type { CanvasRenderingContext2D } from 'nsh'
import { joinText, uiText } from '../text'
import { SurfaceToneContext } from './cardSurface'
import { CHART_DIM, CHART_LINE, chartInk, chartTextWidth, fillSurface } from './chartKit'
import { spreadY } from './chartLayout'
import { MORPH, createAlpha, createAlphas, createMorph, createSwap, mixed } from './chartMotion'
import { createPick } from './chartPick'
import { RING_STRIDE, refitRing, ringArc, ringCoords } from './chartRing'
import { LEGEND_ROW, LegendRows } from './LegendRows'
import { densityStep } from './controlMetrics'
import type { DonutChartProps, DonutSegment } from './DonutChart'
import { useEscapeFirst } from './escapeFirst'
import { FOCUS_OUTLINE } from './motion'
import { DURATION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'

const START = -Math.PI / 2
const TAU = Math.PI * 2
/** 亮着的那一段抬起多高；画布四周多留一点，抬起来不被裁掉 */
const LIFT = 4
const EDGE = LIFT + 2
/** 环外的标签：占比到 4% 才写，最多 8 段；环的半径不到 44 就改用清单 */
const LABEL = { least: 0.04, most: 8, radius: 44, elbow: 10, gap: 6 }
/** 清单的宽；整块窄于 420 时清单放到环下面，环至少留 110 高 */
const LIST = { width: 220, stack: 420, gap: 12, ring: 110, least: 76 }
/** 占满容器时内圈是外圈的几成 */
const HOLE = 0.64

type RingProps = DonutChartProps & {
  color: (segment: DonutSegment) => string
  describe: (segment: DonutSegment) => string
  amount: (value: number) => string
}

/**
 * 可以指向、点击，或者在环外写名称的环形图（库内部件，由 DonutChart 按参数选用）。
 * 按角度判断指着哪一段：图形还在动时按此刻画着的位置算。亮着的段抬起、其余变淡，扫过去时从一段平滑交给下一段
 */
export function DonutRing(props: RingProps) {
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  const surface = SurfaceToneContext()
  const box = signal({ w: 0, h: 0 })
  const area = signal({ w: 0, h: 0 })
  const fills = () => props.labels !== undefined
  const total = computed(() => props.segments.reduce((sum, s) => sum + amountOf(s), 0))
  const share = (s: DonutSegment) => (total() > 0 ? amountOf(s) / total() : 0)
  const percent = (s: DonutSegment) => {
    const p = share(s) * 100
    return p > 0 && p < 1 ? '<1%' : `${Math.round(p)}%`
  }
  const find = (key: string | null | undefined) => props.segments.find((s) => s.key === key)

  // ——— 哪一段亮着 ———
  // 记的是键，不是第几段：数据换了顺序，亮着的还是同一段
  const pick = createPick({ active: () => props.active, keys: () => props.segments.map((s) => s.key), report: (key) => props.onActiveChange?.(key), heard: () => props.onActiveChange !== undefined })
  const lit = computed(() => find(pick.active())?.key ?? null)

  // ——— 尺寸 ———
  const labelText = (s: DonutSegment) => `${s.label}  ${percent(s)}`
  const labelled = () => props.segments.filter((s) => share(s) >= LABEL.least)
  const labelW = computed(() => Math.ceil(Math.max(0, ...labelled().map((s) => chartTextWidth(labelText(s))))))
  const outside = (w: number) => w / 2 - labelW() - LABEL.elbow - LABEL.gap - LIFT
  const listed = computed(() => fills() && (props.labels === 'list' || props.segments.length > LABEL.most || (box().w > 0 && outside(box().w) < LABEL.radius)))
  const stacked = () => box().w > 0 && box().w < LIST.stack
  const rows = computed(() => props.segments.map((s) => ({ key: s.key, label: s.label, color: props.color(s), value: percent(s), trailing: props.amount(s.value), testID: id(`item-${s.key}`) })))
  /** 上下排时清单多高：环让到最小（least）能放全就放全，还放不下才滚动 */
  const listH = () => {
    const all = props.segments.length * LEGEND_ROW
    const room = box().h - LIST.gap
    return all + LIST.least <= room ? all : Math.min(all, Math.max(LEGEND_ROW * 2.5, room - LIST.ring))
  }
  const geo = computed(() => {
    if (!fills()) {
      const d = props.size ?? 120 + densityStep() * 4
      return { cx: d / 2, cy: d / 2, r: d / 2, inner: d / 2 - (props.thickness ?? Math.min(d / 2, 12 + densityStep())), ready: true }
    }
    const { w, h } = area()
    const r = Math.max(24, Math.min(h / 2 - EDGE, listed() ? w / 2 - EDGE : outside(w)))
    return { cx: w / 2, cy: h / 2, r, inner: props.thickness === undefined ? r * HOLE : Math.max(0, r - props.thickness), ready: w > 0 && h > 0 && box().w > 0 }
  })

  // ——— 动效 ———
  const morph = createMorph(() => {
    if (!geo().ready) return null
    const to = ringCoords(props.segments.map((s) => s.value), 0)
    const meta = props.segments.map((s) => ({ key: s.key, look: props.color(s) }))
    return { to, base: to.map(() => 0), meta, id: JSON.stringify(meta.map((s) => s.key)) }
  }, refitRing)
  const perKey = (value: (key: string) => number) => () => [...(morph.meta() ?? []), ...props.segments].map((s) => [s.key, value(s.key)] as const)
  const lift = createAlphas(perKey((key) => (lit() === key ? 1 : 0)))
  const alpha = createAlphas(perKey((key) => (lit() === null || lit() === key ? 1 : CHART_DIM)))
  /** 段与段之间的缝；只剩一段时跟着变形淡掉，不在 12 点留一道口子 */
  const seam = createAlpha(() => props.segments.filter((s) => amountOf(s) > 0).length > 1, MORPH.duration)
  const track = createAlpha(() => total() === 0)

  // ——— 环外的标签 ———
  /** 左右两侧分别按角度落点竖向排开，再从环外折到文字 */
  const placed = computed(() => {
    if (!fills() || listed() || !geo().ready) return []
    const { cx, cy, r } = geo()
    let turn = 0
    const wants = props.segments.flatMap((s) => {
      const mid = START + (turn + share(s) / 2) * TAU
      turn += share(s)
      if (share(s) < LABEL.least) return []
      const [x, y] = [Math.cos(mid), Math.sin(mid)]
      return [{ key: s.key, right: x >= 0, ax: cx + x * (r + LIFT + 1), ay: cy + y * (r + LIFT + 1), ey: cy + y * (r + LABEL.elbow), text: labelText(s) }]
    })
    return [true, false].flatMap((side) => {
      const group = wants.filter((l) => l.right === side)
      const ys = spreadY(group.map((l) => ({ y: l.ey, h: CHART_LINE })), 0, area().h)
      const ex = side ? cx + r + LABEL.elbow : cx - r - LABEL.elbow
      return group.map((l, k) => {
        const w = Math.ceil(chartTextWidth(l.text))
        return { ...l, ex, ey: ys[k] + CHART_LINE / 2, x: side ? ex + LABEL.gap : ex - LABEL.gap - w, y: ys[k], w }
      })
    })
  })
  const swap = createSwap(
    placed,
    () => (geo().ready ? `${area().w}x${area().h}` : ''),
    (a, b) => a.length === b.length && a.every((l, i) => l.key === b[i].key && l.text === b[i].text && Math.abs(l.x - b[i].x) < 0.5 && Math.abs(l.y - b[i].y) < 0.5),
  )

  /** 这一点指着哪一段。抬起来的那段外沿多算 4 */
  const hit = (px: number, py: number): string | null => {
    const label = swap.shown().find((l) => px >= l.x - 2 && px <= l.x + l.w + 2 && py >= l.y && py <= l.y + CHART_LINE)
    // 换数据的头几帧里标签还是旧的：那一段已经没了就不算指到
    if (label) return find(label.key)?.key ?? null
    const { cx, cy, r, inner } = geo()
    const d = Math.hypot(px - cx, py - cy)
    if (d < inner) return null
    const turn = ((Math.atan2(py - cy, px - cx) - START) / TAU + 1) % 1
    // 图形在动时按此刻画着的分区算，看到哪段就是哪段
    const now = morph.now()
    const part = now?.meta.find((_, k) => turn >= now.coords[k * RING_STRIDE] && turn < now.coords[k * RING_STRIDE + 1])
    const key = find(part?.key)?.key ?? null
    return key === null || d > r + (lit() === key ? LIFT : 0) ? null : key
  }
  /** 指针在图里的位置；移出、改用方向键后为 null */
  let pointer: { x: number; y: number } | null = null
  const point = (to: { x: number; y: number } | null) => {
    const was = pointer ? hit(pointer.x, pointer.y) : undefined
    pointer = to
    pick.point(to && hit(to.x, to.y), was)
  }
  // 指针停着不动时换了数据：图形停下后按原处重新认是哪一段，不然亮着的和指着的不是同一段
  let settling: ReturnType<typeof setTimeout> | undefined
  const settle = () => {
    settling = setTimeout(() => {
      settling = undefined
      if (pointer) pick.settle(hit(pointer.x, pointer.y))
      // 等的时候又换了一次数据：再等它停下
      if (Date.now() < untracked(morph.ends)) settle()
    }, Math.max(0, untracked(morph.ends) - Date.now()))
  }
  effect(() => {
    if (morph.ends() > 0 && geo().ready && settling === undefined) settle()
  })
  cleanup(() => clearTimeout(settling))

  const draw = (c: CanvasRenderingContext2D) => {
    const { cx, cy, r, inner, ready } = geo()
    if (!ready || !morph.ready()) return
    c.translate(EDGE, EDGE)
    const band = (outer: Parameters<typeof c.arc>[2], from: Parameters<typeof c.arc>[3], to: Parameters<typeof c.arc>[4]) => {
      c.beginPath()
      c.arc(cx, cy, outer, from, to)
      c.arc(cx, cy, inner, to, from, true)
      c.closePath()
    }
    c.globalAlpha = track
    c.fillStyle = chartInk('chart-track')
    band(r, START, START + TAU)
    c.fill()
    c.lineWidth = 1.5
    morph.meta()?.forEach(({ key, look }, i) => {
      // 只跳过一直是 0 的；正在收掉的照画，让它收完，和命中用的是同一组分区
      const arc = ringArc(morph.mix, i)
      if (!arc) return
      const live = find(key)
      c.globalAlpha = alpha(key)
      c.fillStyle = live ? props.color(live) : look
      band(mixed(lift(key), r, r + LIFT), arc.from, arc.to)
      c.fill()
      // 用环所在的底描一道缝：小段也看得出边界
      c.globalAlpha = seam
      fillSurface(c, surface, () => c.stroke())
    })
    c.lineWidth = 1
    c.strokeStyle = chartInk('muted-foreground')
    for (const l of swap.shown()) {
      c.globalAlpha = (find(l.key) ? swap.opacity.mul(alpha(l.key)) : swap.opacity).mul(0.6)
      c.beginPath()
      c.moveTo(l.ax, l.ay)
      c.lineTo(l.ex, l.ey)
      c.lineTo(l.right ? l.ex + 3 : l.ex - 3, l.ey)
      c.stroke()
    }
  }

  // ——— 键盘与读屏 ———
  const step = (key: string) => {
    const n = props.segments.length
    if (!n) return
    const i = props.segments.findIndex((s) => s.key === lit())
    const go = (to: number) => {
      pointer = null
      pick.step(props.segments[(to + n) % n].key)
    }
    if (key === 'ArrowRight' || key === 'ArrowDown') go(i + 1)
    else if (key === 'ArrowLeft' || key === 'ArrowUp') go(i < 0 ? n - 1 : i - 1)
    else if (key === 'Home') go(0)
    else if (key === 'End') go(n - 1)
  }
  const focused = signal(false)
  useEscapeFirst(() => focused() && lit() !== null && pick.chosen(), () => {
    pointer = null
    pick.step(null)
  })
  const spoken = () => {
    const i = props.segments.findIndex((s) => s.key === lit())
    if (i < 0) return props.segments.map(props.describe).join(uiText('ui.chart.semicolon'))
    const s = props.segments[i]
    return joinText([props.describe(s), uiText('ui.chart.share', { value: percent(s) }), uiText('ui.chart.nth', { index: String(i + 1), count: String(props.segments.length) })])
  }

  // ——— 圆心 ———
  const hole = () => geo().inner * 1.6
  const center = () => {
    const s = find(lit())
    if (s) return { value: percent(s), name: s.label }
    const name = props.unit ? uiText('ui.chart.with_note', { label: uiText('ui.chart.total'), note: props.unit }) : uiText('ui.chart.total')
    // 写不下单位时只写「合计」，不截成半个词
    return { value: props.formatValue?.(total()) ?? total().toLocaleString(), name: chartTextWidth(name) * 1.2 <= hole() ? name : uiText('ui.chart.total') }
  }
  /** 全角右括号右边空着大半格，左边补上同样宽，字看起来才和上面的数居中 */
  const lean = () => (center().name.endsWith('）') ? chartTextWidth('）') * 0.6 : 0)
  /** 大字放不下时换小一号，不截断数 */
  const roomy = () => chartTextWidth(center().value, 500) * 1.4 <= hole()

  const ring = () => (
    <View
      testID={id('plot')}
      class={`items-center justify-center ${fills() ? 'flex-1 rounded-(--r-detail-sm)' : 'rounded-full'} ${FOCUS_OUTLINE}`}
      style={fills() ? undefined : { width: geo().r * 2, height: geo().r * 2 }}
      focusable
      accessible
      role={props.onOpen && props.segments.length ? 'button' : 'image'}
      accessibilityLabel={props.segments.length ? uiText('ui.chart.describe_ring', { label: props.accessibilityLabel, count: String(props.segments.length) }) : joinText([props.accessibilityLabel, uiText('ui.common.no_data')])}
      accessibilityValue={{ text: spoken() }}
      onLayout={(e) => area.set({ w: e.bounds.size.width, h: e.bounds.size.height })}
      onMouseMove={(e) => point(e.position)}
      onMouseLeave={() => point(null)}
      onFocus={() => focused.set(true)}
      onBlur={() => {
        focused.set(false)
        pick.clear()
      }}
      onKeyDown={(e) => step(e.key)}
      onPress={
        props.onOpen || TOUCH
          ? (e) => {
              // 指针按下以这一下的位置为准；键盘回车开亮着的那一段
              const clicked = e.clickCount > 0
              const key = clicked ? hit(e.position.x, e.position.y) : lit()
              if (clicked && !TOUCH) pointer = e.position
              if (key === null) return clicked ? pick.point(null) : undefined
              // 换数据途中按下、或者外面刚改选过时，亮着的可能是别的段：跟着换成打开的这一段
              // 选中时外面可能马上撤掉 onOpen：先取好用哪个开
              const open = props.onOpen
              pick.press(key, clicked)
              open?.(key)
            }
          : undefined
      }
    >
      <Canvas accessible={false} class="absolute" style={{ left: -EDGE, top: -EDGE, right: -EDGE, bottom: -EDGE, pointerEvents: 'none' }} draw={draw} />
      <View class="absolute inset-0" style={{ pointerEvents: 'none', opacity: swap.opacity }}>
        <Each of={swap.shown()} key={(l) => l.key}>
          {(l) => (
            <Text
              testID={id(`label-${l().key}`)}
              class={`absolute ${TEXT_SIZE.caption} tabular-nums whitespace-nowrap text-foreground`}
              style={{ left: l().x, top: l().y, lineHeight: CHART_LINE }}
            >
              {l().text}
            </Text>
          )}
        </Each>
      </View>
      <If when={props.children} else={
        <If when={geo().ready}>
          {() => (
            <View class="items-center" style={{ width: hole(), pointerEvents: 'none' }}>
              <Text testID={id('center-value')} class={`${roomy() ? TEXT_SIZE.title : TEXT_SIZE.small} font-semibold text-foreground tabular-nums whitespace-nowrap`}>{center().value}</Text>
              <Text testID={id('center-name')} class={`max-w-full truncate ${TEXT_SIZE.caption} text-muted-foreground`} style={{ lineHeight: CHART_LINE, paddingLeft: lean() }}>{center().name}</Text>
            </View>
          )}
        </If>
      }>
        {(children) => <View class="items-center" style={{ pointerEvents: 'none' }}>{children()}</View>}
      </If>
    </View>
  )

  return (
    <If when={fills()} else={<View testID={props.testID} class={props.class}>{ring()}</View>}>
      {() => (
        <View testID={props.testID} class={`${stacked() ? '' : 'flex-row'} ${props.class ?? 'flex-1'}`} style={{ gap: stacked() ? LIST.gap : 16 }} onLayout={(e) => box.set({ w: e.bounds.size.width, h: e.bounds.size.height })}>
          {ring()}
          <If when={listed()}>
            {() => (
              <View style={stacked() ? { height: listH() } : { width: LIST.width }}>
                <LegendRows testID={id('list')} class="flex-1" active={lit()} pick={pick} pointable onOpen={props.onOpen} items={rows()} />
              </View>
            )}
          </If>
        </View>
      )}
    </If>
  )
}

const amountOf = (s: DonutSegment) => (Number.isFinite(s.value) ? Math.max(0, s.value) : 0)
