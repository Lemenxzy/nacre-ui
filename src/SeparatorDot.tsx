import { Image, Text, View, token } from 'nsh'
import type { JSX } from 'nsh'
import tailwind from '../tailwind.json'
import { joinText, type TextPart } from '../text'
import { SHAPES } from './icons.generated'
import type { ColorToken } from './Icon'
import { TEXT_SIZE } from './textSize'

const FONT_SIZE: Record<string, number[]> = tailwind.fontSize
const SPACING_UNIT = 4
const CAP_LIFT = (0.705 - 0.53) / 2

/** 字阶名（`TEXT_SIZE` 的键），按端取桌面或手机字号 */
export type TextSizeName = keyof typeof TEXT_SIZE

/** 圆点直径跟字号成比例：13 号字 3pt，取整，最小 3（12–14 → 3，16–17 → 4，20 → 5） */
export function separatorDotDiameter(fontSize: number): number {
  return Math.max(3, Math.round((fontSize * 3) / 13))
}

const fontSizeOfClass = (cls: string): number | undefined => {
  const key = /^text-(.+)$/.exec(cls)?.[1]
  return key !== undefined && FONT_SIZE[key] ? FONT_SIZE[key][0] : undefined
}

/** 类名里第一个字阶类（`text-small`、`text-m-body`）的字号；没有时按正文 */
export function fontSizeOfClasses(classes: string | undefined): number {
  for (const cls of (classes ?? '').split(/\s+/)) {
    const size = fontSizeOfClass(cls)
    if (size !== undefined) return size
  }
  return fontSizeOfClass(TEXT_SIZE.body)!
}

// 圆点前不断行、后面可以断行：折行时圆点留在上一行末尾，不落到行首
const NO_BREAK = '⁠'
const BREAK = '​'

export type SeparatorDotProps = {
  /**
   * 所在文字的字阶，决定直径
   * @default 'body'
   */
  size?: TextSizeName
  /** 直接给所在文字的字号（SeparatedText 从类名推出来的就走这里）；给了就不看 size */
  fontSize?: number
  /**
   * 颜色：语义 token，或 `'inherit'` 跟随所在文字的颜色（圆点要和文字同样醒目时）
   * @default 'text-tertiary'
   */
  color?: ColorToken | 'inherit'
  /**
   * 左右留白：`both` 两侧各 4；`end` 只留右侧，左侧由所在行的 gap 给（接在另一个元素后面的第一个圆点）
   * @default 'both'
   */
  inset?: 'both' | 'end'
  /**
   * 不在 `<Text>` 里、直接放在 flex 行里时给：这一行 `gap-N` 的 N（没有 gap 给 0）。
   * 圆点自带同字阶的 Text 外壳，并抵掉两侧的 gap，左右留白仍是各 4，不随行的 gap 变
   */
  rowGap?: number
  testID?: string
}

/**
 * 分隔圆点：几段文字之间的实心小圆，代替中点字符（U+00B7）。放在 `<Text>` 里是行内元素，中心落在数字、汉字的中线；
 * 装饰，不进读屏树。多数时候用 SeparatedText，不直接摆它
 */
export function SeparatorDot(props: SeparatorDotProps) {
  const fontSize = () => props.fontSize ?? fontSizeOfClass(TEXT_SIZE[props.size ?? 'body'])!
  const diameter = () => separatorDotDiameter(fontSize())
  // middle 对的是小写字母中线；数字、汉字、大写的视觉中线高出 (大写高 − 小写高) / 2，底部垫两倍把圆心抬上去
  const lift = () => Math.round(fontSize() * CAP_LIFT * 2) / 2
  if (props.rowGap !== undefined) {
    return (
      <Text accessible={false} class={`shrink-0 ${TEXT_SIZE[props.size ?? 'body']}`} style={{ marginHorizontal: -(props.rowGap ?? 0) * SPACING_UNIT }}>
        <SeparatorDot size={props.size} fontSize={props.fontSize} color={props.color} inset={props.inset} testID={props.testID} />
      </Text>
    )
  }
  return (
    <View testID={props.testID} accessible={false} class={props.inset === 'end' ? 'pr-1' : 'px-1'} style={{ verticalAlign: 'middle', paddingBottom: lift() * 2 }}>
      <Image
        src={SHAPES.dot}
        accessible={false}
        style={{
          width: diameter(),
          height: diameter(),
          tintColor: props.color === 'inherit' ? 'currentColor' : token(props.color ?? 'text-tertiary'),
        }}
      />
    </View>
  )
}

/** 一段：文字，或行内元素（嵌套的 `<Text>` 片段、徽记）；空段跳过 */
export type SeparatedPart = TextPart | JSX.Element

/** 是不是纯文字的分段数组（PartedText 的数组形态）；元素、元素数组不算 */
export function isTextParts(value: unknown): value is readonly TextPart[] {
  return Array.isArray(value) && value.every((part) => part === null || part === undefined || part === false || typeof part === 'string' || typeof part === 'number')
}

// 管这行字在父级里占多大地方的类：带提示时外面包一层 View，这些类要给外层
const BOX_CLASS = /^-?(flex-(1|auto|none|initial)|shrink(-.+)?|grow(-.+)?|basis-.+|(min-|max-)?w-.+|self-.+|m[trblxy]?-.+)$/

function splitBoxClasses(classes: string | undefined): { box: string; text: string } {
  const all = (classes ?? '').split(/\s+/).filter(Boolean)
  return { box: all.filter((cls) => BOX_CLASS.test(cls)).join(' '), text: all.filter((cls) => !BOX_CLASS.test(cls)).join(' ') }
}

const isEmpty = (part: SeparatedPart) => part === null || part === undefined || part === false || part === ''
const isText = (part: SeparatedPart): part is string | number => typeof part === 'string' || typeof part === 'number'

export type SeparatedTextProps = {
  /** 各段，按顺序用圆点连起来；空串、null、undefined、false 跳过，不会留下相邻的两个圆点。传字符串就是只有一段（库组件收 PartedText 的属性直接交过来） */
  parts: string | readonly SeparatedPart[]
  /** 原来那个 Text 的类：字号、颜色、`truncate`、`flex-1 min-w-0` 等原样给；圆点大小按其中的字阶类推出 */
  class?: string
  classList?: Record<string, boolean | null | undefined>
  /** 第一段前面也画一个圆点：这行字接在另一个元素（徽记、可点的号码）后面时用，圆点左侧的留白由所在行的 gap 给 */
  leading?: boolean
  /** 字阶；不给时从 class 里的字阶类推出 */
  size?: TextSizeName
  /**
   * 圆点颜色，同 SeparatorDot 的 color
   * @default 'text-tertiary'
   */
  dotColor?: ColorToken | 'inherit'
  /** 悬停提示（截断时看全文），同 Text 的 tooltip */
  tooltip?: JSX.Element
  /** 读屏名；不给时各段都是文字就用 joinText 连起来（「a，b」），有元素段时由调用方给 */
  accessibilityLabel?: string
  /** 读屏角色：标题位置（栏头、抽屉标题）给 `header` */
  role?: 'header'
  /** 读屏标题层级，配 role="header" */
  accessibilityLevel?: number
  /** 圆点是 `<testID>-dot-<i>`（第 i 段前的那个，从 1 起；leading 的是 `-dot-lead`） */
  testID?: string
}

/**
 * 用分隔圆点连接的一行字（代替拿中点字符拼的 join 与模板字符串）：整段是一个 Text，圆点是行内元素，
 * 能直接放在原来那个 Text 的位置，基线、截断、折行都按一段文字走。截断时从末尾截；折行时圆点留在上一行末尾
 */
export function SeparatedText(props: SeparatedTextProps) {
  const visible = () => (typeof props.parts === 'string' ? [props.parts] : props.parts).filter((part) => !isEmpty(part))
  const fontSize = () => (props.size ? fontSizeOfClass(TEXT_SIZE[props.size])! : fontSizeOfClasses(props.class))
  const label = () => props.accessibilityLabel ?? (visible().every(isText) ? joinText(visible() as (string | number)[]) : undefined)
  const dot = (inset: 'both' | 'end', at: string) => (
    <SeparatorDot fontSize={fontSize()} color={props.dotColor} inset={inset} testID={props.testID ? `${props.testID}-dot-${at}` : undefined} />
  )
  // 提示不能挂在这个 Text 上：带提示的 Text 里有动态插入的行内 View 时，引擎会崩（FINDINGS 431）
  const hinted = 'tooltip' in props
  const line = (classes: () => string | undefined) => (
    <Text
      testID={props.testID}
      class={classes()}
      classList={props.classList}
      accessibilityLabel={label()}
      role={props.role}
      accessibilityLevel={props.accessibilityLevel}
    >
      <If when={props.leading && visible().length > 0}>
        <>
          {dot('end', 'lead')}
          {NO_BREAK}
        </>
      </If>
      <Each of={visible()} key="index">
        {(part, i) => (
          <>
            <If when={i() > 0}>
              <>
                {NO_BREAK}
                {dot('both', String(i()))}
                {BREAK}
              </>
            </If>
            {/* 文字单独放一个 Text：外层 Text 里直接放的字一变，NSH 把整行连圆点拆了重建 */}
            <If when={isText(part())} else={part() as JSX.Element}><Text>{String(part())}</Text></If>
          </>
        )}
      </Each>
    </Text>
  )
  if (!hinted) return line(() => props.class)
  return (
    <View class={splitBoxClasses(props.class).box} tooltip={props.tooltip}>
      {line(() => splitBoxClasses(props.class).text)}
    </View>
  )
}

/** 某段文字放进 SeparatedText 后，测试里 `app.texts()` 与 `text:` 选择器读到的整串（圆点读作对象占位符，两侧带不可见的断行控制符） */
export function separatedTextContent(parts: readonly TextPart[], leading = false): string {
  const kept = parts.filter((part): part is string | number => part !== null && part !== undefined && part !== false && part !== '').map(String)
  return (leading && kept.length > 0 ? '￼' + NO_BREAK : '') + kept.join(NO_BREAK + '￼' + BREAK)
}
