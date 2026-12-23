import { Text, View } from 'nsh'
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
  kind: PresenceKind
  /** 不带文字时必须给，读屏用 */
  label: string
  /** 叠在头像上时加一圈底色描边 */
  ring?: boolean
  /**
   * 叠在头像上时点的大小，跟着头像走（约头像直径的 1/3，同 macOS、Slack）：
   * md（默认）12 点 + 2 环，给 32 以上的头像；sm 8 点 + 1.5 环，给 24 及以下的头像（图标栏的自己）。不叠头像（没有 ring）时恒为 8
   */
  size?: 'sm' | 'md'
  testID?: string
}

export function PresenceDot(props: PresenceDotProps) {
  // 叠在头像上：外圈底色描边（ring，不占盒子），里面照常画形状。描边用 cutout（必须是实色，半透明会透出头像色、读成一圈虚边）；
  // 离线、小休的空心部分同样填 cutout，和描边、底是同一块颜色
  const small = () => props.size === 'sm'
  return (
    <View
      testID={props.testID}
      accessible
      // 只有名字没有角色时，web 上 aria-label 无效（axe aria-prohibited-attr）：按图像报
      role="image"
      accessibilityLabel={props.label}
      class={`rounded-full ${DOTS[props.kind]}`}
      classList={{
        'w-2 h-2': props.ring !== true || small(),
        'w-3 h-3 ring-2': props.ring === true && !small(),
        'ring-[1.5px]': props.ring === true && small(),
        'ring-cutout': props.ring === true,
        'bg-cutout': props.ring === true && (props.kind === 'offline' || props.kind === 'break'),
      }}
    >
      <DotMark kind={props.kind} />
    </View>
  )
}

export type PillProps = {
  kind?: PresenceKind
  label: string
  /** default 白卡与 plane 上；inverse 主色实底上：前景色的淡底、前景色字 */
  surface?: 'default' | 'inverse'
  testID?: string
}

/** 胶囊：有 kind 时是状态圆点 + 文字，没有时是纯文字标签（分组、技能、热线名）；外层变窄时文字截断 */
export function Pill(props: PillProps) {
  const inverse = () => props.surface === 'inverse'
  return (
    // 底用 fill-subtle（同 Segmented 轨道）：浅色半透明，白底与 plane 上都看得见；深色亮一档
    <View testID={props.testID} class="flex-row items-center gap-1 h-5 px-2 rounded-full" classList={{ 'bg-fill-subtle': !inverse(), 'bg-primary-foreground/15': inverse() }}>
      <If when={props.kind}>{(kind) => <View class={`w-2 h-2 rounded-full ${DOTS[kind()]}`}><DotMark kind={kind()} /></View>}</If>
      <Text class={`shrink min-w-0 max-w-40 truncate ${TEXT_SIZE.caption}`} classList={{ 'text-text-secondary': !inverse(), 'text-primary-foreground': inverse() }}>
        {props.label}
      </Text>
    </View>
  )
}
