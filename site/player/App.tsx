import { proseIsEnglish } from '../../docs/locale'
import { canonicalPageKey } from '../../docs/page-aliases'
import { Scroll, Text, View, batch, effect, host, mount, safeArea, signal } from 'nsh'
import { ContextMenuHost, TEXT_SIZE, TOUCH, ToastHost } from 'nacre-ui'
import { examplesForDevice } from '../../docs/types'
import type { DocExample } from '../../docs/types'
import { InviteCard } from '../../docs/pages/select.examples'
import { ReplyEditor } from '../../docs/pages/button.examples'
import { TrafficReport } from '../../docs/pages/segmented.examples'
import { Gallery } from '../../example/Gallery'
import { TouchGallery } from '../../example/gallery/TouchGallery'
import { hasTouchPage } from '../../example/gallery/TouchCatalog'
import { applyInitialLocale } from '../../example/gallery/lang'
import { DESKTOP_PAGES, PAGES } from '../../example/gallery/pages'
import { PRESETS, applyInitialTheme, applyPreset, applyPreviewTokens, applyScheme, preset } from '../../example/gallery/themes'
import type { PresetKey } from '../../example/gallery/themes'
import { TILES } from '../../example/gallery/tiles'
import { useOwnWindow } from '../../example/gallery/tiles/overlay'

const params = host.params
const key = canonicalPageKey(typeof params.component === 'string' ? params.component : '')
const start = TOUCH ? (hasTouchPage(key) ? key : 'catalog') : (DESKTOP_PAGES.some((p) => p.key === key) ? key : 'overview')
const scheme = params.scheme === 'dark' ? 'dark' : 'light'
const navigate = (page: string) => host.post('nacre.page', page)
applyInitialTheme()
// 站点顶栏的配色：未指定时用站点默认的紫色，与外壳一致
const palette = (value: unknown): PresetKey | undefined => PRESETS.find((p) => p.key === value)?.key
// 站点发来的色板记在 synced 里，只把画廊里用户自己换的品牌回传给站点，避免两边互相回声
let synced: PresetKey = palette(params.palette) ?? 'whale'
host.on('nacre.palette', (value) => {
  const key = palette(value)
  if (!key) return
  synced = key
  if (key !== preset()) applyPreset(key)
})
if (params.sample && !params.doc) {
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

/** 示例里弹的通知、右键菜单由应用根上的这两件画。没有它们，点了什么都不出现 */
function ExampleHosts() {
  return (
    <>
      <ToastHost />
      <ContextMenuHost />
    </>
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
  if (params.doc) {
    // 组件文档页：只跑这一页的示例，不加载整个画廊（标题、简介、API 在文档页上）
    const page = PAGES.find((p) => p.key === key)
    const doc = page?.doc?.kind === 'component' ? page.doc : undefined
    const available = doc ? examplesForDevice(doc, TOUCH ? 'touch' : 'desktop') : []
    const titleOf = (example: DocExample) => (proseIsEnglish(locale) ? doc?.en?.examples[example.fn]?.title : undefined) ?? example.title
    const render = (example: DocExample) => {
      const Example = page?.examples?.[example.fn]
      return Example ? <Example /> : null
    }
    // 正文里每个示例各跑一份：按内容高，量到的高度报给站点，站点把 iframe 撑到这个高
    if (params.inline) {
      const example = available.find((item) => item.fn === params.example) ?? available[0]
      return (
        <View testID={`site-${key}-inline-${example?.fn ?? ''}`} class="flex-1 bg-background" style={{ paddingTop: safeArea().top, paddingBottom: safeArea().bottom }}>
          <View class="p-6" classList={{ 'items-start': !TOUCH && !example?.wide }} onLayout={(e) => host.post('nacre.size', Math.ceil(e.bounds.size.height))}>
            {example ? render(example) : null}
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
                    {states ? <Scroll horizontal testID={`site-${key}-pan-${example().fn}`}><View class="px-6">{render(example())}</View></Scroll> : render(example())}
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
  if (params.sample) {
    const Sample = key === 'button' ? ReplyEditor : key === 'segmented' ? TrafficReport : InviteCard
    // 预览在可用区域居中，手机让开状态栏与 Home 指示条。
    return (
      <View testID={`site-${key}-sample`} class="flex-1 items-center justify-center bg-surface px-4" style={TOUCH ? { paddingTop: safeArea().top, paddingBottom: safeArea().bottom } : undefined}>
        <View class="w-full items-center shrink-0 py-4" onLayout={e => host.post('nacre.size', Math.ceil(e.bounds.size.height))}>
          <Sample />
        </View>
      </View>
    )
  }
  return TOUCH ? <TouchGallery initialPage={start} onNavigate={navigate} /> : <Gallery initialPage={start} onNavigate={navigate} scheme={scheme} embedded autoFocus={params.autofocus === true} onOpenDoc={(page) => host.post('nacre.doc', page)} />
})
// 入口第一轮里的 setTheme 会被随后到达的打包主题盖掉（FINDINGS 115）：下一轮再套品牌
// 套上之后才开始回传画廊里的品牌切换，免得把初始的「中性」发给站点
setTimeout(() => {
  applyPreset(synced)
  effect(() => {
    const key = preset()
    if (key === synced) return
    synced = key
    host.post('nacre.palette', key)
  })
}, 0)
host.post('nacre.ready', params.doc || params.tile ? key : start)
