import { Image, Overlay, Scroll, Text, Video, View, cleanup, createMotion, effect, keymap, signal, untracked } from 'nsh'
import type { ImageAsset, ScrollRef } from 'nsh'
import { whenActive } from './Activity'
import { Button } from './Button'
import { Divider } from './Divider'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { IconButton } from './IconButton'
import { MediaButton } from './MediaButton'
import { holdPopup } from './menu'
import { MOTION, Presence } from './motion'
import type { Leave } from './motion'
import { TEXT_SIZE, TOUCH } from './textSize'
import { TouchMediaViewer } from './touch/MediaViewer'
import { textParts, uiText, type PartedText } from '../text'
import { SeparatedText } from './SeparatorDot'

export type MediaViewerItem = {
  /** 稳定的键：切换、缩略图条按它复用 */
  key: string
  kind: 'image' | 'video'
  /** 可直接加载的地址（视频只认字符串地址）；还没换到签名地址时给空串，舞台先空着 */
  src: string | ImageAsset
  /** 标题：文件名；不给时读「图片」「视频」。也是缩略图的读屏名 */
  title?: string
  /** 标题下一行的小字：发送人、时间；几段时传数组，段间画分隔圆点 */
  subtitle?: PartedText
}

export type MediaViewerAction = {
  key: string
  label: string
  /** 桌面顶栏图标钮用的图标；手机长按的操作表只显示文字 */
  icon: IconName
  onSelect: (item: MediaViewerItem) => void
}

export type MediaViewerProps = {
  /** 浏览的全部图片与视频，按顺序左右切换 */
  items: readonly MediaViewerItem[]
  /** 当前项下标；null 关着 */
  index: number | null
  /** 切到另一项（按钮、方向键、缩略图条、手机滑动） */
  onIndexChange: (index: number) => void
  onClose: () => void
  /** 针对当前项的操作（在浏览器中打开、保存）：桌面排在顶栏关闭钮前，手机长按图片从底部操作表选 */
  actions?: readonly MediaViewerAction[]
  /** 桌面：顶栏让出窗口的系统标题栏（macOS 红绿灯在左），height 是顶栏高、left 是左侧留白。默认 44 / 0 */
  chromeInset?: { height: number; left: number }
}

const ZOOM_MIN = 1
const ZOOM_MAX = 4
const ZOOM_STEP = 1.5
const THUMB = 48
const THUMB_GAP = 8

/** 视频只认字符串地址 */
export const videoSrc = (item: MediaViewerItem): string => (typeof item.src === 'string' ? item.src : '')

const mediaTitle = (item: MediaViewerItem): string => item.title || uiText(item.kind === 'video' ? 'ui.media.video' : 'ui.media.image')

const IMAGE_PAD_X = 80
const IMAGE_PAD_Y = 24

function Stage(props: { item: MediaViewerItem; zoom: number; onZoom: (scale: number) => void }) {
  const size = signal({ width: 0, height: 0 })
  const natural = signal({ width: 0, height: 0 })
  const dragging = signal(false)
  let scroll: ScrollRef | null = null
  const pan = signal({ x: 0, y: 0 })
  let offset = { x: 0, y: 0 }
  let grab = { x: 0, y: 0, ox: 0, oy: 0 }
  effect(() => {
    const src = props.item.src
    natural.set({ width: 0, height: 0 })
    if (props.item.kind !== 'image' || !src) return
    Image.getSize(src).then(
      (px) => natural.set({ width: px.width, height: px.height }),
      () => {},
    )
  })
  // 图片按 contain 排进内边距之内，Image 视图就是图片本身：视图外的留白算「空白」，点了关闭
  const fit = () => {
    const box = { width: Math.max(0, size().width - IMAGE_PAD_X * 2), height: Math.max(0, size().height - IMAGE_PAD_Y * 2) }
    const px = natural()
    if (px.width <= 0 || px.height <= 0 || box.width <= 0 || box.height <= 0) return null
    const ratio = Math.min(box.width / px.width, box.height / px.height)
    return { width: px.width * ratio, height: px.height * ratio }
  }
  const panTo = (x: number, y: number) => {
    const { width, height } = untracked(size)
    const zoom = props.zoom
    const next = { x: Math.min(width * (zoom - 1), Math.max(0, x)), y: Math.min(height * (zoom - 1), Math.max(0, y)) }
    offset = next
    pan.set(next)
    scroll?.scrollTo({ ...next, animated: false })
  }
  return (
    <View class="flex-1 min-h-0" onLayout={(e) => size.set({ width: e.bounds.size.width, height: e.bounds.size.height })}>
      <If
        when={props.item.kind === 'image'}
        else={
          <View class="flex-1 px-20 py-6">
            <Video testID="viewer-video" src={videoSrc(props.item)} controls class="flex-1 rounded-lg" style={{ objectFit: 'contain' }} />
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
            offset = e.offset
            pan.set(e.offset)
            props.onZoom(e.zoomScale)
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
              onPress={() => {}}
            />
          </View>
        </Scroll>
      </If>
    </View>
  )
}

/** 舞台两侧的切换：常驻（不只在悬停时出现），到头隐藏；浮在图片上，用浮层外观 */
function SideButton(props: { side: 'left' | 'right'; onPress: () => void }) {
  const left = () => props.side === 'left'
  return (
    <View class={`absolute inset-y-0 justify-center ${left() ? 'left-4' : 'right-4'}`}>
      <IconButton
        testID={left() ? 'viewer-prev' : 'viewer-next'}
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

/** 底部缩略图条：当前项描边高亮、其余压暗，点击直接跳转；当前项滚到中间 */
function Filmstrip(props: { items: readonly MediaViewerItem[]; index: number; onPick: (index: number) => void }) {
  let scroll: ScrollRef | null = null
  const width = signal(0)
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
      class="h-18 shrink-0"
      contentClass="grow flex-row justify-center items-center px-4 gap-2"
    >
      <Each of={[...props.items]} key={(media) => media.key}>
        {(media, i) => (
          <MediaButton
            testID={`viewer-thumb-${i()}`}
            label={mediaTitle(media())}
            selected={i() === props.index}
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
  cleanup(holdPopup())
  const fade = createMotion({ enter: MOTION.fadeIn })
  const stage = createMotion({ enter: MOTION.popIn })
  effect(() => {
    const leave = props.leave
    if (!leave.leaving()) return
    fade.play(MOTION.fadeOut).catch(() => {})
    stage.play(MOTION.popOut).then(
      () => leave.done(),
      () => leave.done(),
    )
  })
  // 关闭动画期间 index 已是 null：停在最后一项上淡出
  let lastIndex = 0
  const index = () => {
    const i = v.index
    if (i !== null && i >= 0 && i < v.items.length) lastIndex = i
    return lastIndex
  }
  const count = () => v.items.length
  const current = () => v.items[index()]
  const step = (delta: number) => {
    const next = untracked(index) + delta
    if (next >= 0 && next < untracked(count)) v.onIndexChange(next)
  }
  const zoom = signal(1)
  effect(() => {
    index()
    untracked(() => zoom.set(1))
  })
  const isImage = () => current()?.kind === 'image'
  const zoomBy = (factor: number) => zoom.set(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, untracked(zoom) * factor)))
  const inset = () => v.chromeInset ?? { height: 44, left: 0 }

  whenActive(() =>
    keymap.bind({
      left: () => step(-1),
      right: () => step(1),
      space: () => v.onClose(),
      'mod+=': () => zoomBy(ZOOM_STEP),
      'mod+-': () => zoomBy(1 / ZOOM_STEP),
      'mod+0': () => zoom.set(1),
    }),
  )

  return (
    <Overlay onCancel={() => v.onClose()} class="inset-0">
      <View
        testID="media-viewer"
        accessibilityLabel={uiText('ui.media.viewer')}
        class="absolute inset-0 bg-background/85"
        style={fade.style}
        focusable={false}
        onPress={() => v.onClose()}
      >
        <View class="shrink-0 pr-3 flex-row items-center gap-2 bg-background" style={{ height: inset().height, paddingLeft: inset().left + 12 }} focusable={false} onPress={() => {}}>
          <View class="flex-1 min-w-0">
            <Text testID="viewer-title" class={`truncate ${TEXT_SIZE.body} font-medium text-foreground`}>
              {current() ? mediaTitle(current()!) : ''}
            </Text>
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
                accessibilityLabel={uiText('ui.media.zoom_fit')}
                tooltip={uiText('ui.media.zoom_fit')}
                shortcut="⌘0"
                onPress={() => zoom.set(1)}
                class="min-w-12 px-1 tabular-nums"
              >
                {`${Math.round(zoom() * 100)}%`}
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
          <IconButton icon="close" label={uiText('ui.common.close')} shortcut="Esc" testID="viewer-close" onPress={() => v.onClose()} />
        </View>
        <View class="flex-1 min-h-0" style={stage.style}>
          <If when={current()}>
            {(media) => (
              <Each of={[media()]} key={(m) => m.key}>
                {(m) => <Stage item={m()} zoom={zoom()} onZoom={(scale) => zoom.set(scale)} />}
              </Each>
            )}
          </If>
          <If when={index() > 0}>
            <SideButton side="left" onPress={() => step(-1)} />
          </If>
          <If when={index() < count() - 1}>
            <SideButton side="right" onPress={() => step(1)} />
          </If>
        </View>
        <If when={count() > 1}>
          <Filmstrip items={v.items} index={index()} onPick={(i) => v.onIndexChange(i)} />
        </If>
      </View>
    </Overlay>
  )
}

/**
 * 图片与视频查看器：盖住整个窗口，左右切换一组媒体。
 * 桌面（参照 macOS Quick Look / Slack）：跟随浅深色；顶栏标题、页码、缩放（⌘= / ⌘- / ⌘0、触控板捏合）、操作与关闭；←/→ 或两侧按钮切换，底部缩略图条跳转；Esc、空格或关闭按钮退出。
 * 手机（参照微信）：黑底全屏，左右滑翻页，双指 / 双击缩放，单击或下拉关闭，长按从底部操作表选 actions；视频页用系统播放控件，左上角关闭。
 */
export function MediaViewer(props: MediaViewerProps) {
  if (TOUCH) return TouchMediaViewer(props)
  return <Presence when={props.index !== null && props.items.length > 0}>{(_, leave) => <DesktopLayer viewer={props} leave={leave} />}</Presence>
}
