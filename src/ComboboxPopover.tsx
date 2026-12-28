import { computed, effect, inputModality, signal, token, untracked, windowSize } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Popover } from 'nsh/base'
import type { OpenChangeReason } from 'nsh/base'
import { COMBOBOX_POPUP_CLASS, COMBOBOX_SEARCH_THRESHOLD, Combobox } from './Combobox'
import type { ComboboxProps } from './Combobox'
import { labelled } from './colon'
import { createDropdownFit, dropdownRoom, labelWidth, readableWidth } from './dropdownFit'
import type { DropdownPlacement } from './dropdownFit'
import { ComboFieldMenu, fieldMenu, fieldTextInset } from './fieldMenu'
import { withTriggerAnchor } from './selectAnchor'
import { PopoverOpen } from './Popover'
import { uiText } from '../text'
import { popupMotion } from './motion'
import { floatStyle } from './surface'
import { slot } from './slot'
import { TOUCH } from './textSize'
import { TouchComboboxSheet } from './touch/Combobox'
import { TouchTrigger } from './touch/Sheet'
import { withTriggerBusy } from './triggerBusy'

/**
 * 宽度参数（anchorWidth / minWidth / matchAnchor）不开放：桌面浮层的宽由组件按触发器量（createDropdownFit），
 * 调用方不传比触发器宽的宽度（CLAUDE.md 下拉对齐铁规）
 */
export type ComboboxPopoverProps = Omit<ComboboxProps, 'onDone' | 'anchorWidth' | 'minWidth' | 'matchAnchor'> & {
  /** 触发器（芯片、按钮、SelectTrigger）；按下开合。要跟着开合变（SelectTrigger 的 `expanded`）就传函数，收到开合状态 */
  trigger: JSX.Element | ((open: () => boolean) => JSX.Element)
  /** 触控端面板标题：字段名 */
  title: string
  /** 禁用时不弹出（触发器自己负责禁用样式） */
  disabled?: boolean
  /** 触发器是整行（列表行、设置项）：触控端触发器撑满所在行，不按内容收窄；桌面 Popover 宿主本来就撑开 */
  block?: boolean
  /** 挂上就展开（面板里唯一的必填选择，如转接对象）；桌面先量触发器再开，第一帧就是最终位置与宽度 */
  defaultOpen?: boolean
}

/**
 * 「触发器 + 选项列表」一体：桌面是触发器下方 4pt 的 Combobox 浮层，触控端是底部选择面板。
 * 业务视图（筛选芯片这类）只用它，不自己判断端。
 */
export function ComboboxPopover(props: ComboboxPopoverProps) {
  // 触控端 defaultOpen 同样尊重 disabled：禁用的选择不能一挂上就弹出面板、还能选
  const open = signal(TOUCH && props.defaultOpen === true && props.disabled !== true)
  // 焦点交还（NSH inputModality 的约定：菜单因选择关掉时，键盘选的焦点回触发器，指针选的交给应用安排）：
  // Esc 取消、键盘选中 → 回触发器，嵌在面板里时空格能再打开列表；指针选中、点到外面、Tab 离开 → 不抢，调用方在 onChange 里移走的焦点留在原处。
  // 两种都在关闭的那一刻交还、不等浮层退场：真窗口（--target macos）与无头实测，浮层还开着时交给触发器，焦点留在触发器上、空格能再打开
  // （dropdown-alignment「Esc 取消或键盘选中」「指针打开、键盘选中」两条，去掉交还时无头也会失败）。
  // 键盘选中在调用方的 onChange 之前交还：调用方在 onChange 里（同步或延后）把焦点移到下一个控件，它的那一下在后面、留得住；
  // 先调 onChange 再交还、或退场结束再交还，都会把调用方移走的焦点抢回来——NSH 没有「当前焦点在哪」的查询（FINDINGS 150），分不出焦点是否已被移走。
  // onChange 返回 false（这一下不算，浮层留着）时把焦点还给列表，方向键接着在列表里走
  let returnFocus = () => {}
  let focusList = () => {}
  const startClose = (reason: OpenChangeReason | 'tab') => {
    if (reason === 'cancel') returnFocus()
  }
  /** 单选的一次选中、多选的「应用」：键盘选的，先把焦点交还触发器再交给调用方；调用方不收，焦点回列表 */
  const handOff = (values: string[]) => {
    const keyboard = (!props.multiple || !props.live) && untracked(inputModality) === 'keyboard'
    if (keyboard) returnFocus()
    const accepted = props.onChange(values)
    if (accepted === false && keyboard) focusList()
    return accepted
  }
  const close = (reason: 'select' | 'cancel' | 'tab') => {
    startClose(reason)
    open.set(false)
  }
  // 手机触发器的读屏名：字段名（accessibilityLabel，没有就用面板标题）+ 已选项
  const touchName = () => {
    const name = props.accessibilityLabel ?? props.title
    return labelled(name, props.options.filter((o) => props.value.includes(o.value)).map((o) => o.label).join('、'))
  }
  if (TOUCH) {
    return (
      <>
        <TouchTrigger block={props.block} disabled={props.disabled} expanded={open()} accessibilityLabel={touchName()} onPress={() => open.set(true)}>
          {renderTrigger(props.trigger, open)}
        </TouchTrigger>
        <TouchComboboxSheet
          testID={props.testID}
          open={open()}
          title={props.title}
          options={props.options}
          value={props.value}
          multiple={props.multiple}
          searchable={props.searchable}
          searchPlaceholder={props.searchPlaceholder}
          accessibilityLabel={props.accessibilityLabel}
          leading={props.leading}
          trailing={props.trailing}
          onSearch={props.onSearch}
          loading={props.loading}
          status={props.status}
          renderOption={props.renderOption}
          onChange={(values) => props.onChange(values)}
          onDone={() => open.set(false)}
        />
      </>
    )
  }
  // 下拉对齐铁规：浮层左沿贴触发器左沿，选项文字离浮层左沿 13（边 1 + 行区内缩 4 + 行内边距 8）= SelectTrigger 里值的左缘（field-px 13），
  // 行尾勾中线离浮层右沿 21 = SelectTrigger 上下箭头的中线。
  // 选项一律从菜单左边排（2026-12-09 定）：触发器带前缀（「排序：」）或行首图标时，浮层里也不为对齐值加缩进。
  // 浮层外宽 = 组合框宽 + 左右各 1 描边：触发器外宽与内容要的宽取大，最宽到窗口两边各留 8；触发器更宽（整行的字段）时与它同宽、两条竖边都对齐。
  // 右边放不下先收窄，收到选项要截断还放不下改成右沿对齐（dropdownFit.ts），不停在两边都不齐的位置
  const edge = createDropdownFit()
  let textInset = fieldTextInset
  const menu = fieldMenu(() => textInset())
  // 只在要用时才估（NSH 的 computed 建出来就求值一次：放进 computed 会让每个关着的选择框挂载时都扫一遍标签）：
  // 按选项数组记住上次的结果，重复读位置、宽度时不重扫；逐项比较、不展开成参数（选项上万时展开会超出运行时的参数个数上限）
  let memo: { options: ComboboxPopoverProps['options']; width: number; grouped: boolean } | undefined
  /** 最长选项读得全要多宽，含行首附加（没给 leadingWidth 时同 Combobox 按 24 算）、行尾勾和描边 */
  const rows = () => {
    const options = props.options
    if (memo?.options !== options) {
      memo = { options, width: readableWidth(options, props.leading ? props.leadingWidth ?? (() => 24) : undefined) + 2, grouped: options.some((o) => o.group) }
    }
    return memo
  }
  /**
   * 收窄的下限（浮层外宽）。行首附加（leading）、行尾附加（trailing）、文字后缀（suffix）与自定义行（renderOption）的宽由调用方定、量不到：
   * 有它们就不收窄，放不下直接右沿对齐保持整宽。
   * 非即时多选的「清空 / 应用」底栏也要放得下：收窄不窄于两枚按钮（触发器很窄、只有 A / B 两项时，按选项收会把按钮挤坏）
   */
  const readable = (): number => {
    if (props.leading || props.trailing || props.suffix || props.renderOption) return Infinity
    return Math.max(120, rows().width + menu.extra(), props.multiple && !props.live ? footerWidth() : 0)
  }
  /** 宽只能估个大概的不低于它：浮层不因为结果回来、行尾附加比估的宽而一再变 */
  const UNSURE = 222
  /**
   * 内容要的浮层外宽：最长选项读得全，出搜索行时搜索提示也放得下（图标与内边距 46，选多个的 48）。自定义行量不到，按 222。
   * 这几种不低于 222：行尾附加、文字后缀、没给 leadingWidth 的行首附加（宽由调用方画，按 48、14、24 估）；分组小标题、「清空 / 应用」底栏（不在行宽里）；
   * 远程搜索、加载中、没有选项（选项还没回来）
   */
  const natural = (): number => {
    if (props.renderOption) return UNSURE
    const { width, grouped } = rows()
    const lanes = (props.trailing ? 48 : 0) + (props.suffix ? 14 : 0)
    const searchable = props.onSearch || (props.searchable ?? props.options.length > COMBOBOX_SEARCH_THRESHOLD)
    const hint = searchable ? Math.ceil(labelWidth(props.searchPlaceholder ?? uiText('ui.select.search_placeholder'))) + (props.multiple ? 50 : 48) : 0
    const unsure = grouped || lanes > 0 || (props.leading && !props.leadingWidth) || (props.multiple && !props.live) || props.onSearch || props.loading || props.options.length === 0
    return Math.max(Math.max(width + lanes, hint) + menu.extra(), unsure ? UNSURE : 0)
  }
  // 关着时不重算（不扫选项）：选项换了、值的位置变了都等下次打开前量完再算；退场动画期间沿用打开时的位置与宽，浮层不在消失途中跳宽
  let last: DropdownPlacement = { width: UNSURE, align: 'start' }
  // 远程搜索每次换一批结果：这次打开里只加宽、不变窄
  let widest = 0
  const placed = computed((): DropdownPlacement => {
    const anchor = edge.anchorWidth()
    // 还没量过（关着、没打开过）：不估宽、不扫选项，浮层打开前一定先量
    if (anchor <= 0 || !open()) return untracked(() => last)
    const desired = Math.max(anchor, Math.min(dropdownRoom(), natural()), props.onSearch ? widest : 0)
    widest = desired
    // 下限只在右边确实不够宽时才估
    last = edge.fit(desired, anchor, readable)
    return last
  })
  /** 非即时多选底栏两枚 sm 按钮（「清空」「应用」）要的浮层外宽：文字 + 左右内边距 20 + 两钮间距 8 + 底栏内边距 16 + 描边 2 */
  const footerWidth = () => Math.ceil(labelWidth(uiText('ui.common.clear')) + labelWidth(uiText('ui.common.apply')) + 4 * Number(token('control-px-sm')) + 8 + 16 + 2)
  // 触发器插槽缓存成当前值（slot.ts）：调用方换触发器时跟着换、只建一次；量的是当前挂着的那个触发器（它是一个 View 时），
  // Popover 宿主在纵向容器里会撑满整行、比触发器宽，量它只作兜底
  // SelectTrigger 按这份约定：值前留状态点列（选项带色时）、报上自己的宽（宿主定宽、窗口没变时触发器自己变宽变窄也重新量）
  let triggerBusy = () => false
  const trigger = slot(() =>
    withTriggerAnchor(
      {
        open,
        onWidth: () => remeasure(),
        onField: (_, inset) => { textInset = inset },
        // 多选的触发器写的是首项（「首项 +N」），点取首项的色（同筛选芯片）
        tone: () => props.options.find((o) => o.value === props.value[0])?.tone,
        toned: () => props.options.some((o) => o.tone),
      },
      () => {
        const built = withTriggerBusy(() => renderTrigger(props.trigger, open))
        triggerBusy = built.busy
        return built.trigger
      },
    ),
  )
  let host: ViewRef | undefined
  returnFocus = () => {
    const current = trigger()
    const node = isView(current) ? current : host
    node?.focus()
  }
  const measure = () => {
    const current = trigger()
    const node = isView(current) ? current : host
    if (node) edge.ref(node)
    return edge.measure()
  }
  const openMeasured = () => {
    // 禁用的不打开，也不量：量了就会按内容估宽、扫一遍选项（带 defaultOpen 却禁用的选择）
    if (props.disabled === true || untracked(triggerBusy)) return
    widest = 0
    void measure().then(() => open.set(props.disabled !== true))
  }
  // 开着时窗口缩放、触发器布局变了（整行字段跟着窗口变宽变窄）：重新量，浮层的位置与宽跟着走
  const remeasure = () => {
    if (untracked(open)) void measure()
  }
  effect(() => {
    windowSize()
    remeasure()
  })
  const popover = (
    <Popover
      ref={(node: ViewRef) => {
        host = node
      }}
      onLayout={remeasure}
      open={open()}
      onOpenChange={(e) => {
        // 打开前先量触发器在窗口里的位置与宽，浮层第一帧就是最终的位置与宽度
        if (e.open && props.disabled !== true) openMeasured()
        else {
          // Popover 自己收到的 Esc 同样还焦点；点到外面（pressOutside）不抢
          startClose(e.reason)
          open.set(false)
        }
      }}
      placement="bottom"
      align={placed().align}
      margin={placed().margin}
      offset={4}
      popupClass={`${COMBOBOX_POPUP_CLASS} ${popupMotion('menu').transition}`}
      popupStyle={floatStyle()}
      popupStartingClass={popupMotion('menu').starting}
      popupEndingClass={popupMotion('menu').ending}
      trigger={trigger() as JSX.Element}
    >
      <ComboFieldMenu.Provider value={menu}>
        <Combobox
          testID={props.testID}
          options={props.options}
          value={props.value}
          multiple={props.multiple}
          searchable={props.searchable}
          searchPlaceholder={props.searchPlaceholder}
          accessibilityLabel={props.accessibilityLabel}
          leading={props.leading}
          leadingWidth={props.leadingWidth}
          trailing={props.trailing}
          suffix={props.suffix}
          live={props.live}
          onSearch={props.onSearch}
          loading={props.loading}
          status={props.status}
          renderOption={props.renderOption}
          rowHeight={props.rowHeight}
          // 组合框宽 = 浮层外宽 − 描边 2（描边只在这里扣一次）；不给 anchorWidth 时 Combobox 的宽正好取 minWidth
          minWidth={placed().width - 2}
          onChange={handOff}
          onDone={close}
          focusRef={(focus) => {
            focusList = focus
          }}
        />
      </ComboFieldMenu.Provider>
    </Popover>
  )
  if (props.defaultOpen) openMeasured()
  // 外层浮层收起时跟着收起（FINDINGS 168）
  const parentOpen = PopoverOpen()
  if (parentOpen) {
    effect(() => {
      if (!parentOpen() && untracked(open)) open.set(false)
    })
  }
  return popover
}

function renderTrigger(trigger: ComboboxPopoverProps['trigger'], open: () => boolean): JSX.Element {
  return typeof trigger === 'function' ? trigger(open) : trigger
}

function isView(element: unknown): element is ViewRef {
  return typeof element === 'object' && element !== null && !Array.isArray(element) && 'measure' in element
}
