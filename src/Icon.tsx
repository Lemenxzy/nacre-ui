import { iconSize, TOUCH } from './textSize'
import { RAIL_ICON, SidebarRail } from './sidebarRail'
import { Image, View, signal, token } from 'nsh'
import type { JSX, Tokens } from 'nsh'
import { LOOP_STYLE } from './motionTokens'
import { UNIFORM_ICONS, ICONS_VARIABLE, RAIL_ICONS } from './icons.generated'

export const ICONS = UNIFORM_ICONS

export type IconName = keyof typeof ICONS

/** 图标的实心版（`*-filled`）：有就返回它，没有就原样返回（图标栏当前页、开关类图标钮的开态） */
export function filledIcon(name: IconName): IconName {
  const solid = `${name}-filled`
  return solid in ICONS ? (solid as IconName) : name
}

/**
 * 图标风格：uniform 等宽描边（默认）；variable 可变线宽（拐弯处粗、两端细，参考 weihuasongguo.com/variable-width，
 * 由 scripts/icons-variable-width.py 生成）。实验，画廊种子栏可切
 */
export type IconStyle = 'uniform' | 'variable'
const iconStyle = signal<IconStyle>('uniform')
export function setIconStyle(style: IconStyle): void {
  iconStyle.set(style)
}
export const getIconStyle = (): IconStyle => iconStyle()

/** theme.json 里取值为颜色的 token 名 */
export type ColorToken = { [K in keyof Tokens]: Tokens[K] extends string ? K : never }[keyof Tokens]

/**
 * 自带图标的渲染函数（ToolbarButton / Button / IconButton 的 icon 都收）：按钮把当前该用的尺寸与颜色交给它，
 * 放应用自己的图标集、图标上的叠层。只调用一次；state 是 getter，在返回的 JSX 属性里读 `state.size` / `state.color` 才会跟着变
 */
export type IconRender = (state: { size: number; color: ColorToken }) => JSX.Element

export type IconProps = {
  /** 图标名 */
  name: IconName
  /**
   * 边长。手机上小图标画大一档：10 画成 12，12 画成 14，13 到 16 画成 16，更大的不变
   * @default 16
   */
  size?: number
  /** SVG 用 tintColor 着色，`text-*` 类管不到图片，所以颜色走 token 名 */
  color?: ColorToken
  /** 布局类（外边距）；颜色用 `color` */
  class?: string
  /** 读屏名。图标旁边已经有同样意思的字就不给，读屏会跳过它 */
  accessibilityLabel?: string
}

// 导航图形按 20pt 实际显示尺寸绘制。其他尺寸、可变线宽、没有专用图形的图标沿用原图。
const railIcons: Partial<typeof ICONS> = RAIL_ICONS

export function Icon(props: IconProps) {
  const rail = !TOUCH && SidebarRail()
  const source = () => {
    if (iconStyle() === 'variable') return ICONS_VARIABLE[props.name]
    if (rail && props.size === RAIL_ICON) return railIcons[props.name] ?? ICONS[props.name]
    return ICONS[props.name]
  }
  return (
    <Image
      src={source()}
      class={props.name === 'loader' ? `motion-safe:animate-spin ${props.class ?? ''}` : props.class}
      accessibilityLabel={props.accessibilityLabel}
      accessible={props.accessibilityLabel !== undefined}
      style={{
        width: iconSize(props.size ?? 16),
        height: iconSize(props.size ?? 16),
        tintColor: token(props.color ?? 'foreground'),
        ...(props.name === 'loader' ? LOOP_STYLE : undefined),
      }}
    />
  )
}

/** 预热的一项：图标名与 Icon 的 size（与使用处同一个值，触控端放大由 Icon 自己做） */
export type IconWarmupItem = readonly [name: IconName, size: number]

/**
 * 图标预热：在屏幕外不可见地按尺寸画一遍这些图标，常驻挂着，把解码好的位图留在缓存里。
 * Android 上 SVG 在后台线程按显示尺寸画成位图、按「尺寸 + 地址」缓存（Image.prefetch 只读字节，焐不到这一步），
 * 页面或弹层第一次出现时里面的图标还没画好就空着；先按同样的 size 画过一遍，一出来就命中缓存。
 * 同一图标换个 size 是另一张位图，要分别列。children 放不走 Icon 的图片（应用自己的 SVG），同样不可见地画一遍
 */
export function IconWarmup(props: { icons: readonly IconWarmupItem[]; children?: JSX.Element }) {
  const items = [...new Map(props.icons.map((item) => [`${item[0]}@${item[1]}`, item])).values()]
  return (
    <View class="absolute left-0 top-0 flex-row opacity-0" style={{ pointerEvents: 'none' }} accessible={false}>
      {items.map(([name, size]) => <Icon name={name} size={size} />)}
      {props.children}
    </View>
  )
}
