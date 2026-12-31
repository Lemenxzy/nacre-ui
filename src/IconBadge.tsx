import { View } from 'nsh'
import { controlHeight, controlIcon, themedRadius } from './controlMetrics'
import { Icon } from './Icon'
import type { ColorToken, IconName, IconRender } from './Icon'

export type IconBadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'destructive'
export type IconBadgeProps = {
  /** 图标名；库里没有的图标给一个函数，它拿到该用的尺寸和颜色 */
  icon: IconName | IconRender
  /**
   * 颜色只表达状态：中性灰底，或成功、警告、危险的淡底。`brand` 是主色淡底，给系统自己发的消息
   * @default 'neutral'
   */
  tone?: IconBadgeTone
  /**
   * 按控件档位命名（component-standard §2）：xs 是 24pt 底座和 14pt 图标，md（默认）/ lg 分别是 32 / 36pt 底座与 16pt 图标。
   * `'sm'` 是 xs 的旧名（已弃用，改用 xs），仍可用、效果相同
   * @default 'md'
   */
  size?: 'xs' | 'md' | 'lg' | 'sm'
  /** 圆形底座（来电、系统消息的头像位）；不给是圆角方块 */
  round?: boolean
  /** 读屏名。和文字并排时是装饰，不用给；图标单独表达意思时才给 */
  accessibilityLabel?: string
  /**
   * 已弃用，改用 `accessibilityLabel`（component-standard §1：`label` 只叫看得见的字）；两个都给时以 `accessibilityLabel` 为准
   * @deprecated 用 `accessibilityLabel`
   */
  label?: string
  /** 根节点的布局类（外边距、定位），不改颜色 */
  class?: string
  /** 根节点的测试标识 */
  testID?: string
}

/** 图标在自己的底上、旁边的字是中性色：颜色同 StatusIcon */
const COLORS: Record<IconBadgeTone, { fill: string; icon: ColorToken }> = {
  // 灰底和选中行的底几乎一个颜色，多一圈 1pt 的边才认得出这块（component-standard 3.16）
  neutral: { fill: 'bg-muted border border-border', icon: 'muted-foreground' },
  brand: { fill: 'bg-brand-subtle', icon: 'brand-text' },
  success: { fill: 'bg-success/10', icon: 'success-strong' },
  warning: { fill: 'bg-warning/10', icon: 'warning' },
  destructive: { fill: 'bg-destructive/10', icon: 'destructive' },
}

const SIZES = { xs: 24, md: 32, lg: 36 } as const
/** 旧名 sm 归到 xs */
const sizeOf = (size: IconBadgeProps['size']): keyof typeof SIZES => (size === 'sm' ? 'xs' : size ?? 'md')

/** 列表行首的类型图标。父行负责交互，徽记本身不进入键盘焦点序列。 */
export function IconBadge(props: IconBadgeProps) {
  const size = () => sizeOf(props.size)
  const side = () => controlHeight(size(), SIZES[size()])
  const colors = () => COLORS[props.tone ?? 'neutral']
  // accessibilityLabel 优先，没给时兼容已弃用的 label
  const name = () => props.accessibilityLabel ?? props.label
  const glyph = {
    get size() { return controlIcon(size(), size() === 'xs' ? 14 : 16) },
    get color() { return colors().icon },
  }
  return (
    <View testID={props.testID} accessible={name() !== undefined} accessibilityLabel={name()}
      style={{ width: side(), height: side(), borderRadius: props.round ? undefined : themedRadius(10, size()) }}
      class={`shrink-0 items-center justify-center ${props.round ? 'rounded-full' : ''} ${colors().fill} ${props.class ?? ''}`}>
      <If when={typeof props.icon === 'string' ? props.icon : undefined}>{(name) => <Icon name={name()} size={glyph.size} color={glyph.color} />}</If>
      <If when={typeof props.icon === 'function' ? props.icon : undefined}>{(render) => render()(glyph)}</If>
    </View>
  )
}
