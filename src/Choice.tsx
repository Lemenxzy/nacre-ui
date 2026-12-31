import { Text, View, platform, untracked } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Checkbox, Radio, RadioGroup as BaseRadioGroup, Slider as BaseSlider, Switch as BaseSwitch } from 'nsh/base'
import { CheckMark } from './Checkbox'
import { CHOICE_DOT, CHOICE_EDGE, CHOICE_RING_ON, CHOICE_ROW } from './choiceStates'
import { FOCUS_HOST, FOCUS_OUTLINE, FOCUS_OUTLINE_INSET, FOCUS_OUTLINE_PART, FOCUS_OUTLINE_PART_INVERSE, POINTER, springEase } from './motion'
import { SCALE_FROM, TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { controlHeight, controlRadius, densityStep, themedGap, themedRadius } from './controlMetrics'
import { usePressBlock } from './pressArea'
import { MarkedTrack } from './SliderMarks'
import type { SliderMark } from './SliderMarks'

/** 框、圆点外面套一格，和首行字一样高（桌面 20、手机 24），框在里面居中：文字折行或带说明时，框对着第一行，不落到两行中间 */
const MARK_LINE = TOUCH ? 'h-6 justify-center' : 'h-5 justify-center'

export type CheckRowProps = {
  /** 勾上没有，由调用方保管 */
  checked: boolean
  /** 半选（父项部分子项勾选）：画横杠，读屏报 mixed */
  mixed?: boolean
  /** 框后面看得见的字，也是读屏名；给了 children 就只当读屏名 */
  label: string
  /** 点一下、按空格时调用，拿到应有的新值（!checked；半选时为 true） */
  onChange: (checked: boolean) => void
  /** 不能点：整行降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边 */
  disabled?: boolean
  /** 测试用的标识，挂在整行上 */
  testID?: string
  /**
   * 布局类（宽、外边距、flex）。浅底左右各伸出 6，用外边距收回，框和上面的标签照样左对齐；几项横排时间距至少 12，两块点击区才不重叠
   */
  class?: string
  /** 代替 label 摆在框后面的内容（名称加说明、标签）；不给就显示 label */
  children?: JSX.Element
}

/** 勾选框 + 文字（表单里的一项），整行能点；只要框不要字时用 `CheckBox` */
export function CheckRow(props: CheckRowProps) {
  let row: ViewRef | undefined
  const block = usePressBlock(() => props.disabled === true)
  return (
    <Checkbox
      ref={(node) => {
        row = node
        block(node)
      }}
      testID={props.testID}
      accessibilityLabel={props.label}
      checked={props.checked}
      indeterminate={props.mixed === true}
      disabled={props.disabled}
      onChange={(e) => {
        if (platform.desktop) row?.focus()
        props.onChange(props.mixed === true ? true : e.checked)
      }}
      // 桌面：首行字 20 高，上下各加 2 凑满 24 的命中区（WCAG 2.5.8），再用负外边距收回，排版上一行仍是 20；
      // gap-1 的相邻两行命中区刚好贴边、不重叠（2026-11-26 codex 评审）
      // 左右各 6 给悬停的浅底，用负外边距收回：框的位置不动，和同一列的标签、输入框左缘对齐
      class={`group ${TOUCH ? 'min-w-11 min-h-11 py-2.5' : '-my-0.5 py-0.5'} -mx-1.5 px-1.5 flex-row items-start ${CHOICE_ROW} ${TRANSITION.color} disabled:opacity-40 ${FOCUS_OUTLINE} ${POINTER} ${props.class ?? ''}`}
      style={{ gap: themedGap(TOUCH ? 12 : 8), borderRadius: themedRadius(6) }}
      indicator={<View class={MARK_LINE}><CheckMark checked={props.checked} mixed={props.mixed} /></View>}
    >
      {props.children ?? <Text class={`${TEXT_SIZE.body} text-foreground`}>{props.label}</Text>}
    </Checkbox>
  )
}

/** 单选点从一半大小长出来；减少动态效果时直接换 */
const DOT_FROM = `motion-safe:scale-[${SCALE_FROM.toggle}]`

export type RadioMarkProps = {
  /** 选中：圈和中间的点换成主色 */
  checked: boolean
}

/** 单选标记：桌面圈 16、点 8，手机 22、10（iOS、antd-mobile、Ionic 的 22 圆）。没选时 1pt `control-border` 圈，选中换主色圈加实心点。只画圈，外层挂 `group` 时跟着悬停、按下变深 */
export function RadioMark(props: RadioMarkProps) {
  return (
    <View
      class={`${TOUCH ? 'w-5.5 h-5.5 border-[1.5px]' : 'w-4 h-4 border'} shrink-0 rounded-full items-center justify-center bg-background ${TRANSITION.color}`}
      classList={{ [CHOICE_RING_ON]: props.checked, [CHOICE_EDGE]: !props.checked }}
    >
      {/* 点一直在，没选时缩到一半、透明：选中从中间长出来 180，换走时缩回去 100。首次挂载就选中的不播 */}
      <View class={`${TOUCH ? 'w-2.5 h-2.5' : 'w-2 h-2'} rounded-full ${CHOICE_DOT} ${props.checked ? `opacity-100 scale-100 ${TRANSITION.mark}` : `opacity-0 ${DOT_FROM} ${TRANSITION.unmark}`}`} />
    </View>
  )
}

export type RadioGroupProps = {
  /** 这一组的名字（「接待方式」），读屏进组时先念它。旁边没有看得见的标签时必须给 */
  accessibilityLabel?: string
  /**
   * 排法。column 竖着一行一项；row 横着排，放不下就折行（「是 / 否」这类行内的）
   * @default 'column'
   */
  direction?: 'row' | 'column'
  /** 布局类（宽、外边距、项与项的间距） */
  class?: string
  /** 测试用的标识，挂在组上 */
  testID?: string
  /** 组里的 `RadioRow`，中间可以夹别的内容 */
  children?: JSX.Element
}

/**
 * 单选组：方向键在组内的 RadioRow 间走、Tab 只停一次（nsh/base RadioGroup）。应用从库里拿，不直接引 nsh/base
 */
export function RadioGroup(props: RadioGroupProps) {
  return (
    <BaseRadioGroup
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      class={`${props.direction === 'row' ? 'flex-row flex-wrap' : 'gap-0'} ${props.class ?? ''}`}
      // 横排：手机字阶更大、圆点到文字 12，项间 16 分不清哪个字属于哪个圆点，拉到 24（组内近、组间远）；桌面仍是 16
      style={props.direction === 'row' ? { columnGap: themedGap(TOUCH ? 24 : 16), rowGap: themedGap(8) } : undefined}
    >
      {props.children}
    </BaseRadioGroup>
  )
}

export type RadioRowProps = {
  /** 选中没有，由调用方保管 */
  checked: boolean
  /** 选中这一项时调用，参数总是 true；已经选中的再点不调用 */
  onChange?: (checked: boolean) => void
  /**
   * 旧名，改用 `onChange`；两个都给时只调用 onChange。
   * @deprecated 用 `onChange`
   */
  onSelect?: () => void
  /** 圆点后面看得见的字，也是读屏名；给了 children 就只当读屏名 */
  label: string
  /** 不能选：整行降到 40%，方向键跳过它，悬停、按下没有反应。原因写在旁边 */
  disabled?: boolean
  /**
   * default 整行带内边距，竖着排的一列选项用；tinted 同样是整行，选中的那行一直铺着浅底，一屏很多行、要一眼看出选了哪行时用；
   * inline 贴着字的一小块，横着排的「是 / 否」用。三种悬停都铺浅底，按下再深一档
   * @default 'default'
   */
  variant?: 'default' | 'tinted' | 'inline'
  /**
   * 旧写法，改用 `variant="inline"`；两个都给时以 variant 为准。
   * @deprecated 用 `variant="inline"`
   */
  inline?: boolean
  /**
   * 旧写法，改用 `variant="tinted"`；两个都给时以 variant 为准。
   * @deprecated 用 `variant="tinted"`
   */
  selectedTint?: boolean
  /** 测试用的标识，挂在整行上 */
  testID?: string
  /** 布局类（宽、外边距、flex） */
  class?: string
  /** 代替 label 摆在圆点后面的内容（名称加说明）；不给就显示 label */
  children?: JSX.Element
}

/** 单选一行：圆点加文字，整行能点；放在库的 `RadioGroup` 里（方向键在组内走） */
export function RadioRow(props: RadioRowProps) {
  const block = usePressBlock(() => props.disabled === true)
  const variant = () => props.variant ?? (props.inline ? 'inline' : props.selectedTint ? 'tinted' : 'default')
  const inline = () => variant() === 'inline'
  const tinted = () => variant() === 'tinted' && props.checked
  return (
    <Radio
      ref={block}
      testID={props.testID}
      accessibilityLabel={props.label}
      checked={props.checked}
      disabled={props.disabled}
      onChange={() => (props.onChange ? props.onChange(true) : props.onSelect?.())}
      class={`group ${TOUCH ? 'min-w-11 min-h-11 py-2.5' : ''} flex-row items-start ${TRANSITION.color} disabled:opacity-40 ${inline() ? FOCUS_OUTLINE : FOCUS_OUTLINE_INSET} ${props.class ?? ''} ${POINTER}`}
      style={{ gap: themedGap(TOUCH ? 12 : 8), borderRadius: themedRadius(inline() ? 6 : 8) }}
      classList={{
        // 手机整行：左右 16，和分组行的文字起点一致；桌面左右 8、上下 4，一行 28 高
        'px-2 py-1': !inline() && !TOUCH,
        'px-4': !inline() && TOUCH,
        // 行内：左右各 4、上下补到 24 高（WCAG 2.5.8），都用负外边距收回，排版还是一行字的高，桌面 20，和 CheckRow 一样
        '-mx-1 px-1': inline(),
        '-my-0.5 py-0.5': inline() && !TOUCH,
        'bg-selected-tint': tinted(),
        [CHOICE_ROW]: !tinted(),
      }}
    >
      <View class={MARK_LINE}><RadioMark checked={props.checked} /></View>
      <View class="flex-1 min-w-0">{props.children ?? <Text class={`${TEXT_SIZE.body} text-foreground`}>{props.label}</Text>}</View>
    </Radio>
  )
}

export type SwitchProps = {
  /** 开着没有，由调用方保管 */
  checked: boolean
  /** 拨动时调用，拿到应有的新值；立即生效，要按「保存」才算数的用 `CheckRow` */
  onChange: (checked: boolean) => void
  /** 读屏名，写它管的那件事（「免打扰」），和旁边看得见的标签一致 */
  accessibilityLabel: string
  /** 不能拨：整体降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边 */
  disabled?: boolean
  /**
   * 放在哪种底上。default 页面、卡片、浮层；inverse 主色实底：轨道换成底上的前景色，滑块取主色，焦点环也换前景色
   * @default 'default'
   */
  surface?: 'default' | 'inverse'
  /** 测试用的标识，挂在开关上 */
  testID?: string
  /** 布局类（外边距、自身对齐） */
  class?: string
}

/** 轨道的颜色：关着的悬停深一档、按下再深一档，开着的跟主色的悬停、按下走。根上挂 `group`，禁用时换回平常的颜色 */
const TRACK = {
  // 关着：和没勾的勾选框一套，输入框的底加 1pt 深边，对外面的底 3:1 以上，悬停、按下边各深一档（4.2）。整条涂深的话，鲸紫深色里开和关只差 1.07 倍明暗
  desktop: `bg-field ${CHOICE_EDGE} checked:border-transparent group-hover:checked:border-transparent group-active:checked:border-transparent group-disabled:checked:border-transparent group-disabled/list-row:checked:border-transparent checked:bg-primary group-hover:checked:bg-primary-hover group-active:checked:bg-primary-pressed group-disabled:checked:bg-primary`,
  // 手机开关照 iOS 26：轨道 64×28（Konsta UI v5 同值），关态 iOS systemFill 浅灰；手机没有悬停
  touch: 'bg-switch-track-off group-active:bg-secondary-pressed checked:bg-primary-solid group-active:checked:bg-primary-solid-pressed',
  // 主色底上：关着的轨道对底至少 3.2，开着是 100%，已经最亮，不再变
  inverse: 'bg-primary-foreground/70 group-hover:bg-primary-foreground/78 group-active:bg-primary-foreground/86 group-disabled:bg-primary-foreground/70 checked:bg-primary-foreground group-hover:checked:bg-primary-foreground group-active:checked:bg-primary-foreground group-disabled:checked:bg-primary-foreground',
}

/**
 * 开关：桌面轨道 32 × 18，关着时滑块 12（灰的，离边 3），开着 16（白的，离边 1），手机轨道 64 × 28、胶囊滑块 38 × 24（iOS 26，Konsta UI v5 同值），手机关态 iOS 浅灰、滑块恒白、按住放大；开态 primary；滑块走 SPRING.switch 弹簧（springEase），一段连续位移（tokens.md §6 §7）。
 * 不做按住拉长：拉长要按开关态把变换原点在左右间翻转，松手那一刻开关态先变、原点翻到另一侧而滑块还是 1.25 倍，滑块先回跳约 4pt
 * 再弹过去，读成卡一下（2026-11-27 用户审查「切换动画些许卡顿」）
 */
export function Switch(props: SwitchProps) {
  const block = usePressBlock(() => props.disabled === true)
  const inverse = () => props.surface === 'inverse'
  // 默认桌面轨道内缩 1pt，手机内缩 2pt。两端位置相差 14 / 22pt，与 checked 位移一致。
  const inset = TOUCH ? 2 : 1
  const height = () => Math.max(16, controlHeight('sm') - (TOUCH ? 8 : 10))
  const thumbHeight = () => height() - 2 * inset
  const thumbWidth = () => thumbHeight() + (TOUCH ? 14 : 0)
  const width = () => thumbWidth() + 2 * inset + (TOUCH ? 22 : 14)
  const radius = () => Math.min(controlRadius('sm'), thumbHeight() / 2)
  const trackRadius = () => radius() > 0 ? radius() + inset : 0
  /** 桌面默认那种：轨道带 1pt 边，边占掉内缩的 1 */
  const edged = () => !TOUCH && !inverse()
  return (
    <BaseSwitch
      ref={block}
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      // 焦点在根上，环画在看得见的轨道上（FOCUS_OUTLINE_PART）；悬停、按下同样由根传给轨道（group）
      // 禁用的 40% 挂在根上、整个控件一起淡（原先只淡轨道，滑块仍是实色；component-standard §3）；桌面命中高 24（轨道 18，WCAG 2.5.8）。
      // 宿主只占轨道的宽，在宽表单行里也不让留白响应点击。
      class={`group ${FOCUS_HOST} ${TOUCH ? 'min-h-12' : 'min-h-6'} justify-center disabled:opacity-40 ${POINTER} ${props.class ?? ''}`}
      style={{ width: width() }}
      checked={props.checked}
      disabled={props.disabled}
      onChange={(event) => props.onChange(event.checked)}
      trackStyle={{ width: width(), height: height(), padding: edged() ? 0 : inset, borderRadius: trackRadius() }}
      trackClass={`justify-center ${edged() ? 'border' : ''} ${TRANSITION.color} ${inverse() ? FOCUS_OUTLINE_PART_INVERSE : FOCUS_OUTLINE_PART} ${inverse() ? TRACK.inverse : TOUCH ? TRACK.touch : TRACK.desktop}`}
      // 手机滑块是 38×24 的胶囊（iOS 26），恒白；按住时放大、阴影加深（iOS 26 的「透镜」），松开弹回。
      // 桌面关着缩到 12、换灰、不带投影，开着放回 16：大小用缩放变，和位移走同一段弹簧。
      // 每一态都把位移、缩放两样写全：少一样 NSH 就直接跳到终点，看不到滑过去（FINDINGS 453）
      thumbStyle={{ width: thumbWidth(), height: thumbHeight(), borderRadius: radius() }}
      thumbClass={`${TOUCH ? 'translate-x-0 scale-100 checked:translate-x-5.5 shadow-md motion-safe:active:scale-[1.25] active:shadow-lg' : edged() ? 'translate-x-0 scale-75 checked:scale-100 checked:translate-x-3.5 checked:shadow-sm' : 'translate-x-0 checked:translate-x-3.5 shadow-sm'} motion-safe:transition-transform ${springEase('switch')} ${inverse() ? 'bg-primary' : TOUCH ? 'bg-switch-thumb' : 'bg-muted-foreground checked:bg-primary-foreground'}`}
    />
  )
}

export type SliderProps = {
  /** 当前值，由调用方保管；超出范围的按边界显示 */
  value: number
  /**
   * 最小值
   * @default 0
   */
  min?: number
  /** 最大值；这一头总能拖到，不够一个步长也停得下 */
  max: number
  /**
   * 每一格多大，从 min 开始数；给 0 不吸附
   * @default 1
   */
  step?: number
  /** 读屏名，写它调的是什么（「提示音音量」）。旁边另外写上看得见的标签和当前值 */
  accessibilityLabel?: string
  /**
   * 旧名，改用 `accessibilityLabel`；两个都给时以 accessibilityLabel 为准。
   * @deprecated 用 `accessibilityLabel`
   */
  label?: string
  /** 不能拖：整体降到 40%，不进 Tab 顺序，悬停、按住没有反应 */
  disabled?: boolean
  /** 测试用的标识，挂在滑条上；拖动用读屏名找把手 */
  testID?: string
  /**
   * 布局类（宽、flex），默认撑满
   * @default w-full
   */
  class?: string
  /** 拖动中每到一个新值、每按一次方向键都调用 */
  onChange?: (value: number) => void
  /** 拖完松手、按完一次键时调用一次（seek 这类只在结束时做的） */
  onChangeEnd?: (value: number) => void
  /**
   * 轨道上的标记（录音里命中的几处）。按一下标记，值就跳到它的位置：先走 onChange，再走 onMarkPress，没给 onMarkPress 就走 onChangeEnd。从标记上开始拖和平常一样，再密也不挡拖动；按住标记往上或往下移出滑条再松手是取消，不跳。按住还没拖起来时，和取消时，都不调用 onChange。完全重叠的，按下去跳到最严重的那个；一样严重的，跳到 marks 里排在最后的那个，每次都一样。滑条聚焦时按 ⌥← / ⌥→ 跳到上一个、下一个标记，和按标记一样。
   * 要不要这一层在创建时读一次，标记晚一点才有的先给空数组
   */
  marks?: readonly SliderMark[]
  /** 按了一个标记、用 ⌥← / ⌥→ 跳到一个标记时调用，要跳到哪里在这里做。给了它，这两种都不再调用 onChangeEnd，免得跳两次；拖动和其他按键照旧走 onChangeEnd */
  onMarkPress?: (mark: SliderMark) => void
}

/** 数值滑条：4pt 轨道，走过的一段用主色；把手桌面 14、手机 28（iOS 原生滑块），点击区高 24、手机 44。把手到两头时和轨道的端点齐平，不伸到外面 */
export function Slider(props: SliderProps) {
  const block = usePressBlock(() => props.disabled === true)
  const rail = () => Math.max(2, 4 + densityStep())
  const knob = () => Math.max(12, (TOUCH ? 28 : 14) + 2 * densityStep())
  // 点击区不会因紧凑密度小于桌面 24 / 触控 44。
  const track = () => Math.max(TOUCH ? 44 : 24, controlHeight('sm') - 4)
  const one = (value: number | number[]) => (Array.isArray(value) ? value[0] : value)
  // 轨道和滑条：有没有标记都一样
  const bar = (on: Pick<SliderProps, 'onChange' | 'onChangeEnd'>) => (
    <>
      {/* 轨道垫在后面铺满全宽：值映射的那段两头各收半个把手，把手到最小、最大时才不伸出去。
          没走到的一段也对底 3:1 以上（control-border，8 组最低 3.36）：裁剪、播放要看得出全长（4.3） */}
      <View accessible={false} class="absolute left-0 right-0 rounded-(--r-pill) bg-control-border" style={{ top: (track() - rail()) / 2, height: rail(), pointerEvents: 'none' }} />
      <BaseSlider
        ref={(slider) => block(slider.node)}
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel ?? props.label}
        class={`w-full ${POINTER}`}
        min={props.min ?? 0}
        max={props.max}
        step={props.step ?? 1}
        value={props.value}
        disabled={props.disabled}
        onChange={(e) => on.onChange?.(one(e.value))}
        onChangeEnd={(e) => on.onChangeEnd?.(one(e.value))}
        trackClass="justify-center"
        trackStyle={{ height: track(), paddingHorizontal: knob() / 2 }}
        indicatorStyle={{ height: rail() }}
        // 已选的一段是「当前值」：用主色（跟品牌主题走，ADR 0016 的「当前的」）；往左伸半个把手，从轨道的端点起
        rangeStyle={{ height: rail(), marginLeft: -knob() / 2 }}
        rangeClass={`rounded-(--r-pill) ${TOUCH ? 'bg-primary-solid' : 'bg-primary'}`}
        thumbStyle={{ width: knob(), height: knob() }}
        // 整条轨道都能点：指针停在哪一段，把手的边都深一档；按住、拖着再深一档
        thumbClass={`${TOUCH ? 'shadow-md' : 'shadow-sm'} rounded-full bg-background border border-control-border ${props.disabled ? '' : 'group-hover:border-muted-foreground active:border-foreground data-dragging:border-foreground'} ${TRANSITION.color} ${FOCUS_OUTLINE}`}
      />
    </>
  )
  // 禁用整体 40%（component-standard §3；原先禁用和可用像素一样，只有读屏知道）
  if (untracked(() => props.marks === undefined)) return <View class={props.class ?? 'w-full'} classList={{ 'opacity-40': props.disabled === true }}>{bar(props)}</View>
  return (
    <MarkedTrack
      marks={props.marks ?? []}
      value={props.value}
      min={props.min ?? 0}
      max={props.max}
      step={props.step ?? 1}
      disabled={props.disabled}
      class={props.class ?? 'w-full'}
      knob={knob()}
      testID={props.testID}
      onChange={props.onChange}
      onChangeEnd={props.onChangeEnd}
      onMarkPress={props.onMarkPress}
    >
      {bar}
    </MarkedTrack>
  )
}
