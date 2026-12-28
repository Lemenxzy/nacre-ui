import { Radio, RadioGroup, Tab, Tabs } from 'nsh/base'
import { Text, View, createMotion, effect, platform, reduceMotion, signal, untracked } from 'nsh'
import type { ViewRef } from 'nsh'
import { segmentedShadow } from './surface'
import { ACTION_RADIUS, choiceHeight, controlGap, controlPadding } from './controlMetrics'
import { touchSlopForHeight } from './style'
import { DURATION, EASE, TRANSITION } from './motionTokens'

import { FOCUS_RING_COMPACT, POINTER } from './motion'
import { TEXT_SIZE, TOUCH } from './textSize'
import { usePressBlock } from './pressArea'

/** count：跟在名称后的计数（状态分段「待处理 3」），等宽数字，与名称同字号、常规字重；选中时次要色，未选中与名称同色 */
export type SegmentedOption<T extends string> = { value: T; label: string; count?: string }

export type SegmentedProps<T extends string> = {
  /** 按显示顺序排列的分段，每项含值、标签和可选计数。 */
  options: readonly SegmentedOption<T>[]
  /** 当前值（受控）：照组件库统一契约 `value + onChange`，不收 Signal（漏传回调会静默失效） */
  value: T
  /** 选中另一项时调用；选项的 testID 是 `${testID}-${value}` */
  onChange: (value: T) => void
  /** xs 24（区块标题行里）/ sm 28（默认）/ md 32 */
  size?: 'xs' | 'sm' | 'md'
  /** 整组的读屏名（「时间段」） */
  accessibilityLabel?: string
  /** 分段组的测试标识前缀。 */
  testID?: string
  /** 禁用整组分段。 */
  disabled?: boolean
  /**
   * 切内容面板（预览 / 代码、页面内分区）时给 true：用页签语义（nsh/base Tabs），读屏读成一组页签，方向键切到哪个就显示哪个；
   * 默认是选一个值（单选组语义）。外观相同，创建时读一次
   */
  tabs?: boolean
  /**
   * 铺满所在的宽（列表栏顶的筛选，和上面的搜索框同宽）：各段按内容宽平分剩余空间。
   * 桌面 sm 窄栏优先缩小两侧留白，再截断文字。默认按内容宽（手机一律铺满）
   */
  fill?: boolean
  /** 拿到一个「把焦点交给选中的那一段」的函数（焦点区域的入口、F6 落点） */
  focusRef?: (focus: () => void) => void
}

/**
 * 分段控件：外框圆角按高（24 → 8，≥ 28 → 10），项与外框同心：md 32、sm 28 内边 3、10 / 7；xs 24 内边 2、8 / 6；两态字重相同。
 * 选中块是单独一层，切换时滑到新的一项（NSH Design Guides「One selection, sliding」，UISegmentedControl / NSSegmentedControl 同样）：
 * 240ms ease-in-out 的定时动画、不过冲；位置走 translateX，宽度差走左对齐的 scaleX（NSH 的 width 不能绑动画值）；首次与尺寸变化直接落位。
 * 2026-12-02 用户定回滑动（中间一版改成原地淡入）
 */
const INNER_RADIUS = {
  xs: 'rounded-(--r-control-inner-xs)',
  sm: 'rounded-(--r-control-inner-sm)',
  md: 'rounded-(--r-control-inner-md)',
}

type Frame = { x: number; width: number }

export function Segmented<T extends string>(props: SegmentedProps<T>) {
  const block = usePressBlock(() => props.disabled === true)
  const frames = new Map<T, Frame>()
  const motion = createMotion({ initial: { opacity: 0 } })
  /** 滑块的基准宽：第一次量到的选中项宽，之后各项宽用 scaleX 相对它 */
  const baseWidth = signal(0)
  let placed = false
  const size = () => props.size ?? 'sm'
  // 触控 sm、md 的轨道比同档按钮矮 4，保留原有的 28 / 32 / 40 三档。命中区按实际选项高度补足。
  const height = () => choiceHeight(size())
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

  // 单选组只走方向键（WAI-ARIA radio group 不含 Home / End）：原先在外面补 Home / End 只能改选中值，挪不动 RadioGroup 的漫游焦点，
  // 选中跑到末段、焦点环还留在原处（2026-11-27 真窗口复核），所以不再补。页签模式用 nsh/base Tabs，自带 Home / End
  const radios = new Map<T, ViewRef>()
  props.focusRef?.(() => radios.get(untracked(() => props.value))?.focus())
  // 选中块（滑动的那一层）：单选 / 页签两种语义共用
  const thumb = () => (
      <View
        // 选中块靠与轨道的明度差区分，焦点内环由当前项负责。
        class={`absolute left-0 bg-selection-raised origin-left ${thumbRadius()}`}
        style={{ width: baseWidth(), top: inset(), bottom: inset(), pointerEvents: 'none', boxShadow: segmentedShadow(), ...motion.style }}
      />
  )
  // 各项：单选 / 页签两种语义共用
  const items = () => (
      <Each of={props.options} key={(option) => option.value}>
        {(option, index) => {
          const selected = () => props.value === option().value
            // 项的内容：两种语义（单选 / 页签）共用。
            // 文字颜色不过渡、直接换（同 NSSegmentedControl）：Text 的颜色过渡开头那一帧原生侧要 5–36ms，每次切换都掉帧（FINDINGS 142）；
            // 项底色的悬停过渡不受影响，照旧
            const content = () => (
              <>
                <Text
                  class="shrink min-w-0 truncate font-medium"
                  classList={{ [TEXT_SIZE.body]: size() === 'md', [TEXT_SIZE.small]: size() !== 'md', 'text-selection-foreground': selected(), 'text-muted-foreground': !selected(), 'group-hover:text-foreground group-active:text-foreground': !selected() && !props.disabled }}
                >
                  {option().label}
                </Text>
                <If when={option().count}>
                  {(count) => (
                    // 与名称同字号、同基线，常规字重（名称是中等字重）。选中时次要色，比名称淡一档；未选中时与名称同色，靠字重区分。
                    // 有信息量的计数不用 text-tertiary；选中底上 muted-foreground 深色只有 4.37:1，选中用 text-secondary（组件标准第 4 节）
                    <Text class="shrink-0 tabular-nums" classList={{ [TEXT_SIZE.body]: size() === 'md', [TEXT_SIZE.small]: size() !== 'md', 'text-text-secondary': selected(), 'text-muted-foreground': !selected() }}>
                      {count()}
                    </Text>
                  )}
                </If>
              </>
            )
            return tabs ? (
            <Tab
              ref={(node) => {
                radios.set(option().value, node)
              }}
              testID={props.testID ? `${props.testID}-${option().value}` : undefined}
              selected={selected()}
              disabled={props.disabled}
              accessibilityLabel={option().count === undefined ? option().label : `${option().label} ${option().count}`}
              onPress={() => select(option().value)}
              onLayout={(e) => {
                frames.set(option().value, { x: e.bounds.origin.x, width: e.bounds.size.width })
                if (untracked(selected)) place(false)
              }}
              // 手机：铺满整条时各项平分多出来的宽（iOS 分段等宽）；页签语义的 Tab 不收 hitSlop，点击区靠轨道外的留白
              class={`group relative h-full ${innerRadius()} ${TOUCH || fill ? 'grow' : ''} shrink min-w-0 flex-row items-center justify-center ${props.disabled ? '' : 'disabled:opacity-40'} ${TRANSITION.color} ${FOCUS_RING_COMPACT} ${POINTER}`}
              style={itemSpace()}
              classList={{ 'hover:bg-segmented-item-hover active:bg-segmented-item-pressed': !selected() && props.disabled !== true }}
            >
              {content()}
            </Tab>
            ) : (
            <Radio
              ref={(node) => {
                radios.set(option().value, node)
              }}
              testID={props.testID ? `${props.testID}-${option().value}` : undefined}
              checked={selected()}
              disabled={props.disabled}
              accessibilityLabel={option().count === undefined ? option().label : `${option().label} ${option().count}`}
              onChange={(e) => {
                if (e.checked) select(option().value)
              }}
              onLayout={(e) => {
                frames.set(option().value, { x: e.bounds.origin.x, width: e.bounds.size.width })
                if (untracked(selected)) place(false)
              }}
              // 触控端命中区补足到 44，按选项高度扣除上下内缩。
              hitSlop={TOUCH ? touchSlopForHeight(height() - 2 * inset()) : undefined}
              class={`group relative h-full ${innerRadius()} ${TOUCH || fill ? 'grow' : ''} shrink min-w-0 flex-row items-center justify-center ${props.disabled ? '' : 'disabled:opacity-40'} ${TRANSITION.color} ${FOCUS_RING_COMPACT} ${POINTER}`}
              style={itemSpace()}
              classList={{ 'hover:bg-segmented-item-hover active:bg-segmented-item-pressed': !selected() && props.disabled !== true }}
            >
              {content()}
            </Radio>
            )
        }}
      </Each>
  )
  return (
    // 选值控件用单选组（nsh/base RadioGroup）：整组一个 Tab 停点，←→ 在项之间走并直接选中（整页键盘模型第一期）；
    // 切内容面板的页签用 Tabs，不用它
    // 整组禁用时整体 40%（轨道、选中块、文字一起淡；原先只淡文字，选中块仍是实白，2026-11-27 组件交互复评）；单项禁用仍各自 40%
    // 手机档轨道撑满父级宽（iOS UISegmentedControl 惯例，各项本就 grow 平分）；桌面按内容宽，fill 时撑满
    <View ref={block} class="min-w-0 max-w-full flex-row" classList={{ 'opacity-40': props.disabled === true, 'w-full': fill }}>
    {tabs ? (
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
    )}
    </View>
  )
}
