import { createDropdownFit, readableWidth } from './dropdownFit'
import { MenuEmpty } from './MenuEmpty'
import { withTriggerAnchor } from './selectAnchor'
import type { TriggerAnchor } from './selectAnchor'
import { Text, View, effect, keymap, signal, untracked } from 'nsh'
import { useActive } from './Activity'
import { fieldMenu, fieldTextInset, menuOverflows } from './fieldMenu'
import { floatStyle } from './surface'
import { Select } from 'nsh/base'
import type { JSX, ViewRef } from 'nsh'
import { COMBOBOX_POPUP_CLASS, COMBOBOX_SEARCH_THRESHOLD } from './Combobox'
import { estimateTextWidth, textTooltip } from './HelpTip'
import { labelWidth } from './dropdownFit'
import { Icon } from './Icon'
import { ToneDot } from './Tag'
import type { TagTone } from './Tag'
import { MENU_CURRENT_TEXT } from './menuRow'
import { menuRowClass } from './menuReveal'
import { TEXT_SIZE } from './textSize'
import { uiText } from '../text'
import { popupMotion } from './motion'
import { trackPopup } from './menu'
import { TOUCH } from './textSize'
import { TouchComboboxSheet } from './touch/Combobox'
import { TouchTrigger } from './touch/Sheet'
import { usePressBlock } from './pressArea'

/**
 * 选择框的一项。没有 Combobox 的 `keywords`：base Select 的搜索只按标题过滤，要按别名搜用 ComboboxPopover。
 * `tone`：选项是状态（已解决 / 未解决）时给，选项文字和触发器的值前面都有状态点，颜色同列表里的 `Tag` dot
 */
export type SelectOption = { value: string; label: string; disabled?: boolean; group?: string; tone?: TagTone }

export type SelectMenuProps = {
  /** 菜单和选项测试标识的前缀。 */
  testID: string
  /** 字段的读屏名称，也是触控选择面板的标题。 */
  accessibilityLabel: string
  /** 按显示顺序排列的备选项。 */
  options: readonly SelectOption[]
  /** 当前选中项的值。 */
  value: string
  /** 选中其他选项时返回新值。 */
  onChange: (value: string) => void
  /** SelectTrigger 自动跟随菜单开合。自定义触发器可用函数接收开合状态。 */
  trigger: JSX.Element | ((open: () => boolean) => JSX.Element)
  /** 触发器与浮层的最小宽；默认按内容（最长选项、搜索提示）定，两者同宽。内容超过 200 时触发器停在 200，浮层继续加宽到 320 */
  minWidth?: number
  /**
   * 触发器按最长选项留宽（默认 true）。触发器的宽已经由版面定死时（日期行里固定 84 宽的时间框）传 false：
   * 触发器保持自己的宽，浮层比它宽出去的部分仍左沿对齐，放不下时照 dropdownFit 收窄或改右沿对齐
   */
  fitTrigger?: boolean
  /** 控制搜索行是否可见，默认在选项多于十个时显示。 */
  searchable?: boolean
  /** 弹出方向，默认 bottom；贴着窗口底部的（分页）用 top */
  placement?: 'top' | 'bottom'
  /** 禁用时不弹出（触发器自己负责禁用样式） */
  disabled?: boolean
  /** 触发器撑满所在行（表单里的整行选择框）；触发器自己要写 flex-1 */
  block?: boolean
}

function renderTrigger(props: SelectMenuProps, anchor: TriggerAnchor): JSX.Element {
  return withTriggerAnchor(anchor, () => {
    const trigger = props.trigger
    return typeof trigger === 'function' ? trigger(anchor.open) : trigger
  })
}

/**
 * 单选下拉：nsh/base 的 Select，`cover={false}` 让列表弹在触发器下方（或上方）4pt，不按 macOS 弹出按钮的习惯盖住触发器（ADR 0026）；
 * 面、行、勾与筛选下拉（Combobox）同一套。Select 接管触发器的读屏：角色 combobox、名称取 accessibilityLabel、值取选中项标题。
 * 弹层没有 testID：选项行是 `${testID}-list-option-${value}`，搜索框是 `${testID}-list-search`，`${testID}-list` 是触发器本身
 */
/** 触发器按内容留宽的上限 */
const TRIGGER_FLOOR_MAX = 200

export function SelectMenu(props: SelectMenuProps) {
  if (TOUCH) return TouchSelectMenu(props)
  const open = signal(false)
  // 开着时让出表格这类全局方向键 / 回车（menu.ts popupOpen）
  trackPopup(open)
  const overflow = () => menuOverflows(props.options.length)
  const searchable = () => props.searchable ?? props.options.length > COMBOBOX_SEARCH_THRESHOLD
  const searchHint = () => uiText('ui.select.search_placeholder')
  const toned = () => props.options.some((o) => o.tone)
  const toneOf = (value: string) => props.options.find((o) => o.value === value)?.tone
  // 选项一律从菜单左边排（2026-12-09 定）：触发器带前缀（「排序：」）或行首图标时，浮层里也不为对齐值加缩进
  // 字段式触发器（SelectTrigger 报上来）：行尾勾要对着上下箭头
  const field = signal(false)
  // 普通字段（包括关键词搜索）用 sm。SelectTrigger 在构建时提供自身尺寸档的读数。
  let textInset = fieldTextInset
  const menu = fieldMenu(() => textInset())
  // 内容要的宽：最长选项（默认两侧 26 + 行尾勾 24，估宽偏窄再留 4）或搜索提示，最大 320；minWidth 只能再加宽
  const contentWidth = () => {
    const label = Math.max(0, ...props.options.map((o) => estimateTextWidth(o.label, 13)))
    const content = Math.max(label + 26 + 24 + 4 + (toned() ? 14 : 0) + (overflow() ? 10 : 0), searchable() ? estimateTextWidth(searchHint(), 13) + 46 : 0)
    return Math.ceil(Math.min(320, Math.max(props.minWidth ?? 0, content + menu.extra())))
  }
  // 触发器至少这么宽（selectAnchor.ts）：浮层与触发器永远同宽，不会比它宽出去
  // 触发器自己量到的宽（SelectTrigger 报上来）；触发器不是 SelectTrigger 时退回外层容器的宽
  const triggerWidth = signal(0)
  // 触发器按内容留宽到 200 为止：选项特别长时不把工具条上的触发器撑成一长条，浮层再按内容加宽（那时浮层比触发器宽，左沿仍对齐）
  const edge = createDropdownFit()
  const trigger = renderTrigger(props, {
    open,
    minWidth: () => props.fitTrigger === false ? 0 : Math.min(TRIGGER_FLOOR_MAX, contentWidth()),
    onWidth: (width) => {
      triggerWidth.set(width)
      // 开着时触发器宽变了（宿主定宽、窗口没变）：重新量，浮层的位置与宽跟着走
      if (untracked(open)) void edge.measure()
    },
    tone: () => toneOf(props.value),
    toned,
    onField: (next, inset) => {
      textInset = inset
      field.set(next)
    },
  })
  // 选中或 Esc 收起后焦点回到触发器（Select 自己不交还，原 Popover + Combobox 版也是这样补的）；Tab 收起时焦点照常移走
  const returnFocus = () => {
    if (trigger && typeof trigger === 'object' && 'focus' in trigger) (trigger as { focus: () => void }).focus()
  }
  // 单选 Tab / ⇧Tab 离开即收起（与 Combobox 同一写法）；无头测试的 keyboard.press('tab') 不经过 keymap，只能真窗口验证
  const active = useActive()
  effect(() => {
    if (!active() || !open()) return
    return keymap.bind({ tab: () => open.set(false), 'shift+tab': () => open.set(false) }, { when: 'always', passThrough: true })
  })
  const anchorWidth = signal(0)
  const placement = () => props.placement ?? 'bottom'
  // 宽度口径同 Combobox matchAnchor：与触发器同宽；触发器已按内容留足宽（上面的 contentWidth），这里只在它被外面压窄时兜底加宽。
  // 行内容外面隔着一层按内容定宽的容器，行宽要写死，勾才落在行尾
  // 比触发器宽、右边又放不下时先收窄；收不动改成右沿对齐（dropdownFit.ts），不让浮层停在两边都不齐的位置
  const placed = () => {
    const anchor = triggerWidth() || anchorWidth()
    // 字段式触发器的宽被版面定死（整行 block，登录页的租户框）：浮层与它同宽，长选项截断、悬停看全文；
    // 比它宽出去时行尾勾会跟着浮层右移、离开上下箭头（下拉对齐铁规：勾对着箭头）
    if (field() && props.block && anchor > 0) return edge.place(anchor, anchor)
    // 右边放不下时最多收到选项读得全（保守估宽 + 描边，出滚动条再加 10），只收掉搜索提示多要的那段；再窄改右沿对齐，不截选项
    const desired = Math.max(anchor, contentWidth())
    return edge.place(desired, anchor, () => Math.min(desired, readableWidth(props.options) + 2 + menu.extra() + (overflow() ? 10 : 0)))
  }
  const width = () => placed().width
  // 只变左侧，勾与箭头中心始终离右沿 21。行内容宽要扣掉两侧间距和滚动条。
  const rowWidth = () => width() - 26 - menu.extra() - (overflow() ? 10 : 0)
  // 触发器可以是调用方自己写的视图，由外框登记（SelectTrigger 自己也会登记，重复没关系）
  const block = usePressBlock(() => props.disabled === true)
  return (
    <View ref={(node) => { edge.ref(node); block(node) }} class={props.block ? 'self-stretch flex-row' : 'flex-row items-center'} onLayout={(e) => anchorWidth.set(e.bounds.size.width)}>
      <Select
        testID={`${props.testID}-list`}
        class={props.block ? 'flex-1 min-w-0 flex-row' : undefined}
        items={props.options.map((o) => ({ value: o.value, title: o.label, disabled: o.disabled, group: o.group }))}
        value={props.value}
        open={open()}
        onOpenChange={(e) => {
          // 打开前先量触发器离窗口右边还有多宽，浮层第一帧就是最终宽度
          if (e.open && props.disabled !== true) void edge.measure().then(() => open.set(true))
          else open.set(false)
          if (!e.open && (e.reason === 'cancel' || e.reason === 'select')) returnFocus()
        }}
        onChange={(e) => {
          if (e.value !== null && e.value !== props.value) props.onChange(e.value)
        }}
        disabled={props.disabled}
        accessibilityLabel={props.accessibilityLabel}
        cover={false}
        placement={placement()}
        align={placed().align}
        offset={4}
        searchable={searchable()}
        searchPlaceholder={searchHint()}
        searchAccessibilityLabel={props.accessibilityLabel}
        searchTestID={`${props.testID}-list-search`}
        popupClass={`${COMBOBOX_POPUP_CLASS} ${popupMotion('menu', placement()).transition}`}
        popupStyle={[floatStyle(), { width: width() }]}
        popupStartingClass={popupMotion('menu', placement()).starting}
        popupEndingClass={popupMotion('menu').ending}
        searchStyle={{ paddingLeft: menu.search() }}
        searchClass={`h-9 pr-3 mb-1.5 border-b border-border ${TEXT_SIZE.body} text-foreground placeholder:text-text-tertiary`}
        // 有搜索行时它的下边距已经隔开，列表只留下内边距
        listClass={`max-h-66 pb-1 ${searchable() ? '' : 'pt-1'}`}
        itemClass={`h-(--menu-item-h) ${SELECT_ITEM_CLASS} ${menuRowClass()}`}
        itemStyle={{ paddingLeft: menu.row() }}
        groupStyle={{ paddingLeft: menu.row() }}
        groupClass="h-7 mx-1 pr-2 justify-center"
        renderGroup={(group) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{group.title}</Text>}
        // listClass 的上下内边距（无搜索 4 + 4，有搜索只有下 4）排在空态上面，底下补齐
        empty={<MenuEmpty testID={`${props.testID}-list-empty`} text={uiText('ui.select.no_options')} balance={searchable() ? 4 : 8} />}
        renderItem={(entry) => (
          // 勾在行尾固定 16 宽一列，与筛选下拉（Combobox）同一行样式
          <View testID={`${props.testID}-list-option-${entry.value}`} class="h-full flex-row items-center gap-2" style={{ width: rowWidth() }}>
            {/* 选项是用户数据，截断时悬停看全文（component-standard.md §6） */}
            <View class="flex-1 min-w-0 flex-row items-center gap-2">
              {/* 状态点在文字前面（2026-12-07 用户定：所有状态下拉点在左）。有一项带色就每行都留这一列，没色的行空着，
                  文字仍在同一条竖线上；触发器显示值时留同一列，选项文字与触发器里的值左缘相同（下拉对齐铁规） */}
              <If when={toned()}>
                <If when={toneOf(entry.value)} else={<View class="shrink-0 w-1.5" />}>
                  {(tone) => <ToneDot testID={`${props.testID}-list-dot-${entry.value}`} tone={tone()} />}
                </If>
              </If>
              <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.body} text-popover-foreground ${MENU_CURRENT_TEXT}`} tooltip={labelWidth(entry.title) > rowWidth() - 24 - (toned() ? 14 : 0) ? textTooltip(entry.title) : undefined}>
                {entry.title}
              </Text>
            </View>
            <View testID={`${props.testID}-list-check-${entry.value}`} class="w-4 h-4 items-center justify-center opacity-0 group-selected:opacity-100">
              <Icon name="check" size={14} color="selection-indicator" />
            </View>
          </View>
        )}
        trigger={trigger}
      />
    </View>
  )
}

const SELECT_ITEM_CLASS = `relative pr-2 mx-1 rounded-(--r-menu-item) flex-row items-center`

/** 读屏名里字段名与值之间的冒号：中日文全角，其余半角加空格 */
function colonOf(label: string): string {
  return /[\u3000-\u9fff\uff00-\uffef]/.test(label) ? '：' : ': '
}

/** 触控端：触发器照旧，按下从底部弹出选择面板（touch/Combobox.tsx），标题用字段名 */
function TouchSelectMenu(props: SelectMenuProps) {
  const open = signal(false)
  let trigger: ViewRef | undefined
  return (
    <View class={props.block ? 'self-stretch flex-row' : 'flex-row items-center'}>
      <TouchTrigger viewRef={(node) => { trigger = node }} block={props.block} disabled={props.disabled} expanded={open()} onPress={() => open.set(true)}
        label={`${props.accessibilityLabel}${colonOf(props.accessibilityLabel)}${props.options.find((o) => o.value === props.value)?.label ?? ''}`}>
        {renderTrigger(props, { open, tone: () => props.options.find((o) => o.value === props.value)?.tone })}
      </TouchTrigger>
      <TouchComboboxSheet
        testID={`${props.testID}-list`}
        open={open()}
        title={props.accessibilityLabel}
        accessibilityLabel={props.accessibilityLabel}
        options={props.options}
        value={[props.value]}
        searchable={props.searchable}
        onChange={(values) => {
          const next = values[0]
          if (next !== undefined && next !== props.value) props.onChange(next)
        }}
        onDone={() => { open.set(false); trigger?.focus() }}
      />
    </View>
  )
}
