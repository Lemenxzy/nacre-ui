import { context } from 'nsh'
import { conservativeTextWidth } from '../dropdownFit'

/** 格子里留给内容的宽（列宽减去格子左右内边距）：QueryTable 给每个格子的内容提供，自绘格里的文字据此判断放不放得下 */
export const CellRoom = context<(() => number | undefined) | undefined>(undefined)

/**
 * 断不开的一段段字。一定断得开的只有两种地方：空格后面，两个汉字、假名之间。标点、小假名和旁边的字算连着，西文和汉字也算连着：
 * 各个平台断不断不一样，算连着只会估得更占地方。不换行空格断不开，不算
 */
const WORDS = /.*?(?:[^\S\u00a0\u2007\u202f\ufeff](?=\S)|[\u3041-\u3096\u30a1-\u30fa\u3400-\u9fff\uf900-\ufaff](?=[\u3041-\u3096\u30a1-\u30fa\u3400-\u9fff\uf900-\ufaff])(?![ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ])|$)/g
/** 字里自带的换行。一行的格子只画第一行，多行的每处换行另起一行 */
const BREAK = /\r\n|[\n\r\u2028\u2029]/
/**
 * conservativeTextWidth 对有些字估窄了，各补多少个字号。键盘上的字符、带音标的拉丁字母、常用的标点和表情，
 * 在网页和 macOS 真窗口里按 13 号常规、500 字重、等宽数字和 12 号常规逐个量过（2026-12-29），补完每个都不比画出来的窄
 */
const SHORT: readonly (readonly [RegExp, number])[] = [
  // 大写估 0.72，Q 和 O 是 0.78；符号估 0.62，& 是 0.72
  [/[A-Z&#$+<=>^~]/g, 0.11],
  [/[bdgpq]/g, 0.01],
  // 带音标的、连写的（Æ 0.98、Ǳ 1.4）
  [/[\u00a1-\u024f]/g, 0.8],
  // 表情、①②、箭头、韩文，最宽的是表情，1.46
  [/[^\x20-\u024f\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/gu, 0.9],
  // 中日文后面紧跟别的字，macOS 每处多画约 0.12
  [/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef](?=[^\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef])/g, 0.12],
]

/** 一段字在 `lines` 行、每行 `width` 宽的地方放不放得下，`widthOf` 给一段不带换行的字多宽 */
export function fitsLines(text: string, width: number, lines: number, widthOf: (part: string) => number): boolean {
  // 末尾的不换行空格照样占宽，不去掉
  const parts = text.replace(/[^\S\u00a0\u2007\u202f\ufeff]+$/, '').split(BREAK)
  if (parts.length > lines || width <= 0) return false
  /** 这一段最多占几行：除了最后一行，每行末尾空出来的不到最宽的那个词 */
  const rows = (part: string) => {
    const whole = widthOf(part)
    if (whole <= width) return 1
    // 长文字先比总宽，一定放不下的不逐词估：每格几百字时逐词估会掉帧
    if (whole > width * lines) return Infinity
    const widest = Math.max(...(part.match(WORDS) ?? [part]).map(widthOf))
    return widest < width ? Math.ceil((whole - widest) / (width - widest)) : Infinity
  }
  return parts.reduce((count, part) => count + rows(part), 0) <= lines
}

/** 估宽，只多不少：估得下就一定放得下 */
export const safeTextWidth = (text: string, fontSize: number) =>
  conservativeTextWidth(text, fontSize) + SHORT.reduce((more, [chars, em]) => more + (text.match(chars)?.length ?? 0) * em, 0) * fontSize

/**
 * 在表格格子里时，判断一段文字一定放得下：放得下就不挂全文提示。一屏几百格，每格一个提示气泡是一帧里一大截（120fps 门槛）；
 * 提示只给会被截断的字（component-standard §6）。估宽只多不少（宽字形、大写、数字和表情按宽算，宁可多挂提示，不漏挂），字里有换行的按行数算。
 * `reserved` 是同一格里文字之外占的宽：标签的内边距、色点，同格的复制钮、图标与间距，由调用方给。
 * 不在表格格子里一律返回 false（照旧挂提示）。要在组件创建时调用
 */
export function useCellFit(): (text: string, fontSize: number, lines?: number, reserved?: number) => boolean {
  const room = CellRoom()
  return (text, fontSize, lines = 1, reserved = 0) => {
    const width = room?.()
    return width !== undefined && fitsLines(text, width - reserved, lines, (part) => safeTextWidth(part, fontSize))
  }
}
