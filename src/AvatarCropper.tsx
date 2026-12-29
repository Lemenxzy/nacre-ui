import { Canvas, Image, OffscreenCanvas, Text, View, effect, signal, untracked } from 'nsh'
import { Button } from './Button'
import { Dialog } from './Dialog'
import { Icon } from './Icon'
import { Slider } from './Choice'
import { avatarRadius } from './avatarShape'
import { FOCUS_OUTLINE } from './motion'
import { TEXT_SIZE, TOUCH } from './textSize'
import { uiText } from '../text'

/** 裁剪区的边长（点）：正方形，里面一个贴边的圆（头像的形状） */
const VIEW = 280
/** 右边两个预览的边长：大图看细节、小图看列表里的实际效果 */
const PREVIEWS = [64, 32] as const
/** 裁剪区和预览之间 */
const GAP = 24
/** 遮罩的圆角：按大预览的圆角等比放大到裁剪区（圆头像即半边长），看到的就是头像最后的样子 */
const MASK_RADIUS = (VIEW * avatarRadius(PREVIEWS[0]).px) / PREVIEWS[0]
const MAX_ZOOM = 4
/** 方向键一次移多少点，按住 Shift 移 10 */
const NUDGE = 1
const NUDGE_FAST = 10
const ARROWS: Record<string, readonly [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
/** 裁剪区自己用掉的键，不让对话框跟着滚 */
const ARROW_KEYS = ['left', 'right', 'up', 'down', 'shift+left', 'shift+right', 'shift+up', 'shift+down']

/** 裁剪结果：原图像素坐标里的一个正方形 */
export type CropRect = { x: number; y: number; size: number }

export type AvatarCropperProps = {
  /** 要裁的图（`URL.createObjectURL(file)` 或网址）；null 时对话框关着 */
  src: string | null
  /** 对话框标题。这里的文案都由调用方给，库不碰 i18n */
  title: string
  /** 确认按钮的字（「使用」） */
  confirmLabel: string
  /** 取消按钮的字 */
  cancelLabel: string
  /** 缩放滑条的读屏名（「缩放」） */
  zoomLabel: string
  /** 裁剪区的读屏名（「拖动调整位置」） */
  areaLabel: string
  /** 标题下的一行说明（格式、大小） */
  hint?: string
  /** 确认后调用方在上传：确认钮转圈，图不再跟着动。取消、Esc、点外面照常能用，都走 onCancel，由调用方中断上传 */
  loading?: boolean
  /** @deprecated 用 loading */
  busy?: boolean
  /** 要关掉（取消、Esc、点外面）。上传中也会来：中断上传，再把 src 设成 null */
  onCancel: () => void
  /** 按了确认：给原图像素里的正方形，交给 `renderCrop` 出图 */
  onConfirm: (crop: CropRect) => void
  /** 测试用的标识，挂在对话框上；里面是 `${testID}-area`、`-zoom`、`-confirm`、`-cancel`、`-broken` */
  testID?: string
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * 头像裁剪（上传前）：280 见方的裁剪区里图按短边铺满，拖动或用方向键调位置、滑条放大（1–4 倍，绕中心缩放），圆形遮罩外压暗；
 * 右边两个预览实际显示大小，对话框窄得并排放不下时（手机、小窗口）排到下面。确认回调给原图像素里的正方形，交给 `renderCrop` 出图。
 * 图拖不出裁剪区：任何时候遮罩里都没有空白
 */
export function AvatarCropper(props: AvatarCropperProps) {
  const natural = signal<{ width: number; height: number } | null>(null)
  const broken = signal(false)
  const zoom = signal(1)
  const offset = signal({ x: 0, y: 0 })
  let grab = { x: 0, y: 0, ox: 0, oy: 0 }
  const loading = () => (props.loading ?? props.busy) === true
  const room = signal(0)
  /** 预览和裁剪区并排放得下 */
  const beside = () => room() === 0 || room() >= VIEW + GAP + PREVIEWS[0]

  // 短边铺满裁剪区的基础倍率
  const base = () => {
    const size = natural()
    return size ? VIEW / Math.min(size.width, size.height) : 1
  }
  const shown = () => {
    const size = natural() ?? { width: VIEW, height: VIEW }
    return { width: size.width * base() * zoom(), height: size.height * base() * zoom() }
  }
  const place = (x: number, y: number) => {
    const { width, height } = shown()
    offset.set({ x: clamp(x, VIEW - width, 0), y: clamp(y, VIEW - height, 0) })
  }

  effect(() => {
    const src = props.src
    untracked(() => {
      natural.set(null)
      broken.set(false)
      zoom.set(1)
      offset.set({ x: 0, y: 0 })
    })
    if (!src) return
    Image.getSize(src).then(
      (size) => {
        if (props.src !== src) return
        natural.set(size)
        // 居中
        const { width, height } = shown()
        place((VIEW - width) / 2, (VIEW - height) / 2)
      },
      // 读不到尺寸（图坏了，或者系统不认这种格式）：说一声；按正方形处理，确认时仍给整张图，由服务端判断收不收
      () => {
        if (props.src !== src) return
        broken.set(true)
        natural.set({ width: VIEW, height: VIEW })
      },
    )
  })

  /** 用户在调：裁好的那块已经交出去上传了，这时再挪只会让人以为改到了 */
  const move = (x: number, y: number) => {
    if (!loading()) place(x, y)
  }

  const setZoom = (next: number) => {
    if (loading()) return
    const before = zoom()
    const center = VIEW / 2
    const { x, y } = offset()
    zoom.set(next)
    place(center - (center - x) * (next / before), center - (center - y) * (next / before))
  }

  const crop = (): CropRect => {
    const scale = base() * zoom()
    const { x, y } = offset()
    return { x: Math.round(-x / scale), y: Math.round(-y / scale), size: Math.round(VIEW / scale) }
  }

  const picture = (frame: number) => {
    const ratio = frame / VIEW
    return (
      <Image
        src={props.src ?? ''}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: shown().width * ratio,
          height: shown().height * ratio,
          transform: [{ translateX: offset().x * ratio }, { translateY: offset().y * ratio }],
        }}
      />
    )
  }

  return (
    <Dialog
      testID={props.testID}
      open={props.src !== null}
      title={props.title}
      description={props.hint}
      width="md"
      onClose={() => props.onCancel()}
      footer={
        <>
          <Button size="md" variant="ghost" testID={props.testID ? `${props.testID}-cancel` : undefined} onPress={() => props.onCancel()}>
            {props.cancelLabel}
          </Button>
          <Button size="md" variant="primary" testID={props.testID ? `${props.testID}-confirm` : undefined} loading={loading()} onPress={() => props.onConfirm(crop())}>
            {props.confirmLabel}
          </Button>
        </>
      }
    >
      <View class={beside() ? 'flex-row' : 'items-center'} style={{ gap: beside() ? GAP : 16 }} onLayout={(e) => room.set(e.bounds.size.width)}>
        <View class="gap-3">
          <View
            testID={props.testID ? `${props.testID}-area` : undefined}
            role="group"
            accessibilityLabel={props.areaLabel}
            accessibilityHint={TOUCH ? undefined : uiText('ui.avatar.crop_keys')}
            focusable
            captureKeys={ARROW_KEYS}
            onKeyDown={(e) => {
              const arrow = ARROWS[e.key]
              if (!arrow) return
              const step = e.modifiers.shift ? NUDGE_FAST : NUDGE
              move(offset().x + arrow[0] * step, offset().y + arrow[1] * step)
            }}
            class={`rounded-lg overflow-hidden bg-muted ${FOCUS_OUTLINE}`}
            style={{ width: VIEW, height: VIEW, cursor: 'grab' }}
            onStartShouldSetResponder={() => true}
            onResponderGrant={(e) => {
              grab = { x: e.pageX, y: e.pageY, ox: offset().x, oy: offset().y }
            }}
            onResponderMove={(e) => move(grab.ox + e.pageX - grab.x, grab.oy + e.pageY - grab.y)}
          >
            <If when={props.src}>{picture(VIEW)}</If>
            {/* 遮罩外压暗、边上一圈细白线：遮罩画在图上面，不接指针 */}
            <Canvas
              style={{ position: 'absolute', left: 0, top: 0, width: VIEW, height: VIEW, pointerEvents: 'none' }}
              draw={(cx) => {
                cx.beginPath()
                cx.rect(0, 0, VIEW, VIEW)
                cx.roundRect(1, 1, VIEW - 2, VIEW - 2, MASK_RADIUS)
                // scale-allow: 遮罩压在任意照片上，两种外观都要压暗，不随主题换色
                cx.fillStyle = 'rgba(0,0,0,0.5)'
                cx.fill('evenodd')
                cx.beginPath()
                cx.roundRect(1, 1, VIEW - 2, VIEW - 2, MASK_RADIUS)
                // scale-allow: 遮罩边白线，同上
                cx.strokeStyle = 'rgba(255,255,255,0.8)'
                cx.lineWidth = 1
                cx.stroke()
              }}
            />
            <If when={broken()}>
              <View class="absolute inset-0 items-center justify-center gap-2 px-6 bg-muted" style={{ pointerEvents: 'none' }}>
                <Icon name="image" size={20} color="muted-foreground" />
                <Text testID={props.testID ? `${props.testID}-broken` : undefined} role="alert" class={`${TEXT_SIZE.small} text-center text-muted-foreground`}>{uiText('ui.avatar.crop_broken')}</Text>
              </View>
            </If>
          </View>
          <Slider testID={props.testID ? `${props.testID}-zoom` : undefined} accessibilityLabel={props.zoomLabel} min={1} max={MAX_ZOOM} step={0.01} value={zoom()} onChange={setZoom} />
        </View>
        <View testID={props.testID ? `${props.testID}-previews` : undefined} class={beside() ? 'flex-1 min-w-0 gap-4 items-center pt-2' : 'flex-row gap-4 items-center'}>
          <Each of={[...PREVIEWS]} key={(size) => size}>
            {(size) => (
              <View class={`${avatarRadius(size()).class} overflow-hidden bg-muted border border-border`} style={{ width: size(), height: size() }}>
                <If when={props.src}>{picture(size())}</If>
              </View>
            )}
          </Each>
        </View>
      </View>
    </Dialog>
  )
}

/**
 * 按裁剪结果出图：原图里那块正方形画进 `size`×`size` 的离屏画布，编码成 PNG。
 * 平台画不了离屏画布（`nsh test` 的无头运行、部分平台）时 reject，调用方自己决定退回原图还是报错
 */
export async function renderCrop(src: string, crop: CropRect, size: number): Promise<Blob> {
  // drawImage 是异步载入的：先把图载进缓存，离屏画布出图时才画得到
  await Image.prefetch(src)
  const canvas = new OffscreenCanvas(size, size)
  const cx = canvas.getContext('2d')
  cx.drawImage(src, crop.x, crop.y, crop.size, crop.size, 0, 0, size, size)
  return canvas.convertToBlob({ type: 'image/png', scale: 1 })
}
