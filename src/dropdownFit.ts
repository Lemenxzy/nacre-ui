import { OffscreenCanvas, signal, untracked, windowSize } from 'nsh'
import type { CanvasRenderingContext2D, ViewRef } from 'nsh'
import { ERROR_SPACE } from './optionError'

/** 浮层离窗口左右边至少留的距离 */
const EDGE = 8
/** `margin`：浮层离窗口边至少多远，只在两边都放不下、要由窗口边推着挪时给；平时不给，贴着窗口边的触发器不被它挤开 */
export type DropdownPlacement = { width: number; align: 'start' | 'end'; margin?: number }

/** 浮层最宽到哪：窗口两边各留 8。选项按内容要多宽给多宽，除此之外不设上限（组件标准 6.6：选项文字不截断） */
export const dropdownRoom = () => windowSize().width - 2 * EDGE

/**
 * 浮层放哪、多宽（纯函数，example/tests/dropdown-fit.test.tsx 守着）。浮层的一条竖边永远贴着触发器的同一条竖边，不出现「两边都不齐」：
 * 1. 左沿对齐、要多宽给多宽；
 * 2. 右边放不下：仍左沿对齐，收窄到放得下，但不窄于 `minUsable`（调用方给「最长选项读得全」的宽，只收掉选项之外的余量，如搜索提示）、不窄于触发器；
 *    不给 `minUsable` 时不收窄——不为贴住左沿把选项截成省略号（2026-12-09 用户定：「不能隐藏」）；
 * 3. 右边连 `minUsable` 都放不下（触发器又窄又贴着窗口右缘，顶栏右上角的状态钮）：改成右沿对齐，往左展开到想要的宽；
 * 4. 左边也放不下想要的宽（窗口太窄）：比两边，放宽的一侧（右边不比左边窄就仍左沿对齐），宽度收到那一侧放得下的——
 *    这时返回的宽可能低于 `minUsable`，这个函数只管不出窗口。选项读全优先于贴边：要保住选项时用 createDropdownFit 的 `fit`
 *    （DropdownMenu selectLike 自己把宽抬回选项读得全），窗口比选项行还窄时浮层允许被窗口边推开，不贴触发器。
 * `left` / `right` 是触发器左右沿在窗口里的位置，没量到时传 undefined，按 1 处理
 */
export function placeDropdown(input: { desired: number; anchor: number; left?: number; right?: number; window: number; minUsable?: number | (() => number) }): DropdownPlacement {
  const { desired, anchor } = input
  const wanted = Math.max(anchor, desired)
  if (input.left === undefined || input.right === undefined) return { width: wanted, align: 'start' }
  const roomRight = input.window - input.left - EDGE
  const start = Math.max(anchor, Math.min(wanted, roomRight))
  if (start >= wanted) return { width: start, align: 'start' }
  // 右边确实不够宽才问下限：传函数时（要扫一遍选项估宽）只在这里求值，放得下的、关着的选择框不扫
  const minUsable = typeof input.minUsable === 'function' ? input.minUsable() : input.minUsable
  if (start >= Math.min(wanted, minUsable ?? wanted)) return { width: start, align: 'start' }
  const roomLeft = input.right - EDGE
  const end = Math.max(anchor, Math.min(wanted, roomLeft))
  // 两边都放不下整宽（定宽的宽行、窗口很窄）：哪边宽放哪边，在那一边收窄，那条竖边仍钉着触发器，不往窄的一侧挤
  if (end < wanted && start >= end) return { width: start, align: 'start' }
  return { width: end, align: 'end' }
}

/**
 * 下拉对齐铁规的最后一道保证，所有「触发器 + 展开的列表」共用（规则见 placeDropdown）：不让定位逻辑把浮层推到两边都不齐的位置。
 *
 * 用法：`ref` 交给和触发器左右沿对齐的那层 View；打开前 `await measure()`；浮层的宽和 `align` 用 `place(想要的宽, 触发器宽)`。
 * 选项一律从菜单左边排（文字离浮层左沿 13），浮层里不为对齐触发器里的值加缩进（2026-12-09 定）；确实要对齐时挪浮层的位置，
 * 不用 translate 平移（无头运行的 layout() 不计 translate，FINDINGS 143）
 */
export function createDropdownFit() {
  const edges = signal<{ left: number; right: number } | undefined>(undefined)
  let node: ViewRef | undefined
  const place = (desired: number, anchor: number, minUsable?: number | (() => number)): DropdownPlacement =>
    placeDropdown({ desired, anchor, left: edges()?.left, right: edges()?.right, window: untracked(windowSize).width, minUsable })
  return {
    ref: (next: ViewRef) => {
      node = next
    },
    /** 打开前量一次（触发器会随滚动、窗口缩放移动，所以每次打开都量） */
    measure: async (): Promise<void> => {
      const measured = await node?.measure().catch(() => null)
      edges.set(measured ? { left: measured.pagePosition.x, right: measured.pagePosition.x + measured.bounds.size.width } : undefined)
    },
    /** 上次量到的触发器宽，没量到时 0 */
    anchorWidth: (): number => {
      const e = edges()
      return e ? e.right - e.left : 0
    },
    place,
    /** 选项要读得全的列表用它：两边都放不下 `readable` 时不再收窄，保住 `readable`，由窗口边推着挪 */
    fit: (desired: number, anchor: number, readable: () => number): DropdownPlacement => {
      const least = () => Math.min(desired, readable())
      const placed = place(desired, anchor, least)
      return placed.width >= desired || placed.width >= least() ? placed : { width: least(), align: placed.align, margin: EDGE }
    },
  }
}

let readableScans = 0

const WIDE = /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/g
let ruler: CanvasRenderingContext2D | null | undefined
/** 两头各垫一根竖线再量：直接量会丢掉头尾的空格（「10 条」去掉「条」剩「10 」） */
let bars = 0

/** 量字用的画布。无头运行的排版引擎每个字都给 0.55em，量出来不是真宽，这时返回 null，退回估宽 */
function textRuler(): CanvasRenderingContext2D | null {
  if (ruler === undefined) {
    const context = new OffscreenCanvas(1, 1).getContext('2d')
    context.font = '100px system-ui'
    context.fontVariantNumeric = 'tabular-nums'
    ruler = context.measureText('国').width > 80 ? context : null
    if (ruler) {
      ruler.font = '13px system-ui'
      bars = ruler.measureText('||').width
    }
  }
  return ruler
}

/**
 * 一段菜单文字（13pt，数字等宽）排出来多宽，宁宽勿窄。中日文一个字算 13：画布会收窄全角标点，和 Text 排的对不上；
 * 其余的字问排版引擎，和 Text 差不到 1。只按字数估的话，60 个字母的选项会多估 120，浮层右边空出一大截
 */
export function labelWidth(text: string): number {
  const context = textRuler()
  if (!context) return conservativeTextWidth(text, 13)
  const narrow = text.replace(WIDE, '')
  return (text.length - narrow.length) * 13 + (narrow ? context.measureText(`|${narrow}|`).width - bars : 0) + 1
}

/**
 * 决定收不收窄、给触发器留多宽、截断要不要出全文提示用的保守估宽：宁可估宽（不收窄、改右沿对齐保持整宽），不估窄（收窄后标签被截断）。
 * 中日韩全角 1em；W、M 这类宽字形 1em（macOS 系统字体 13pt 常规 W 实测 12.5、12pt 中等字重 11.8，0.9em 会估窄）；其余大写与数字 0.72em；其余 0.62em。
 * HelpTip 的 estimateTextWidth（拉丁 0.55em）是给提示断行的粗估，会把宽字形估窄
 */
export function conservativeTextWidth(text: string, fontSize: number): number {
  let w = 0
  for (const ch of text) {
    if (/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch)) w += fontSize
    else if (/[WMmw@%]/.test(ch)) w += fontSize
    else if (/[A-Z0-9]/.test(ch)) w += fontSize * 0.72
    else w += fontSize * 0.62
  }
  return w
}

/** 菜单行尾说明（`detail`）算不算长。长的在一行放不下时先截断、把项名保住，文字最窄截到 LONG_DETAIL_MIN；短的不截 */
export const longDetail = (text: string | undefined) => text !== undefined && conservativeTextWidth(text, 12) > 104
export const LONG_DETAIL_MIN = 64

/**
 * 菜单行要完整读出最长选项要多宽（不含浮层描边）：最长标签（保守估宽，给了 leading 时加上该行行首的宽）+ 行内边距 24 + 行尾勾 24（+ 状态点 14，+ 出错的图标 22）。
 * 逐项比较、不展开成参数：选项上万时 `Math.max(...widths)` 会超出运行时的参数个数上限、组件挂不上
 */
export function readableWidth(options: readonly { value?: string; label: string; tone?: unknown; error?: boolean }[], leading?: (value: string) => number): number {
  readableScans++
  let longest = 0
  let toned = false
  let wrong = false
  for (const o of options) {
    if (o.tone) toned = true
    if (o.error) wrong = true
    // 行首附加（按层级缩进的分类）各行不同：文字加这一行行首的宽一起比
    const lead = leading && o.value !== undefined ? leading(o.value) : 0
    // 估宽只多不少：估出来都不比眼下最长的长，就不用真去量（量一次约 0.02ms，几百项的列表省下大半）
    if (conservativeTextWidth(o.label, 13) + lead < longest) continue
    longest = Math.max(longest, labelWidth(o.label) + lead)
  }
  return Math.ceil(longest) + 24 + 24 + (toned ? 14 : 0) + (wrong ? ERROR_SPACE : 0)
}

/** 测试读：readableWidth 扫了几遍选项（调用方缓存、只在要用时才扫） */
export function readableWidthScans(): number {
  return readableScans
}
