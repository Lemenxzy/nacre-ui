import { View } from 'nsh'
import { FloatSurface } from './FloatSurface'
import { Icon } from './Icon'
import { POINTER } from './motion'
import { TOUCH } from './textSize'
import type { JSX, ViewRef } from 'nsh'
import { TRANSITION } from './motionTokens'
import { present, slot } from './slot'
import { usePressBlock } from './pressArea'

export type MediaButtonRadius = 'none' | 'md' | 'lg'

const RADIUS: Record<MediaButtonRadius, string> = { none: 'rounded-none', md: 'rounded-md', lg: 'rounded-lg' }
/** 焦点环里那圈底色在 2pt 环内侧，圆角减 2 才同心（lg 10 → 8，md 8 → 6） */
const INNER_RADIUS: Record<MediaButtonRadius, string> = { none: 'rounded-none', md: 'rounded-sm', lg: 'rounded-md' }

export type MediaButtonProps = {
  /** 读屏名：文件名，没有就写类型（「图片」「视频」） */
  label: string
  onPress?: () => void
  /**
   * 在一组可选项里（查看器底部的缩略图条）时给 boolean：当前项画 2pt 前景色内描边、读屏读 selected；
   * 其余项压到 50%，悬停恢复。不传表示不在选择组里（消息里的图片）
   */
  selected?: boolean
  /** 不可点：不响应按下、不进 Tab 顺序，读屏读 disabled；外观压到 50% */
  disabled?: boolean
  /**
   * 省略时跟随 r-control-md，桌面默认 10。显式传 lg / md 固定为 10 / 8，贴着气泡裁切边的图片给 none。
   * @default r-control-md
   */
  radius?: MediaButtonRadius
  /** 1pt 描边框住图片：浅色图片放在浅底上（相册缩略图）时给，图不会被描边挤小 */
  framed?: boolean
  /** 宽与高：表面不会自己量媒体，尺寸由布局给（也可以用 class 撑开） */
  width?: number
  height?: number
  /** 布局类（外边距、绝对定位、flex） */
  class?: string
  /** 视频封面：媒体正中叠一枚圆形播放标记（不透明浮标面 + 播放图标）。只是装饰，整张卡才是按钮；与 overlay 二选一 */
  play?: boolean
  /** 叠在媒体上、居中的其他内容：上传失败重试的说明、过期提示。只是装饰，整张卡才是按钮；播放标记用 play */
  overlay?: JSX.Element
  /** 媒体本身：Image / Video，撑满（`class="w-full h-full"` 或 `absolute inset-0`） */
  children?: JSX.Element
  testID?: string
  viewRef?: (node: ViewRef) => void
}

/**
 * 图片与视频的可点表面：消息里的图片、相册缩略图、视频封面、查看器缩略图条。
 *
 * - 按下：整张降到 80% 透明度，不缩放（ADR 0020：媒体缩略图按下只变透明度）
 * - 焦点：画在图片里面的双色环：外 2pt `ring`，内 1pt `background` 隔开图片。环在外面会被气泡、滚动区裁掉；
 *   单色环在和 ring 同色的图片上看不见，中间那圈底色保证任何图片上都有一圈对比
 * - 选中：2pt `foreground` 内描边（不只靠透明度区分），读屏读 selected
 */
export function MediaButton(props: MediaButtonProps) {
  const block = usePressBlock(() => props.disabled === true)
  const overlay = slot(() => props.overlay)
  const radius = () => props.radius ? RADIUS[props.radius] : TOUCH ? 'rounded-(--r-detail-lg)' : 'rounded-(--r-control-md)'
  const inSet = () => props.selected !== undefined
  const style = () => {
    const s: { width?: number; height?: number } = {}
    if (props.width !== undefined) s.width = props.width
    if (props.height !== undefined) s.height = props.height
    return s
  }
  return (
    <View
      role="button"
      testID={props.testID}
      ref={(node) => {
        block(node)
        props.viewRef?.(node)
      }}
      accessibilityLabel={props.label}
      accessibilityState={inSet() ? { selected: !!props.selected, disabled: !!props.disabled } : { disabled: !!props.disabled }}
      disabled={props.disabled}
      onPress={() => props.onPress?.()}
      class={`group overflow-hidden ${radius()} ${TRANSITION.fade} active:opacity-80 disabled:opacity-50 ${props.class ?? ''} ${POINTER}`}
      style={style()}
    >
      {/* 压暗层：底色、媒体、overlay、描边一起压（选择组里的未选项），选中描边与焦点环不压 */}
      <View
        class={`absolute inset-0 bg-muted ${TRANSITION.fade}`}
        classList={{ 'opacity-50 group-hover:opacity-100 group-focus-visible:opacity-100': inSet() && !props.selected }}
      >
        <View class="absolute inset-0">{props.children}</View>
        <If when={props.play || present(overlay())}>
          <View class="absolute inset-0 items-center justify-center">
            <If when={props.play} else={overlay() as JSX.Element}>
              <FloatSurface variant="mark" testID={props.testID ? `${props.testID}-play` : undefined} class="w-9 h-9 items-center justify-center">
                <View testID={props.testID ? `${props.testID}-play-icon` : undefined}><Icon name="play" size={16} color="foreground" /></View>
              </FloatSurface>
            </If>
          </View>
        </If>
        <If when={props.framed}>
          <View class={`absolute inset-0 border border-border ${radius()}`} />
        </If>
      </View>
      <If when={props.selected}>
        <View testID={props.testID ? `${props.testID}-selected` : undefined} class={`absolute inset-0 border-[1.5px] border-foreground ${radius()}`} />
      </If>
      <View class={`absolute inset-0 border-[1.5px] border-ring opacity-0 group-focus-visible:opacity-100 ${radius()}`}>
        <View class={`absolute inset-0 border border-background ${props.radius ? INNER_RADIUS[props.radius] : 'rounded-(--r-detail-md)'}`} />
      </View>
    </View>
  )
}
