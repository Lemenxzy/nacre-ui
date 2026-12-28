import { Text, View, signal } from 'nsh'
import { estimateTextWidth, textTooltip } from './HelpTip'
import { TOUCH } from './textSize'

/** 占位字只宽出这么多时照原样写：最后一个字右边自带约 1 的空，裁不到笔画 */
const OVERHANG = 1

/**
 * 原生占位放不下时只会硬裁、不出省略号：拿整句量出的真实宽 `natural`，按估宽的比例截到「…」。
 * 真实宽 = 估宽 × natural ÷ total；两边同乘 total 比较，不做除法。每个字的宽是估的，留 4，省略号才不会被裁
 */
function ellipsize(full: string, room: number, natural: number): string {
  // 占位换成空的时候，量到的还是上一句的宽
  if (full === '' || room <= 0 || natural <= room + OVERHANG) return full
  const total = estimateTextWidth(full)
  const budget = (room - 4) * total - estimateTextWidth('…') * natural
  let width = 0
  let cut = ''
  for (const ch of full) {
    width += estimateTextWidth(ch)
    if (width * natural > budget) break
    cut += ch
  }
  return `${cut.trimEnd()}…`
}

type FitPlaceholderOptions = {
  text: () => string | undefined
  /** 和输入框同一个字号：差一号就会少算 8%，放不下也不出省略号 */
  textClass: () => string
  /** 占位正看得见：没有字，也没在输入 */
  visible: () => boolean
  /** 输入框的标识：悬停看全文的那一层是 `<标识>-placeholder-tip`，量宽的那行字是 `<标识>-placeholder-size` */
  testID: () => string | undefined
  /** 点在那一层上：把焦点交给输入框。禁用时返回 undefined */
  onPress: () => (() => void) | undefined
}

/**
 * 桌面单行输入框的占位字：放不下时出省略号，悬停看全文（组件标准 6.6）。
 * 输入框外面包一层和它同宽的，`onLayout` 给那一层，`layers()` 放在里面、排在输入框后面
 */
export function fitPlaceholder(options: FitPlaceholderOptions) {
  const room = signal(0)
  const natural = signal(0)
  const full = () => options.text() ?? ''
  const id = (part: string) => (options.testID() ? `${options.testID()}-placeholder-${part}` : undefined)
  const shown = () => (TOUCH ? full() : ellipsize(full(), room(), natural()))
  return {
    shown,
    onLayout: (e: { bounds: { size: { width: number } } }) => room.set(e.bounds.size.width),
    layers: () => (
      <>
        <If when={!TOUCH && full() !== ''}>
          {/* 量整句占位的真实宽：外层给足宽，文字才不被输入框的宽度压住。藏起来的不画、不接点击，测试里也不算屏上的字 */}
          <View class="absolute left-0 top-0 flex-row" style={{ width: 4000, visibility: 'hidden' }} accessibilityElementsHidden>
            <Text testID={id('size')} onLayout={(e) => natural.set(e.bounds.size.width)} class={`shrink-0 ${options.textClass()}`} style={{ numberOfLines: 1 }}>{full()}</Text>
          </View>
        </If>
        <If when={options.visible() && shown() !== full()}>
          <View // ui-detail-allow pressable-pointer: 盖在输入框上接悬停（原生输入框不把悬停交给提示），点下去只是把焦点还给输入框；输入区是 I 形
            testID={id('tip')}
            class="absolute inset-0 cursor-text"
            focusable={false}
            accessibilityElementsHidden
            tooltip={textTooltip(full())}
            onPress={options.onPress()}
          />
        </If>
      </>
    ),
  }
}
