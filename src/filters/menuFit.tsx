import { View, computed, context, effect, token, untracked, windowSize } from 'nsh'
import type { Tokens } from 'nsh'
import { controlPadding } from '../controlMetrics'
import { conservativeTextWidth, createDropdownFit, labelWidth, readableWidth } from '../dropdownFit'
import { COMBOBOX_SEARCH_THRESHOLD } from '../Combobox'
import { uiText } from '../../text'
import { ToneDot } from '../Tag'
import type { TagTone } from '../Tag'
import { defaultFieldMenu } from '../fieldMenu'
import { TOUCH } from '../textSize'
import { splitValues } from './options'
import type { FilterField } from './types'

// 只有平铺的触屏筛选栏限制第一枚芯片的可用宽度。单独用的芯片和桌面保留原来的写法。
export const InlineChipFit = context<{ room: () => number; minimum: (width: number) => void } | undefined>(undefined)

/** 树形编辑器定宽 */
export const TREE_WIDTH = 280
/** 区间编辑器里一个数字框的宽 */
export const NUMBER_WIDTH = 88
/** 文本编辑器的宽 */
export const TEXT_WIDTH = 220

/** 日历里一天的方块和方块间距；固定 7 列 */
export const CELL = 28
export const CELL_GAP = 4
export const MONTH_WIDTH = 7 * CELL + 6 * CELL_GAP
/** 一个月的高：星期一行加六周 */
export const MONTH_HEIGHT = 7 * CELL + 6 * CELL_GAP
/** 并排两个月之间 */
export const MONTH_GAP = 16
/** 窗口放得下几个月：两个月的宽加浮层内缩 12 和窗口边距 16 */
export const monthsThatFit = () => (windowSize().width >= 2 * MONTH_WIDTH + MONTH_GAP + 2 * 12 + 2 * 16 ? 2 : 1)

/** 内容卡的外宽（内缩 12、描边 1，左右各一份）：浮层打开前按它定左右对齐。自定义编辑器的宽量不到，给 0 */
export function cardWidth(field: FilterField): number {
  if (field.render) return 0
  const chrome = 2 * (12 + 1)
  switch (field.type) {
    case 'dateRange':
    case 'dateTimeRange':
      return (monthsThatFit() === 2 ? 2 * MONTH_WIDTH + MONTH_GAP : MONTH_WIDTH) + chrome
    // 两个数字框、中间 8 宽的短横、「应用」钮，三段间距各 8
    case 'intRange':
      return 2 * NUMBER_WIDTH + 8 + Math.ceil(conservativeTextWidth(uiText('ui.common.apply'), 13)) + 2 * controlPadding('sm') + 3 * 8 + chrome
    case 'text':
    case 'int':
      return TEXT_WIDTH + chrome
    default:
      return 0
  }
}

/**
 * 菜单文字离浮层左沿：边 1 + 行区内缩 4（mx-1）+ 行内边距 8（px-2）。这几样不随密度变（style.ts 的 structureTokens：菜单项只有高随密度，左右内边距不变）；
 * 它与输入类的左内边距 field-px（四档同为 13、也不随密度变）相等，芯片、胶囊的字段名离外缘也是它
 */
export const MENU_TEXT_INSET = 13

/**
 * 芯片、条件胶囊（1pt 描边）的左内边距：field-px − 描边，字段名离外缘 = 输入框、选择框里的值 = 菜单文字离浮层左沿，任何密度都一样。
 * 从结构 token 读（与 SelectTrigger、搜索框同一个来源），不另写一份 13
 */
export const triggerTextPl = (): number => (Number.parseFloat(String(token('field-px-sm' as keyof Tokens))) || MENU_TEXT_INSET) - 1

/** 选项列表带状态色（有一项带 tone）：Combobox 每行文字前都留 6 + 8 的点列，芯片 / 胶囊里的值前面同样留 */
function tonedList(field: FilterField): boolean {
  return !field.render && (field.type === 'select' || field.type === 'multi') && !!field.options?.some((o) => o.tone)
}

/** 芯片 / 胶囊里值前面的状态点：单选取选中项，多选取写在芯片上的首项 */
function valueTone(field: FilterField, raw: string): TagTone | undefined {
  const first = field.type === 'select' ? raw : splitValues(raw)[0]
  return field.options?.find((o) => o.value === first)?.tone
}

/**
 * 值前面的点列（同 SelectMenu 的触发器）：选项列表带状态色时总在，选中项有色画同色的点，没色（「待跟进」）留同宽的空位，
 * 值文字在点列后 6 + 8；列表不带色时什么也不画
 */
export function ValueDot(props: { field: FilterField; value: string; testID: string }) {
  return (
    <If when={tonedList(props.field)}>
      <If when={valueTone(props.field, props.value)} else={<View testID={props.testID} class="shrink-0 w-1.5 h-1.5" />}>
        {(tone) => <ToneDot testID={props.testID} tone={tone()} />}
      </If>
    </If>
  )
}

/** 出搜索行时（字段声明了 searchable；不声明时同 Combobox：多于 COMBOBOX_SEARCH_THRESHOLD 项），搜索提示要放下：图标与内边距 46（能选几个的 48，图标占勾选框那一格）+ 提示文字 */
export function menuSearchWidth(field: FilterField): number {
  return (field.searchable ?? (field.options?.length ?? 0) > COMBOBOX_SEARCH_THRESHOLD) ? Math.ceil(labelWidth(field.searchPlaceholder ?? uiText('ui.select.search_placeholder'))) + (field.type === 'multi' ? 48 : 46) : 0
}

/**
 * 菜单类编辑器的宽按什么定：
 * - tree：树形定宽 280（TreeEditor）：内置的与换了编辑器、仍画 TreeEditor 的（会话记录的咨询分类）一样；自定义编辑器给了 menuWidth 时按它；
 * - unknown：没带选项的自定义编辑器（选项异步拉取），宽量不到；
 * - fixed：树形、给了 menuWidth 的自定义宽行（行由调用方画）、unknown，宽不按选项估；其余（单选、多选、带选项的自定义编辑器）按选项定宽
 */
export function menuSizing(field: FilterField): { tree: boolean; unknown: boolean; fixed: boolean } {
  const custom = !!field.render
  const tree = field.type === 'tree' && !field.menuWidth
  const unknown = custom && !field.menuWidth && !field.options?.length
  return { tree, unknown, fixed: tree || (custom && !!field.menuWidth) || unknown }
}

/**
 * 芯片、条件胶囊的菜单类编辑器（单选、多选、树形、声明了 `surface: 'menu'` 的自定义编辑器）放在哪、多宽（下拉对齐铁规）：
 * - 浮层外缘贴着触发器外缘，不平移；
 * - 选项行按普通菜单行从浮层左沿排（文字离左沿 13），不为对齐触发器里的值加缩进（2026-12-09 用户定：让了以后选项像居中、勾甩在右边）；
 *   空芯片只有字段名、在 13，与选项文字天然同一竖线；
 * - 宽：按选项定宽的（单选 / 多选、带选项没给 menuWidth 的自定义编辑器）= max(触发器外宽, 最长选项读得全, 搜索提示)，没有固定下限；树形定宽 280；给了 menuWidth 的按它；没带选项的自定义编辑器按 base；
 * - 右边放不下：按选项定宽的收窄，只收触发器多给、搜索行多要的那段，最窄到最长选项读得全（不低于 120）；收不动或定宽的（树形、menuWidth、base）改成右沿对齐。
 * 触发器左右沿在打开前量、开着时随窗口缩放与触发器布局重量
 */
export function createFieldMenuFit(opts: {
  field: () => FilterField
  menu: () => boolean
  open: () => boolean
  anchorWidth: () => number
  /**
   * 选项量不到的菜单类自定义编辑器（没带 options、也没给 menuWidth：呼入号码这类异步拉选项的）按它起：给触发器外宽，回编辑器宽。
   * 选项回来前不知道多宽，按触发器定宽会把「名称 +852 2300 1234」这类长选项截断；按选项定宽的菜单不用它
   */
  base: (anchor: number) => number
  /** 内容卡（日期、区间、文本）的外宽，含描边：右边放不下就改右沿对齐，不收窄。量不到的自定义编辑器给 0，一律左沿对齐 */
  card: () => number
}) {
  const edge = createDropdownFit()
  const menu = () => !TOUCH && opts.menu()
  /** 打开前要先量触发器左右沿的：菜单，和知道多宽的内容卡 */
  const sized = () => menu() || (!TOUCH && opts.card() > 0)
  // 最长选项估宽：定宽（期望宽）和收窄下限都要用，placed 首次求值（挂载时）就会扫一遍；按选项数组记住上次的结果，选项不换就不再扫
  let memo: { options: FilterField['options']; width: number } | undefined
  const readable = (options: FilterField['options']): number => {
    const last = memo
    if (last && last.options === options) return last.width
    const width = readableWidth(options ?? [], opts.field().leadingWidth)
    memo = { options, width }
    return width
  }
  // 打开前量一次触发器的左右沿。按触发器打开时 measure 在打开前跑（浮层第一帧就对）；父组件直接把 open 设成 true 时由下面的 effect 补量，
  // 那时 ref 还没就绪（初次挂载就开着）就等触发器 onLayout 的 refit 再量
  let premeasured = false
  let wasOpen = false
  const measure = async (): Promise<void> => {
    if (!untracked(opts.open)) premeasured = true
    await edge.measure()
  }
  effect(() => {
    const open = opts.open()
    untracked(() => {
      if (open && !wasOpen && sized()) {
        if (premeasured) premeasured = false
        else void measure()
      }
      wasOpen = open
    })
  })
  // 开着时窗口缩放、触发器布局变了：重新量触发器的左右沿，浮层的位置与宽跟着走（同 ComboboxPopover）
  const refit = () => {
    if (!sized() || !untracked(opts.open)) return
    void edge.measure()
  }
  effect(() => {
    windowSize()
    refit()
  })
  // 位置与宽算一次、各处共用（芯片、浮层、编辑器都读它）：只在触发器左右沿、字段、窗口变了时重算；
  // 字段的 getter 每次可能新建选项数组（知识库分类按树展开），不缓存时每读一次就扫一遍选项估宽
  const placed = computed((): { width?: number; align: 'start' | 'end' } => {
    const field = opts.field()
    if (!sized()) return { align: 'start' }
    const anchor = edge.anchorWidth() || opts.anchorWidth()
    if (!menu()) return { align: edge.place(opts.card(), anchor, opts.card()).align }
    const custom = !!field.render
    const { tree, unknown, fixed } = menuSizing(field)
    const options = field.options
    // 浮层外宽 = 编辑器宽 + 左右各 1 描边。
    // 按选项定宽的菜单（单选、多选、带选项的自定义编辑器）：内宽 = 触发器外宽 − 描边 与「最长选项 + 固定列」（出搜索行时还要放下搜索提示）的较大者，
    // 不套固定下限（原先芯片 220、胶囊 256：「是 / 否」这类短选项被撑得很宽，2026-12-09 用户反馈）；内容卡（日期等）不走这里
    const content = fixed ? 0 : Math.max(readable(options), menuSearchWidth(field)) + defaultFieldMenu.extra()
    const desired = (tree ? TREE_WIDTH : custom && field.menuWidth ? field.menuWidth : unknown ? opts.base(anchor) : Math.max(anchor - 2, content)) + 2
    // 收窄的下限：最长选项读得全（保守估宽）+ 描边。定宽的不收窄（两边都放不下时 placeDropdown 放宽的一侧再收）
    const floor = fixed ? desired : () => Math.min(desired, Math.max(120, readable(options) + defaultFieldMenu.extra() + 2))
    const p = edge.place(desired, anchor, floor)
    // 树形也按定下的宽（平时就是 280；两边都放不下时收窄过），编辑器不再自己写死 280 把原生浮层挤开
    return { width: p.width - 2, align: p.align }
  })
  return {
    ref: edge.ref,
    /** 触发器 onLayout 时调：开着才重新量 */
    refit,
    /** 打开前要不要先 `measure()` */
    sized,
    /** 打开前量触发器在窗口里的位置与宽，浮层第一帧就是最终的位置与宽 */
    measure,
    placed: () => placed(),
  }
}
