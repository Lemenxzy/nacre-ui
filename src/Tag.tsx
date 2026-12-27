import { Text, View, computed } from 'nsh'
import type { ViewRef } from 'nsh'
import { choiceHeight, controlGap, themedGap, themedRadius } from './controlMetrics'
import { touchSlopForHeight } from './style'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { IconButton } from './IconButton'
import { TextHint } from './textHint'
import { useCellFit } from './table/cellRoom'
import { FOCUS_RING, POINTER } from './motion'
import { uiText } from '../text'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'

/** 状态色：quiet 是「默认值」（常规客诉这类），不占底色 */
export type TagTone = 'neutral' | 'quiet' | 'success' | 'warning' | 'destructive' | 'info' | 'brand'

/**
 * 一个标签只用一个通道表达语义（底色、字色、色点、图标选一种，不叠加；design-system.md §6「标签」）：
 * - `dot`：状态（工单状态、有效性、通话结果）。6pt 色点 + 正文色字，无底、无左右内缩；不给 tone 只显示文字
 * - `text`：等级、警示（重大、质检严重度）。只有状态色字，无底；`quiet` 是弱化的正文
 * - `soft`：需要整块着色才分得清的（通知类型、配置检查结果）。状态色 10% 底 + 同色字；`neutral` 是灰底正文色字，给分类、属性
 * - `outline`：标签行里的小操作（「+N / 收起」）；也用于灰底、选中底上的静态标记（text 的浅灰底在同色底上看不出框）。1pt 描边、无底、次要色字
 * - `dashed`：往标签组里加一个（「+ 添加标签」）。虚线描边、无底、次要色字
 * - `surface`：放在聊天气泡等有色面上（soft 的灰底和气泡底几乎同色，outline 描边太淡）。页面底色块 + 正文色字，无描边，盒子左边对齐内容边；不分色调
 */
export type TagVariant = 'dot' | 'text' | 'soft' | 'outline' | 'dashed' | 'surface'

export type TagProps = {
  label: string
  tone?: TagTone
  variant?: TagVariant
  /** sm 18 高 12pt caption（行内标记，默认）；md 20 高 12pt small（表格与详情里的状态） */
  size?: 'sm' | 'md'
  /** 文字前的小图标（11pt），中性色：图标本身就是信息时才用，不和状态色叠 */
  icon?: IconName
  /** 放不下时截断，悬停看全文；默认保持原宽 */
  truncate?: boolean
  /** 悬停提示；truncate 时默认是 label */
  tooltip?: string
  /** 可点（质检标签定位到条目）：悬停加深一档 */
  onPress?: () => void
  /**
   * 可选的标签（备注标签）：选中换 selected-tint 底、正文色字，行尾 16 宽的槽里放勾（非颜色指示，不改字重）；
   * 和 `onRemove` 共用这个槽，未选中可删、选中打勾时宽度不变
   */
  selected?: boolean
  /** 控制展开的标签（「+N / 收起」）报给读屏的展开态 */
  expanded?: boolean
  /** 给了就在行尾放 16 的删除钮（2xs IconButton）；`testID` 落在标签本体上，删除钮是 `${testID}-remove` */
  onRemove?: () => void
  /** 删除钮的无障碍名与提示，默认「删除」 */
  removeLabel?: string
  /** 删除钮的节点：删掉一个后把焦点交给相邻标签的删除钮（或输入框），键盘连删不丢焦点 */
  removeRef?: (node: ViewRef) => void
  testID?: string
  /** 根节点的布局类 */
  class?: string
  /** dot 的字重跟随所在列：详情属性值是 500，放进去时给 true */
  medium?: boolean
}

/** 状态点的底色类：Tag 的 dot 与下拉选项前的状态点共用，同一状态在哪儿都是同一种颜色 */
export const STATUS_DOT: Record<TagTone, string> = {
  neutral: 'bg-text-tertiary',
  quiet: 'bg-text-tertiary',
  success: 'bg-success',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
  info: 'bg-info',
  brand: 'bg-brand',
}

const TEXT: Record<TagTone, string> = {
  neutral: 'text-text-secondary',
  quiet: 'text-muted-foreground',
  success: 'text-success-text',
  warning: 'text-warning-text',
  destructive: 'text-destructive-text',
  info: 'text-info-text',
  brand: 'text-brand-text',
}

/** soft 的悬停 / 按下：同色调底加深一档（不降透明度——那会连字一起变浅，深色下字对比掉到 4.2:1） */
const SOFT_HOVER: Record<TagTone, string> = {
  neutral: 'hover:bg-secondary-hover active:bg-secondary-pressed',
  quiet: 'hover:bg-hover-tint active:bg-selected-tint',
  // 静止 10%，悬停 / 按下 14%：再深字就不够 4.5:1（深色 success 14% 时 4.63、浅色 brand 4.53）
  success: 'hover:bg-success/14 active:bg-success/14',
  warning: 'hover:bg-warning/14 active:bg-warning/14',
  destructive: 'hover:bg-destructive/14 active:bg-destructive/14',
  info: 'hover:bg-info/14 active:bg-info/14',
  brand: 'hover:bg-brand/14 active:bg-brand/14',
}

const SOFT: Record<TagTone, string> = {
  neutral: 'bg-secondary',
  quiet: '',
  success: 'bg-success/10',
  warning: 'bg-warning/10',
  destructive: 'bg-destructive/10',
  info: 'bg-info/10',
  brand: 'bg-brand-subtle',
}

/** 描边类变体：无底、次要色字，悬停 hover-tint、按下 selected-tint（透明底的状态，component-standard.md §3） */
const LINED: Partial<Record<TagVariant, string>> = {
  outline: 'border border-border',
  dashed: 'border border-dashed border-border',
}

/** 方角小标签（圆角 4）：和圆胶囊 `Pill` 分工——Pill 是人与分组（技能、意图），Tag 是状态与标记 */
export function Tag(props: TagProps) {
  const tone = () => props.tone ?? 'neutral'
  const look = () => props.variant ?? 'text'
  const plain = () => look() === 'dot'
  const md = () => props.size === 'md'
  const lined = () => LINED[look()] !== undefined
  const selected = () => props.selected === true
  const fill = () => {
    // 选中要比悬停深：有底的标签悬停是 secondary-hover，选中用再深一档的 secondary-pressed；描边类悬停 hover-tint，选中 selected-tint（2026-11-26 组件交互评审：原先悬停比选中还深）
    if (selected()) return lined() ? 'bg-selected-tint' : 'bg-secondary-pressed'
    if (lined()) return LINED[look()] ?? ''
    if (look() === 'surface') return 'bg-background'
    return look() === 'soft' ? SOFT[tone()] : ''
  }
  const filled = () => fill() !== ''
  const textColor = () => {
    if (selected()) return 'text-foreground'
    if (lined()) return 'text-muted-foreground'
    if (plain() || props.icon || look() === 'surface') return 'text-foreground'
    return look() === 'soft' && tone() === 'neutral' ? 'text-foreground' : TEXT[tone()]
  }
  const hover = () => {
    if (selected()) return ''
    if (lined()) return 'hover:bg-hover-tint active:bg-selected-tint'
    return look() === 'soft' ? SOFT_HOVER[tone()] : 'hover:bg-secondary-hover active:bg-secondary-pressed'
  }
  const fits = useCellFit()
  const gap = () => md() ? controlGap('md') : themedGap(4, 2)
  // 估算截断时预留内边距、色点或图标和当前间距。
  const tip = () => props.tooltip ?? (props.truncate && !fits(props.label ?? '', md() || touchAction() ? 12 : 11, 1, 12 + (props.icon ? 12 : 6) + gap()) ? props.label : undefined)
  const pressable = () => props.onPress !== undefined
  /**
   * 可选或可删的标签，整枚不是按钮（按钮里不套按钮）：本体那段是按钮，行尾槽与它并排。
   * 只看「是不是可选 / 可删」而不看当前值：选中与否切换时按钮还是同一个，键盘焦点不丢
   */
  const split = () => props.onRemove !== undefined || props.selected !== undefined
  /**
   * 行尾槽：可删的放删除钮、选中的放勾；两者互换时标签宽度不变。可选的标签（给了 selected，不论当前真假）一律预留，
   * 选中只是在槽里画勾，相邻标签不被挤动（原先选中才加槽，选一下整排往右跳，2026-11-26 codex 评审）
   */
  const slot = () => props.onRemove !== undefined || props.selected !== undefined
  const a11y = () => ({
    ...(props.selected === undefined ? {} : { selected: selected() }),
    ...(props.expanded === undefined ? {} : { expanded: props.expanded }),
  })
  const root = () => pressable() && !split()
  const inner = () => pressable() && split()
  const touchAction = () => TOUCH && (pressable() || !!props.onRemove)
  // computed 建立时就求值，要排在 tip 用到的 touchAction 之后
  const hasTip = computed(() => !!tip())
  const hint = () => (hasTip() ? <TextHint text={tip() ?? ''} placement="bottom" gap={0} /> : undefined)
  /**
   * 触控端可点、可删的纯文字标签（text、quiet 的 soft：静止没有底也没有描边）：用户看到的边就是文字，
   * 左右内边距用负外边距挂出去，文字对齐所在内容的边；点击区与按下、选中的底色仍是整颗胶囊。
   * 按静止外观判断，不看 selected：选中出底色时不挪位
   */
  const bareAction = () => touchAction() && !plain() && !lined() && (look() === 'text' || (look() === 'soft' && tone() === 'quiet'))
  return (
    <If when={props.label}>
      <View
        role={root() ? 'button' : undefined}
        testID={split() ? undefined : props.testID}
        accessibilityLabel={root() ? props.label : undefined}
        accessibilityState={root() ? a11y() : undefined}
        tooltip={split() ? undefined : hint()}
        onPress={root() ? () => props.onPress?.() : undefined}
        // 可操作的触控标签用胶囊，默认高 32，补足 44 的点击区。
        hitSlop={root() ? (TOUCH ? touchSlopForHeight(choiceHeight('sm')) : { top: 4, bottom: 4 }) : undefined}
        style={{ gap: gap(), ...(touchAction() ? { height: choiceHeight('sm') } : { borderRadius: themedRadius(TOUCH ? 5 : 6) }) }}
        class={`flex-row items-center ${touchAction() ? 'rounded-(--r-pill)' : ''} ${fill()} ${pressable() || props.onRemove !== undefined ? `${hover()} ${TRANSITION.state}` : ''} ${props.class ?? ''} ${root() ? POINTER : ''}`}
        classList={{
          'min-w-11': touchAction(),
          'h-6': TOUCH && !touchAction() && md(),
          'h-5': TOUCH ? !touchAction() && !md() : !md(),
          'h-5.5': !TOUCH && md(),
          'px-3': touchAction() && !plain() && !slot(),
          'px-1.5': !touchAction() && !slot() && (filled() || pressable()),
          'pl-3 pr-0.5': slot() && touchAction(),
          // 挂出去的量与上面的内边距相同：无槽左右各 12，有槽只挂左边（右边是删除钮或勾）
          '-mx-3': bareAction() && !slot(),
          '-ml-3': bareAction() && slot(),
          'pl-1.5 pr-0.5': slot() && !touchAction(),
          'shrink min-w-0': props.truncate === true,
          'shrink-0': props.truncate !== true,
          [FOCUS_RING]: root(),
        }}
      >
        <View
          role={inner() ? 'button' : undefined}
          testID={split() ? props.testID : undefined}
          // 只读的选中标签（如客户点过的意图）不可点也要读出选中态：给它读屏名，NSH 才把这一层作为读屏节点暴露（没有角色和名字的容器会被跳过，选中态就丢了）
          accessibilityLabel={inner() || props.selected !== undefined ? props.label : undefined}
          accessibilityState={inner() || props.selected !== undefined ? a11y() : undefined}
          tooltip={split() ? hint() : undefined}
          onPress={inner() ? () => props.onPress?.() : undefined}
          hitSlop={inner() ? (TOUCH ? touchSlopForHeight(choiceHeight('sm')) : 4) : undefined}
          class={`flex-row items-center rounded-xs ${inner() ? POINTER : ''}`}
          style={{ gap: gap() }}
          classList={{
            // 可选、可删的触控标签本体至少 32 宽；纯文字的（挂出内边距的）文字靠左，和内容边对齐，其余居中
            'h-full min-w-8': TOUCH && inner(),
            'justify-center': TOUCH && inner() && !bareAction(),
            'shrink min-w-0': props.truncate === true,
            // 内层按钮左右各让 2：焦点环不贴住、压住首尾的字（负外边距抵消，标签宽度不变；2026-11-27 组件交互复评）
            [`${TRANSITION.state} ${FOCUS_RING} px-0.5 -mx-0.5`]: inner(),
          }}
        >
          <If when={plain() && props.tone !== undefined}>
            <View class={`shrink-0 w-1.5 h-1.5 rounded-full ${STATUS_DOT[tone()]}`} />
          </If>
          <If when={props.icon}>{(name) => <Icon name={name()} size={12} color="muted-foreground" />}</If>
          <Text
            class={textColor()}
            classList={{
              'font-medium tabular-nums': !plain() || props.medium === true,
              [TEXT_SIZE.small]: md() || touchAction(),
              [TEXT_SIZE.caption]: !md() && !touchAction(),
              'shrink min-w-0 truncate': props.truncate === true,
            }}
          >
            {props.label}
          </Text>
        </View>
        <If when={slot()}>
          <View class={`shrink-0 items-center justify-center ${touchAction() ? 'w-8 h-full' : 'w-4 h-4'}`}>
            <If
              when={props.onRemove}
              else={<If when={selected()}><Icon name="check" size={12} color="foreground" /></If>}
            >
              {(remove) => (
                <IconButton
                  testID={props.testID ? `${props.testID}-remove` : undefined}
                  icon="close"
                  size="2xs"
                  iconColor="muted-foreground"
                  label={props.removeLabel ?? uiText('ui.common.delete')}
                  viewRef={(node) => props.removeRef?.(node)}
                  onPress={() => remove()()}
                />
              )}
            </If>
          </View>
        </If>
      </View>
    </If>
  )
}

/** 6pt 状态点，颜色同 `Tag` 的 dot。下拉选项带 `tone` 时由选择框自己画（文字前面），业务不用自己拼 */
export function ToneDot(props: { tone: TagTone; testID?: string }) {
  return <View testID={props.testID} class={`shrink-0 w-1.5 h-1.5 rounded-full ${STATUS_DOT[props.tone]}`} />
}
