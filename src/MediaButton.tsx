import { Text, View, inputModality, signal, token } from 'nsh'
import { joinText, uiText } from '../text'
import { FloatSurface } from './FloatSurface'
import { Icon } from './Icon'
import { POINTER } from './motion'
import { TEXT_SIZE, TOUCH } from './textSize'
import type { JSX, ViewRef } from 'nsh'
import { TRANSITION } from './motionTokens'
import { present, slot } from './slot'
import { usePressBlock } from './pressArea'

export type MediaButtonRadius = 'none' | 'md' | 'lg'

const RADIUS: Record<MediaButtonRadius, string> = { none: 'rounded-none', md: 'rounded-md', lg: 'rounded-lg' }
/** 各档圆角的数值（rounded-md 8、rounded-lg 10），选中框和焦点环按它往里收 */
const RADIUS_PX: Record<Exclude<MediaButtonRadius, 'none'>, number> = { md: 8, lg: 10 }
/** 比这还窄，「上传失败」四个字加「重试」放不下 */
const FAILED_TEXT_MIN = 56
/** 选中框、焦点环的线宽；里面还有一道 1pt 底色细缝 */
const MARK_WIDTH = 1.5
const MARK = MARK_WIDTH + 1

/** plain 没有边；framed 1pt 描边框住图片，浅色图片放在浅底上（相册缩略图）时给，图不会被描边挤小 */
export type MediaButtonVariant = 'plain' | 'framed'

export type MediaButtonProps = {
  /** 读屏名：文件名，没有就写类型（「图片」「视频」） */
  accessibilityLabel?: string
  /**
   * 旧名，改用 `accessibilityLabel`；两个都给时以 accessibilityLabel 为准。
   * @deprecated 用 `accessibilityLabel`
   */
  label?: string
  /** 按下时调用：打开大图或播放；`failed` 时由调用方重试 */
  onPress?: () => void
  /**
   * 在一组可选项里（查看器底部的缩略图条）时给 boolean：当前项画 1.5pt 前景色内描边，里面一道 1pt 底色细缝、读屏读 selected；
   * 其余项和普通图片一样，不压暗（压暗留给禁用）。不传表示不在选择组里（消息里的图片）
   */
  selected?: boolean
  /** 不可点：不响应按下、不进 Tab 顺序，读屏读 disabled；图片压到 40%，`overlay` 里的说明不跟着变淡 */
  disabled?: boolean
  /** 给 false 就不进 Tab 顺序：一组图里由方向键走的那几张 */
  focusable?: boolean
  /**
   * 省略时跟随 r-control-md，桌面默认 10。显式传 lg / md 固定为 10 / 8，贴着气泡裁切边的图片给 none。
   * @default r-control-md
   */
  radius?: MediaButtonRadius
  /**
   * 有没有边：plain 没有；framed 1pt 描边框住图片。
   * @default 'plain'
   */
  variant?: MediaButtonVariant
  /**
   * 旧写法，改用 `variant="framed"`；两个都给时以 variant 为准。
   * @deprecated 用 `variant="framed"`
   */
  framed?: boolean
  /** 宽与高：表面不会自己量媒体，尺寸由布局给（也可以用 class 撑开） */
  width?: number
  /** 高，见 `width` */
  height?: number
  /** 布局类（外边距、绝对定位、flex） */
  class?: string
  /** 视频封面：媒体正中叠一枚圆形播放标记（不透明浮标面 + 播放图标）。只是装饰，整张卡才是按钮；与 overlay 二选一 */
  play?: boolean
  /** 叠在媒体上、居中的其他内容（过期提示）。只是装饰，整张卡才是按钮；播放标记用 play，失败用 failed。写字时自己垫一层 `bg-foreground/65`，不然落在什么图上看不清由图决定 */
  overlay?: JSX.Element
  /** 图还没到，或者正在上传：盖一层浅底、中间转圈，读屏报忙；这时按下没有反应，也没有悬停。没有图可盖时是一块灰色占位 */
  loading?: boolean
  /** 没传上去、打不开时写原因（「上传失败」）：画面压深，中间写这句话和「重试」，读屏名也带上；按下走 onPress，由调用方重试。给了它就不画 play、overlay 和 loading。宽不到 56 时只放一枚重试图标 */
  failed?: string
  /** 媒体本身：Image / Video，撑满（`class="w-full h-full"` 或 `absolute inset-0`） */
  children?: JSX.Element
  /** 测试用的标识 */
  testID?: string
  /** 拿到这个按钮的节点，用来把焦点交还给它 */
  viewRef?: (node: ViewRef) => void
}

/**
 * 图片与视频的可点表面：消息里的图片、相册缩略图、视频封面、查看器缩略图条。
 *
 * - 悬停：盖一层 35% 的 `muted-foreground`，里侧再加一圈 1pt `foreground/20` 的边。取中间灰而不是黑或白，纯黑、纯白和彩色的图上都看得出变化；
 *   图本身就是中间灰时这层灰看不出来，靠那圈边
 * - 按下：比悬停再深一档，这层灰加到 60%；手机没有悬停，只有按下。都不缩放（ADR 0020）
 * - 选中：1.5pt `foreground` 内描边加 1pt `background` 细缝（不只靠透明度区分，暗图上也看得出），读屏读 selected
 * - 焦点：同样画在图片里面，外 1.5pt `ring`、内 1pt `background`；选中时再往里一圈，两个框都看得见。环在外面会被气泡、滚动区裁掉；
 *   单色环在和 ring 同色的图片上看不见，中间那圈底色保证任何图片上都有一圈对比
 *
 * 选中和焦点只裁掉画面的边，画面不缩放、不挪动
 */
export function MediaButton(props: MediaButtonProps) {
  const block = usePressBlock(() => props.disabled === true)
  const overlay = slot(() => props.overlay)
  const radius = () => props.radius ? RADIUS[props.radius] : TOUCH ? 'rounded-(--r-detail-lg)' : 'rounded-(--r-control-md)'
  /**
   * 选中框和焦点环叠在里面：framed 时它们落在 1pt 描边内侧，圆角减 1 才和裁切的外弧同心，
   * 不然圆角处描边与选中框之间漏出一线画面；里面的底色细缝再减一个线宽
   */
  const outerPx = () => (props.radius === 'none' ? 0 : props.radius ? RADIUS_PX[props.radius] : Number(token(TOUCH ? 'r-detail-lg' : 'r-control-md')))
  const framed = () => (props.variant ?? (props.framed ? 'framed' : 'plain')) === 'framed'
  const markRadius = () => Math.max(0, outerPx() - (framed() ? 1 : 0))
  const gapRadius = () => Math.max(0, markRadius() - MARK_WIDTH)
  /**
   * 画面从框和细缝的里侧开始露出来：画面和框线共用同一条外弧时，弧上半透明的边缘像素会透出画面颜色，框线外沿发一圈粉
   * （组件标准第 3 条，品红纯色图量出来的）。裁切层往里收 `cut`，里面的内容再往外撑回同样多，画面的大小和位置就不变
   */
  const focused = signal(false)
  const ringInset = () => (props.selected ? MARK : 0)
  // 同 focus-visible：有焦点，且最近一次是键盘操作
  const cut = () => ringInset() + (focused() && inputModality() === 'keyboard' ? MARK : 0)
  const inset = (by: number) => ({ top: by, left: by, right: by, bottom: by })
  const inSet = () => props.selected !== undefined
  /** 正在加载。failed 优先：没传上去就是失败，要能按 */
  const busy = () => props.loading === true && !props.failed
  const still = () => props.disabled === true || busy()
  const name = () => {
    const base = props.accessibilityLabel ?? props.label
    return props.failed ? joinText([base, props.failed, uiText('ui.retry.action')].filter((part): part is string => !!part)) : base
  }
  const state = () => ({
    disabled: !!props.disabled,
    ...(inSet() ? { selected: !!props.selected } : {}),
    ...(props.loading === undefined ? {} : { busy: busy() }),
  })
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
      accessibilityLabel={name()}
      accessibilityState={state()}
      disabled={props.disabled}
      focusable={props.focusable}
      onPress={() => {
        if (!busy()) props.onPress?.()
      }}
      onFocus={() => focused.set(true)}
      onBlur={() => focused.set(false)}
      class={`group overflow-hidden ${radius()} ${framed() ? 'border border-border' : ''} ${props.class ?? ''} ${POINTER}`}
      style={style()}
    >
      {/* framed 的描边画在外层裁切的那一层上：叠在裁切里面，圆角外会漏出一圈画面颜色的杂点 */}
      <View
        class="absolute overflow-hidden bg-fill-strong"
        style={{ ...inset(cut()), borderRadius: Math.max(0, markRadius() - cut()) }}
      >
        <View class="absolute" style={inset(-cut())}>
          {/* 禁用只压图片：上面的说明（「上传失败，重试」）还要读得清。加载又禁用按加载画，不再淡一次 */}
          <View class={`absolute inset-0 ${TRANSITION.fade}`} classList={{ 'opacity-40': props.disabled === true && !busy() }}>{props.children}</View>
          <If when={!still()}>
            <View
              class={`absolute inset-0 bg-muted-foreground/35 opacity-0 ${TOUCH ? '' : 'group-hover:opacity-100'} group-active:opacity-100 group-active:bg-muted-foreground/60 ${TRANSITION.state}`}
              style={{ pointerEvents: 'none' }}
            />
          </If>
          <If when={props.failed}>
            <View testID={props.testID ? `${props.testID}-failed` : undefined}
              class={`absolute inset-0 items-center justify-center gap-0.5 px-1 bg-foreground/65 ${TOUCH ? '' : 'group-hover:bg-foreground/75'} group-active:bg-foreground/85 ${TRANSITION.color}`}>
              <If when={props.width === undefined || props.width >= FAILED_TEXT_MIN} else={<Icon name="refresh" size={16} color="background" />}>
                <Text class={`${TEXT_SIZE.caption} text-center text-background`}>{props.failed}</Text>
                <Text class={`${TEXT_SIZE.caption} text-center text-background underline`}>{uiText('ui.retry.action')}</Text>
              </If>
            </View>
          </If>
          <If when={busy()}>
            {/* 浅底上再垫一层淡灰：图还没到时下面是空的，只有浅底就和页面一个颜色 */}
            <View testID={props.testID ? `${props.testID}-loading` : undefined} class="absolute inset-0 bg-background/70">
              <View class="absolute inset-0 items-center justify-center bg-fill-subtle">
                <Icon name="loader" size={16} color="foreground" />
              </View>
            </View>
          </If>
          <If when={!props.failed && !props.loading && (props.play || present(overlay()))}>
            <View class="absolute inset-0 items-center justify-center">
              <If when={props.play} else={overlay() as JSX.Element}>
                <FloatSurface variant="mark" testID={props.testID ? `${props.testID}-play` : undefined} class="w-9 h-9 items-center justify-center">
                  <View testID={props.testID ? `${props.testID}-play-icon` : undefined}><Icon name="play" size={16} color="foreground" /></View>
                </FloatSurface>
              </If>
            </View>
          </If>
        </View>
      </View>
      {/* 悬停的边：画在裁切层外面，贴着看得见的那条边；选中的框已经在这条边上，不再叠 */}
      <If when={!still() && !props.selected}>
        <View class={`absolute inset-0 border border-foreground/20 opacity-0 ${TOUCH ? '' : 'group-hover:opacity-100'} group-active:opacity-100 ${TRANSITION.fade}`} style={{ borderRadius: markRadius(), pointerEvents: 'none' }} />
      </If>
      <If when={props.selected}>
        {/* 框内一道底色细缝：浅色是黑框，紧贴暗图时看不出选中了哪张 */}
        <View testID={props.testID ? `${props.testID}-selected` : undefined} class="absolute inset-0 border-[1.5px] border-foreground" style={{ borderRadius: markRadius() }}>
          <View class="absolute inset-0 border border-background" style={{ borderRadius: gapRadius() }} />
        </View>
      </If>
      <View class="absolute border-[1.5px] border-ring opacity-0 group-focus-visible:opacity-100" style={{ ...inset(ringInset()), borderRadius: Math.max(0, markRadius() - ringInset()) }}>
        <View class="absolute inset-0 border border-background" style={{ borderRadius: Math.max(0, gapRadius() - ringInset()) }} />
      </View>
    </View>
  )
}
