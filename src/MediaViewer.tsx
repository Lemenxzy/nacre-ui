import { Image, Scroll, Text, Video, View, batch, cleanup, computed, createMotion, effect, platform, reduceMotion, signal, untracked, windowSize } from 'nsh'
import type { ImageAsset, Motion, PinchEvent, PressEvent, ScrollRef, ViewRef, WheelEvent } from 'nsh'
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
import { mediaFlight } from './mediaFlight'
import { MEDIA_BAR, assumedMediaSize, knownMediaSize, measureMedia, followMediaSize, mediaFrameSize, mediaPadding, openingMediaSize, rememberMediaSize } from './mediaFrame'
import type { MediaArea } from './mediaFrame'
import { ZOOM_MAX, createWheel, fitView, minScale, nudge, panBy, pannable, refit, stepScale, toggleScale, zoomTo } from './mediaZoom'
import type { MediaPoint, MediaSize, MediaView } from './mediaZoom'
import { useOverlayWindow } from './overlayWindow'
import { EMPTY_VALUE } from './format'
import { MOTION, Presence, playOn, presenceMotion, reducedFade } from './motion'
import type { Leave } from './motion'
import { DURATION, EASE, REDUCED, viewerTransition } from './motionTokens'
import { Skeleton } from './Skeleton'
import { OVERLAY_CLASS, overlayStyle } from './surface'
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
  /** 原图的像素大小，知道就给：桌面按它定大小、算倍数，不用等图加载完。图加载完以后以图为准 */
  size?: { width: number; height: number }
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
  /** 用户想关（关闭钮、Esc、空格、点遮罩；手机单击、下拉），把 index 改成 null */
  onClose: () => void
  /** 针对当前项的操作（在浏览器中打开、保存）：桌面排在顶栏关闭钮前，手机长按图片从底部操作表选 */
  actions?: readonly MediaViewerAction[]
  /** 按下「重试」时调用，用来重新换地址；不给也会按原地址再加载一次 */
  onRetry?: (item: MediaViewerItem) => void
  /**
   * 桌面的两种形态。`panel` 盖在页面上：居中的面板按图定大小，后面是遮罩。`window` 铺满所在的窗口，用在专门开来看图的窗口里：
   * 没有遮罩和关闭钮，顶栏能拖动窗口；窗口多大由调用方定
   * @default 'panel'
   */
  presentation?: 'panel' | 'window'
  /**
   * 桌面：这一项的缩略图现在在哪（查看器所在窗口的坐标）。给了就从缩略图展开、收回到缩略图；返回 null（滚出去了、还没加载）时原地淡入淡出
   */
  originOf?: (item: MediaViewerItem) => MediaArea | null | Promise<MediaArea | null>
  /** 桌面：展开完了，能操作了 */
  onEntered?: () => void
  /** 桌面：收起的动画放完了。`window` 形态在这时关窗 */
  onExited?: () => void
  /** 桌面：顶栏让出窗口的系统标题栏，height 是顶栏高，left、right 是两侧留白（macOS 红绿灯在左，Windows 的按钮在右）。默认 44 / 0 / 0 */
  chromeInset?: { height: number; left: number; right?: number }
}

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

/** 排版倍数等图停下这么久再跟上：手势途中只换变换，不重新解码 */
const REDRAW_MS = 200

type Zoomer = ReturnType<typeof createZoomer>

/** 当前这一项的倍数、位置和原图大小；顶栏的按钮、手势、按键都从这里走 */
function createZoomer(item: () => MediaViewerItem | undefined, busy: () => boolean) {
  const natural = signal<MediaSize | null>(null)
  const box = signal<MediaSize>({ width: 0, height: 0 })
  const image = () => {
    const media = item()
    return natural() ?? (media ? assumedMediaSize(media) : { width: 0, height: 0 })
  }
  const view = signal<MediaView>({ scale: 1, x: 0, y: 0, fitted: true })
  /** 图按几倍排版。平台按排版大小解码，1 就是原图像素；超过 1 的部分由变换补 */
  const drawn = signal(1)
  const gliding = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  const redraw = () => batch(() => {
    gliding.set(false)
    drawn.set(Math.min(1, untracked(view).scale))
  })
  const show = (next: MediaView, glide = false) => {
    clearTimeout(timer)
    batch(() => {
      gliding.set(glide && !untracked(reduceMotion))
      view.set(next)
    })
    timer = setTimeout(redraw, REDRAW_MS)
  }
  cleanup(() => clearTimeout(timer))
  const key = computed(() => item()?.key)
  const src = computed(() => item()?.src)
  let last: string | undefined
  effect(() => {
    const next = key()
    const from = src()
    untracked(() => batch(() => {
      natural.set((from ? knownMediaSize(from) : undefined) ?? item()?.size ?? null)
      if (next === last) return
      last = next
      view.set(fitView(image(), box()))
    }))
  })
  effect(() => {
    const pixels = image()
    const room = box()
    untracked(() => batch(() => {
      view.set(refit(view(), pixels, room))
      redraw()
    }))
  })
  const usable = () => !busy() && item()?.kind === 'image' && natural() !== null
  const to = (scale: number, at: MediaPoint, glide: boolean) =>
    untracked(() => {
      if (usable()) show(zoomTo(view(), scale, at, image(), box()), glide)
    })
  const middle = { x: 0, y: 0 }
  return {
    natural,
    box,
    image,
    view,
    drawn,
    gliding,
    usable,
    canPan: () => usable() && pannable(view(), image(), box()),
    atMin: () => view().scale <= minScale(image(), box()) + 0.001,
    atMax: () => view().scale >= ZOOM_MAX,
    by: (factor: number, at: MediaPoint) => to(untracked(view).scale * factor, at, false),
    step: (direction: 1 | -1) => untracked(() => to(stepScale(view().scale, direction, image(), box()), middle, true)),
    toggle: (at: MediaPoint = middle, whenActual: 1 | 2 = 1) => untracked(() => to(toggleScale(view(), image(), box(), whenActual), at, true)),
    actual: () => to(1, middle, true),
    fit: () => untracked(() => { if (usable()) show(fitView(image(), box()), true) }),
    pan: (dx: number, dy: number) => untracked(() => { if (usable()) show(panBy(view(), dx, dy, image(), box())) }),
    place: (x: number, y: number) => untracked(() => { if (usable()) show(panBy({ ...view(), x, y }, 0, 0, image(), box())) }),
    /** 往一个方向看过去一步；已经到边、或者整张都看得见时返回 false */
    nudge: (dx: number, dy: number) => untracked(() => {
      const next = usable() ? nudge(view(), dx, dy, image(), box()) : null
      if (next) show(next, true)
      return next !== null
    }),
  }
}

type Clip = { inset: MediaFlightClip; ms: number }
type MediaFlightClip = readonly [number, number, number, number]
const NO_CLIP: MediaFlightClip = [0, 0, 0, 0]

function Stage(props: {
  item: MediaViewerItem
  zoomer: Zoomer
  many: boolean
  clip: Clip | null
  onRetry?: (item: MediaViewerItem) => void
  /** 重试成功、「重试」钮消失时，它要是拿着键盘焦点就交出去 */
  onFocusLost: () => void
  boxRef: (node: ViewRef) => void
}) {
  const zoomer = props.zoomer
  const load = mediaLoad(() => props.item, () => props.onRetry)
  const isImage = computed(() => props.item.kind === 'image')
  const source = computed(() => props.item.src)
  const dragging = signal(false)
  let grab = { x: 0, y: 0, ox: 0, oy: 0 }
  const learn = (size: MediaSize) => {
    rememberMediaSize(props.item.src, size)
    zoomer.natural.set({ width: size.width, height: size.height })
  }
  effect(() => {
    const src = source()
    load.attempt()
    if (!isImage() || !src) return
    let live = true
    void measureMedia(src).then((size) => { if (live && size) zoomer.natural.set(size) })
    return () => { live = false }
  })
  let retryFocused = false
  effect(() => {
    if (load.failure() || !retryFocused) return
    retryFocused = false
    props.onFocusLost()
  })
  const wheel = createWheel({ web: platform.os === 'web' })
  const fromMiddle = (at: MediaPoint): MediaPoint => {
    const { width, height } = untracked(zoomer.box)
    return { x: at.x - width / 2, y: at.y - height / 2 }
  }
  const onWheel = (e: WheelEvent) => {
    const act = wheel({ x: e.delta.x, y: e.delta.y, mode: e.deltaMode, zoom: e.modifiers.platform || e.modifiers.control, time: Date.now() })
    if (!act) return
    if ('zoom' in act) zoomer.by(act.zoom, fromMiddle(e.position))
    else if (untracked(zoomer.canPan)) zoomer.pan(act.pan.x, act.pan.y)
  }
  const onPinch = (e: PinchEvent) => zoomer.by(1 + e.delta, fromMiddle(e.position))
  const onPress = (e: PressEvent) => {
    if (e.clickCount !== 2) return
    const at = fromMiddle(e.position)
    const { scale, x, y } = untracked(zoomer.view)
    const { width, height } = untracked(zoomer.image)
    if (Math.abs(at.x - x) * 2 <= width * scale && Math.abs(at.y - y) * 2 <= height * scale) zoomer.toggle(at, 2)
  }
  /** 图排版的大小，居中放；倍数和位置由变换给 */
  const laid = () => {
    const { width, height } = zoomer.image()
    const room = zoomer.box()
    const size = { width: width * zoomer.drawn(), height: height * zoomer.drawn() }
    return { ...size, left: (room.width - size.width) / 2, top: (room.height - size.height) / 2 }
  }
  const shown = () => {
    const { width, height } = zoomer.image()
    const fit = fitView({ width, height }, zoomer.box()).scale
    return { width: width * fit, height: height * fit }
  }
  const clip = () => {
    if (!props.clip) return {}
    return {
      clipPath: `inset(${props.clip.inset.map((edge) => `${edge.toFixed(2)}px`).join(' ')})`,
      ...viewerTransition('clip-path', props.clip.ms),
    }
  }
  const pad = () => mediaPadding(props.many)
  return (
    <View class="absolute inset-0">
      <View
        testID="viewer-zoom"
        ref={(node) => { if (node) props.boxRef(node) }}
        class="absolute overflow-hidden"
        style={{ left: pad().x, right: pad().x, top: pad().y, bottom: pad().y, cursor: zoomer.canPan() ? (dragging() ? 'grabbing' : 'grab') : undefined, ...clip() }}
        accessibilityValue={{ text: `${Math.round(zoomer.view().x)},${Math.round(zoomer.view().y)}` }}
        focusable={false}
        onLayout={(e) => zoomer.box.set({ width: e.bounds.size.width, height: e.bounds.size.height })}
        onWheel={onWheel}
        onPinch={onPinch}
        onPress={onPress}
        onMoveShouldSetResponder={() => zoomer.canPan()}
        onResponderGrant={(e) => {
          const { x, y } = untracked(zoomer.view)
          grab = { x: e.pageX, y: e.pageY, ox: x, oy: y }
          dragging.set(true)
        }}
        onResponderMove={(e) => zoomer.place(grab.ox + e.pageX - grab.x, grab.oy + e.pageY - grab.y)}
        onResponderRelease={() => dragging.set(false)}
        onResponderTerminate={() => dragging.set(false)}
      >
        <If when={load.loading()}>
          <View testID="viewer-loading" class="absolute inset-0 items-center justify-center" style={{ pointerEvents: 'none' }}>
            <Skeleton delayed style={shown()} />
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
                      <Video
                        testID="viewer-video"
                        src={videoSrc(props.item)}
                        controls
                        onLoad={(e) => {
                          learn(e.size)
                          load.loaded()
                        }}
                        onError={() => load.broke()}
                        class="rounded-lg"
                        style={{ objectFit: 'contain', ...shown() }}
                      />
                    </If>
                  </View>
                }
              >
                <Image
                  testID="viewer-image"
                  src={props.item.src}
                  class="absolute"
                  style={{
                    objectFit: 'contain',
                    ...laid(),
                    transform: [{ translateX: zoomer.view().x }, { translateY: zoomer.view().y }, { scale: zoomer.view().scale / zoomer.drawn() }],
                    ...viewerTransition('transform', zoomer.gliding() ? DURATION.viewerGlide : 0),
                    pointerEvents: 'none',
                  }}
                  focusable={false}
                  onLoad={(e) => {
                    learn(e.size)
                    load.loaded()
                  }}
                  onError={() => load.broke()}
                />
              </If>
            )}
          </Each>
        </If>
      </View>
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

/** 舞台两侧的切换：常驻，到头变灰、不隐藏，连点时按钮不会换位置；落在图片两侧的留白里 */
function SideButton(props: { side: 'left' | 'right'; disabled: boolean; onPress: () => void }) {
  const left = () => props.side === 'left'
  return (
    <View class={`absolute inset-y-0 justify-center ${left() ? 'left-2.5' : 'right-2.5'}`} style={{ pointerEvents: 'box-none' }}>
      <IconButton
        testID={left() ? 'viewer-prev' : 'viewer-next'}
        icon={left() ? 'chevron-left' : 'chevron-right'}
        label={uiText(left() ? 'ui.media.previous' : 'ui.media.next')}
        variant="float"
        size="lg"
        round
        disabled={props.disabled}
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
      class="h-16 shrink-0 border-t border-border"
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

type Phase = 'waiting' | 'entering' | 'open' | 'leaving'

async function areaOf(node: ViewRef | undefined): Promise<MediaArea | null> {
  const box = await node?.measure()
  return box ? { x: box.pagePosition.x, y: box.pagePosition.y, width: box.bounds.size.width, height: box.bounds.size.height } : null
}

/**
 * 展开和收起。整块面板用一组变换从缩略图放大到位：图从头到尾都实，底和按钮途中淡入。
 * 拿不到缩略图的位置就原地淡入、从 96% 放大；减少动态效果时只淡入淡出。`skip` 直接到终点
 */
function createStaging(options: {
  leave: Leave
  item: () => MediaViewerItem | undefined
  originOf: () => MediaViewerProps['originOf']
  zoomer: () => Zoomer
  frame: () => ViewRef | undefined
  box: () => ViewRef | undefined
  entered: () => void
  exited: () => void
}) {
  const phase = signal<Phase>('waiting')
  const clip = signal<Clip | null>(null)
  const { leave } = options
  const keep = (make: () => Motion) => leave.keep?.(make) ?? make()
  const panel = keep(() => createMotion({ initial: { opacity: 0 } }))
  const chrome = keep(() => createMotion())
  let run = 0
  const landed = () => {
    run++
    panel.reset()
    chrome.reset()
    batch(() => {
      clip.set(null)
      phase.set('open')
    })
    options.entered()
  }
  const gone = () => {
    run++
    options.exited()
    leave.done()
  }
  /** 缩略图到面板的变换；没有缩略图、图还没量好时是 null */
  const plan = async () => {
    const item = untracked(options.item)
    const originOf = untracked(options.originOf)
    if (!item || !originOf) return null
    const thumb = await Promise.resolve(originOf(item)).catch(() => null)
    if (untracked(reduceMotion)) return null
    const [frame, box] = await Promise.all([areaOf(untracked(options.frame)), areaOf(untracked(options.box))])
    if (!thumb || !frame || !box || thumb.width <= 0 || thumb.height <= 0) return null
    const zoomer = options.zoomer()
    return untracked(() => {
      zoomer.box.set({ width: box.width, height: box.height })
      const view = refit(zoomer.view(), zoomer.image(), { width: box.width, height: box.height })
      const span = (middle: number, length: number, room: number) => {
        const start = Math.max(0, room / 2 + middle - length / 2)
        return { start, length: Math.min(room, room / 2 + middle + length / 2) - start }
      }
      const across = span(view.x, zoomer.image().width * view.scale, box.width)
      const down = span(view.y, zoomer.image().height * view.scale, box.height)
      if (across.length <= 0 || down.length <= 0) return null
      return mediaFlight(frame, box, { x: box.x + across.start, y: box.y + down.start, width: across.length, height: down.length }, thumb)
    })
  }
  const nextFrame = () => new Promise<void>((resolve) => { requestAnimationFrame(() => resolve()) })
  const curve = (name: 'enter' | 'between') => [...EASE[name]] as [number, number, number, number]
  const enter = async () => {
    const mine = ++run
    phase.set('entering')
    const flight = await plan()
    if (mine !== run) return
    if (!flight) {
      clip.set(null)
      panel.translateX.set(0)
      panel.translateY.set(0)
      chrome.opacity.set(1)
      await playOn(panel, reducedFade({ keyframes: { opacity: [0, 1], scale: [0.96, 1] }, duration: DURATION.viewerEnter, easing: curve('enter') })).catch(() => {})
      if (mine === run) landed()
      return
    }
    panel.translateX.set(flight.translateX)
    panel.translateY.set(flight.translateY)
    panel.scale.set(flight.scale)
    chrome.opacity.set(0)
    panel.opacity.set(1)
    clip.set({ inset: flight.clip, ms: 0 })
    await nextFrame()
    if (mine !== run) return
    clip.set({ inset: NO_CLIP, ms: DURATION.viewerEnter })
    const timing = { duration: DURATION.viewerEnter, easing: curve('enter') }
    chrome.opacity.timing(1, { duration: DURATION.quick, delay: DURATION.viewerEnter - DURATION.quick, easing: curve('enter') }).catch(() => {})
    await Promise.all([panel.translateX.timing(0, timing), panel.translateY.timing(0, timing), panel.scale.timing(1, timing)]).catch(() => {})
    if (mine === run) landed()
  }
  const exit = async () => {
    const mine = ++run
    phase.set('leaving')
    const flight = await plan()
    if (mine !== run) return
    if (!flight) {
      await playOn(panel, reducedFade({ keyframes: { opacity: [1, 0], scale: [1, 0.96] }, duration: untracked(reduceMotion) ? REDUCED.duration : DURATION.card, easing: curve('enter') })).catch(() => {})
      if (mine === run) gone()
      return
    }
    clip.set({ inset: NO_CLIP, ms: 0 })
    await nextFrame()
    if (mine !== run) return
    clip.set({ inset: flight.clip, ms: DURATION.card })
    const timing = { duration: DURATION.card, easing: curve('enter') }
    chrome.opacity.timing(0, { duration: DURATION.quick, easing: curve('enter') }).catch(() => {})
    await Promise.all([panel.translateX.timing(flight.translateX, timing), panel.translateY.timing(flight.translateY, timing), panel.scale.timing(flight.scale, timing)]).catch(() => {})
    if (mine === run) gone()
  }
  cleanup(() => { run++ })
  effect(() => {
    if (leave.leaving()) untracked(() => void exit())
  })
  return {
    clip,
    panel,
    chrome,
    enter,
    moving: () => phase() !== 'open',
    flying: () => phase() === 'entering' || phase() === 'leaving',
    /** 正在动就直接到终点，返回有没有这回事 */
    skip: () => {
      const now = untracked(phase)
      if (now === 'open') return false
      if (now === 'leaving') gone()
      else landed()
      return true
    },
  }
}

function DesktopLayer(props: { viewer: MediaViewerProps; leave: Leave }) {
  const v = props.viewer
  const inWindow = untracked(() => v.presentation === 'window')
  let lastIndex = 0
  const index = () => {
    const i = v.index
    if (i !== null && i >= 0 && i < v.items.length) lastIndex = i
    return Math.min(lastIndex, Math.max(0, v.items.length - 1))
  }
  const count = () => v.items.length
  const many = () => count() > 1
  const current = () => v.items[index()]
  let frameRef: ViewRef | undefined
  let boxRef: ViewRef | undefined
  let closeRef: ViewRef | undefined
  let zoomRef: ViewRef | undefined
  const staging = createStaging({
    leave: props.leave,
    item: current,
    originOf: () => v.originOf,
    zoomer: () => zoomer,
    frame: () => frameRef,
    box: () => boxRef,
    entered: () => {
      fitToImage()
      v.onEntered?.()
    },
    exited: () => v.onExited?.(),
  })
  const zoomer = createZoomer(current, staging.moving)

  const opening = signal<MediaSize | null>(null)
  /** 展开途中量出来的，到位以后再用 */
  let measured: MediaSize | null = null
  const fitToImage = () => {
    if (measured) opening.set(measured)
  }
  const openedMany = untracked(many)
  if (!inWindow) {
    const item = untracked(current)
    let live = true
    cleanup(() => { live = false })
    if (item) void openingMediaSize(item).then((size) => { if (live) opening.set(size) })
    followMediaSize(current, (size) => {
      measured = size
      if (!untracked(staging.moving)) fitToImage()
    })
  }
  const size = () => {
    const image = opening()
    return image ? mediaFrameSize(image, openedMany, windowSize()) : { width: 0, height: 0 }
  }
  const ready = computed(() => inWindow || opening() !== null)
  effect(() => {
    if (ready()) untracked(() => void staging.enter())
  })

  const fade = presenceMotion(props.leave, { enter: MOTION.fadeIn, exit: () => MOTION.fadeOut, holds: false })
  if (!inWindow) {
    trackPopup(() => true)
    holdPressesOnLeave(props.leave)
  }
  const leaveOnce = closeOnce(props.leave, () => v.onClose())
  const close = () => {
    if (!staging.skip()) leaveOnce()
  }
  const title = () => { const item = current(); return item ? mediaTitle(item) : '' }
  const fullTitle = fullText(title)
  const go = (next: number) => {
    if (untracked(staging.moving)) return
    if (next !== untracked(index) && next >= 0 && next < untracked(count)) v.onIndexChange(next)
  }
  const step = (delta: number) => go(untracked(index) + delta)
  const focusFirst = () => (closeRef ?? zoomRef)?.focus()
  effect(() => {
    if (inWindow || !ready()) return
    // 面板有了大小才接得住焦点
    const timer = setTimeout(focusFirst, 0)
    return () => clearTimeout(timer)
  })
  const isImage = () => current()?.kind === 'image'
  const zoomText = () => (zoomer.natural() ? `${Math.round(zoomer.view().scale * 100)}%` : EMPTY_VALUE)
  const toggleText = () => uiText(zoomer.view().fitted ? 'ui.media.zoom_actual' : 'ui.media.zoom_fit')
  const inset = () => ({ right: 0, ...(v.chromeInset ?? { height: MEDIA_BAR, left: 0 }) })

  const keys = useWindowKeymap()
  const windowFocused = WindowFocusContext()
  whenActive(() =>
    effect(() => {
      if (!windowFocused()) return
      return keys.bind({
        left: () => { if (!zoomer.nudge(-1, 0)) step(-1) },
        right: () => { if (!zoomer.nudge(1, 0)) step(1) },
        home: () => go(0),
        end: () => go(untracked(count) - 1),
        up: () => { zoomer.nudge(0, -1) },
        down: () => { zoomer.nudge(0, 1) },
        space: () => close(),
        'mod+=': () => zoomer.step(1),
        'mod+-': () => zoomer.step(-1),
        'mod+0': () => zoomer.actual(),
        'mod+9': () => zoomer.fit(),
      })
    }),
  )
  whenActive(() =>
    effect(() => {
      if (windowFocused()) return keys.bind('escape', () => close(), { when: 'always' })
    }),
  )

  const rounded = () => (inWindow ? (staging.flying() ? 'rounded-2xl' : '') : 'rounded-xl')
  const card = () => (
    <View
      testID="viewer-panel"
      ref={(node) => { frameRef = node ?? undefined }}
      class={inWindow ? 'flex-1' : 'shrink-0'}
      style={{ ...(inWindow ? {} : size()), ...staging.panel.style, ...leavingPointer(props.leave) }}
      focusable={false}
      onPress={() => {}}
    >
      <View class={`absolute inset-0 ${inWindow ? `bg-background ${rounded()}` : OVERLAY_CLASS}`} style={{ ...(inWindow ? {} : overlayStyle()), ...staging.chrome.style, pointerEvents: 'none' }} />
      <View class={`flex-1 overflow-hidden ${rounded()}`}>
        <View
          testID="viewer-bar"
          class="shrink-0 flex-row items-center gap-2"
          style={{ height: inset().height, paddingLeft: inset().left + 12, paddingRight: inset().right + 12, ...staging.chrome.style }}
          desktop={inWindow ? { windowDrag: true } : undefined}
        >
          <View class="flex-1 min-w-0">
            <Text testID="viewer-title" class={`truncate ${TEXT_SIZE.body} font-medium text-foreground`} tooltip={fullTitle.tip()} onTextLayout={fullTitle.onTextLayout}>{title()}</Text>
            <If when={textParts(current()?.subtitle ?? '').length > 0}>
              <SeparatedText class={`truncate ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`} parts={current()?.subtitle ?? ''} />
            </If>
          </View>
          <Text testID="viewer-count" class={`shrink-0 px-2 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`${index() + 1}/${count()}`}</Text>
          <If when={isImage()}>
            <View class="shrink-0 flex-row items-center">
              <IconButton icon="minus" label={uiText('ui.media.zoom_out')} shortcut="⌘-" testID="viewer-zoom-out" disabled={!zoomer.natural() || zoomer.atMin()} onPress={() => zoomer.step(-1)} />
              <Button
                variant="ghost"
                size="sm"
                testID="viewer-zoom-fit"
                accessibilityLabel={joinText([zoomText(), toggleText()])}
                tooltip={toggleText()}
                shortcut={zoomer.view().fitted ? '⌘0' : '⌘9'}
                disabled={!zoomer.natural()}
                onPress={() => zoomer.toggle()}
                class="min-w-12 px-1 tabular-nums"
              >
                {zoomText()}
              </Button>
              <IconButton icon="plus" label={uiText('ui.media.zoom_in')} shortcut="⌘=" testID="viewer-zoom-in" viewRef={(node) => { zoomRef = node }} disabled={!zoomer.natural() || zoomer.atMax()} onPress={() => zoomer.step(1)} />
            </View>
          </If>
          <If when={!inWindow || (v.actions ?? []).length > 0}>
            <Divider vertical length="md" testID="viewer-divider" class="mx-1" />
          </If>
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
          <If when={!inWindow}>
            <IconButton icon="close" label={uiText('ui.common.close')} shortcut="Esc" testID="viewer-close" viewRef={(node) => { closeRef = node }} onPress={() => close()} />
          </If>
        </View>
        <View class="flex-1 min-h-0">
          <View class="absolute inset-0 bg-plane" style={{ ...staging.chrome.style, pointerEvents: 'none' }} />
          <If when={current()}>
            {(media) => (
              <Each of={[media()]} key={(m) => m.key}>
                {(m) => (
                  <Stage
                    item={m()}
                    zoomer={zoomer}
                    many={many()}
                    clip={staging.clip()}
                    onRetry={v.onRetry ? (item) => v.onRetry?.(item) : undefined}
                    onFocusLost={() => setTimeout(focusFirst, 0)}
                    boxRef={(node) => { boxRef = node }}
                  />
                )}
              </Each>
            )}
          </If>
          <If when={many()}>
            <View class="absolute inset-0" style={{ ...staging.chrome.style, pointerEvents: 'box-none' }}>
              <SideButton side="left" disabled={index() <= 0} onPress={() => step(-1)} />
              <SideButton side="right" disabled={index() >= count() - 1} onPress={() => step(1)} />
            </View>
          </If>
        </View>
        <If when={many()}>
          <View class="shrink-0" style={staging.chrome.style}>
            <Filmstrip items={v.items} index={index()} onPick={go} />
          </View>
        </If>
      </View>
    </View>
  )

  if (inWindow) return <View testID="media-viewer" role="group" accessibilityLabel={uiText('ui.media.viewer')} class="absolute inset-0">{card()}</View>
  return (
    <ModalLayer open animation="none" accessibilityLabel={uiText('ui.media.viewer')} closeOnEscape={windowFocused()} onOpenChange={close} class="absolute inset-0">
      <View
        testID="media-viewer"
        accessibilityLabel={uiText('ui.media.viewer')}
        class="absolute inset-0 items-center justify-center"
        focusable={false}
        onPress={scrimPress(() => { if (!props.leave.leaving()) close() })}
      >
        <View class="absolute inset-0 bg-overlay" style={{ ...fade.style, pointerEvents: 'none' }} />
        {card()}
      </View>
      <ToastLayer open={!props.leave.leaving()} returnFocus={() => closeRef} />
    </ModalLayer>
  )
}

/**
 * 图片与视频查看器：左右切换一组媒体。
 * 桌面跟随浅深色：顶栏放标题、页码、缩放、操作与关闭，两侧按钮和底部缩略图条切换。盖在页面上时是按图定大小的居中面板，点遮罩、Esc、空格或关闭钮退出，
 * Tab 只在里面转，关掉后焦点回到触发它的图；`presentation="window"` 铺满专门开来看图的窗口。
 * 100% 是原图像素：滚轮、捏合、⌘ 加双指滑以指针为中心，⌘= / ⌘- 走档位，⌘0 实际大小、⌘9 适合窗口，双击在两者之间换。放大后方向键先移动画面，到边再切换。
 * 给了 `originOf` 就从缩略图展开、收回缩略图。图没到时放骨架，打不开时写原因和「重试」。
 * 手机（参照微信）：黑底全屏，左右滑翻页，双指 / 双击缩放，单击或下拉关闭，长按从底部操作表选 actions；视频页用系统播放控件，左上角关闭。
 */
export function MediaViewer(props: MediaViewerProps) {
  if (TOUCH) return TouchMediaViewer(props)
  return <Presence when={props.index !== null && props.items.length > 0}>{(_, leave) => <DesktopLayer viewer={props} leave={leave} />}</Presence>
}
