import { Text, View } from 'nsh'
import { fullText } from './fullText'
import { GroundFill } from './GroundFill'
import { TEXT_SIZE } from './textSize'

/** error：在线但接不到分配（未接来电后的暂停派单、话务状态故障），红点中间一道横杠；不是离线，不画空心圈 */
export type PresenceKind = 'online' | 'break' | 'offline' | 'neutral' | 'error'

/**
 * 状态靠形状 + 颜色两路区分（HIG / WCAG 1.4.1：叠在头像上没有文字时不能只靠颜色）：
 * 在线实心点、小休半实心点（左半填充）、离线空心圈、暂停派单红点中间一道横杠；中性灰点只在带文字时用。
 */
const DOTS: Record<PresenceKind, string> = {
  online: 'bg-presence-online',
  break: 'border-[1.5px] border-presence-break overflow-hidden',
  offline: 'border-[1.5px] border-presence-offline',
  neutral: 'bg-text-tertiary',
  error: 'bg-destructive items-center justify-center',
}

/** 点里的形状：小休的左半填充、暂停派单的横杠 */
function DotMark(props: { kind: PresenceKind }) {
  return (
    <>
      <If when={props.kind === 'break'}>
        <View class="absolute left-0 top-0 bottom-0 w-1/2 bg-presence-break" />
      </If>
      <If when={props.kind === 'error'}>
        <View class="w-[60%] h-[1.5px] rounded-full bg-destructive-foreground" />
      </If>
    </>
  )
}

export type PresenceDotProps = {
  /** 状态：`online` 实心、`break` 半实心、`offline` 空心圈、`neutral` 灰点（旁边要有字）、`error` 红点带一道横杠 */
  kind: PresenceKind
  /** 读屏名（「在线」）。点单独出现、叠在头像上时必须给；旁边已经写着同样的字就不给，免得念两遍 */
  accessibilityLabel?: string
  /**
   * `plain` 是文字旁的 8pt 点。`overlay` 叠在头像上：点大一号，外面隔一圈和它所在的面同色的底
   * @default 'plain'
   */
  variant?: 'plain' | 'overlay'
  /**
   * 叠在头像上时点的大小，跟着头像走（约头像直径的 1/3，同 macOS、Slack）：
   * md 是 12 点 + 2 环，给 32 以上的头像；sm 是 8 点 + 1.5 环，给 24 及以下的头像（图标栏的自己）。`plain` 恒为 8
   * @default 'md'
   */
  size?: 'sm' | 'md'
  /**
   * 旧写法，效果一样
   * @deprecated 用 `accessibilityLabel`
   */
  label?: string
  /**
   * 旧写法，效果和 `variant="overlay"` 一样
   * @deprecated 用 `variant="overlay"`
   */
  ring?: boolean
  /** 根节点的布局类 */
  class?: string
  /** 测试用的标识 */
  testID?: string
}

export function PresenceDot(props: PresenceDotProps) {
  // 叠在头像上：点下面垫一块大一圈的实心圆，和头像压着的底同色，读成从头像上抠出一圈；离线、小休的空心处露出来的也是它。
  // 不用阴影画圈（macOS 上化开），也不用 outline：圆边的半透明像素会在圈和点之间漏出一线头像色
  const small = () => props.size === 'sm'
  const overlay = () => (props.variant ?? (props.ring ? 'overlay' : 'plain')) === 'overlay'
  const name = () => props.accessibilityLabel ?? props.label ?? ''
  const gap = () => (small() ? 1.5 : 2)
  return (
    <View
      testID={props.testID}
      // 没给名字的点是旁边那行字的装饰，不进读屏树
      accessible={name() !== ''}
      // 只有名字没有角色时，web 上 aria-label 无效（axe aria-prohibited-attr）：按图像报
      role={name() !== '' ? 'image' : undefined}
      accessibilityLabel={name() || undefined}
      class={`shrink-0 ${overlay() && !small() ? 'w-3 h-3' : 'w-2 h-2'} ${props.class ?? ''}`}
    >
      <If when={overlay()}>
        <GroundFill testID={props.testID ? `${props.testID}-ring` : undefined} style={{ top: -gap(), left: -gap(), right: -gap(), bottom: -gap() }} />
      </If>
      <View testID={props.testID ? `${props.testID}-fill` : undefined} class={`absolute inset-0 rounded-full ${DOTS[props.kind]}`}>
        <DotMark kind={props.kind} />
      </View>
    </View>
  )
}

export type PillProps = {
  /** 字前面的状态点，取值同 `PresenceDot`；不给就没有点 */
  kind?: PresenceKind
  /** 胶囊里的字，单行，放不下时截断、悬停看全文 */
  label: string
  /**
   * 放在哪种底上。`default` 是页面和卡片。`inverse` 是主色实底：不铺底，描 1pt 边，字用前景色
   * @default 'default'
   */
  surface?: 'default' | 'inverse'
  /** 根节点的布局类 */
  class?: string
  /** 测试用的标识 */
  testID?: string
}

/** 胶囊：有 kind 时是状态圆点 + 文字，没有时是纯文字标签（分组、技能、热线名）；外层变窄时文字截断 */
export function Pill(props: PillProps) {
  const inverse = () => props.surface === 'inverse'
  const full = fullText(() => props.label)
  return (
    // 底用 fill-subtle（同 Segmented 轨道）：浅色半透明，白底与 plane 上都看得见；深色亮一档。
    // 反色底上只描边：铺一层前景色的淡底，字和底就近了（琥珀浅 3.87、鲸紫深 3.79，不到 4.5）
    <View testID={props.testID} class={`flex-row items-center gap-1 h-5 px-2 rounded-full ${props.class ?? ''}`} classList={{ 'bg-fill-subtle': !inverse(), 'outline-1 -outline-offset-1 outline-primary-foreground/30': inverse() }}>
      <If when={props.kind}>{(kind) => <View class={`w-2 h-2 rounded-full ${DOTS[kind()]}`}><DotMark kind={kind()} /></View>}</If>
      <Text class={`shrink min-w-0 max-w-40 truncate no-underline ${TEXT_SIZE.caption}`} tooltip={full.tip()} onTextLayout={full.onTextLayout} classList={{ 'text-text-secondary': !inverse(), 'text-primary-foreground': inverse() }}>
        {props.label}
      </Text>
    </View>
  )
}
