import { Text, View } from 'nsh'
import { RaisedEdge } from './RaisedEdge'
import { raisedShadow } from './surface'
import { TEXT_SIZE } from './textSize'

export type KbdVariant = 'outlined' | 'plain'

export type KbdProps = {
  /** 键名，用 macOS 符号；一个组合写在一枚键帽里（⇧⌘E） */
  children: string
  /**
   * `outlined` 是 1pt 细边。`plain` 没有边，放在自己已经有边界的控件里（搜索框右端）
   * @default 'outlined'
   */
  variant?: KbdVariant
  /**
   * 放在哪种底上。`default` 是页面、卡片和浮层。`inverse` 是主色实底，边和字用按钮的前景色，不铺底。
   * `raised` 是浮起的键帽，高 24，自己带卡片底和近影。`chrome` 用在铺着半透明底、悬停和按下还会再加深的控件里
   * （CommandTrigger），字深一档，底最深时也读得清
   * @default 'default'
   */
  surface?: 'default' | 'inverse' | 'raised' | 'chrome'
  /**
   * 旧写法，效果和 `variant="plain"` 一样
   * @deprecated 用 `variant="plain"`
   */
  bare?: boolean
  /** 根节点的布局类 */
  class?: string
  /** 测试用的标识，挂在键帽上 */
  testID?: string
}

/** 快捷键键帽（ADR 0045，对齐网页版 kbd）：高 16、最小宽 16、圆角 4，1pt 边、不铺底，12 号常规字重、次要色字。 */
export function Kbd(props: KbdProps) {
  const inverse = () => props.surface === 'inverse'
  const raised = () => props.surface === 'raised'
  const outlined = () => !raised() && (props.variant ?? (props.bare ? 'plain' : 'outlined')) === 'outlined'
  return (
    <View
      testID={props.testID}
      class={`items-center justify-center ${props.class ?? ''}`}
      classList={{
        'h-4 min-w-4 px-1 rounded-xs': !raised(),
        'h-6 min-w-6 px-1.5 rounded-md bg-card': raised(),
        'outline-1 -outline-offset-1': outlined(),
        'outline-border': outlined() && !inverse(),
        // 反色底上只描边：铺一层前景色的淡底，字和底就近了（琥珀浅 3.86、鲸紫深 3.78，不到 4.5）
        'outline-primary-foreground/30': outlined() && inverse(),
      }}
      style={raised() ? { boxShadow: raisedShadow() } : undefined}
    >
      <Text class={raised() ? TEXT_SIZE.caption : TEXT_SIZE.small} classList={{ 'text-muted-foreground': !inverse() && props.surface !== 'chrome', 'text-text-secondary': props.surface === 'chrome', 'text-primary-foreground': inverse(), 'font-medium': raised() }}>
        {props.children}
      </Text>
      <If when={raised()}>
        <RaisedEdge radius="rounded-md" />
      </If>
    </View>
  )
}
