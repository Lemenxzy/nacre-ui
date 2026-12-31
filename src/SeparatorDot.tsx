import { Image, OffscreenCanvas, Text, View, fontScale, platform, signal, token, untracked } from 'nsh'
import type { CanvasRenderingContext2D, JSX } from 'nsh'
import tailwind from '../tailwind.json'
import { joinText, type TextPart } from '../text'
import { SHAPES } from './icons.generated'
import type { ColorToken } from './Icon'
import { TEXT_SIZE, TOUCH } from './textSize'
import { fullText } from './fullText'

const FONT_SIZE: Record<string, number[]> = tailwind.fontSize
const SPACING_UNIT = 4
const CAP_LIFT = (0.705 - 0.53) / 2

/** 圆心从小写字母中线抬到数字、汉字中线，抬多高 */
const dotLift = (fontSize: number) => Math.round(fontSize * CAP_LIFT * 2) / 2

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
  textSize?: TextSizeName
  /** @deprecated 改用 `textSize`：别处的 size 是控件尺寸，这里收的是字阶名 */
  size?: TextSizeName
  /** 直接给所在文字的字号（SeparatedText 从类名推出来的就走这里）；给了就不看 textSize */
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
  /** 布局类，挂在最外层 */
  class?: string
  /** 测试用的标识，挂在圆点上 */
  testID?: string
}

/**
 * 分隔圆点：几段文字之间的实心小圆，代替中点字符（U+00B7）。放在 `<Text>` 里是行内元素，中心落在数字、汉字的中线；
 * 装饰，不进读屏树。多数时候用 SeparatedText，不直接摆它
 */
export function SeparatorDot(props: SeparatorDotProps) {
  const step = () => props.textSize ?? props.size ?? 'body'
  const fontSize = () => props.fontSize ?? fontSizeOfClass(TEXT_SIZE[step()])!
  if (props.rowGap !== undefined) {
    return (
      <Text accessible={false} class={`shrink-0 ${TEXT_SIZE[step()]} ${props.class ?? ''}`} style={{ marginHorizontal: -(props.rowGap ?? 0) * SPACING_UNIT }}>
        <SeparatorDot textSize={step()} fontSize={props.fontSize} color={props.color} inset={props.inset} testID={props.testID} />
      </Text>
    )
  }
  return <InlineDot {...props} fontSize={fontSize()} />
}

/** 圆点自己：两侧留白，底部垫高 */
function InlineDot(props: SeparatorDotProps & { fontSize: number }) {
  const diameter = () => separatorDotDiameter(props.fontSize)
  // middle 对的是小写字母中线；数字、汉字、大写的视觉中线高出 (大写高 − 小写高) / 2，底部垫两倍把圆心抬上去
  return (
    <View testID={props.testID} accessible={false} class={`${props.inset === 'end' ? 'pr-1' : 'px-1'} ${props.class ?? ''}`} style={{ verticalAlign: 'middle', paddingBottom: dotLift(props.fontSize) * 2 }}>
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

/** 撑出间隔的那格空格：字号 1 的空格自己宽 0.28，其余用字距补 */
const SPACE = 0.28

/**
 * 折了行以后，两段之间的圆点。它不占宽，画在后面那格空格上；空格正好撑出圆点连留白的宽，到了行末悬着、不占地方。
 * 所以圆点画不画都不影响怎么换行、这行字有多宽，只看画出来会不会超出 `box`（这行字的框宽）
 */
function HangingDot(props: { fontSize: number; color?: ColorToken | 'inherit'; box: number; testID?: string }) {
  const size = () => separatorDotDiameter(props.fontSize) + SPACING_UNIT * 2
  const x = signal(0)
  return (
    <>
      <View accessible={false} onLayout={(e) => x.set(e.bounds.origin.x)} style={{ width: 0, height: separatorDotDiameter(props.fontSize) + dotLift(props.fontSize) * 2, verticalAlign: 'middle' }}>
        <If when={x() + size() <= props.box + 0.5}>
          <InlineDot fontSize={props.fontSize} color={props.color} class="absolute left-0 top-0" testID={props.testID} />
        </If>
      </View>
      <Text style={{ fontSize: 1, letterSpacing: size() - SPACE }}> </Text>
    </>
  )
}

/** 一段：文字，或行内元素（嵌套的 `<Text>` 片段、徽记）；空段跳过 */
export type SeparatedPart = TextPart | JSX.Element

/** 是不是纯文字的分段数组（PartedText 的数组形态）；元素、元素数组不算 */
export function isTextParts(value: unknown): value is readonly TextPart[] {
  return Array.isArray(value) && value.every((part) => part === null || part === undefined || part === false || typeof part === 'string' || typeof part === 'number')
}

let webRuler: CanvasRenderingContext2D | undefined

/** 放得下的段整体移到下一行。网页若给超宽段加连接符，字会画到框外（FINDINGS 496）。 */
function wrapPart(part: string, width: number, fontSize: number): string {
  if (platform.os !== 'web' || !Number.isFinite(width)) return unbroken(part)
  const ruler = (webRuler ??= new OffscreenCanvas(1, 1).getContext('2d'))
  ruler.font = `${fontSize * fontScale()}px system-ui`
  const fits = (text: string) => ruler.measureText(text).width <= width
  if (fits(part)) return unbroken(part)
  // 优先在空格断开，能单独放下的日期、金额保留完整。单个词还超宽才用自然断点，长数字优先按千分位断。
  return part.replace(/\S+/g, (word) => {
    if (word !== part && fits(word)) return unbroken(word)
    return word.replace(/\d{1,3}(?:,\d{3})+(?:\.\d+)?/g, (value) => {
      const group = (digits: string) => fits(digits) ? [...digits].join(NO_BREAK) : digits
      return fits(value) ? group(value) : value.split(',').map(group).join(',' + BREAK)
    })
  })
}

function unbroken(part: string): string {
  let out = ''
  let last = ''
  for (const char of part.replace(/ /g, '\u00a0')) {
    if (last && !(/[A-Za-z0-9]/.test(last) && /[A-Za-z0-9]/.test(char))) out += NO_BREAK
    out += char
    last = char
  }
  return out
}

/** 放不下时出省略号的类 */
const CLIP_CLASS = /(?:^|\s)(?:truncate|line-clamp-\d)/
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
  /** 按条件加的类，同 Text 的 classList：键是类名，值为真时加上 */
  classList?: Record<string, boolean | null | undefined>
  /** 第一段前面也画一个圆点：这行字接在另一个元素（徽记、可点的号码）后面时用，圆点左侧的留白由所在行的 gap 给 */
  leading?: boolean
  /** 字阶，决定圆点大小；不给时从 class 里的字阶类推出 */
  textSize?: TextSizeName
  /** @deprecated 改用 `textSize` */
  size?: TextSizeName
  /**
   * 圆点颜色，同 SeparatorDot 的 color
   * @default 'text-tertiary'
   */
  dotColor?: ColorToken | 'inherit'
  /** 悬停提示，同 Text 的 tooltip。不给时，各段都是文字又放不下的，悬停显示全文 */
  tooltip?: JSX.Element
  /** 放不下、出了省略号时报 true。文字所在的那层不接指针、提示要挂在外层控件上时用 */
  onTruncate?: (truncated: boolean) => void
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
 * 能直接放在原来那个 Text 的位置，基线、截断、折行都按一段文字走。截断时从末尾截；折行时只在圆点后面换，
 * 圆点留在上一行末尾，行末放不下圆点的那一处不画（换行已经分开了），按内容宽排的，最宽那一行后面不画；一段比一行还宽时才从中间断
 */
export function SeparatedText(props: SeparatedTextProps) {
  const visible = () => (typeof props.parts === 'string' ? [props.parts] : props.parts).filter((part) => !isEmpty(part))
  const step = () => props.textSize ?? props.size
  const fontSize = () => {
    const name = step()
    return name ? fontSizeOfClass(TEXT_SIZE[name])! : fontSizeOfClasses(props.class)
  }
  const words = () => (visible().every(isText) ? joinText(visible() as (string | number)[]) : undefined)
  const label = () => props.accessibilityLabel ?? words()
  // 排版结果里没有「，」：判断按各段首尾相接，提示里按读屏名那样连
  const full = fullText(() => (visible().every(isText) ? visible().join('') : undefined))
  const clips = () => CLIP_CLASS.test(props.class ?? '') && words() !== undefined
  /** 真的折了行才换成折行的写法：绝大多数只有一行，保持原样 */
  const wrapped = signal(false)
  const box = signal(Infinity)
  const testID = (at: string) => (props.testID ? `${props.testID}-dot-${at}` : undefined)
  // 提示不能挂在这个 Text 上：带提示的 Text 里有动态插入的行内 View 时，引擎会崩（FINDINGS 431）。会出省略号的自己带全文提示，同样要外层
  const hinted = 'tooltip' in props || (!TOUCH && CLIP_CLASS.test(untracked(() => props.class) ?? ''))
  const line = (classes: () => string | undefined) => (
    <Text
      testID={props.testID}
      // 父级按内容宽排（items-start）时，长段的固有宽度会撑破框，圆点也会单独掉到下一行（FINDINGS 496）。
      class={wrapped() ? `max-w-full ${classes() ?? ''}` : classes()}
      classList={props.classList}
      onTextLayout={clips() ? full.onTextLayout && ((e) => {
        full.onTextLayout?.(e)
        props.onTruncate?.(untracked(full.truncated))
      }) : (e) => { if (e.lines.length > 1) wrapped.set(true) }}
      onLayout={clips() ? undefined : (e) => box.set(e.bounds.size.width)}
      accessibilityLabel={label()}
      role={props.role}
      accessibilityLevel={props.accessibilityLevel}
    >
      <If when={props.leading && visible().length > 0}>
        <>
          <InlineDot fontSize={fontSize()} color={props.dotColor} inset="end" testID={testID('lead')} />
          {NO_BREAK}
        </>
      </If>
      <Each of={visible()} key="index">
        {(part, i) => (
          <>
            <If when={i() > 0}>
              <>
                {NO_BREAK}
                <If when={wrapped()} else={<><InlineDot fontSize={fontSize()} color={props.dotColor} testID={testID(String(i()))} />{BREAK}</>}>
                  <HangingDot fontSize={fontSize()} color={props.dotColor} box={box()} testID={testID(String(i()))} />
                </If>
              </>
            </If>
            {/* 文字单独放一个 Text：外层 Text 里直接放的字一变，NSH 把整行连圆点拆了重建。 */}
            <If when={isText(part())} else={part() as JSX.Element}><Text>{wrapped() ? wrapPart(String(part()), box(), fontSize()) : String(part())}</Text></If>
          </>
        )}
      </Each>
    </Text>
  )
  if (!hinted) return line(() => props.class)
  return (
    // 会出省略号的 Text 自己能缩到 0，包一层以后要由外层说可以缩
    <View class={`${CLIP_CLASS.test(props.class ?? '') ? 'min-w-0 ' : ''}${splitBoxClasses(props.class).box}`} tooltip={props.tooltip ?? (clips() ? full.tip(words) : undefined)}>
      {line(() => splitBoxClasses(props.class).text)}
    </View>
  )
}

/** 某段文字放进 SeparatedText 后，测试里 `app.texts()` 与 `text:` 选择器读到的整串（圆点读作对象占位符，两侧带不可见的断行控制符） */
export function separatedTextContent(parts: readonly TextPart[], leading = false): string {
  const kept = parts.filter((part): part is string | number => part !== null && part !== undefined && part !== false && part !== '').map(String)
  return (leading && kept.length > 0 ? '￼' + NO_BREAK : '') + kept.join(NO_BREAK + '￼' + BREAK)
}
