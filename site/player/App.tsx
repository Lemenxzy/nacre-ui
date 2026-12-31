import { proseIsEnglish } from '../../docs/locale'
import { canonicalPageKey } from '../../docs/page-aliases'
import { Scroll, Text, View, batch, computed, host, mount, safeArea, signal, untracked, windowSize } from 'nsh'
import type { JSX, ScrollRef } from 'nsh'
import { Scrollbar } from 'nsh/base'
import { CardSurface, ContextMenuHost, SurfaceToneContext, TEXT_SIZE, TOUCH, ToastHost, scrollbarTheme } from 'nacre-ui'
import { examplesForDevice } from '../../docs/types'
import type { DocExample } from '../../docs/types'
import { InviteCard } from '../../docs/pages/select.examples'
import { ReplyEditor } from '../../docs/pages/button.examples'
import { TrafficReport } from '../../docs/pages/segmented.examples'
import { applyInitialLocale } from '../../example/gallery/lang'
import { PAGES } from '../../example/gallery/pages'
import { PHONE_LAYOUT } from '../../example/gallery/phoneLayout'
import { PRESETS, applyInitialTheme, applyPreset, applyPreviewTokens, applyScheme, preset } from '../../example/gallery/themes'
import type { PresetKey } from '../../example/gallery/themes'
import { TILES } from '../../example/gallery/tiles'
import { useOwnWindow } from '../../example/gallery/tiles/overlay'
import { HK_TITLES } from '../src/tries'

const params = host.params
/** 示例离预览四边至少这么远。手机按系统的页边距 */
const BENCH_EDGE = TOUCH ? 16 : 24
const key = canonicalPageKey(typeof params.component === 'string' ? params.component : '')
const scheme = params.scheme === 'dark' ? 'dark' : 'light'
applyInitialTheme()
// 站点顶栏的配色：未指定时用站点默认的紫色，与外壳一致
const palette = (value: unknown): PresetKey | undefined => PRESETS.find((p) => p.key === value)?.key
let brand: PresetKey = palette(params.palette) ?? 'whale'
host.on('nacre.palette', (value) => {
  const key = palette(value)
  if (!key) return
  brand = key
  if (key !== preset()) applyPreset(key)
})
if (params.sample && !params.doc || params.bench) {
  host.on('nacre.tokens', (tokens) => applyPreviewTokens(tokens as Record<string, string>))
}
const locale = applyInitialLocale(params.lang)
applyScheme(scheme)
host.on('nacre.scheme', (value) => {
  if (value === 'dark' || value === 'light') applyScheme(value)
})

// 目录格子：一格占满整个窗口。录制脚本（scripts/tiles.mjs）在同一个窗口里依次换格子、换语言、逐步往前走
const tile = signal({ key, turn: 0 })
const tileStep = signal(TILES[key]?.poster ?? 0)
if (params.tile) {
  host.on('nacre.tile', (value) => {
    const next = value as { key: string; lang: string; step: number }
    applyInitialLocale(next.lang)
    batch(() => {
      tileStep.set(next.step)
      tile.set({ key: next.key, turn: tile().turn + 1 })
    })
  })
  host.on('nacre.step', (value) => tileStep.set(Number(value)))
  host.post('nacre.tiles', Object.fromEntries(Object.entries(TILES).map(([name, { steps, poster, touch = false, drags }]) => [name, { steps: [...steps], poster, touch, drags }])))
}

/**
 * 画廊的组件页：一次跑一个示例，换示例由站点发消息，不重开运行时。
 * floor 是站点给的最小高度，内容比它矮就居中；room 是点开以后那一层要多高，reach 是菜单展开后从内容上沿往下伸多远，放不下就把内容往上挪；
 * above 是上方留给通知栈的高度。hug 是右边比左边多空一截的，按内容的宽居中。外面多套一层横排：只写 max-w-full 时，折行的内容会量矮一行（FINDINGS 180）。
 * 位置只在量到第一次高度时定一次：示例自己展开、收起时往下长，点的那一处不跟着跑
 */
interface BenchExample { fn: string; floor: number; room: number; reach: number; above?: number; hug: boolean }
/** 给弹层留地方时，内容上下最多各空这么多；弹层再高就在里面滚。至少给到 SNUG，矮一点的弹层都放得下 */
const SLACK = 72
const SNUG = 400
const benchExample = signal<BenchExample>({ fn: typeof params.example === 'string' ? params.example : '', floor: Number(params.floor) || 0, room: Number(params.room) || 0, reach: Number(params.reach) || 0, above: Number(params.above) || 0, hug: params.hug === true })
host.on('nacre.example', (value) => benchExample.set(value as BenchExample))

function Bench() {
  const page = PAGES.find((p) => p.key === key)
  const doc = page?.doc?.kind === 'component' ? page.doc : undefined
  const available = doc ? examplesForDevice(doc, TOUCH ? 'touch' : 'desktop') : []
  const current = computed(() => available.find((item) => item.fn === benchExample().fn) ?? available[0])
  return (
    <View testID={`site-${key}-bench`} class={`flex-1 ${GROUND[current() ? toneOf(current()!) : 'background']}`} style={{ paddingTop: safeArea().top, paddingBottom: safeArea().bottom }}>
      <Each of={current() ? [current()!] : []} key={(example) => example.fn}>
        {(example) => {
          const Example = page?.examples?.[example().fn]
          const { hug } = untracked(benchExample)
          const edge = example().layout === 'thread' ? 0 : BENCH_EDGE
          const top = signal(-1)
          const place = (height: number) => {
            // 手机外框里是一整块屏幕，其余按站点给的最小高度
            const { floor, room, reach, above = 0 } = untracked(benchExample)
            const stage = params.framed === true ? windowSize().height - safeArea().top - safeArea().bottom : Math.max(floor, Math.min(room, Math.max(SNUG, height + 2 * SLACK, reach + 2 * edge)))
            if (top() < 0) top.set(Math.max(edge, above, Math.floor(Math.min((stage - height) / 2, reach ? stage - edge - reach : stage))))
            host.post('nacre.size', Math.max(stage, Math.ceil(top() + height + edge)))
          }
          return (
            <Scroll testID={`site-${key}-bench-${example().fn}`} class="flex-1">
              <View class="items-center" style={{ paddingHorizontal: ownsEdges(example()) ? 0 : edge, paddingTop: Math.max(edge, top()), paddingBottom: edge, opacity: top() < 0 ? 0 : 1 }}>
                <View testID="site-bench-content" class="w-full" classList={{ 'items-center': hug || (!TOUCH && example().wide !== true), 'max-w-[45rem]': example().wide !== true }} onLayout={(e) => place(e.bounds.size.height)}>
                  <Grounded example={example()}>{Example ? hug ? <View class="max-w-full flex-row"><View class="shrink min-w-0"><Example /></View></View> : <Example /> : null}</Grounded>
                </View>
              </View>
            </Scroll>
          )
        }}
      </Each>
      <ExampleHosts />
    </View>
  )
}

const GROUND = { background: 'bg-background', card: 'bg-card', grouped: 'bg-plane' }
/** 示例铺在哪种底上。手机照应用里的画廊：自带卡片的放在灰底上，其余当作一张白卡，里面的控件据此选自己的底色 */
function toneOf(example: DocExample): keyof typeof GROUND {
  if (!TOUCH || example.layout === 'thread') return 'background'
  const layout = PHONE_LAYOUT[example.fn]
  return layout === 'bare' || layout === 'framed' ? 'grouped' : 'card'
}
/** 消息流、手机上自带分组卡的示例，左右边距是它自己的 */
const ownsEdges = (example: DocExample) => example.layout === 'thread' || (TOUCH && PHONE_LAYOUT[example.fn] === 'bare')

function Grounded(props: { example: DocExample; children: JSX.Element }) {
  const tone = toneOf(props.example)
  return (
    <CardSurface.Provider value={tone === 'card'}>
      <SurfaceToneContext.Provider value={tone}>{props.children}</SurfaceToneContext.Provider>
    </CardSurface.Provider>
  )
}

/** 示例里弹的通知、右键菜单由应用根上的这两件画。没有它们，点了什么都不出现 */
function ExampleHosts() {
  return (
    <>
      <ToastHost />
      <ContextMenuHost />
    </>
  )
}

// 浮动条会贴着外层视口下沿，表底刚滚入时仍会挡住控件。短表用同一滚动区的独立拖条，
// 高过视口的表保留浮动条，读到中间也能拖。借用示例间距里的 16px，不推远下一项。
function StateTable(props: { id: string; children: JSX.Element }) {
  if (TOUCH) return <Scroll horizontal testID={props.id}><View class="px-6">{props.children}</View></Scroll>
  const height = signal(0)
  const atBottom = () => height() > 0 && height() <= windowSize().height
  let scroll: ScrollRef | undefined
  const bar = scrollbarTheme()
  return (
    <View class="-mb-4">
      <Scroll horizontal testID={props.id} ref={(node: ScrollRef) => { scroll = node }}
        scrollbar={!atBottom()} onLayout={(e) => height.set(e.bounds.size.height)}>
        <View class="px-6 pb-4">{props.children}</View>
      </Scroll>
      <If when={atBottom()}>
        {/* 保留原来 12px 的拖动范围，余下 4px 留给末行控件的点击区。 */}
        <Scrollbar axis="horizontal" scroll={scroll} mode="hover" motion={bar.motion} minThumbLength={bar.minThumbLength}
          class={bar.horizontal?.class} thumbClass={bar.horizontal?.thumbClass} style={{ height: 12, paddingTop: 0, paddingBottom: 0 }} />
      </If>
    </View>
  )
}

mount(() => {
  if (params.tile) {
    useOwnWindow()
    return (
      <Each of={[tile()]} key={(item) => item.turn}>
        {(item) => {
          const scene = TILES[item().key]!
          return (
            <View testID={`tile-${item().turn}`} class="flex-1 items-center" classList={{ 'justify-center': scene.align !== 'top', 'pt-6': scene.align === 'top' }}>
              {scene.render(tileStep)}
            </View>
          )
        }}
      </Each>
    )
  }
  if (params.bench) return <Bench />
  if (params.doc) {
    // 组件文档页：只跑这一页的示例，不加载整个画廊（标题、简介、API 在文档页上）
    const page = PAGES.find((p) => p.key === key)
    const doc = page?.doc?.kind === 'component' ? page.doc : undefined
    const available = doc ? examplesForDevice(doc, TOUCH ? 'touch' : 'desktop') : []
    const titleOf = (example: DocExample) => {
      if (locale === 'zh-HK') return HK_TITLES[example.title] ?? example.title
      return (proseIsEnglish(locale) ? doc?.en?.examples[example.fn]?.title : undefined) ?? example.title
    }
    const render = (example: DocExample) => {
      const Example = page?.examples?.[example.fn]
      return Example ? <Grounded example={example}><Example /></Grounded> : null
    }
    // 正文里每个示例各跑一份：按内容高，量到的高度报给站点，站点把 iframe 撑到这个高
    if (params.inline) {
      // 指南（主题、排版、层级、尺寸）没有示例，跑它跟着的那几块现场对照，占满正文宽
      const sections = page?.doc?.kind === 'guide' ? page.sections : []
      const example = available.find((item) => item.fn === params.example) ?? available[0]
      return (
        <View testID={`site-${key}-inline-${example?.fn ?? ''}`} class={`flex-1 ${GROUND[example ? toneOf(example) : 'background']}`} style={{ paddingTop: safeArea().top, paddingBottom: safeArea().bottom }}>
          <View class={sections.length ? (TOUCH ? 'px-4 py-6 gap-8' : 'p-6 gap-8') : example && ownsEdges(example) && TOUCH ? 'py-6' : 'p-6'} classList={{ 'items-start': !TOUCH && !sections.length && !example?.wide }} onLayout={(e) => host.post('nacre.size', Math.ceil(e.bounds.size.height))}>
            {example ? render(example) : null}
            {sections.map((Section) => <Section />)}
          </View>
          <ExampleHosts />
        </View>
      )
    }
    // 页首预览是这一页的画廊：全部示例一屏铺开，每块上面一行示例名；表格这类宽示例占整行，其余按内容宽并排
    // 安全区固定在滚动视口外，避免滚动时示例和滚动条穿过状态栏。
    return (
      <View class="flex-1 bg-background" style={{ paddingTop: safeArea().top, paddingBottom: safeArea().bottom }}>
        <Scroll testID={`site-${key}-doc-sample`} class="flex-1">
          <View class={`py-6 gap-x-4 gap-y-8 ${TOUCH ? '' : 'flex-row flex-wrap items-start'}`}>
            <Each of={available} key={(example) => example.fn}>
              {(example) => {
                // 消息流示例沿用消息行自己的边距，贴满预览宽度；其余示例四周留 24
                const thread = example().layout === 'thread'
                // 状态总表常比预览宽：横着滚，边距放在滚动区里面，滚到头才贴边
                const states = example().states === true
                return (
                  <View testID={`site-${key}-tile-${example().fn}`} class="gap-3 max-w-full" classList={{ 'px-6': !thread && !states, 'w-full': TOUCH || thread || states || example().wide === true }}>
                    <Text class={`${TEXT_SIZE.small} text-muted-foreground`} classList={{ 'px-6': thread || states }}>{titleOf(example())}</Text>
                    {states ? <StateTable id={`site-${key}-pan-${example().fn}`}>{render(example())}</StateTable> : render(example())}
                  </View>
                )
              }}
            </Each>
          </View>
        </Scroll>
        <ExampleHosts />
      </View>
    )
  }
  const Sample = key === 'button' ? ReplyEditor : key === 'segmented' ? TrafficReport : InviteCard
  // 预览在可用区域居中，手机让开状态栏与 Home 指示条。
  return (
    <View testID={`site-${key}-sample`} class="flex-1 items-center justify-center bg-surface px-4" style={TOUCH ? { paddingTop: safeArea().top, paddingBottom: safeArea().bottom } : undefined}>
      <View class="w-full items-center shrink-0 py-4" onLayout={e => host.post('nacre.size', Math.ceil(e.bounds.size.height))}>
        <Sample />
      </View>
    </View>
  )
})
// 入口第一轮里的 setTheme 会被随后到达的打包主题盖掉（FINDINGS 115）：下一轮再套品牌
setTimeout(() => applyPreset(brand), 0)
host.post('nacre.ready', key)
