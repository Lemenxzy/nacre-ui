import { Radio, RadioGroup, Tab, Tabs } from 'nsh/base'
import { Text, View, cleanup, colorScheme, computed, createMotion, effect, platform, reduceMotion, signal, untracked } from 'nsh'
import type { ViewRef } from 'nsh'
import { joinText, uiText } from '../text'
import { textTooltip } from './HelpTip'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { ERROR_ICON, OptionError } from './optionError'
import { RaisedEdge } from './RaisedEdge'
import { SelectMenu } from './SelectMenu'
import { SelectTrigger } from './SelectTrigger'
import { segmentedShadow } from './surface'
import { ACTION_RADIUS, choiceHeight, controlGap, controlPadding } from './controlMetrics'
import { touchSlopForHeight } from './style'
import { DURATION, EASE, TRANSITION } from './motionTokens'

import { FOCUS_OUTLINE_INSET, MOTION, POINTER } from './motion'
import { TEXT_SIZE, TOUCH, iconSize } from './textSize'
import { usePressBlock } from './pressArea'

/** `label` 是看得见的名称，写短，不截断；`count` 是跟在名称后的计数（状态分段「待处理 3」），等宽数字，与名称同字号、常规字重 */
export type SegmentedOption<T extends string> = {
  value: T
  label: string
  count?: string
  /** 名称前的图标 */
  icon?: IconName
  /** 这一段里有没填对的内容（分语言、分层级填的表单）：名称后出一枚出错的图标，切走也还在，读屏念「有错误」。改好了就去掉 */
  error?: boolean
  /** 这一段里来了没看过的内容：右上角一个 6 的主色圆点，读屏跟在名称后面念「有新内容」。看过了由调用方去掉 */
  dot?: boolean
  /** 有东西刚归到这一段：这个数一变就亮一下主色淡底（900ms），第一次给的数不亮。读屏不念，数不显示 */
  flash?: number
  /** 只有这一段不能选：降到 40%，按不动，方向键跳过它。整组禁用时只看整组，这一段的原因不显示也不念 */
  disabled?: boolean
  /** 这一段为什么不能选：悬停时看到，读屏跟在名称后面念。只在 disabled 时有用；手机没有悬停，要让人看到就写在旁边 */
  disabledReason?: string
}

export type SegmentedProps<T extends string> = {
  /** 按显示顺序排列的分段，每项含值、标签和可选计数。 */
  options: readonly SegmentedOption<T>[]
  /** 当前值（受控）：照组件库统一契约 `value + onChange`，不收 Signal（漏传回调会静默失效） */
  value: T
  /** 选中另一项时调用 */
  onChange: (value: T) => void
  /**
   * xs 24（区块标题行里）、sm 28、md 32
   * @default 'sm'
   */
  size?: 'xs' | 'sm' | 'md'
  /** 整组的读屏名（「时间段」） */
  accessibilityLabel?: string
  /** 整组的布局类；要定宽写在这里，配 `fill` */
  class?: string
  /** 整组的 testID；各项是 `${testID}-${value}`。放不下换成下拉时，触发器是 `${testID}`，选项是 `${testID}-list-option-${value}` */
  testID?: string
  /** 整组按不动，变淡 */
  disabled?: boolean
  /**
   * 切内容面板（预览 / 代码、页面内分区）时给 true：用页签语义（nsh/base Tabs），读屏读成一组页签，方向键切到哪个就显示哪个；
   * 默认是选一个值（单选组语义）。外观相同，创建时读一次
   */
  tabs?: boolean
  /**
   * 铺满所在的宽（列表栏顶的筛选，和上面的搜索框同宽）：各段按内容宽平分剩余空间，桌面 sm 先把两侧留白缩到 3。
   * 默认按内容宽（手机一律铺满）
   */
  fill?: boolean
  /**
   * 放不下时先去掉计数，名称也放不下才换成下拉；放得下了计数再回来，读屏一直念得到。
   * 计数变短时宽度不缩回去，旁边的段不会跟着数字左右挪
   */
  dropCounts?: boolean
  /** 拿到一个「把焦点交给选中的那一段」的函数（焦点区域的入口、F6 落点） */
  focusRef?: (focus: () => void) => void
}

/**
 * 分段控件：外框圆角按高（24 → 8，≥ 28 → 10），项与外框同心：md 32、sm 28 内边 3、10 / 7；xs 24 内边 2、8 / 6；两态字重相同。
 * 选中块是单独一层，切换时滑到新的一项（NSH Design Guides「One selection, sliding」，UISegmentedControl / NSSegmentedControl 同样）：
 * 240ms ease-in-out 的定时动画、不过冲；位置走 translateX，宽度差走左对齐的 scaleX（NSH 的 width 不能绑动画值）；首次与尺寸变化直接落位。
 * 2026-12-02 用户定回滑动（中间一版改成原地淡入）。
 * 选项文字不截断（组件标准 6.6）：所在的宽放不下全部选项时，整条换成同一档的下拉，宽够了再换回来
 */
const INNER_RADIUS = {
  xs: 'rounded-(--r-control-inner-xs)',
  sm: 'rounded-(--r-control-inner-sm)',
  md: 'rounded-(--r-control-inner-md)',
}

type Frame = { x: number; width: number }

const ITEM_ICON = 14
/** 带计数时每段两侧至少留 6：铺满时留白能缩到 3，那样数字离下一段的名称和离自己的名称差不多远，分不清是谁的 */
const COUNT_PADDING = 6
/** 量到的宽带小数，相等时会差一点点 */
const SLACK = 0.05

/** 读屏名、换成下拉后的选项文字：名称带上计数 */
const named = (option: SegmentedOption<string>) => (option.count === undefined ? option.label : `${option.label} ${option.count}`)

/** 亮一下的那层淡底，垫在文字下面 */
function SegmentFlash(props: { value: number; radius: string; testID?: string }) {
  const motion = createMotion({ initial: { opacity: 0 } })
  const playing = signal(false)
  let last = untracked(() => props.value)
  effect(() => {
    const value = props.value
    if (value === last) return
    last = value
    untracked(() => {
      playing.set(true)
      motion.play(MOTION.segmentFlash).then(({ finished }) => finished && playing.set(false), () => {})
    })
  })
  return (
    <If when={playing()}>
      <View testID={props.testID} class={`absolute inset-0 bg-row-selected ${props.radius}`} style={{ pointerEvents: 'none', ...motion.style }} />
    </If>
  )
}

function SegmentDot(props: { testID?: string }) {
  const motion = createMotion({ enter: MOTION.segmentDot })
  return <View testID={props.testID} class="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-primary" style={{ pointerEvents: 'none', ...motion.style }} />
}

export function Segmented<T extends string>(props: SegmentedProps<T>) {
  const block = usePressBlock(() => props.disabled === true)
  const frames = new Map<T, Frame>()
  const motion = createMotion({ initial: { opacity: 0 } })
  /** 滑块的基准宽：第一次量到的选中项宽，之后各项宽用 scaleX 相对它 */
  const baseWidth = signal(0)
  let placed = false
  /** 外层分到的宽 */
  const room = signal(0)
  /** 放不下时，全部选项排开要的宽；放得下是 0 */
  const needed = signal(0)
  const size = () => props.size ?? 'sm'
  // 触控 sm、md 的轨道比同档按钮矮 4，保留原有的 28 / 32 / 40 三档。命中区按实际选项高度补足。
  const height = () => choiceHeight(size())
  const textSize = () => (size() === 'md' ? TEXT_SIZE.body : TEXT_SIZE.small)
  const inset = () => TOUCH || size() === 'xs' ? 2 : 3
  // 触控的轨道和滑块是胶囊；选项的按下底与焦点环仍用内圆角，和改动前一致
  const thumbRadius = () => TOUCH ? 'rounded-(--r-pill)' : INNER_RADIUS[size()]
  const innerRadius = () => INNER_RADIUS[size()]
  const track = () => ({ height: height(), padding: inset(), gap: inset() })
  const tabs = untracked(() => props.tabs === true)
  const fill = untracked(() => props.fill === true)
  // fill 各段按内容宽 grow，等量降低内边距下限不会改变宽松时的分配。
  // 230 栏去掉两端 16，四个日文标签占 156，轨道留白 15，余下每侧约 3。
  const itemPadding = () => {
    if (size() === 'md') return 12
    if (size() === 'xs') return 8
    if (!fill) return 10
    return TOUCH ? 8 : 3
  }
  const itemSpace = () => ({
    paddingHorizontal: controlPadding(size(), itemPadding()),
    gap: controlGap(size(), size() === 'md' ? 8 : 6),
  })
  /** 点击区：桌面盖住轨道的整个高（xs 24、sm 28、md 32），手机补到 44 */
  const itemSlop = () => (TOUCH ? touchSlopForHeight(height() - 2 * inset()) : { top: inset(), bottom: inset() })
  const select = (value: T) => {
    if (platform.desktop) radios.get(value)?.focus()
    if (!props.disabled && props.value !== value) props.onChange(value)
  }

  const timing = { duration: DURATION.base, easing: [...EASE.between] as [number, number, number, number] }
  const place = (animate: boolean) => {
    const frame = frames.get(untracked(() => props.value))
    // 所在面板被收起时量到的宽是 0：0 / 0 得 NaN，滑块的 transform 成了非法值，等量到真实宽度再落位
    if (!frame || frame.width <= 0) return
    if (!untracked(baseWidth)) baseWidth.set(frame.width)
    const scale = frame.width / untracked(baseWidth)
    if (animate && placed && !untracked(reduceMotion)) {
      void motion.translateX.timing(frame.x, timing)
      void motion.scaleX.timing(scale, timing)
    } else {
      motion.translateX.set(frame.x)
      motion.scaleX.set(scale)
      motion.opacity.set(1)
    }
    placed = true
  }

  effect(() => {
    void props.value
    untracked(() => place(true))
  })

  // 先去计数。放不放得下只看藏着的那一排：它带着计数，名称和计数各排多宽都从它来，画出来的那一排不参与判断
  /** 藏着的那一排有多宽 */
  const whole = signal(0)
  /** 每段的计数此刻排出来多宽 */
  const counts = signal<Readonly<Record<string, number>>>({})
  /** 画计数时给它留多宽：出现过的最宽的一次，数字变短时不缩 */
  const kept = signal<Readonly<Record<string, number>>>({})
  const counted = () => props.options.filter((option) => option.count)
  const spare = computed(() => counted().reduce((sum, option) => sum + Math.max(0, (kept()[option.value] ?? 0) - (counts()[option.value] ?? 0)), 0))
  const showCounts = computed(() => props.dropCounts !== true || room() === 0 || whole() === 0 || room() + SLACK >= whole())
  /** 每段一侧的留白，以及画计数时至少多少 */
  const sidePadding = (counting: boolean) => controlPadding(size(), counting ? Math.max(COUNT_PADDING, itemPadding()) : itemPadding())
  /** 去掉计数以后要多宽 */
  const bare = () =>
    whole() - 2 * props.options.length * (sidePadding(true) - sidePadding(false)) - counted().reduce((sum, option) => sum + (counts()[option.value] ?? 0) + itemSpace().gap, 0)
  effect(() => {
    if (!props.dropCounts || !showCounts()) return
    const now = counts()
    const before = untracked(kept)
    const next = Object.fromEntries(Object.entries(now).map(([key, width]) => [key, Math.max(before[key] ?? 0, width)]))
    if (Object.keys(next).some((key) => next[key] !== before[key])) kept.set(next)
  })
  // 现在的数放得下、多留的放不下：不留了。不然冒出过一次大数，变小以后计数也回不来。
  // 计数变了，外层的宽要等这一轮排版完才报来，当场拿旧的宽比会误判成放不下，别的段留的宽也跟着没了；下一帧再比
  let settling = 0
  cleanup(() => cancelAnimationFrame(settling))
  effect(() => {
    if (!props.dropCounts || !showCounts() || room() === 0 || room() + SLACK >= whole() + spare()) return
    cancelAnimationFrame(settling)
    settling = requestAnimationFrame(() => {
      if (untracked(showCounts) && untracked(room) + SLACK < untracked(whole) + untracked(spare)) kept.set({ ...untracked(counts) })
    })
  })

  // 分段和下拉互换时，原来那一边会拆掉：焦点在里面就交给接替它的那个（组件标准 3.17）
  let focused = false
  const swapTo = (width: number) => {
    const move = focused
    needed.set(width)
    if (move) setTimeout(focusCurrent, 0)
  }
  /** 看排不排得下：各项不收缩，最后一项的右缘就是要的宽；先去计数的，计数去掉了名称还放不下才换 */
  const fit = () => {
    if (untracked(needed) > 0) return
    if (props.dropCounts) {
      if (!untracked(showCounts) && untracked(bare) > untracked(room) + SLACK) toMenu(untracked(bare))
      return
    }
    const last = untracked(() => props.options[props.options.length - 1])
    const end = last && frames.get(last.value)
    if (!end || end.width <= 0 || untracked(room) <= 0) return
    const natural = end.x + end.width + untracked(inset)
    if (natural > untracked(room) + 0.5) toMenu(natural)
  }
  const toMenu = (width: number) => {
    frames.clear()
    placed = false
    baseWidth.set(0)
    motion.opacity.set(0)
    swapTo(Math.ceil(width))
  }
  // 同一次排版里，外层和各项的 onLayout 有先有后，中途拿到的宽一新一旧（换密度时外层先窄了，各项还是旧的），
  // 当场比会误判成放不下，闪一下下拉再换回来，停在上面的焦点也丢了。等这一轮都报完，下一帧再比
  let checking = 0
  const check = () => {
    cancelAnimationFrame(checking)
    checking = requestAnimationFrame(fit)
  }
  cleanup(() => cancelAnimationFrame(checking))
  // 换成下拉以后：外面让得出要的宽了就换回分段。菜单开着时不换，等它收起、焦点回到触发器上再看
  let menuOpen = () => false
  const widen = () => {
    if (untracked(needed) > 0 && untracked(room) >= untracked(needed) && !untracked(menuOpen)) swapTo(0)
  }

  // 藏着的那一排变了。整排和各段的计数先后报来，先去计数的要等都报完再算
  let recount = 0
  cleanup(() => cancelAnimationFrame(recount))
  const remeasure = () => {
    if (!props.dropCounts) {
      if (untracked(needed) === 0) return
      needed.set(Math.ceil(untracked(whole)))
      return widen()
    }
    cancelAnimationFrame(recount)
    recount = requestAnimationFrame(() => {
      if (untracked(needed) === 0) return fit()
      needed.set(Math.ceil(untracked(bare)))
      widen()
    })
  }

  // 单选组只走方向键（WAI-ARIA radio group 不含 Home / End）：原先在外面补 Home / End 只能改选中值，挪不动 RadioGroup 的漫游焦点，
  // 选中跑到末段、焦点环还留在原处（2026-11-27 真窗口复核），所以不再补。页签模式用 nsh/base Tabs，自带 Home / End
  const radios = new Map<T, ViewRef>()
  let trigger: ViewRef | undefined
  // 选中的那段正好禁用时接不住焦点，和 Tab 一样落到第一个能选的
  const focusCurrent = () => untracked(() => {
    if (needed() > 0) return trigger?.focus()
    const open = props.options.filter((option) => !option.disabled)
    const target = open.find((option) => option.value === props.value) ?? open[0]
    if (target) radios.get(target.value)?.focus()
  })
  props.focusRef?.(focusCurrent)
  // 选中块（滑动的那一层）：单选 / 页签两种语义共用
  const thumb = () => (
      <View
        // 选中块靠与轨道的明度差区分，焦点内环由当前项负责。
        class={`absolute left-0 bg-selection-raised origin-left ${thumbRadius()}`}
        style={{ width: baseWidth(), top: inset(), bottom: inset(), pointerEvents: 'none', boxShadow: segmentedShadow(), ...motion.style }}
      >
        <If when={colorScheme() !== 'dark'}>
          <RaisedEdge radius={thumbRadius()} />
        </If>
      </View>
  )
  // 各项：单选 / 页签两种语义共用
  const items = () => (
      <Each of={props.options} key={(option) => option.value}>
        {(option, index) => {
          const selected = () => props.value === option().value
          const off = () => option().disabled === true
          const itemBlock = usePressBlock(() => off() && props.disabled !== true)
          const reason = () => (off() && props.disabled !== true ? option().disabledReason : undefined)
          const spoken = () => joinText([named(option()), option().error ? uiText('ui.segmented.error') : undefined, option().dot ? uiText('ui.segmented.dot') : undefined, reason()])
            // 项的内容：两种语义（单选 / 页签）共用。
            // 文字颜色不过渡、直接换（同 NSSegmentedControl）：Text 的颜色过渡开头那一帧原生侧要 5–36ms，每次切换都掉帧（FINDINGS 142）；
            // 项底色的悬停过渡不受影响，照旧
            const content = () => (
              <>
                <If when={option().flash !== undefined}>
                  <SegmentFlash value={option().flash ?? 0} radius={innerRadius()} testID={props.testID ? `${props.testID}-${option().value}-flash` : undefined} />
                </If>
                <If when={option().icon}>
                  {(icon) => <Icon name={icon()} size={ITEM_ICON} color={selected() ? 'selection-foreground' : 'muted-foreground'} />}
                </If>
                <Text
                  class={`shrink-0 font-medium ${textSize()}`}
                  classList={{ 'text-selection-foreground': selected(), 'text-muted-foreground': !selected(), 'group-hover:text-foreground group-active:text-foreground': !selected() && !props.disabled && !off() }}
                >
                  {option().label}
                </Text>
                <If when={showCounts() ? option().count : undefined}>
                  {(count) => (
                    // 与名称同字号、同基线，常规字重（名称是中等字重）。选中时次要色，比名称淡一档；未选中时与名称同色，悬停、按下一起变，靠字重区分。
                    // 有信息量的计数不用 text-tertiary；选中底上 muted-foreground 深色只有 4.37:1，选中用 text-secondary（组件标准第 4 节）
                    <Text class={`shrink-0 tabular-nums ${textSize()}`} classList={{ 'text-text-secondary': selected(), 'text-muted-foreground': !selected(), 'group-hover:text-foreground group-active:text-foreground': !selected() && !props.disabled && !off() }} style={props.dropCounts ? { minWidth: kept()[option().value] } : undefined}>
                      {count()}
                    </Text>
                  )}
                </If>
                <If when={option().error}><OptionError /></If>
                <If when={option().dot}><SegmentDot testID={props.testID ? `${props.testID}-${option().value}-dot` : undefined} /></If>
              </>
            )
            return tabs ? (
            <Tab
              ref={(node) => {
                radios.set(option().value, node)
                itemBlock(node)
              }}
              testID={props.testID ? `${props.testID}-${option().value}` : undefined}
              selected={selected()}
              disabled={props.disabled || off()}
              tooltip={textTooltip(reason())}
              accessibilityLabel={spoken()}
              onPress={() => select(option().value)}
              onLayout={(e) => {
                frames.set(option().value, { x: e.bounds.origin.x, width: e.bounds.size.width })
                if (untracked(selected)) place(false)
                check()
              }}
              hitSlop={itemSlop()}
              // 手机：铺满整条时各项平分多出来的宽（iOS 分段等宽）
              class={`group relative h-full ${innerRadius()} ${TOUCH || fill ? 'grow' : ''} shrink-0 flex-row items-center justify-center ${props.disabled ? '' : 'disabled:opacity-40'} ${TRANSITION.color} ${FOCUS_OUTLINE_INSET} ${POINTER}`}
              style={itemSpace()}
              classList={{ 'hover:bg-segmented-item-hover active:bg-segmented-item-pressed': !selected() && props.disabled !== true && !off() }}
            >
              {content()}
            </Tab>
            ) : (
            <Radio
              ref={(node) => {
                radios.set(option().value, node)
                itemBlock(node)
              }}
              testID={props.testID ? `${props.testID}-${option().value}` : undefined}
              checked={selected()}
              disabled={props.disabled || off()}
              tooltip={textTooltip(reason())}
              accessibilityLabel={spoken()}
              onChange={(e) => {
                if (e.checked) select(option().value)
              }}
              onLayout={(e) => {
                frames.set(option().value, { x: e.bounds.origin.x, width: e.bounds.size.width })
                if (untracked(selected)) place(false)
                check()
              }}
              hitSlop={itemSlop()}
              class={`group relative h-full ${innerRadius()} ${TOUCH || fill ? 'grow' : ''} shrink-0 flex-row items-center justify-center ${props.disabled ? '' : 'disabled:opacity-40'} ${TRANSITION.color} ${FOCUS_OUTLINE_INSET} ${POINTER}`}
              style={itemSpace()}
              classList={{ 'hover:bg-segmented-item-hover active:bg-segmented-item-pressed': !selected() && props.disabled !== true && !off() }}
            >
              {content()}
            </Radio>
            )
        }}
      </Each>
  )
  /** 排成分段 */
  const strip = () => tabs ? (
    <Tabs
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      orientation="horizontal"
      class={`min-w-0 max-w-full shrink flex-row bg-segmented-track ${ACTION_RADIUS[size()]} ${TOUCH || fill ? 'grow' : ''}`}
      // 高与圆角由结构 token 决定（ADR 0015）；内层圆角 r-control-inner-* = 外圆角 − 轨道内缩，换圆角种子仍同心
      style={track()}
    >
      {thumb()}
      {items()}
    </Tabs>
  ) : (
    <RadioGroup
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      class={`min-w-0 max-w-full shrink flex-row bg-segmented-track ${ACTION_RADIUS[size()]} ${TOUCH || fill ? 'grow' : ''}`}
      // 高与圆角由结构 token 决定（ADR 0015）；内层圆角 r-control-inner-* = 外圆角 − 轨道内缩，换圆角种子仍同心
      style={track()}
    >
      {thumb()}
      {items()}
    </RadioGroup>
  )
  // 换成下拉以后，藏一排同样的文字接着量：档位、名字、计数变了就知道要的宽变没变，不用拆掉正在用的下拉。
  // 外面套一层很宽的，文字才不会被挤得折行；再套一层 0 大小的，不撑大所在的滚动区
  const gauge = () => (
    <View class="absolute w-0 h-0 overflow-hidden invisible" style={{ pointerEvents: 'none' }}>
      <View class="flex-row" style={{ width: 10000 }}>
        <View
          class="shrink-0 flex-row"
          style={{ paddingHorizontal: inset(), gap: inset() }}
          onLayout={(e) => {
            if (e.bounds.size.width <= 0) return
            whole.set(e.bounds.size.width)
            remeasure()
          }}
        >
          <Each of={props.options} key={(option) => option.value}>
            {(option) => (
              <View class="shrink-0 flex-row" style={{ ...itemSpace(), ...(props.dropCounts ? { paddingHorizontal: sidePadding(true) } : {}) }}>
                <If when={option().icon}><View style={{ width: iconSize(ITEM_ICON) }} /></If>
                <Text class={`shrink-0 font-medium ${textSize()}`}>{option().label}</Text>
                <If when={option().count}>
                  {(count) => <Text class={`shrink-0 tabular-nums ${textSize()}`} onLayout={(e) => { const width = e.bounds.size.width; const key = option().value; if (untracked(counts)[key] === width) return; counts.set({ ...untracked(counts), [key]: width }); remeasure() }}>{count()}</Text>}
                </If>
                <If when={option().error}><View style={{ width: iconSize(ERROR_ICON) }} /></If>
              </View>
            )}
          </Each>
        </View>
      </View>
    </View>
  )
  const wrong = () => props.options.some((option) => option.error)
  /** 放不下时的下拉 */
  const menu = () => (
    <View class="min-w-0 shrink" classList={{ 'flex-1': fill }}>
      <If when={!props.dropCounts}>{gauge()}</If>
      <SelectMenu
        testID={props.testID ?? 'segmented'}
        accessibilityLabel={props.accessibilityLabel ?? ''}
        options={props.options.map((option) => ({ value: option.value, label: named(option), disabled: option.disabled, disabledReason: option.disabledReason, error: option.error }))}
        value={props.value}
        onChange={(value) => props.onChange(value as T)}
        searchable={false}
        block={fill}
        fitTrigger={false}
        disabled={props.disabled}
        trigger={(open) => {
          menuOpen = open
          effect(() => {
            if (!open()) untracked(() => setTimeout(widen, 0))
          })
          return (
            <SelectTrigger
              testID={props.testID}
              accessibilityLabel={props.accessibilityLabel}
              size={size()}
              leading={wrong() ? <OptionError /> : undefined}
              value={props.options.filter((option) => option.value === props.value).map(named)[0]}
              disabled={props.disabled}
              class={fill ? 'flex-1' : ''}
              viewRef={(node) => { trigger = node }}
            />
          )
        }}
      />
    </View>
  )
  return (
    // 选值控件用单选组（nsh/base RadioGroup）：整组一个 Tab 停点，←→ 在项之间走并直接选中（整页键盘模型第一期）；
    // 切内容面板的页签用 Tabs，不用它
    // 整组禁用时整体 40%（轨道、选中块、文字一起淡；原先只淡文字，选中块仍是实白，2026-11-27 组件交互复评）；单项禁用仍各自 40%。
    // 换成下拉后由触发器自己淡，这里再淡一次就只剩 16%（组件标准 3.7）
    // 手机档轨道撑满父级宽（iOS UISegmentedControl 惯例，各项本就 grow 平分）；桌面按内容宽，fill 时撑满
    <View
      ref={block}
      class={`min-w-0 max-w-full shrink flex-row ${props.class ?? ''}`}
      classList={{ 'opacity-40': props.disabled === true && needed() === 0, 'w-full': fill }}
      onFocusIn={() => { focused = true }}
      onFocusOut={() => { focused = false }}
      // 换成下拉后仍占着分段要的宽：外面让得出这么宽了，就换回来。先去计数的也一样：菜单开着时换不回分段，这时不写宽，
      // 外层会缩成按钮的宽，又算成放不下，再撑开，每帧来回排
      style={{ width: fill ? undefined : props.dropCounts ? (needed() === 0 && showCounts() ? undefined : whole() + spare()) : needed() > 0 ? needed() : undefined }}
      onLayout={(e) => {
        room.set(e.bounds.size.width)
        if (untracked(needed) === 0) check()
        else widen()
      }}
    >
      <If when={props.dropCounts}>{gauge()}</If>
      <If when={needed() > 0} else={strip()}>
        {menu()}
      </If>
    </View>
  )
}
