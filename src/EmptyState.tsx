import { Image, Text, View, token } from 'nsh'
import type { ImageAsset, JSX } from 'nsh'
import { passFocus } from './focusMemory'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { ILLUSTRATIONS } from './icons.generated'
import { TEXT_SIZE, TOUCH, iconSize } from './textSize'
import { present, slot } from './slot'

/** 灰阶插画：无数据、搜索或筛选无结果、加载失败、无权限 */
export type EmptyArt = keyof typeof ILLUSTRATIONS

export type EmptyStateProps = {
  /**
   * `block`：一整块，图标或插画、标题、说明、动作；`inline`：只有一行小字的标题，用在旁边还有别的内容的分区里
   * @default 'block'
   */
  variant?: 'block' | 'inline'
  /** 库图标名，或应用自己的图标资源（单色 SVG，按次要色着色） */
  icon?: IconName | ImageAsset
  /** 图标边长，缺省 20；触屏随 size，sm 28、md 40 */
  iconSize?: number
  /**
   * 插画：代替图标放在标题上方（会话区欢迎页那种整块示意图）。插画是装饰，留在应用里画，库只管位置与间距；
   * 给了就不画 icon
   */
  illustration?: JSX.Element
  /**
   * 桌面的库内灰阶插画，代替图标放在标题上方；不传或 false 不画。md 画整页大号，sm 画小号；
   * 触控端不画（仍是图标）。给了 illustration 时不画
   */
  art?: EmptyArt
  /** 什么空了（「暂无会话」）；`inline` 只显示它 */
  title: string
  /** 标题下面一句：下一步做什么，或什么时候会有内容 */
  description?: string
  /** 说明下面的动作，一颗按钮（「清空筛选」「重试」） */
  action?: JSX.Element
  /** 用键盘按了动作、按钮跟着换走时，焦点交给谁：换上来的内容，或者「筛选」钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起 */
  returnFocus?: () => { focus(): void } | undefined
  /** 根节点的测试标识；图标、插画是 `${testID}-icon`、`${testID}-art`、`${testID}-illustration` */
  testID?: string
  /**
   * `md` 撑满父容器、上下等距居中，给整页和主内容区；`sm` 不撑满、边距小一档，给右栏分区、浮层、列表。
   * `inline` 是旧写法，改用 `variant="inline"`
   * @default 'md'
   */
  size?: 'sm' | 'md' | 'inline'
  /** 根节点的布局类（外边距、伸缩） */
  class?: string
}

const ART_SIZE = { md: { width: 192, height: 112 }, sm: { width: 128, height: 75 } }

/**
 * 空态：插画或图标 + 标题 + 一句引导 + 可选动作，上下等距（放进卡片时不会底下空一大块，评审 B9）
 */
export function EmptyState(props: EmptyStateProps) {
  // 整块只在非 inline 时建：插画、动作插槽在里面缓存，inline 时一份都不建
  return (
    <If when={(props.variant ?? (props.size === 'inline' ? 'inline' : 'block')) === 'inline'} else={<EmptyBlock state={props} />}>
      <Text testID={props.testID} class={`${TEXT_SIZE.small} text-muted-foreground ${props.class ?? ''}`}>{props.title}</Text>
    </If>
  )
}

/** 原 props 对象整个交进来（不展开），读到的仍是调用方的 getter */
function EmptyBlock(outer: { state: EmptyStateProps }) {
  const props = outer.state
  const compact = () => props.size === 'sm'
  const glyph = () => props.iconSize ?? (TOUCH ? (compact() ? 28 : 40) : 20)
  const illustration = slot(() => props.illustration)
  const action = slot(() => props.action)
  const art = (): EmptyArt | undefined => {
    if (TOUCH || present(illustration())) return undefined
    return props.art
  }
  const page = () => !compact() && art() !== undefined
  const roomy = () => !compact() && !TOUCH
  return (
    <View
      testID={props.testID}
      class={`items-center justify-center ${props.class ?? ''}`}
      classList={{ 'flex-1 px-6 py-10': !compact(), 'px-4 py-6': compact() }}
    >
      <If when={present(illustration())}>
        <View testID={props.testID ? `${props.testID}-illustration` : undefined} classList={{ 'mb-6': !compact(), 'mb-4': compact() }}>
          {illustration() as JSX.Element}
        </View>
      </If>
      <If when={art()}>
        {(name) => (
          <View testID={props.testID ? `${props.testID}-art` : undefined} classList={{ 'mb-5': !compact(), 'mb-3': compact() }}>
            <Image src={ILLUSTRATIONS[name()]} accessible={false} style={{ ...ART_SIZE[compact() ? 'sm' : 'md'], tintColor: token('text-tertiary') }} />
          </View>
        )}
      </If>
      {/* 只画一个次要色图标，不套品牌色徽记块（手机：iOS ContentUnavailableView；桌面：ADR 0027 / 0028） */}
      <If when={!present(illustration()) && !art() ? props.icon : undefined}>
        {(name) => (
          <View testID={props.testID ? `${props.testID}-icon` : undefined} classList={{ 'mb-3': !compact(), 'mb-2': compact() }}>
            <If when={typeof name() === 'string' ? (name() as IconName) : undefined} else={<Image src={name() as ImageAsset} style={{ width: iconSize(glyph()), height: iconSize(glyph()), tintColor: token('text-tertiary') }} />}>
              {(icon) => <Icon name={icon()} size={glyph()} color="text-tertiary" />}
            </If>
          </View>
        )}
      </If>
      <Text class="text-foreground text-center font-semibold" classList={{ [TEXT_SIZE.title]: page(), [roomy() ? TEXT_SIZE.bodyLg : TEXT_SIZE.body]: !page() }}>
        {props.title}
      </Text>
      <If when={props.description}>
        <Text class="max-w-70 text-muted-foreground text-center" classList={{ [`mt-1.5 ${TEXT_SIZE.body}`]: page(), [`mt-1 ${roomy() ? TEXT_SIZE.body : TEXT_SIZE.small}`]: !page() }}>
          {props.description}
        </Text>
      </If>
      <If when={present(action())}>
        {() => {
          const pass = passFocus(() => props.returnFocus?.())
          return <View {...pass} classList={{ 'mt-4': page(), 'mt-3': !page() }}>{action() as JSX.Element}</View>
        }}
      </If>
    </View>
  )
}
