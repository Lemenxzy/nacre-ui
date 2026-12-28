import { Image, Text, View, pixelRatio, signal, token, untracked } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { ChosenRow } from '../chosenRow'
import { Icon } from '../Icon'
import { CheckMark } from '../Checkbox'
import { FOCUS_OUTLINE_INSET } from '../motion'
import { TRANSITION } from '../motionTokens'
import { PressAreaContext, createPressArea, usePressBlock } from '../pressArea'
import type { PressArea } from '../pressArea'
import { present, slot } from '../slot'
import { touchContentInset, touchPageValue, touchPressOverlay, touchTextStyle } from './page'
import { TouchSheetSurface } from './sheetSurface'
import { SurfaceToneContext } from '../cardSurface'
import { SeparatedText } from '../SeparatorDot'
import { joinText, textParts, type PartedText } from '../../text'

/** 发丝线粗细：一个物理像素（3x 屏 0.33pt），随屏幕密度变 */
export const hairline = (): number => 1 / pixelRatio()

/** 分组行的最小高度：iOS 26 设置页的单行行高 */
export const TOUCH_ROW_MIN_H = 52

/**
 * iOS 分组行尾「进入下一级」的箭头：照 SF Symbols `chevron.forward`（设置页那只）的比例画，约 8×14、2pt 圆头线、tertiaryLabel 色。
 * 视图里画不了系统符号（NSH 只在顶栏、菜单、TabBar 收 SF Symbol 名），这里用一张同形的 SVG
 */
const CHEVRON = {
  url: 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5 6.5 7l-5 5.5"/></svg>'),
  size: { width: 8, height: 14 },
}

export function TouchChevron() {
  return <Image src={CHEVRON} accessible={false} style={{ width: 8, height: 14, tintColor: token('disclosure') }} />
}

/**
 * 分组里一行的外层：左右各缩一个组内边距（`m-card-inset`，默认 16）的发丝分隔线（iOS 26 设置页：线从文字起点画到离右边一个组内边距处），最后一行不画。
 * 线不用 border 画：iOS 上带左外边距的视图加底边框，会在组顶多描一道不受圆角裁切的细线（FINDINGS 102）；
 * 改成外层铺分隔线色、底部留一个物理像素的内边距露出来，里层 `touchCell()` 铺卡片底盖住其余部分。
 * 外层吃掉了左边距，里层伸回去，按下高亮仍铺满整宽、文字和自画线的行（TouchRow）从同一个组内边距起。
 */
export const touchSeparator = (): string => {
  const inset = touchPageValue('m-card-inset')
  return `ml-[${inset}px] mr-[${inset}px] bg-separator pb-[${hairline()}px] last:pb-0`
}
/** 配 `touchSeparator` 的里层：伸回外层吃掉的左右组内边距，自己带同样的左右内边距和卡片底 */
export const touchCell = (): string => {
  const inset = touchPageValue('m-card-inset')
  return `-ml-[${inset}px] -mr-[${inset}px] px-[${inset}px] bg-card`
}
/** 通栏发丝线（导航栏下沿、tab 栏上沿、输入区上沿） */
export const hairlineTop = (): string => `border-t-[${hairline()}px] border-separator`
export const hairlineBottom = (): string => `border-b-[${hairline()}px] border-separator`

export type TouchGroupProps = {
  /** 组标题；几段时传数组（「小记」「3 条」），段间画分隔圆点 */
  title?: PartedText
  /** 组下面的说明，一两句 */
  hint?: string
  /**
   * inset 是左右内缩的圆角块（iOS inset grouped）；plain 通栏，不内缩、不要圆角
   * @default 'inset'；在 TouchSheet 里是 'plain'，直接铺在面板材质上
   */
  variant?: 'inset' | 'plain'
  /**
   * 已弃用，改用 `variant="plain"`（component-standard §1：显示形态不用布尔值）；两个都给时以 variant 为准
   * @deprecated 用 `variant="plain"`
   */
  plain?: boolean
  /** 一组 TouchRow */
  children?: JSX.Element
  /** 根节点的测试标识；圆角块是 `${testID}-body` */
  testID?: string
  /** 根节点的布局类（外边距、宽），不改颜色 */
  class?: string
}

/**
 * 手机的分组列表（iOS inset grouped）：页面底用 `bg-grouped`（iOS systemGroupedBackground），组是无描边的 `bg-card` 圆角块，行间左缩的发丝分隔（`touchSeparator`）。
 * 在 TouchSheet 里，默认平铺在面板材质上；其他容器要通栏时传 `variant="plain"`。
 * 「我的」、转接弹层、触控选择面板共用；只在手机路径上出现，桌面不用。
 */
export function TouchGroup(props: TouchGroupProps) {
  const sheet = TouchSheetSurface()
  const outside = SurfaceToneContext()
  // variant 优先，没给时兼容已弃用的 plain
  const plain = () => (props.variant === undefined ? (props.plain ?? sheet) : props.variant === 'plain')
  return (
    <View testID={props.testID} class={`gap-1.5 ${props.class ?? ''}`}>
      <If when={textParts(props.title ?? '').length > 0}>
        <Text role="header" accessibilityLabel={joinText(props.title ?? '')} class="text-m-small font-medium text-muted-foreground" style={{ ...touchTextStyle('group'), marginHorizontal: touchContentInset(plain()) }}>
          <SeparatedText textSize="small" parts={props.title ?? ''} />
        </Text>
      </If>
      {/* iOS 26 的分组列表圆角约 24（Konsta UI v5 同值），连续曲率 */}
      {/* 行的分隔线画在每行下沿、末行靠 last: 去掉；末行后面跟着不渲染的兄弟（关着的 TouchSheet）时 last: 落空，
          所以组底再往里收一根发丝线高并裁掉：不管末行有没有画线，组的下沿都没有多余的线 */}
      <View testID={props.testID ? `${props.testID}-body` : undefined} class="overflow-hidden" classList={{ 'bg-card': !sheet, 'rounded-3xl': !plain() }} style={plain() ? undefined : { marginHorizontal: touchPageValue('m-page-inset'), borderCurve: 'continuous' }}>
        <SurfaceToneContext.Provider value={sheet ? outside : 'card'}>
          <View style={{ marginBottom: -hairline() }}>{props.children}</View>
        </SurfaceToneContext.Provider>
      </View>
      <If when={props.hint}>
        <Text class="text-m-caption text-muted-foreground" style={{ ...touchTextStyle('caption'), marginHorizontal: touchContentInset(plain()) }}>{props.hint}</Text>
      </If>
    </View>
  )
}

/** 行尾说明文字的颜色 */
const DETAIL_TONE = { neutral: 'text-muted-foreground', warning: 'text-warning-text', destructive: 'text-destructive-text' } as const

export type TouchRowProps = {
  /** 给整行（按下、读屏、焦点都在它上面）；能选几个的行，左边的方框是 `${testID}-box` */
  testID?: string
  /** 根节点的布局类，不改颜色。行自己画分隔线时，根节点是包着行的那一层 */
  class?: string
  /** 标题；给了 content 时可省 */
  label?: string
  /** 标题下面的说明或所属路径。长文字换行，整行随内容增高。 */
  description?: string
  /** 行首（色点、图标），宽度由调用方给 */
  leading?: JSX.Element
  /** 行尾的说明文字（当前值、接待量），灰字；与标题同字号（iOS 设置页惯例，同 TouchValueRow 的值） */
  detail?: string
  /**
   * 行尾说明文字的颜色，只表达状态：warning 是快满、已满，destructive 是失败、逾期
   * @default 'neutral'
   */
  detailTone?: 'neutral' | 'warning' | 'destructive'
  /**
   * 已弃用，改用 `detailTone`（component-standard §1：`class` 不改颜色）
   * @deprecated 用 `detailTone`
   */
  detailClass?: string
  /** 行尾自定义内容（开关） */
  trailing?: JSX.Element
  /** 选没选中。单选行选中的在行尾打勾；复选行（`checkRole="checkbox"`）左边是方框，没选的也画 */
  checked?: boolean
  /**
   * 能选一个还是几个：radio 行尾打勾，checkbox 左边放方框。读屏也按它念单选或复选
   * @default 'radio'
   */
  checkRole?: 'checkbox' | 'radio'
  /** 进入下一级：右侧箭头 */
  chevron?: boolean
  /** 危险操作（退出登录、删除）：标题用危险色、居中 */
  destructive?: boolean
  /** 不能点：内容降到 40%，卡片底不变淡 */
  disabled?: boolean
  /** 点整行。不给就只是一行信息 */
  onPress?: () => void
  /** 长按（LongPressMenu 的 children 写成函数时拿到的 openMenu）：行自己接点按，外层收不到长按，要交给行 */
  onLongPress?: () => void
  /** 点按由外层接（MenuTrigger 加 `group` 和 `touchSeparator()`）：分隔线由外层画，按下高亮跟外层走，仍铺满整宽 */
  pressedByParent?: boolean
  /**
   * 复合内容，替换标题与说明那一列（记录卡、小记、字段名 + 值）：上下各 12，宽度占满，行首、行尾、箭头照常。
   * 内容自己排版，字号走 TEXT_SIZE；读屏名用 accessibilityLabel 给，不给就念内容里的文字。
   */
  content?: JSX.Element
  /** 读屏名；不给时念标题和说明 */
  accessibilityLabel?: string
  /**
   * 分隔线与左缩进由外层负责：行被 LongPressMenu 这类包裹层包着时，外层带 `touchSeparator()` 画线并吃掉左 16，行不再画线。
   * 行被包住后永远是包裹层的唯一子元素，自己画的线会被 `last:pb-0` 吃掉，所以必须交给外层。直接放在 TouchGroup 里的行不要传。
   */
  separatorByParent?: boolean
}

/** 分组行最少 52pt（iOS 26 设置页），长标题和说明换行；分隔线只出现在相邻两行之间，两端各缩一个组内边距。 */
export function TouchRow(props: TouchRowProps) {
  // 行里禁用的控件登记到 area，按它们不执行整行（pressArea.ts）。插槽在 TouchRowBody 里取，取的时候才在 Provider 之下
  const area = createPressArea()
  // 自己禁用、又放在可按的卡片里：登记给外面那层，要在 Provider 之上取
  const block = usePressBlock(() => props.disabled === true)
  return <PressAreaContext.Provider value={area}><TouchRowBody {...props} area={area} block={block} /></PressAreaContext.Provider>
}

function TouchRowBody(props: TouchRowProps & { area: PressArea; block: (node: ViewRef) => void }) {
  // content 是 getter，条件渲染给的又是取值函数：缓存取到底的值，判断、渲染、读屏名用同一份，子树只建一次
  const sheet = TouchSheetSurface()
  const offerChosen = ChosenRow()
  let row: ViewRef | undefined
  const content = slot(() => props.content)
  const hasContent = () => present(content())
  const leading = slot(() => props.leading)
  const trailing = slot(() => props.trailing)
  // 有说明时行首对齐标题那一行
  const leadingTop = () => !!props.description && !hasContent()
  /** 能选几个的行：左边放方框 */
  const boxed = () => props.checked !== undefined && props.checkRole === 'checkbox'
  const pressable = () => !!props.onPress
  const active = () => pressable() && !props.disabled && !props.area.dead()
  const hasRole = () => pressable() || props.checked !== undefined
  // 分隔线从文字起点画起（iOS 设置页：有行首图标时线让过图标）。量文字列在行里的 x，外层左缩这么多、里层伸回来；
  // 分隔线交给外层（touchSeparator 左缩一个组内边距）时按同一个值伸回
  const contentInset = () => touchPageValue('m-card-inset')
  // 上下各 14：行尾值、content 正文（行高 24）正好 52；只有标题（行高 22）时由最小高度 52 撑开、居中
  const rowInset = () => touchPageValue('m-row-inset-y', 14)
  const textOffset = signal(0)
  const selfLine = () => !props.pressedByParent && !props.separatorByParent
  const inset = () => selfLine() ? contentInset() + (boxed() || (present(leading()) && !hasContent()) ? textOffset() : 0) : contentInset()
  /** 画线的那一层是根节点时，布局类给它；其余时候行自己就是根节点 */
  const wrapped = () => !sheet && selfLine()
  const cell = (
      <View
        style={{ paddingHorizontal: contentInset(), marginLeft: sheet && selfLine() ? 0 : -inset(), marginRight: sheet && selfLine() ? 0 : -contentInset(), minHeight: TOUCH_ROW_MIN_H }}
        role={props.checked !== undefined ? props.checkRole ?? 'radio' : pressable() ? 'button' : undefined}
        testID={props.testID}
        ref={(view: ViewRef) => {
          row = view
          props.block(view)
        }}
        onLayout={offerChosen && untracked(() => props.checked) === true ? () => { if (row) offerChosen(row) } : undefined}
        // 调用方给的读屏名总是生效（只读的小记卡也要念状态与分类）；标题 + 说明拼出来的读屏名只给有角色、且显示着标题列的行，
        // content 模式下屏幕上是 content，不念被它替换掉的 label
        accessibilityLabel={props.accessibilityLabel ?? (hasRole() && !hasContent() ? [props.label, props.description].filter(Boolean).join(', ') || undefined : undefined)}
        // 只读但带勾选状态的行也要是读屏元素（iOS 只有可点、有读屏名或显式 accessible 才算），否则勾选状态读不到
        accessible={props.checked !== undefined ? true : undefined}
        accessibilityValue={hasRole() && props.detail ? { text: props.detail } : undefined}
        accessibilityState={hasRole() ? { checked: props.checked, disabled: !!props.disabled } : undefined}
        disabled={props.disabled}
        onPressDown={pressable() ? (e) => props.area.down(e) : undefined}
        onPress={pressable() ? () => props.area.press(() => props.onPress?.()) : undefined}
        onLongPress={props.onLongPress}
        class={`relative flex-row items-center gap-3 ${FOCUS_OUTLINE_INSET} ${TRANSITION.state} ${wrapped() ? '' : props.class ?? ''}`}
        classList={{
          'bg-card': !sheet,
          group: touchPressOverlay() && !props.pressedByParent && active(),
          'active:bg-chrome-press': !touchPressOverlay() && sheet && active(),
          'active:bg-highlight': !touchPressOverlay() && !sheet && active(),
          'group-active:bg-highlight': !touchPressOverlay() && !!props.pressedByParent && !props.disabled,
        }}
      >
        <If when={touchPressOverlay() && (active() || props.pressedByParent) && !props.disabled}>
          <View accessible={false} class="absolute inset-0 pointer-events-none group-active:bg-touch-press" />
        </If>
        {/* 选中只靠行尾的勾或左边的方框，不铺底色（iOS 设置页惯例）：底色叠在一组卡片里像按下没松开 */}
        {/* 置灰只淡内容：卡片底半透明会透出外层铺的分隔线色，整组成了灰块（接待状态切换中三行一起灰，像全选了） */}
        <View class="flex-1 min-w-0 flex-row items-center gap-3" classList={{ 'opacity-40': !!props.disabled }}>
          {/* 有说明时行首对齐标题那一行（iOS 惯例）：同字号的不可见占位字撑出标题行高，色点在这一行里居中 */}
          <If when={boxed() || present(leading())}>
            {/* 行首只建一份：对齐方式换成类名切换，不分两个分支各读一次插槽 */}
            <View class="shrink-0 flex-row items-center" style={{ paddingVertical: leadingTop() ? rowInset() : 0 }} classList={{ 'self-start': leadingTop(), 'justify-center': !leadingTop() }}>
              <If when={leadingTop()}>
                <Text class="w-0 text-m-body opacity-0" style={touchTextStyle('row')} accessible={false}>{'\u200b'}</Text>
              </If>
              <If when={boxed()}>
                <View class={present(leading()) ? 'mr-3' : ''}><CheckMark testID={props.testID ? `${props.testID}-box` : undefined} checked={!!props.checked} /></View>
              </If>
              {leading() as JSX.Element}
            </View>
          </If>
          <If
            when={!hasContent()}
            else={<View class="flex-1 min-w-0 justify-center" style={{ paddingVertical: rowInset() }} onLayout={(e) => textOffset.set(e.bounds.origin.x)}>{content() as JSX.Element}</View>}
          >
            <View class="flex-1 min-w-0 justify-center gap-0.5" style={{ paddingVertical: rowInset() }} onLayout={(e) => textOffset.set(e.bounds.origin.x)}>
              <Text class="text-m-body" style={touchTextStyle('row')} classList={{ 'text-destructive-text text-center': !!props.destructive, 'text-foreground': !props.destructive }}>
                {props.label ?? ''}
              </Text>
              <If when={props.description}>{(detail) => <Text class="text-m-small text-muted-foreground" style={touchTextStyle('supporting')}>{detail()}</Text>}</If>
            </View>
          </If>
          <If when={props.detail}>
            <Text style={touchTextStyle('body')} class={`max-w-[42%] text-right text-m-body tabular-nums ${props.detailTone === undefined && props.detailClass ? props.detailClass : DETAIL_TONE[props.detailTone ?? 'neutral']}`}>{props.detail}</Text>
          </If>
          <If when={present(trailing())}><View class="shrink-0 items-end justify-center">{trailing() as JSX.Element}</View></If>
          <If when={props.checked !== undefined && !boxed()}>
            <View class="shrink-0 w-5.5 h-5.5 items-center justify-center">
              <If when={props.checked}><Icon name="check" size={20} color="brand-text" /></If>
            </View>
          </If>
          <If when={props.chevron}>
            <TouchChevron />
          </If>
        </View>
      </View>
  )
  // 外层画线（LongPressMenu 带 touchSeparator()）或按下由外层接时直接交出这一行：外层就是长按与按下的触发框，
  // 再套一层会让触发框从左缩 16 处起算，长按最左 16 不响应、上浮预览被裁掉一条
  if (sheet && selfLine()) {
    return <>{cell}<View accessible={false} class="shrink-0 bg-separator last:hidden" style={{ marginLeft: inset(), marginRight: contentInset(), height: hairline() }} /></>
  }
  return selfLine()
    ? <View class={`bg-separator pb-[${hairline()}px] last:pb-0 ${props.class ?? ''}`} style={{ marginLeft: inset(), marginRight: contentInset() }}>{cell}</View>
    : cell
}
