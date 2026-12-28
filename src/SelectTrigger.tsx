import { takeTriggerAnchor } from './selectAnchor'
import { Text, View, signal, token } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Icon } from './Icon'
import { ToneDot } from './Tag'
import { FOCUS_RING, POINTER } from './motion'
import { focusShadow, INVALID_HALO_ALPHA, pressedShadow, RAISED_CLASS, RAISED_HOVER_CLASS, raisedShadow, withAlpha } from './surface'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { controlGap, controlHitSlop } from './controlMetrics'
import { slot } from './slot'
import { usePressBlock } from './pressArea'

export type SelectTriggerProps = {
  /** 当前值的显示文字；空时显示 placeholder */
  value?: string | null
  /** 当前未选值时展示的占位文字。 */
  placeholder?: string
  /** 值前的前缀（「热线：」），muted 色 */
  prefix?: string
  /** 值前的附加元素（在线点、图标） */
  leading?: JSX.Element
  /**
   * 占掉箭头位置的元素（给了就不画箭头）。可清除的选择框放一个同宽的空位，清除钮叠在触发器外层：
   * 清除钮放进触发器里，按它会连带打开浮层
   */
  trailing?: JSX.Element
  /**
   * - `field`（默认）：表单里的选择框，macOS 弹出按钮——凸起白底 + 接触影，上下双箭头（和「导出 ▾」这类命令下拉区分，HIG）
   * - `filled`：工具条上的筛选（浅灰实底），常带 prefix
   * - `ghost`：只有字，悬停才有底（播放器的倍速）
   */
  variant?: 'field' | 'filled' | 'ghost'
  /** xs 24（12pt）/ sm 28（默认，13pt）/ md 32 / lg 36（14pt） */
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /**
   * 值与前缀的字号，默认按 size 取。`small`（12pt）给和同排小号按钮并排、要同一字号的触发器（登录页右上角的语言切换，原先是 sm 的文字按钮）；
   * 选项行仍是 13pt，对齐的是左缘
   */
  textSize?: 'small'
  /** 展示错误状态并向读屏报告字段无效。 */
  invalid?: boolean
  /** 禁用触发器。 */
  disabled?: boolean
  /** 撑满所在行（配 SelectMenu 的 block） */
  block?: boolean
  /** 宽度等附加类 */
  class?: string
  /** 在 SelectMenu 内自动跟随菜单开合。显式传值可覆盖，也可用于独立触发器。 */
  expanded?: boolean
  /** 触发器的测试标识。 */
  testID?: string
  /** 值文字自己的 testID（测试读当前值） */
  valueTestID?: string
  /** 字段名；没有可见标签时必须给。单独配 Popover 时读屏念「字段名：当前值」；放进 SelectMenu 时由 Select 接管：读作组合框，名称是字段名、值是当前项 */
  accessibilityLabel?: string
  /** 触发器完成测量后返回布局结果。 */
  onLayout?: (event: { bounds: { size: { width: number } } }) => void
  /** 根节点（浮层关闭后交还焦点用） */
  viewRef?: (node: ViewRef) => void
}

// 右侧比左侧少 2：箭头图标的 12 框里自带约 2 的空白，这样文字到左缘 = 箭头笔画到右缘（rubric 测量方法 14）
/** 高、左侧内边距、圆角由结构 token 决定（ADR 0015）；右侧给 chevron 的内边距是固定档 */
const TOUCH_SIZE = {
  xs: 'h-(--control-h-xs) pl-(--field-px-xs) pr-1.5 rounded-(--r-control-xs)',
  sm: 'h-(--control-h-sm) pl-(--field-px-sm) pr-2 rounded-(--r-control-sm)',
  md: 'h-(--control-h-md) pl-(--field-px-md) pr-2.5 rounded-(--r-control-md)',
  lg: 'h-(--control-h-lg) pl-(--field-px-lg) pr-3 rounded-(--r-control-lg)',
}

// 右内边距 15：12 的箭头中线离右沿 21，正对展开后选项行尾勾的中线（浮层边 1 + 行区内缩 4 + 行内边距 8 + 半个勾位 8）。
// 左内边距 field-px（sm–lg 都是 13，不随密度变，style.ts）= 菜单文字离浮层左沿（边 1 + 行区内缩 4 + 行内边距 8）
const SIZE = {
  // xs 也守下拉对齐铁规：值离左缘 13（取 sm 的 field-px）、箭头中线离右缘 21，与展开后的选项文字和行尾勾对齐（只是高度小一档）
  // scale-allow: 箭头与行尾勾对齐的右内边距
  xs: 'h-(--control-h-xs) pl-(--field-px-sm) pr-[15px] rounded-(--r-control-xs)',
  // scale-allow: 箭头与行尾勾对齐的右内边距
  sm: 'h-(--control-h-sm) pl-(--field-px-sm) pr-[15px] rounded-(--r-control-sm)',
  // scale-allow: 箭头与行尾勾对齐的右内边距
  md: 'h-(--control-h-md) pl-(--field-px-md) pr-[15px] rounded-(--r-control-md)',
  // scale-allow: 箭头与行尾勾对齐的右内边距
  lg: 'h-(--control-h-lg) pl-(--field-px-lg) pr-[15px] rounded-(--r-control-lg)',
}

/** 下拉选择的触发器：放进 `SelectMenu` / `Popover` 的 `trigger`，全应用的选择框只有这三种长相 */
export function SelectTrigger(props: SelectTriggerProps) {
  const block = usePressBlock(() => props.disabled === true)
  const look = () => props.variant ?? 'field'
  // 在 SelectMenu 里：至少容得下最长的选项，浮层才能与触发器同宽对齐（selectAnchor.ts）；撑满整行的不需要
  const anchor = takeTriggerAnchor()
  const size = () => props.size ?? 'sm'
  // 桌面 xs 同样使用 sm 的左内边距。菜单读同一个值，前缀、图标不计入选项的缩进。
  const textInset = () => Number(token(`field-px-${size() === 'xs' ? 'sm' : size()}`))
  anchor?.onField?.(look() === 'field' && !TOUCH, textInset)
  const minWidth = anchor?.minWidth
  // 前缀（「排序：」）、行首图标（地球）占的宽：值离左沿超出左内边距 field-px（桌面 xs–lg 都是 13，style.ts）的那段。
  // 留宽 = 最长选项 + 这段，换值时触发器不变宽也不截断（菜单里不为它加缩进，选项照常从左边排）
  const lead = signal(0)
  // 手机 ghost 在行首：静止没有底，用户看到的左边是图标或值文字；左内边距用负外边距挂出去，对齐所在内容的左缘，点击区与按下底色不变。
  // 只在自己排在父节点最左时挂（挂出去后左缘是负的，判断仍成立）：排在别的控件后面（标题行尾操作区）时照常，不往前一个控件里伸
  const leftX = signal(Infinity)
  const touchHang = () => (TOUCH && look() === 'ghost' && leftX() <= 0.5 ? { marginLeft: -Number(token(`field-px-${size()}`)) } : {})
  const floor = () => ({
    ...touchHang(),
    gap: controlGap(size(), size() === 'xs' ? 4 : size() === 'sm' ? 6 : 8),
    ...(minWidth && !TOUCH && props.block !== true ? { minWidth: minWidth() + lead() } : {}),
  })
  // 手机上的表单选择框不做 macOS 凸起：浅灰实底、无描边无投影（iOS / antd-mobile / Vant 的表单项），
  // 和手机输入框同一种「井」，同一张表单里不再出现两种字段长相；箭头换成单向 ⌄（打开的是底部面板，不是弹出按钮）
  const raised = () => look() === 'field' && !TOUCH
  const touchField = () => look() === 'field' && TOUCH
  // 行尾自定义内容替掉箭头：判断与渲染用同一份（slot.ts）
  const trailing = slot(() => props.trailing)
  const text = () => (TOUCH ? TEXT_SIZE.body : props.textSize === 'small' ? TEXT_SIZE.small : size() === 'md' || size() === 'lg' ? TEXT_SIZE.bodyLg : size() === 'xs' ? TEXT_SIZE.small : TEXT_SIZE.body)
  const open = () => props.expanded ?? anchor?.open()
  const shown = () => props.value || props.placeholder || ''
  const tone = () => (props.value ? anchor?.tone?.() : undefined)
  // 菜单里有状态色时，显示值的触发器在值前留一列点位（值没颜色就空着），和菜单行的文字对齐；占位文字不留
  const dotColumn = () => !!props.value && anchor?.toned?.() === true
  // 值区撑满（箭头推到行尾）还是按内容收缩
  const grow = () => look() === 'field' || props.block === true || minWidth !== undefined
  const name = () => (props.accessibilityLabel ? `${props.accessibilityLabel}：${shown()}` : shown())
  return (
    <View
      role="button"
      ref={(node: ViewRef) => {
        block(node)
        props.viewRef?.(node)
      }}
      testID={props.testID}
      accessibilityLabel={name()}
      // 出错同时报给读屏（红边之外），与 TextField 一致（component-standard §1 invalid）
      accessibilityState={{ ...(open() === undefined ? {} : { expanded: open() }), ...(props.invalid ? { invalid: true } : {}) }}
      disabled={props.disabled}
      onLayout={(e) => {
        if (TOUCH) leftX.set(e.bounds.origin.x)
        anchor?.onWidth?.(e.bounds.size.width)
        props.onLayout?.(e)
      }}
      style={
        raised()
          ? { ...floor(), boxShadow: props.invalid ? `0 0 0 1px ${token('destructive') as string}` : raisedShadow() }
          : floor()
      }
      // 出错时键盘焦点：1pt 红边外加 2pt 65% 红环（同 TextField，对底 ≥ 3:1），不让青环盖掉出错指示。
      // 透明度用 withAlpha 换成 rgba：给 token 拼后缀成 10 位 hex，NSH 会整条拒收 boxShadow（评分系列 B 第六轮）
      // 按下：同描边按钮（同一种凸起面）换内阴影，不缩放（ADR 0020：字段式触发器不缩放，但要有按下反馈）
      activeStyle={raised() && !props.disabled && !props.invalid ? { boxShadow: pressedShadow('raised') } : undefined}
      focusVisibleStyle={
        raised()
          ? { boxShadow: props.invalid ? `0 0 0 1px ${token('destructive') as string}, 0 0 0 3px ${withAlpha(token('destructive') as string, INVALID_HALO_ALPHA)}` : focusShadow(raisedShadow()) }
          : undefined
      }
      // 手机各档高度由结构 token 给（xs 28 / sm 36 / md 44 / lg 50），可见高度不撑到 44，点击区用 hitSlop 补
      hitSlop={TOUCH ? controlHitSlop(size()) : undefined}
      class={`flex-row items-center ${TRANSITION.color} disabled:opacity-40 ${FOCUS_RING} ${(TOUCH ? TOUCH_SIZE : SIZE)[size()]} ${props.class ?? ''} ${POINTER}`}
      classList={{
        // 打开时底色常亮（弹层开着期间保持打开外观，component-standard.md §3）
        [RAISED_CLASS]: raised() && !open(),
        // 打开态比悬停深一档（raised-pressed / secondary-pressed）：指针还停在触发器上时也看得出它开着（component-standard §3）
        'bg-raised-pressed': raised() && open(),
        [RAISED_HOVER_CLASS]: raised() && !open(),
        'bg-muted active:bg-secondary-hover': touchField() && !open(),
        'bg-secondary-hover': touchField() && open(),
        // 出错用 1pt 环（box-shadow）而不是加边框：不撑大控件
        'ring-1 ring-destructive': props.invalid === true && !raised(),
        'bg-secondary hover:bg-secondary-hover active:bg-secondary-pressed': look() === 'filled' && !open(),
        'bg-secondary-pressed': look() === 'filled' && open(),
        'hover:bg-hover-tint active:bg-selected-tint': look() === 'ghost' && !open(),
        'bg-selected-tint': look() === 'ghost' && open(),
        'flex-1 min-w-0': props.block === true,
      }}
    >
      {props.leading}
      <If when={props.prefix}>{(prefix) => <Text class={`shrink-0 ${text()} text-muted-foreground`}>{prefix()}</Text>}</If>
      {/* 值是状态时状态点在文字前面，与菜单里的选项同一列、同距（gap 8），箭头仍在行尾 */}
      <View
        class="flex-row items-center gap-2 min-w-0"
        classList={{ 'flex-1': grow(), shrink: !grow() }}
        onLayout={minWidth && !TOUCH && (props.prefix || props.leading) ? (e) => lead.set(Math.max(0, e.bounds.origin.x - textInset())) : undefined}
      >
        <If when={dotColumn()}>
          <If when={tone()} else={<View class="shrink-0 w-1.5" />}>
            {(t) => <ToneDot testID={props.valueTestID ? `${props.valueTestID}-dot` : undefined} tone={t()} />}
          </If>
        </If>
        <Text
          testID={props.valueTestID}
          class={`shrink min-w-0 truncate ${text()}`}
          classList={{
            'text-foreground': !!props.value,
            'text-text-tertiary': !props.value && look() === 'field',
            'text-muted-foreground': !props.value && look() !== 'field',
            'font-medium tabular-nums': look() !== 'field',
          }}
        >
          {shown()}
        </Text>
      </View>
      <If when={trailing() === undefined && look() !== 'ghost'}>
        <Icon name={raised() ? 'chevrons-up-down' : open() ? 'chevron-up' : 'chevron-down'} size={TOUCH ? 16 : 12} color={open() ? 'foreground' : touchField() ? 'text-tertiary' : 'muted-foreground'} />
      </If>
      {trailing() as JSX.Element}
    </View>
  )
}
