import { Image, Scroll, Text, Video, View, cleanup, computed, effect, signal, untracked } from 'nsh'
import type { ImageAsset, ScrollRef, ViewRef } from 'nsh'
import { Dialog as ModalLayer } from 'nsh/base'
import { fullText } from './fullText'
import { handFocus } from './focusMemory'
import { WindowFocusContext, useWindowKeymap, whenActive } from './Activity'
import { Button } from './Button'
import { Divider } from './Divider'
import { EmptyState } from './EmptyState'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { IconButton } from './IconButton'
import { MediaButton } from './MediaButton'
import { trackPopup } from './menu'
import { closeOnce, holdPressesOnLeave, leavingPointer, scrimPress } from './leaveGuard'
import { useOverlayWindow } from './overlayWindow'
import { MOTION, Presence, presenceMotion } from './motion'
import type { Leave } from './motion'
import { Skeleton } from './Skeleton'
import { TEXT_SIZE, TOUCH } from './textSize'
import { ToastLayer } from './Toast'
import { TouchMediaViewer } from './touch/MediaViewer'
import { joinText, textParts, uiText, type PartedText } from '../text'
import { SeparatedText } from './SeparatorDot'

export type MediaViewerItem = {
  /** 稳定的键：切换、缩略图条按它复用 */
  key: string
  /** 图片能缩放、平移；视频用系统的播放控件 */
  kind: 'image' | 'video'
  /** 可直接加载的地址（视频只认字符串地址）；还没换到签名地址时给空串，中间按加载中画 */
  src: string | ImageAsset
  /**
   * 宽除以高：图没到时占位按它画，图到了大小不跳。不知道就不给，先按 4:3（视频 16:9）占位
   */
  aspectRatio?: number
  /** 拿不到地址时写原因（「文件已过期」）：中间显示这句话和「重试」。地址能用、图自己加载不出来时不用给，查看器会显示「图片打不开」 */
  failed?: string
  /** 标题：文件名；不给时读「图片」「视频」。也是缩略图的读屏名 */
  title?: string
  /** 标题下一行的小字：发送人、时间；几段时传数组，段间画分隔圆点 */
  subtitle?: PartedText
}

export type MediaViewerAction = {
  /** 稳定的键，也用来拼 testID */
  key: string
  /** 桌面图标钮的读屏名和悬停提示，手机操作表里的文字 */
  label: string
  /** 桌面顶栏图标钮用的图标；手机长按的操作表只显示文字 */
  icon: IconName
  /** 选中时调用，拿到当前这一项 */
  onSelect: (item: MediaViewerItem) => void
}

export type MediaViewerProps = {
  /** 浏览的全部图片与视频，按顺序左右切换 */
  items: readonly MediaViewerItem[]
  /** 当前项下标；null 关着 */
  index: number | null
  /** 切到另一项（按钮、方向键、缩略图条、手机滑动） */
  onIndexChange: (index: number) => void
  /** 用户想关（关闭钮、Esc、空格、点空白；手机单击、下拉），把 index 改成 null */
  onClose: () => void
  /** 针对当前项的操作（在浏览器中打开、保存）：桌面排在顶栏关闭钮前，手机长按图片从底部操作表选 */
  actions?: readonly MediaViewerAction[]
  /** 按下「重试」时调用，用来重新换地址；不给也会按原地址再加载一次 */
  onRetry?: (item: MediaViewerItem) => void
  /** 桌面：顶栏让出窗口的系统标题栏（macOS 红绿灯在左），height 是顶栏高、left 是左侧留白。默认 44 / 0 */
  chromeInset?: { height: number; left: number }
}

const ZOOM_MIN = 1
const ZOOM_MAX = 4
const ZOOM_STEP = 1.5
/** 放大后按一下方向键，画面移动视口的几分之几 */
const PAN_STEP = 0.25
const THUMB = 48
const THUMB_GAP = 8

/** 视频只认字符串地址 */
export const videoSrc = (item: MediaViewerItem): string => (typeof item.src === 'string' ? item.src : '')

const mediaTitle = (item: MediaViewerItem): string => item.title || uiText(item.kind === 'video' ? 'ui.media.video' : 'ui.media.image')

/** 占位的宽高比：调用方给的，或者常见的 4:3、16:9 */
export const placeholderRatio = (item: MediaViewerItem): number => item.aspectRatio ?? (item.kind === 'video' ? 16 / 9 : 4 / 3)

export type MediaLoad = {
  /** 每次重试加一：媒体按它换一份，同一个地址才会再请求一次 */
  attempt: () => number
  /** 还没画出来，也没有失败 */
  loading: () => boolean
  /** 打不开的原因；重试期间仍留着，等这一次有了结果再换 */
  failure: () => string | undefined
  retrying: () => boolean
  retry: () => void
  loaded: () => void
  broke: () => void
}

/** 一项媒体加载到哪一步，桌面和手机共用。换了地址从头算；调用方写了 `failed` 时以它为准 */
export function mediaLoad(item: () => MediaViewerItem, onRetry: () => ((item: MediaViewerItem) => void) | undefined): MediaLoad {
  const state = signal<'loading' | 'ready' | 'broken'>('loading')
  const attempt = signal(0)
  const retrying = signal(false)
  let seen = untracked(() => ({ src: item().src, failed: item().failed }))
  effect(() => {
    const next = { src: item().src, failed: item().failed }
    // 调用方常常每次都现拼一份 items：对象换了，地址和原因没变，图不会重新加载，结果要留着
    const same = next.src === seen.src && next.failed === seen.failed
    seen = next
    untracked(() => {
      if (!same) state.set('loading')
      // 重试以后又给了同一个原因：这一次也没拿到，停止转圈
      if (!same || next.failed) retrying.set(false)
    })
  })
  const failure = () => {
    if (item().failed) return item().failed
    if (state() === 'broken' || retrying()) return uiText(item().kind === 'video' ? 'ui.media.video_failed' : 'ui.media.image_failed')
    return undefined
  }
  const settle = (next: 'ready' | 'broken') => {
    state.set(next)
    retrying.set(false)
  }
  return {
    attempt,
    loading: () => state() === 'loading' && !failure(),
    failure,
    retrying,
    retry: () => {
      retrying.set(true)
      state.set('loading')
      attempt.update((n) => n + 1)
      onRetry()?.(untracked(item))
    },
    loaded: () => settle('ready'),
    broke: () => settle('broken'),
  }
}

const IMAGE_PAD_X = 80
const IMAGE_PAD_Y = 24

/** 放大后用方向键移动画面；这个方向上已经到图的边（或者整张都看得见）时返回 false */
type Nudge = (dx: number, dy: number) => boolean

function Stage(props: {
  item: MediaViewerItem
  zoom: number
  onZoom: (scale: number) => void
  onRetry?: (item: MediaViewerItem) => void
  /** 重试成功、「重试」钮消失时，它要是拿着键盘焦点就交出去 */
  onFocusLost: () => void
  nudge: (move: Nudge) => void
}) {
  const size = signal({ width: 0, height: 0 })
  const natural = signal({ width: 0, height: 0 })
  const dragging = signal(false)
  let scroll: ScrollRef | null = null
  const pan = signal({ x: 0, y: 0 })
  let offset = { x: 0, y: 0 }
  /** 方向键正在移过去的位置：连按几下从它往下算，不从半路上算 */
  let aim: { x: number; y: number; away: number } | null = null
  let grab = { x: 0, y: 0, ox: 0, oy: 0 }
  /** 滚动层上次报的倍数：捏合改了才往外报，平移时不报 */
  let scale = ZOOM_MIN
  const load = mediaLoad(() => props.item, () => props.onRetry)
  const isImage = computed(() => props.item.kind === 'image')
  // 跟着地址走，不跟着条目对象走：同一个地址重量一遍，图会先缩回占位的大小，视频的宽高就再也没有了
  const source = computed(() => props.item.src)
  effect(() => {
    const src = source()
    load.attempt()
    natural.set({ width: 0, height: 0 })
    if (!isImage() || !src) return
    let live = true
    Image.getSize(src).then(
      (px) => {
        if (live) natural.set({ width: px.width, height: px.height })
      },
      () => {},
    )
    return () => {
      live = false
    }
  })
  let retryFocused = false
  effect(() => {
    if (load.failure() || !retryFocused) return
    retryFocused = false
    props.onFocusLost()
  })
  /** 按宽高比放进内边距之内的最大一块 */
  const contain = (ratio: number) => {
    const box = { width: Math.max(0, size().width - IMAGE_PAD_X * 2), height: Math.max(0, size().height - IMAGE_PAD_Y * 2) }
    const width = Math.min(box.width, box.height * ratio)
    return { width, height: width / ratio }
  }
  // 图片按 contain 排进内边距之内，Image 视图就是图片本身：视图外的留白算「空白」，点了关闭
  const fit = () => {
    const px = natural()
    if (px.width <= 0 || px.height <= 0) return null
    const shown = contain(px.width / px.height)
    return shown.width > 0 ? shown : null
  }
  const placeholder = () => contain(natural().height > 0 ? natural().width / natural().height : placeholderRatio(props.item))
  const panTo = (x: number, y: number) => {
    const { width, height } = untracked(size)
    const zoom = props.zoom
    const next = { x: Math.min(width * (zoom - 1), Math.max(0, x)), y: Math.min(height * (zoom - 1), Math.max(0, y)) }
    offset = next
    aim = null
    pan.set(next)
    scroll?.scrollTo({ ...next, animated: false })
  }
  /** 图居中放在舞台里，放大后它的两条边落在这两个偏移上；整条边都看得见时没有可移动的范围 */
  const range = (view: number, image: number) => {
    const start = ((view - image) / 2) * props.zoom
    const end = ((view + image) / 2) * props.zoom - view
    return end - start > 1 ? { start, end } : null
  }
  props.nudge((dx, dy) =>
    untracked(() => {
      if (!isImage() || load.failure() || props.zoom <= ZOOM_MIN) return false
      const view = size()
      const image = fit() ?? placeholder()
      const from = aim ?? offset
      const move = (at: number, by: number, limits: { start: number; end: number } | null, viewport: number) => {
        if (by === 0 || !limits) return at
        return Math.max(limits.start, Math.min(limits.end, at + by * viewport * PAN_STEP))
      }
      const next = { x: move(from.x, dx, range(view.width, image.width), view.width), y: move(from.y, dy, range(view.height, image.height), view.height) }
      // 往左按却被推向右（还没进到图的左边），也算这边到头了
      if ((next.x - from.x) * dx < 1 && (next.y - from.y) * dy < 1) return false
      aim = { ...next, away: Infinity }
      offset = next
      pan.set(next)
      scroll?.scrollTo({ ...next, animated: true })
      return true
    }),
  )
  return (
    <View class="flex-1 min-h-0" onLayout={(e) => size.set({ width: e.bounds.size.width, height: e.bounds.size.height })}>
      <If when={load.loading()}>
        {/* 占位和图一样大、居中；图或视频画出来就盖住它 */}
        <View testID="viewer-loading" class="absolute inset-0 items-center justify-center" style={{ pointerEvents: 'none' }}>
          <Skeleton delayed style={placeholder()} />
        </View>
      </If>
      <If when={!load.failure() || load.retrying()}>
        <Each of={[load.attempt()]} key={(attempt) => attempt}>
          {() => (
            <If
              when={isImage()}
              else={
                <View class="flex-1 items-center justify-center">
                  <If when={videoSrc(props.item)}>
                    {/* 按视频自己的宽高比定大小，上下左右不露播放器的黑边 */}
                    <Video
                      testID="viewer-video"
                      src={videoSrc(props.item)}
                      controls
                      onLoad={(e) => {
                        natural.set({ width: e.size.width, height: e.size.height })
                        load.loaded()
                      }}
                      onError={() => load.broke()}
                      class="rounded-lg"
                      style={{ objectFit: 'contain', ...placeholder() }}
                    />
                  </If>
                </View>
              }
            >
              <Scroll
                testID="viewer-zoom"
                class="flex-1"
                minimumZoomScale={ZOOM_MIN}
                maximumZoomScale={ZOOM_MAX}
                zoomScale={props.zoom}
                centerContent
                scrollbar={false}
                accessibilityValue={{ text: `${Math.round(pan().x)},${Math.round(pan().y)}` }}
                ref={(node) => {
                  scroll = node
                }}
                onScroll={(e) => {
                  if (untracked(dragging)) return
                  if (e.zoomScale !== scale) {
                    scale = e.zoomScale
                    props.onZoom(scale)
                  }
                  if (aim) {
                    // 还在往目标移；到了，或者离目标越来越远（用户自己滚了），就不再按目标算
                    const away = Math.hypot(e.offset.x - aim.x, e.offset.y - aim.y)
                    aim = away < 1 || away > aim.away ? null : { ...aim, away }
                    if (aim) return
                  }
                  offset = e.offset
                  pan.set(e.offset)
                }}
              >
                <View
                  testID="viewer-pan"
                  class={fit() ? 'items-center justify-center' : 'px-20 py-6'}
                  style={{ width: size().width, height: size().height, cursor: props.zoom > ZOOM_MIN ? (dragging() ? 'grabbing' : 'grab') : undefined }}
                  onMoveShouldSetResponder={() => props.zoom > ZOOM_MIN}
                  onResponderGrant={(e) => {
                    grab = { x: e.pageX, y: e.pageY, ox: offset.x, oy: offset.y }
                    dragging.set(true)
                  }}
                  onResponderMove={(e) => panTo(grab.ox - (e.pageX - grab.x), grab.oy - (e.pageY - grab.y))}
                  onResponderRelease={() => dragging.set(false)}
                  onResponderTerminate={() => dragging.set(false)}
                >
                  <Image
                    testID="viewer-image"
                    src={props.item.src}
                    class={fit() ? '' : 'flex-1'}
                    style={{ objectFit: 'contain', width: fit()?.width, height: fit()?.height }}
                    // 只为挡住点按：点图片不关查看器。它不是按钮，不进 Tab 顺序
                    focusable={false}
                    onPress={() => {}}
                    onLoad={() => load.loaded()}
                    onError={() => load.broke()}
                  />
                </View>
              </Scroll>
            </If>
          )}
        </Each>
      </If>
      <If when={load.failure()}>
        {(reason) => (
          <View class="absolute inset-0 items-center justify-center" style={{ pointerEvents: 'box-none' }}>
            <EmptyState
              testID="viewer-failed"
              size="sm"
              art="error"
              title={reason()}
              action={
                <View onFocusIn={() => { retryFocused = true }} onFocusOut={() => { retryFocused = false }}>
                  <Button testID="viewer-retry" icon="refresh" loading={load.retrying()} onPress={() => load.retry()}>{uiText('ui.retry.action')}</Button>
                </View>
              }
            />
          </View>
        )}
      </If>
    </View>
  )
}

/** 舞台两侧的切换：常驻（不只在悬停时出现），到头隐藏；浮在图片上，用浮层外观 */
function SideButton(props: { side: 'left' | 'right'; onPress: () => void; onFocusChange: (focused: boolean) => void; viewRef: (node: ViewRef) => void }) {
  const left = () => props.side === 'left'
  return (
    <View class={`absolute inset-y-0 justify-center ${left() ? 'left-4' : 'right-4'}`}>
      <IconButton
        testID={left() ? 'viewer-prev' : 'viewer-next'}
        viewRef={(node) => props.viewRef(node)}
        onFocus={() => props.onFocusChange(true)}
        onBlur={() => props.onFocusChange(false)}
        icon={left() ? 'chevron-left' : 'chevron-right'}
        label={uiText(left() ? 'ui.media.previous' : 'ui.media.next')}
        variant="float"
        size="lg"
        round
        onPress={() => props.onPress()}
      />
    </View>
  )
}

/** 底部缩略图条：当前项描边高亮，点击直接跳转；当前项滚到中间。整条只占一个 Tab 停靠点，停在当前项（组件标准 8.3） */
function Filmstrip(props: { items: readonly MediaViewerItem[]; index: number; onPick: (index: number) => void }) {
  let scroll: ScrollRef | null = null
  const width = signal(0)
  // 方向键由查看器接。翻到另一张，原来那张就不能停了；焦点还在条上的，跟到新的当前项
  const window = useOverlayWindow()
  const thumbs = new Map<string, ViewRef>()
  let inside = false
  const shown = computed(() => props.items[props.index]?.key)
  effect(() => {
    const key = shown()
    if (key !== undefined && inside) handFocus(window, () => thumbs.get(key))
  })
  effect(() => {
    const index = props.index
    const viewport = width()
    if (scroll && viewport > 0) scroll.scrollTo({ x: Math.max(0, index * (THUMB + THUMB_GAP) - (viewport - THUMB) / 2), animated: true })
  })
  return (
    <Scroll
      testID="viewer-filmstrip"
      horizontal
      scrollbar={false}
      ref={(node) => {
        scroll = node
      }}
      onLayout={(e) => width.set(e.bounds.size.width)}
      onFocusIn={() => { inside = true }}
      onFocusOut={() => { inside = false }}
      class="h-18 shrink-0"
      contentClass="grow flex-row justify-center items-center px-4 gap-2"
    >
      <Each of={[...props.items]} key={(media) => media.key}>
        {(media, i) => (
          <MediaButton
            testID={`viewer-thumb-${i()}`}
            viewRef={(node) => thumbs.set(untracked(media).key, node)}
            accessibilityLabel={mediaTitle(media())}
            selected={i() === props.index}
            focusable={i() === props.index}
            onPress={() => props.onPick(i())}
            radius="md"
            width={THUMB}
            height={THUMB}
            overlay={media().kind === 'image' ? undefined : <Icon name="play" size={18} color="muted-foreground" />}
          >
            <If when={media().kind === 'image'}>
              <Image src={media().src} class="w-full h-full" style={{ objectFit: 'cover' }} />
            </If>
          </MediaButton>
        )}
      </Each>
    </Scroll>
  )
}

function DesktopLayer(props: { viewer: MediaViewerProps; leave: Leave }) {
  const v = props.viewer
  // 开着时背后的抽屉不把查看器里的点击当成点外面
  trackPopup(() => true)
  const fade = presenceMotion(props.leave, { enter: MOTION.fadeIn, exit: () => MOTION.fadeOut, holds: false })
  const stage = presenceMotion(props.leave, { enter: MOTION.popIn, exit: () => MOTION.popOut })
  // 开始收起以后，里面不再接按键和点击（组件标准 3.18）
  holdPressesOnLeave(props.leave)
  const close = closeOnce(props.leave, () => v.onClose())
  // 关闭动画期间 index 已是 null：停在最后一项上淡出
  let lastIndex = 0
  const index = () => {
    const i = v.index
    if (i !== null && i >= 0 && i < v.items.length) lastIndex = i
    return lastIndex
  }
  const count = () => v.items.length
  const current = () => v.items[index()]
  const title = () => { const item = current(); return item ? mediaTitle(item) : '' }
  const fullTitle = fullText(title)
  const go = (next: number) => {
    if (untracked(props.leave.leaving)) return
    if (next !== untracked(index) && next >= 0 && next < untracked(count)) v.onIndexChange(next)
  }
  const step = (delta: number) => go(untracked(index) + delta)
  const zoom = signal(1)
  // 焦点（WCAG 2.4.3）：打开时落在关闭钮上，这时按空格也是关闭；Tab 只在查看器里转、关掉后回到触发它的那张图，由模态层管
  let closeRef: ViewRef | undefined
  const focusClose = () => {
    const timer = setTimeout(() => closeRef?.focus(), 0)
    cleanup(() => clearTimeout(timer))
  }
  focusClose()
  /** 有键盘焦点的那颗切换钮。翻到头它就没了，焦点交给另一颗 */
  let sideFocused: 'left' | 'right' | null = null
  const sideRefs: { left?: ViewRef; right?: ViewRef } = {}
  // 换了一张才回到原大
  const shownKey = computed(() => current()?.key)
  effect(() => {
    shownKey()
    untracked(() => zoom.set(1))
  })
  effect(() => {
    const at = index()
    const last = count() - 1
    const gone = (sideFocused === 'left' && at <= 0) || (sideFocused === 'right' && at >= last)
    if (!gone) return
    const next = sideFocused === 'left' ? 'right' : 'left'
    sideFocused = null
    const timer = setTimeout(() => (last > 0 ? sideRefs[next] : closeRef)?.focus(), 0)
    return () => clearTimeout(timer)
  })
  let nudge: Nudge = () => false
  const isImage = () => current()?.kind === 'image'
  const zoomBy = (factor: number) => zoom.set(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, untracked(zoom) * factor)))
  const zoomText = () => `${Math.round(zoom() * 100)}%`
  const inset = () => v.chromeInset ?? { height: 44, left: 0 }

  const keys = useWindowKeymap()
  // 别的窗口聚焦时解绑：那边按的键不归这里
  const windowFocused = WindowFocusContext()
  whenActive(() =>
    effect(() => {
      if (!windowFocused()) return
      return keys.bind({
        // 放大后方向键先移动画面，到图的边了再切
        left: () => { if (!nudge(-1, 0)) step(-1) },
        right: () => { if (!nudge(1, 0)) step(1) },
        home: () => go(0),
        end: () => go(untracked(count) - 1),
        up: () => { nudge(0, -1) },
        down: () => { nudge(0, 1) },
        space: () => close(),
        'mod+=': () => zoomBy(ZOOM_STEP),
        'mod+-': () => zoomBy(1 / ZOOM_STEP),
        'mod+0': () => zoom.set(1),
      })
    }),
  )
  // 自己接 Esc：交给模态层关，它会立刻收走，退场就没了
  whenActive(() =>
    effect(() => {
      if (windowFocused()) return keys.bind('escape', () => close(), { when: 'always' })
    }),
  )

  return (
    <ModalLayer open animation="none" accessibilityLabel={uiText('ui.media.viewer')} closeOnEscape={windowFocused()} onOpenChange={close} class="absolute inset-0">
      <View
        testID="media-viewer"
        accessibilityLabel={uiText('ui.media.viewer')}
        // 实色：透明底的图、「打不开」这类文字都不能衬着后面页面的字（组件标准 5.8）
        class="absolute inset-0 bg-background"
        style={fade.style}
        focusable={false}
        onPress={scrimPress(() => close())}
      >
        <View class="shrink-0 pr-3 flex-row items-center gap-2" style={{ height: inset().height, paddingLeft: inset().left + 12, ...leavingPointer(props.leave) }} focusable={false} onPress={() => {}}>
          <View class="flex-1 min-w-0">
            <Text testID="viewer-title" class={`truncate ${TEXT_SIZE.body} font-medium text-foreground`} tooltip={fullTitle.tip()} onTextLayout={fullTitle.onTextLayout}>{title()}</Text>
            <If when={textParts(current()?.subtitle ?? '').length > 0}>
              <SeparatedText class={`truncate ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`} parts={current()?.subtitle ?? ''} />
            </If>
          </View>
          <Text testID="viewer-count" class={`px-2 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`${index() + 1}/${count()}`}</Text>
          <If when={isImage()}>
            <View class="flex-row items-center">
              <IconButton icon="minus" label={uiText('ui.media.zoom_out')} shortcut="⌘-" testID="viewer-zoom-out" disabled={zoom() <= ZOOM_MIN} onPress={() => zoomBy(1 / ZOOM_STEP)} />
              <Button
                variant="ghost"
                size="sm"
                testID="viewer-zoom-fit"
                accessibilityLabel={joinText([zoomText(), uiText('ui.media.zoom_fit')])}
                tooltip={uiText('ui.media.zoom_fit')}
                shortcut="⌘0"
                onPress={() => zoom.set(1)}
                class="min-w-12 px-1 tabular-nums"
              >
                {zoomText()}
              </Button>
              <IconButton icon="plus" label={uiText('ui.media.zoom_in')} shortcut="⌘=" testID="viewer-zoom-in" disabled={zoom() >= ZOOM_MAX} onPress={() => zoomBy(ZOOM_STEP)} />
            </View>
          </If>
          <Divider vertical length="md" testID="viewer-divider" class="mx-1" />
          <Each of={[...(v.actions ?? [])]} key={(action) => action.key}>
            {(action) => (
              <IconButton
                icon={action().icon}
                label={action().label}
                testID={`viewer-action-${action().key}`}
                onPress={() => {
                  const media = untracked(current)
                  if (media) action().onSelect(media)
                }}
              />
            )}
          </Each>
          <IconButton icon="close" label={uiText('ui.common.close')} shortcut="Esc" testID="viewer-close" viewRef={(node) => { closeRef = node }} onPress={() => close()} />
        </View>
        <View class="flex-1 min-h-0" style={{ ...stage.style, ...leavingPointer(props.leave) }}>
          <If when={current()}>
            {(media) => (
              <Each of={[media()]} key={(m) => m.key}>
                {(m) => (
                  <Stage
                    item={m()}
                    zoom={zoom()}
                    onZoom={(scale) => zoom.set(scale)}
                    onRetry={v.onRetry ? (item) => v.onRetry?.(item) : undefined}
                    onFocusLost={() => setTimeout(() => closeRef?.focus(), 0)}
                    nudge={(move) => { nudge = move }}
                  />
                )}
              </Each>
            )}
          </If>
          <If when={index() > 0}>
            <SideButton side="left" viewRef={(node) => { sideRefs.left = node }} onFocusChange={(on) => { sideFocused = on ? 'left' : null }} onPress={() => step(-1)} />
          </If>
          <If when={index() < count() - 1}>
            <SideButton side="right" viewRef={(node) => { sideRefs.right = node }} onFocusChange={(on) => { sideFocused = on ? 'right' : null }} onPress={() => step(1)} />
          </If>
        </View>
        <If when={count() > 1}>
          <Filmstrip items={v.items} index={index()} onPick={go} />
        </If>
      </View>
      <ToastLayer open={!props.leave.leaving()} returnFocus={() => closeRef} />
    </ModalLayer>
  )
}

/**
 * 图片与视频查看器：盖住整个窗口，左右切换一组媒体。
 * 桌面（参照 macOS Quick Look / Slack）：跟随浅深色；顶栏标题、页码、缩放（⌘= / ⌘- / ⌘0、触控板捏合）、操作与关闭；←/→ 或两侧按钮切换，放大后方向键先移动画面，底部缩略图条跳转；Esc、空格或关闭按钮退出。
 * 是平台的模态层：Tab 只在里面转，关掉后焦点回到触发它的图。图没到时放骨架，打不开时写原因和「重试」。
 * 手机（参照微信）：黑底全屏，左右滑翻页，双指 / 双击缩放，单击或下拉关闭，长按从底部操作表选 actions；视频页用系统播放控件，左上角关闭。
 */
export function MediaViewer(props: MediaViewerProps) {
  if (TOUCH) return TouchMediaViewer(props)
  return <Presence when={props.index !== null && props.items.length > 0}>{(_, leave) => <DesktopLayer viewer={props} leave={leave} />}</Presence>
}
