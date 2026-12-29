import { Text, View, computed, signal, untracked } from 'nsh'
import { textTooltip } from './HelpTip'
import { oneLine, splitLetters } from './letters'
import { TOUCH } from './textSize'

/** 最多试这么多种截法。占位字是一句短提示，再长就该写成说明 */
const MOST = 120

type FitPlaceholderOptions = {
  text: () => string | undefined
  /** 和输入框同一个字号：差一号就会算错，放不下也不出省略号 */
  textClass: () => string
  /** 占位正看得见：没有字，也没在输入 */
  visible: () => boolean
  /** 输入框的标识：量宽的那行字是 `<标识>-placeholder-size` */
  testID: () => string | undefined
}

/**
 * 桌面输入框的占位字：一行放不下时出省略号，悬停看全文（组件标准 6.6）。
 * 原生占位放不下时只会硬裁，多行的还会把装不下的折到看不见的第二行，所以换成截好的字给它。
 * 截在哪不估：每一种截法（前一个字加「…」、前两个字加「…」……）藏着各排一行，量出真宽，挑放得下的最长一种。
 * 写进输入框的就是量过的那一句，数字、字距、标点挤压都已经算在里面；宽度变了从量好的里面重挑，不用再排。
 * 无头的排版不分行（FINDINGS 153），省略号只在真窗口里有，提示两边都有。
 * 输入框外面包一层和它同宽的，`onLayout`、`tooltip` 给那一层，再写 `accessible={false}`（不然读屏把提示当成一组的名字，多念一遍）；
 * `layers()` 放在里面、排在输入框后面。提示挂在外层、不在输入框上面另盖一层：盖住了右键就到不了输入框，粘贴的菜单出不来
 */
export function fitPlaceholder(options: FitPlaceholderOptions) {
  const room = signal(0)
  const natural = signal(0)
  /** 占位只有一行。漏了哪种换行，量出来的行数就对不上，省略号不出来 */
  const full = computed(() => oneLine(options.text() ?? ''))
  const cuts = computed(() => {
    const letters = splitLetters(full()).slice(0, MOST)
    return letters.map((_, count) => `${letters.slice(0, count).join('').trimEnd()}…`)
  })
  /** 各种截法，一种一行 */
  const lines = computed(() => cuts().join('\n'))
  /** 量好的宽，和量的是哪些截法。照截法认，不照整句认：只换了最后一个字的，截法一样，不会再排一遍 */
  const measured = signal<{ of: string; widths: readonly number[] }>({ of: '', widths: [] })
  const fits = () => TOUCH || full() === '' || room() <= 0 || natural() <= room()
  const shown = computed(() => {
    const { of, widths } = measured()
    // 换了一句还没量好的那一下，先照全文写
    if (fits() || of !== lines()) return full()
    // 窄到连「…」都放不下就空着
    return cuts()[widths.findLastIndex((width) => width <= room())] ?? ''
  })
  return {
    shown,
    onLayout: (e: { bounds: { size: { width: number } } }) => room.set(e.bounds.size.width),
    tooltip: () => (options.visible() && !fits() ? textTooltip(full()) : undefined),
    layers: () => (
      <If when={!TOUCH && full() !== ''}>
        {/* 量字用的：里层给足宽，文字才不被输入框的宽度压住；外层裁成零大小，不撑大外面的滚动范围。藏起来的不画、不接点击，测试里也不算屏上的字 */}
        <View class="absolute left-0 top-0 w-0 h-0 overflow-hidden" style={{ visibility: 'hidden' }} accessibilityElementsHidden>
          <View class="items-start" style={{ width: 4000 }}>
            <Text testID={options.testID() ? `${options.testID()}-placeholder-size` : undefined} onTextLayout={(e) => natural.set(e.lines[0]?.bounds.size.width ?? 0)} class={`shrink-0 ${options.textClass()}`} style={{ numberOfLines: 1 }}>{full()}</Text>
            <If when={!fits()}>
              <Text
                class={`shrink-0 ${options.textClass()}`}
                onTextLayout={(e) => {
                  // 最后一行对得上才算数：上一句晚到的、无头里并成一行的都不收
                  const all = untracked(cuts)
                  if (e.lines.length === all.length && e.lines.at(-1)?.text === all.at(-1)) measured.set({ of: untracked(lines), widths: e.lines.map((line) => line.bounds.size.width) })
                }}
              >
                {lines()}
              </Text>
            </If>
          </View>
        </View>
      </If>
    ),
  }
}
