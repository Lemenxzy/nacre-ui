import { Text, View, computed, effect, untracked } from 'nsh'
import type { ViewRef } from 'nsh'
import { choiceHeight, controlGap, themedGap, themedRadius } from './controlMetrics'
import { touchSlopForHeight } from './style'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { IconButton } from './IconButton'
import { TextHint } from './textHint'
import { useCellFit } from './table/cellRoom'
import { FOCUS_HOST, FOCUS_OUTLINE, FOCUS_OUTLINE_PART, POINTER } from './motion'
import { uiText } from '../text'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'

/** 状态色：quiet 是「默认值」（常规客诉这类），不占底色 */
export type TagTone = 'neutral' | 'quiet' | 'success' | 'warning' | 'destructive' | 'info' | 'brand'

/**
 * 先按标签说的是什么选（ADR 0131）：
 * - `status`：状态，会变的（工单状态、有效性、通话结果）。整圆的浅底，6pt 圆点和字同色
 * - `level`：等级、警示（重大、质检严重度）。圆角 6 的状态色浅底、同色字，不带点；`quiet` 是默认值（低、常规），灰底
 * - `category`：分类、属性、来源。圆角 6 的灰底、正文色字，不带点，不分色调
 *
 * 其余按画法选：
 * - `text`：只有状态色字、无底，写在一句话里的警示（失效的值）。给了 onPress 自动画成 soft，光有字看不出能点
 * - `soft`：样子同 `level`，给不是等级、又要整块着色的（通知类型、配置检查结果）；`neutral` 同 `category`
 * - `outline`：标签行里的小操作（「+N / 收起」）；也用于灰底、选中底上要一圈框的静态标记。1pt 描边、无底、次要色字
 * - `dashed`：往标签组里加一个（「+ 添加标签」）。虚线描边、无底、次要色字
 * - `surface`：放在聊天气泡等有色面上（soft 的灰底只比气泡深一点，outline 描边太淡）。页面底色块 + 正文色字，无描边，盒子左边对齐内容边；不分色调
 * - `dot`：`status` 的旧名
 */
export type TagVariant = 'status' | 'level' | 'category' | 'text' | 'soft' | 'outline' | 'dashed' | 'surface' | 'dot'

export type TagProps = {
  /** 标签上的字：短词、计数。空字符串时整个不画 */
  label: string
  /**
   * 状态色。`quiet` 是「默认值」（常规客诉这类），弱化的正文，不占底色
   * @default 'neutral'
   */
  tone?: TagTone
  /**
   * 外观，各自的用处见 `TagVariant`
   * @default 'text'
   */
  variant?: TagVariant
  /**
   * sm 20 高，用在行内；md 22 高，用在表格与详情里的状态。手机上 20 / 24，能点、能删的一律 32
   * @default 'sm'
   */
  size?: 'sm' | 'md'
  /** 文字前的小图标（12），中性色：图标本身就是信息时才用，不和状态色叠 */
  icon?: IconName
  /**
   * 放不下时省略，悬停看全文；不给就保持原宽
   * @default false
   */
  truncate?: boolean
  /** 悬停提示；省略了的标签默认提示全文 */
  tooltip?: string
  /** 点了做什么（质检标签定位到条目）。给了才是按钮，才有悬停和按下 */
  onPress?: () => void
  /**
   * 可选的标签（备注标签）是不是选中：选中换深一档的底、正文色字，行尾 16 宽的槽里放勾，字重不变。
   * 和 `onRemove` 共用这个槽，未选中可删、选中打勾时宽度不变
   */
  selected?: boolean
  /** 控制展开的标签（「+N / 收起」）报给读屏的展开态 */
  expanded?: boolean
  /** 删掉这个标签。给了就在行尾放 16 的删除钮 */
  onRemove?: () => void
  /**
   * 删除钮的读屏名与提示
   * @default 「移除」加标签上的字
   */
  removeLabel?: string
  /** 删除钮的节点：删掉一个后把焦点交给相邻标签的删除钮（或输入框），键盘连删不丢焦点 */
  removeRef?: (node: ViewRef) => void
  /** 删除钮收走那一刻键盘焦点还在它上面，就交给这个。要等接口的，标签过一会儿才没，用它；先弹确认框、删完框才关的，写在 `confirmDialog` 的 `returnFocus` 上。鼠标按的不动焦点 */
  returnFocus?: () => { focus(): void } | undefined
  /** 标签本体的节点（可按的标签才接得住焦点）：一组删完了，把焦点交给「添加」那一枚；当 `Popover` 的触发器时交给它的 `ref` */
  viewRef?: (node: ViewRef) => void
  /** 标签本体的标识；删除钮是 `${testID}-remove` */
  testID?: string
  /** 只放布局：外边距、伸缩 */
  class?: string
  /** @deprecated 字重一律 500，不用再给 */
  medium?: boolean
}

/** 单独一个状态点的底色类：下拉选项前、列表行里的状态点，同一状态在哪儿都是同一种颜色 */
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

/** 状态标签里的点和字同色：点在浅底上，用状态的实色在浅色主题里只有 2.1∶1 */
const PILL_DOT: Record<TagTone, string> = {
  neutral: 'bg-muted-foreground',
  quiet: 'bg-muted-foreground',
  success: 'bg-success-text',
  warning: 'bg-warning-text',
  destructive: 'bg-destructive-text',
  info: 'bg-info-text',
  brand: 'bg-brand-text',
}

/** 有色 soft 的悬停、按下：底不动（再深字就不够 4.5∶1），加一圈 1pt 同色边，按下边再深一档 */
const SOFT_EDGE: Partial<Record<TagTone, string>> = {
  success: 'group-hover:border-success/25 group-active:border-success/45',
  warning: 'group-hover:border-warning/25 group-active:border-warning/45',
  destructive: 'group-hover:border-destructive/25 group-active:border-destructive/45',
  info: 'group-hover:border-info/25 group-active:border-info/45',
  brand: 'group-hover:border-brand/25 group-active:border-brand/45',
}

const SOFT: Record<TagTone, string> = {
  // 半透明：压在哪种底上都比那个底深一档（component-standard 3.16）。实色的灰和指针停着的行、深色卡片几乎一样
  neutral: 'bg-fill-subtle',
  quiet: '',
  success: 'bg-success/10',
  warning: 'bg-warning/10',
  destructive: 'bg-destructive/10',
  info: 'bg-info/10',
  brand: 'bg-brand-subtle',
}

/** 有色浅底。深色里先垫一层 background（TINT_BASE）再铺：直接压在选中的行上，字只有 3.8∶1 */
const TINT: Partial<Record<TagTone, string>> = {
  success: 'bg-success/10 dark:bg-success/14',
  warning: 'bg-warning/10 dark:bg-warning/14',
  destructive: 'bg-destructive/10 dark:bg-destructive/14',
  info: 'bg-info/10 dark:bg-info/14',
}
const TINT_BASE = 'dark:bg-background'

/** 能点的灰底用实色：悬停、按下换的是同一组实色，才能一档比一档深。平时换成半透明的，深色卡片上停上去就看不出变化 */
const SOFT_PRESSABLE = 'bg-secondary'

/** 描边类变体：无底、次要色字，悬停 hover-tint、按下 selected-tint（透明底的状态，component-standard.md §3） */
const LINED: Partial<Record<TagVariant, string>> = {
  outline: 'border border-border',
  dashed: 'border border-dashed border-border',
}

/**
 * 小标签：和 `Pill` 分工——Pill 是人与分组（技能、意图），Tag 是状态与标记。状态是整圆，其余圆角 6。
 * 只读的标签没有悬停和按下。能点的上下各外扩 2，凑够 24 高；一排折成几行时行间距至少 4
 */
export function Tag(props: TagProps) {
  const tone = () => (props.variant === 'category' ? 'neutral' : props.tone ?? 'neutral')
  const pressable = () => props.onPress !== undefined
  /** 能点、又不是一组里可选的那种 */
  const command = () => pressable() && props.selected === undefined
  const level = () => props.variant === 'level'
  const look = (): TagVariant => {
    const variant = props.variant ?? 'text'
    if (variant === 'level' || variant === 'category') return 'soft'
    if (variant === 'dot') return 'status'
    return variant === 'text' && command() ? 'soft' : variant
  }
  const pill = () => look() === 'status'
  const md = () => props.size === 'md'
  const lined = () => LINED[look()] !== undefined
  const selected = () => props.selected === true
  /** 没选中时的底和边。quiet 的 soft 平时不占底色，能点的才铺灰底 */
  const rest = () => {
    if (lined()) return LINED[look()] ?? LINED.outline ?? ''
    if (look() === 'surface') return 'bg-background'
    if ((pill() || level()) && (tone() === 'neutral' || tone() === 'quiet')) return pressable() ? SOFT_PRESSABLE : SOFT.neutral
    if (look() !== 'soft' && !pill()) return ''
    if (tone() === 'neutral' ? pressable() : tone() === 'quiet' && command()) return SOFT_PRESSABLE
    return SOFT[tone()]
  }
  /** 平时就有底的标签，悬停、按下、选中在自己的底上加深；平时没有底的铺 hover-tint / selected-tint（组件标准 3B） */
  const solid = () => look() === 'soft' || pill() || look() === 'surface'
  const fill = () => {
    if (!selected()) return rest()
    return solid() ? 'bg-secondary-pressed' : 'bg-selected-tint'
  }
  const filled = () => fill() !== ''
  /** 有色的 soft 靠边反应 */
  const edge = () => ((look() === 'soft' || pill()) && !selected() && pressable() ? SOFT_EDGE[tone()] : undefined)
  const textColor = () => {
    if (selected()) return 'text-foreground'
    if (lined()) return 'text-muted-foreground'
    if (props.icon || look() === 'surface') return 'text-foreground'
    if ((level() || pill()) && tone() === 'quiet') return TEXT.neutral
    return look() === 'soft' && tone() === 'neutral' ? 'text-foreground' : TEXT[tone()]
  }
  /**
   * 悬停、按下的底，只画在一层上：按下是换深一档，不和悬停的底叠起来（叠了两层，描边标签的字就不够 4.5∶1）。
   * 本体和行尾是两个按钮的，画在本体里铺满整枚的那一层：按下只跟本体，按删除钮时不跟着深
   */
  const hover = () => {
    if (!pressable()) return ''
    if (selected()) return split() ? 'group-active/focus:bg-selected-tint' : ''
    if (edge() !== undefined) return ''
    if (split()) return solid() ? 'group-hover:bg-secondary-hover group-active/focus:bg-secondary-pressed' : 'group-hover:bg-hover-tint group-active/focus:bg-selected-tint'
    return solid() ? 'hover:bg-secondary-hover active:bg-secondary-pressed' : 'hover:bg-hover-tint active:bg-selected-tint'
  }
  /** 有色浅底画在本体上，外层只在深色里垫底：一层画不出两层底，又不为它多加一个节点 */
  const tinted = () => (!split() && !touchAction() && (look() === 'soft' || pill()) ? TINT[tone()] : undefined)
  const fits = useCellFit()
  const gap = () => md() ? controlGap('md') : themedGap(4, 2)
  // 估算截断时预留内边距、色点或图标和当前间距。
  const tip = () => props.tooltip ?? (props.truncate && !fits(props.label ?? '', md() || touchAction() ? 12 : 11, 1, (pill() ? 16 : 12) + (props.icon ? 12 : 6) + gap()) ? props.label : undefined)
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
  const radius = () => (touchAction() ? choiceHeight('sm') / 2 : pill() ? 999 : themedRadius(TOUCH ? 5 : 6))
  // 拿焦点的那一层会换：整枚是按钮时是最外层，旁边另有删除钮、勾时是本体那段
  const layers: { whole?: ViewRef; body?: ViewRef } = {}
  const report = () => {
    const node = split() ? layers.body : layers.whole
    if (node) untracked(() => props.viewRef?.(node))
  }
  const wanted = untracked(() => props.viewRef) !== undefined
  if (wanted) effect(report)
  const layerRef = (part: keyof typeof layers) => (wanted ? (node: ViewRef) => {
    layers[part] = node
    untracked(report)
  } : undefined)
  const line = () => (lined() ? 1 : 0)
  /** 整颗标签的框：拿焦点、收按下的是本体那段，从它的边往外到标签的边，左边是内边距，右边是间距 + 行尾槽 + 右内边距。焦点环和按下的底画在这里 */
  const wholeBox = () => ({
    left: -(touchAction() ? 12 : 6) - line(),
    right: -(gap() + (touchAction() ? 32 : 16) + 2) - line(),
    top: -line(),
    bottom: -line(),
    borderRadius: radius(),
    pointerEvents: 'none' as const,
  })
  /** 本体的命中区：上下各外扩 2 凑够 24 高，左边到标签的边；右边有删除钮就停在它的命中区（四边各外扩 4）前，没有就到标签的边 */
  const bodySlop = () => (TOUCH
    ? touchSlopForHeight(choiceHeight('sm'))
    : { top: 2 + line(), bottom: 2 + line(), left: 6 + line(), right: props.onRemove ? Math.max(0, gap() - 4) : gap() + 18 + line() })
  // computed 建立时就求值，要排在 tip 用到的 touchAction 之后
  const hasTip = computed(() => !!tip())
  const hint = () => (hasTip() ? <TextHint text={tip() ?? ''} placement="bottom" gap={0} /> : undefined)
  /**
   * 触控端可选、可删的纯文字标签（平时没有底也没有描边）：用户看到的边就是文字，
   * 左右内边距用负外边距挂出去，文字对齐所在内容的边；点击区与按下、选中的底色仍是整颗胶囊。
   * 按平时的外观判断，不看 selected：选中出底色时不挪位
   */
  const bareAction = () => touchAction() && rest() === ''
  return (
    <If when={props.label}>
      <View
        ref={layerRef('whole')}
        role={root() ? 'button' : undefined}
        testID={split() ? undefined : props.testID}
        accessibilityLabel={root() ? props.label : undefined}
        accessibilityState={root() ? a11y() : undefined}
        tooltip={split() ? undefined : hint()}
        onPress={root() ? () => props.onPress?.() : undefined}
        // 可操作的触控标签用胶囊，默认高 32，补足 44 的点击区。
        hitSlop={root() ? (TOUCH ? touchSlopForHeight(choiceHeight('sm')) : { top: 2, bottom: 2 }) : undefined}
        style={{ gap: gap(), ...(touchAction() ? { height: choiceHeight('sm') } : { borderRadius: radius() }) }}
        class={`group flex-row items-center ${touchAction() ? 'rounded-(--r-pill)' : ''} ${tinted() ? TINT_BASE : fill()} ${root() ? hover() : ''} ${pressable() ? TRANSITION.state : ''} ${props.class ?? ''} ${root() ? POINTER : ''}`}
        classList={{
          'min-w-11': touchAction(),
          'h-6': TOUCH && !touchAction() && md(),
          'h-5': TOUCH ? !touchAction() && !md() : !md(),
          'h-5.5': !TOUCH && md(),
          'px-3': touchAction() && !slot(),
          'px-1.5': !touchAction() && !slot() && !pill() && !tinted() && (filled() || pressable()),
          'px-2': !touchAction() && !slot() && pill() && !tinted(),
          'pl-3 pr-0.5': slot() && touchAction(),
          // 挂出去的量与上面的内边距相同：无槽左右各 12，有槽只挂左边（右边是删除钮或勾）
          '-mx-3': bareAction() && !slot(),
          '-ml-3': bareAction() && slot(),
          'pl-1.5 pr-0.5': slot() && !touchAction(),
          'shrink min-w-0': props.truncate === true,
          'shrink-0': props.truncate !== true,
          [FOCUS_OUTLINE]: root(),
        }}
      >
        <If when={edge()}>
          {(tint) => <View class={`absolute inset-0 border border-transparent ${TRANSITION.color} ${tint()}`} style={{ borderRadius: radius(), pointerEvents: 'none' }} />}
        </If>
        <View
          ref={layerRef('body')}
          role={inner() ? 'button' : undefined}
          testID={split() ? props.testID : undefined}
          // 只读的选中标签（如客户点过的意图）不可点也要读出选中态：给它读屏名，NSH 才把这一层作为读屏节点暴露（没有角色和名字的容器会被跳过，选中态就丢了）
          accessibilityLabel={inner() || props.selected !== undefined ? props.label : undefined}
          accessibilityState={inner() || props.selected !== undefined ? a11y() : undefined}
          tooltip={split() ? hint() : undefined}
          onPress={inner() ? () => props.onPress?.() : undefined}
          hitSlop={inner() ? bodySlop() : undefined}
          class={`flex-row items-center ${tinted() ?? ''} ${inner() ? POINTER : ''}`}
          style={{ gap: gap(), ...(tinted() ? { borderRadius: radius() } : {}) }}
          classList={{
            'h-full': tinted() !== undefined,
            'px-1.5': tinted() !== undefined && !pill(),
            'px-2': tinted() !== undefined && pill(),
            // 可选、可删的触控标签本体至少 32 宽；纯文字的（挂出内边距的）文字靠左，和内容边对齐，其余居中
            'h-full min-w-8': TOUCH && inner(),
            'justify-center': TOUCH && inner() && !bareAction(),
            'shrink min-w-0': props.truncate === true,
            // 撑满标签的高，焦点环从这里量到标签的边
            [`${FOCUS_HOST} self-stretch`]: inner(),
          }}
        >
          <If when={inner()}>
            <View class={`absolute ${TRANSITION.color} ${hover()} ${FOCUS_OUTLINE_PART}`} style={wholeBox()} />
          </If>
          <If when={pill()}>
            <View class={`shrink-0 w-1.5 h-1.5 rounded-full ${PILL_DOT[tone()]}`} />
          </If>
          <If when={props.icon}>{(name) => <Icon name={name()} size={12} color="muted-foreground" />}</If>
          <Text
            // 放在 InlineAction 里时，下划线只归旁边的字，标记自己的字不跟着画
            class={`${textColor()} font-medium tabular-nums no-underline`}
            classList={{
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
                  // 和标签同心：标签圆角减去右边的 2
                  class={touchAction() ? '' : `rounded-[${Math.max(0, radius() - 2)}px]`}
                  label={props.removeLabel ?? uiText('ui.tag.remove', { label: props.label })}
                  viewRef={(node) => props.removeRef?.(node)}
                  returnFocus={props.returnFocus}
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

export type ToneDotProps = {
  /** 状态色 */
  tone: TagTone
  /** 圆点的标识 */
  testID?: string
  /** 只放布局：外边距 */
  class?: string
}

/** 6pt 状态点，旁边一定要有文字。下拉选项带 `tone` 时由选择框自己画在文字前面，业务不用自己拼 */
export function ToneDot(props: ToneDotProps) {
  return <View testID={props.testID} class={`shrink-0 w-1.5 h-1.5 rounded-full ${STATUS_DOT[props.tone]} ${props.class ?? ''}`} />
}
