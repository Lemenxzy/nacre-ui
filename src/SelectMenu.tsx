import { labelled } from './colon'
import { createDropdownFit, dropdownRoom, labelWidth, readableWidth } from './dropdownFit'
import { MenuEmpty } from './MenuEmpty'
import { withTriggerAnchor } from './selectAnchor'
import type { TriggerAnchor } from './selectAnchor'
import { Text, View, computed, effect, inputModality, keymap, signal, untracked } from 'nsh'
import { useActive } from './Activity'
import { fieldMenu, fieldTextInset, menuBlocks, menuListHeight, menuMatches } from './fieldMenu'
import { floatStyle } from './surface'
import { Select } from 'nsh/base'
import type { JSX, ViewRef } from 'nsh'
import { COMBOBOX_POPUP_CLASS, COMBOBOX_SEARCH_THRESHOLD } from './Combobox'
import { textTooltip } from './HelpTip'
import { Icon } from './Icon'
import { ToneDot } from './Tag'
import type { TagTone } from './Tag'
import { MENU_CURRENT_TEXT } from './menuRow'
import { ERROR_SPACE, OptionError } from './optionError'
import { menuRowClass } from './menuReveal'
import { TEXT_SIZE } from './textSize'
import { joinText, uiText } from '../text'
import { popupMotion } from './motion'
import { trackPopup } from './menu'
import { TOUCH } from './textSize'
import { TouchComboboxSheet } from './touch/Combobox'
import { TouchTrigger } from './touch/Sheet'
import { withTriggerBusy } from './triggerBusy'
import { usePressBlock } from './pressArea'

/**
 * 选择框的一项。没有 Combobox 的 `keywords`：base Select 的搜索只按标题过滤，要按别名搜用 ComboboxPopover。
 * `tone`：选项是状态（已解决 / 未解决）时给，选项文字和触发器的值前面都有状态点，颜色同列表里的 `Tag` dot
 * `error`：这一项里有没填对的内容（分语言填的表单），名称后面画一枚出错的图标，读屏念「有错误」。
 * `disabledReason`：不能选的原因，`disabled` 时悬停看到；手机没有悬停，要让人看到就写在旁边
 */
export type SelectOption = { value: string; label: string; disabled?: boolean; disabledReason?: string; group?: string; tone?: TagTone; error?: boolean }

/** 不能选的原因：能选的项不说 */
const blockedReason = (option: SelectOption | undefined) => (option?.disabled ? option.disabledReason : undefined)
/** 选项的读屏名：名称、有错误、不能选的原因 */
const spokenOption = (option: SelectOption) => joinText([option.label, option.error ? uiText('ui.segmented.error') : undefined, blockedReason(option)])
/** 触发器的读屏名：有一项没填对时念出来，是哪一项打开才看得到 */
const spokenField = (props: SelectMenuProps) => joinText([props.accessibilityLabel, props.options.some((o) => o.error) ? uiText('ui.segmented.error') : undefined])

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
  /** 触发器与浮层的最小宽；默认按内容（最长选项、搜索提示）定，两者同宽。内容超过 200 时触发器停在 200，浮层接着加宽到选项读得全，最宽到窗口两边各留 8 */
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
  /** 触发器撑满所在行（表单里的整行选择框）；触发器也要传 block。浮层和它同宽，有选项读不全才加宽 */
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
  const searchable = () => props.searchable ?? props.options.length > COMBOBOX_SEARCH_THRESHOLD
  const searchHint = () => uiText('ui.select.search_placeholder')
  const toned = () => props.options.some((o) => o.tone)
  const toneOf = (value: string) => props.options.find((o) => o.value === value)?.tone
  const optionOf = (value: string) => props.options.find((o) => o.value === value)
  const labelOf = (value: string) => optionOf(value)?.label ?? ''
  // 选项一律从菜单左边排（2026-12-09 定）：触发器带前缀（「排序：」）或行首图标时，浮层里也不为对齐值加缩进
  // 字段式触发器（SelectTrigger 报上来）
  const field = signal(false)
  // 普通字段（包括关键词搜索）用 sm。SelectTrigger 在构建时提供自身尺寸档的读数。
  let textInset = fieldTextInset
  const menu = fieldMenu(() => textInset())
  // 选项读得全要多宽，含描边。选项不换就不重扫
  const optionsWidth = computed(() => readableWidth(props.options) + 2)
  const readable = () => Math.min(dropdownRoom(), optionsWidth() + menu.extra())
  // 内容要的宽：最长选项或搜索提示；minWidth 只能再加宽。触发器也照它留宽，值在触发器里可能是中等字重，比选项宽一点，多留 4
  const contentWidth = () =>
    Math.min(dropdownRoom(), Math.ceil(Math.max(props.minWidth ?? 0, optionsWidth() + 4 + menu.extra(), searchable() ? labelWidth(searchHint()) + 46 + menu.extra() : 0)))
  // 触发器自己量到的宽（SelectTrigger 报上来）；触发器不是 SelectTrigger 时退回外层容器的宽
  const triggerWidth = signal(0)
  // 触发器按内容留宽到 200 为止：选项特别长时不把工具条上的触发器撑成一长条，浮层再按内容加宽（那时浮层比触发器宽，左沿仍对齐）
  const edge = createDropdownFit()
  let placeholder: () => string | undefined = () => undefined
  const triggerBlock = signal(false)
  const whole = () => props.block === true || triggerBlock()
  const { trigger, busy } = withTriggerBusy(() => renderTrigger(props, {
    open,
    onBlock: () => triggerBlock.set(true),
    onPlaceholder: (read) => (placeholder = read),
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
  }))
  // 选中、Esc、在搜索框里按 Tab 收起后焦点回到触发器（Select 自己不交还，原 Popover + Combobox 版也是这样补的）；没有搜索框时焦点一直在触发器上，Tab 照常移走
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
  // 与触发器同宽：触发器已按内容留足宽（上面的 contentWidth），这里只在它被外面压窄时加宽。
  // 比触发器宽、右边又放不下时先收窄；收不动改成右沿对齐（dropdownFit.ts），不让浮层停在两边都不齐的位置
  const placed = computed(() => {
    const anchor = triggerWidth() || anchorWidth()
    // 整行的字段：只为选项加宽，不为搜索提示加宽，多数时候和字段同宽，勾对着上下箭头
    const desired = Math.max(anchor, field() && whole() && anchor > 0 ? readable() : contentWidth())
    // 右边放不下时最多收到选项读得全，只收掉搜索提示多要的那段；再窄改右沿对齐
    return edge.fit(desired, anchor, readable)
  })
  const width = () => placed().width
  // 行内容外面隔着一层按内容定宽的容器，行宽要写死，勾才落在行尾。勾的中线始终离右沿 21，对着上下箭头：
  // 滚动条画在离右沿 2 到 8 的地方，勾从 13 起，能滚的列表也不用再让
  const rowWidth = () => width() - 26 - menu.extra()
  // 搜索词由这里管：行是按它先筛好的，和搜索框里的字要一直对得上。列表收完才清，提前清，正在淡出的列表会一下子长回全部选项
  const query = signal('')
  const matched = computed(() => [...menuMatches(props.options, query())])
  const list = computed(() => menuListHeight(menuBlocks(matched())))
  // 触发器可以是调用方自己写的视图，由外框登记（SelectTrigger 自己也会登记，重复没关系）
  const block = usePressBlock(() => props.disabled === true)
  return (
    <View ref={(node) => { edge.ref(node); block(node) }} class={whole() ? 'self-stretch flex-row' : 'flex-row items-center max-w-full'} onLayout={(e) => anchorWidth.set(e.bounds.size.width)}>
      <Select
        testID={`${props.testID}-list`}
        class={whole() ? 'flex-1 min-w-0 flex-row' : 'shrink min-w-0'}
        // title 是读屏念的，拼着「有错误」和不能选的原因；NSH 也拿它来搜，搜「错误」会搜出名字里没有这两个字的。所以按名字先筛好再给
        items={matched().map((o) => ({ value: o.value, title: spokenOption(o), disabled: o.disabled, group: o.group }))}
        value={props.value}
        open={open()}
        onOpenChange={(e) => {
          // 打开前先量触发器离窗口右边还有多宽，浮层第一帧就是最终宽度
          if (e.open && (props.disabled === true || untracked(busy))) return
          if (e.open) {
            void edge.measure().then(() => {
              query.set('')
              open.set(true)
            })
          } else open.set(false)
          // 带搜索时焦点在浮层的搜索框里：按 Tab 走开，NSH 先收起浮层（reason 是 focus）、焦点就没了着落，还给触发器，再按一下从它往后走。
          // 点到别处也是这个 reason，那时焦点已经有去处，不抢
          const tabbedAway = e.reason === 'focus' && untracked(searchable) && untracked(inputModality) === 'keyboard'
          if (!e.open && (e.reason === 'cancel' || e.reason === 'select' || tabbedAway)) returnFocus()
        }}
        onChange={(e) => {
          if (e.value !== null && e.value !== props.value) props.onChange(e.value)
        }}
        disabled={props.disabled}
        accessibilityLabel={spokenField(props)}
        // 没选时读屏把它当当前值念，不然只念字段名
        placeholder={placeholder()}
        cover={false}
        placement={placement()}
        align={placed().align}
        margin={placed().margin}
        offset={4}
        searchable={searchable()}
        query={query()}
        onQueryChange={(e) => query.set(e.query)}
        onClose={() => query.set('')}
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
        listClass={`pb-1 ${searchable() ? '' : 'pt-1'}`}
        // 没有搜索行时列表自己的上内边距 4 也算在高里
        listStyle={{ maxHeight: list().scrolls ? list().height + (searchable() ? 0 : 4) : undefined }}
        itemClass={`h-(--menu-item-h) ${SELECT_ITEM_CLASS} ${menuRowClass()}`}
        itemStyle={{ paddingLeft: menu.row() }}
        groupStyle={{ paddingLeft: menu.row() }}
        groupClass="h-7 mx-1 pr-2 justify-center"
        renderGroup={(group) => <Text class={`${TEXT_SIZE.small} leading-7 text-muted-foreground`}>{group.title}</Text>}
        // listClass 的上下内边距（无搜索 4 + 4，有搜索只有下 4）排在空态上面，底下补齐
        empty={<MenuEmpty testID={`${props.testID}-list-empty`} text={uiText('ui.select.no_options')} balance={searchable() ? 4 : 8} />}
        renderItem={(entry) => (
          // 勾在行尾固定 16 宽一列，与筛选下拉（Combobox）同一行样式
          <View testID={`${props.testID}-list-option-${entry.value}`} class="h-full flex-row items-center gap-2" style={{ width: rowWidth() }} tooltip={textTooltip(blockedReason(optionOf(entry.value)))}>
            {/* 浮层已经按最长的选项定宽，只有窗口比选项还窄时才截断，悬停看全文 */}
            <View class="flex-1 min-w-0 flex-row items-center gap-2">
              {/* 状态点在文字前面（2026-12-07 用户定：所有状态下拉点在左）。有一项带色就每行都留这一列，没色的行空着，
                  文字仍在同一条竖线上；触发器显示值时留同一列，选项文字与触发器里的值左缘相同（下拉对齐铁规） */}
              <If when={toned()}>
                <If when={toneOf(entry.value)} else={<View class="shrink-0 w-1.5" />}>
                  {(tone) => <ToneDot testID={`${props.testID}-list-dot-${entry.value}`} tone={tone()} />}
                </If>
              </If>
              <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.body} tabular-nums text-popover-foreground ${MENU_CURRENT_TEXT}`} tooltip={labelWidth(labelOf(entry.value)) > rowWidth() - 24 - (toned() ? 14 : 0) - (optionOf(entry.value)?.error ? ERROR_SPACE : 0) ? textTooltip(labelOf(entry.value)) : undefined}>
                {labelOf(entry.value)}
              </Text>
              <If when={optionOf(entry.value)?.error}><OptionError /></If>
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

/** 触控端：触发器照旧，按下从底部弹出选择面板（touch/Combobox.tsx），标题用字段名 */
function TouchSelectMenu(props: SelectMenuProps) {
  const open = signal(false)
  let trigger: ViewRef | undefined
  const chosen = () => props.options.find((o) => o.value === props.value)
  let placeholder: () => string | undefined = () => undefined
  const face = renderTrigger(props, { open, tone: () => chosen()?.tone, onPlaceholder: (read) => (placeholder = read) })
  return (
    <View class={props.block ? 'self-stretch flex-row' : 'flex-row items-center'}>
      <TouchTrigger viewRef={(node) => { trigger = node }} block={props.block} disabled={props.disabled} expanded={open()} onPress={() => open.set(true)}
        accessibilityLabel={labelled(spokenField(props), chosen()?.label ?? placeholder())}>
        {face}
      </TouchTrigger>
      <TouchComboboxSheet
        testID={`${props.testID}-list`}
        open={open()}
        title={props.accessibilityLabel}
        accessibilityLabel={props.accessibilityLabel}
        options={props.options}
        trailing={(value) => (props.options.find((o) => o.value === value)?.error ? <OptionError /> : undefined)}
        spokenLabel={(value) => {
          const option = props.options.find((o) => o.value === value)
          return option && spokenOption(option)
        }}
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
