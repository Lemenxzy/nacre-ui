import { signal, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { liveHint } from './textHint'
import { TOUCH } from './textSize'

/** 空白、行内元素的占位符和断行控制符不算文字：折行会吃掉行尾空格，分隔圆点在排版结果里是占位符 */
const bare = (text: string) => text.replace(/[\s\u200b-\u200d\u2060\ufeff\ufffc]/g, '')
/** 排版结果里的几行字，是不是把整句都画出来了 */
export const drawnWhole = (lines: readonly { text: string }[], text: string) => bare(lines.map((line) => line.text).join('')) === bare(text)

/**
 * 放不下、出了省略号的文字，悬停能看全文（组件标准 6.6）。`onTextLayout` 给那段 `Text`，`tip()` 给它或整颗控件的 `tooltip`。
 * 按实际排出来的文字判断，不按估宽；没截断时不弹一条和自己一样的提示。文字变了提示只换字，不重建。手机没有悬停，不监听。
 * 只在排版结果回来时判断：文字刚变、新排版还没到的那一下沿用上次的结论，拿新字比旧排版会误判成截断，计时这类每秒变的就每秒建、拆一次提示。
 * 子项会多到 32 个的（逐段高亮、逐段拼的一行），`tip()` 挂在外面只有一个子项的那层上：引擎给子项这么多的元素挂提示会崩（FINDINGS 431）。
 * 无头排版不截断（FINDINGS 153），要在真窗口里验。
 */
export function fullText(text: () => string | undefined) {
  const truncated = signal(false)
  const judge = (e: { lines: { text: string }[] }) => {
    // 内容不是纯文字时没有全文可说
    const whole = untracked(text)
    truncated.set(!!whole && !drawnWhole(e.lines, whole))
  }
  return {
    onTextLayout: TOUCH ? undefined : judge,
    truncated: () => truncated(),
    /** `shown`：提示里的写法和屏幕上不一样时给，比如分隔圆点要写成标点 */
    tip: (shown: () => string | undefined = text): JSX.Element | undefined => (truncated() ? liveHint(() => shown() ?? '') : undefined),
  }
}

/** 按钮里的内容是不是一段纯文字；是就取出来，给上面的判断用 */
export function plainText(content: unknown): string | undefined {
  if (typeof content === 'string') return content
  if (typeof content === 'number') return String(content)
  if (Array.isArray(content) && content.length > 0 && content.every((part) => typeof part === 'string' || typeof part === 'number')) return content.join('')
  return undefined
}
