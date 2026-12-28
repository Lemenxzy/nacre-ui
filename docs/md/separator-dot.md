# 分隔圆点 SeparatedText

> 把几段文字（人、时间、状态）连成一行，段与段之间画一个实心小圆点。圆点是组件库绘制的矢量图形，不用中点字符：字符的高低、粗细、两侧留白随字体和语言变，圆点在每种语言里都一样。

状态：experimental，组件：SeparatedText、SeparatorDot

## 引入

```tsx
import { SeparatedText, SeparatorDot } from 'nacre-ui'
```

## 用法

parts 传各段，空串、null、undefined、false 自动跳过。class 照抄原来那个 Text 的类（字号、颜色、截断），整段仍是一个 Text：放在原来的位置，基线、截断都不变。圆点用装饰色 text-tertiary，直径按字号推出（12–14 号字 3pt，16 号 4pt，20 号 5pt），两侧各留 4。

```tsx
import { View } from 'nsh'
import { SeparatedText, TEXT_SIZE } from 'nacre-ui'

export function SeparatedTextUsage() {
  const agent = '林嘉怡'
  const status = '已处理'
  return (
    <View class="gap-2">
      <SeparatedText testID="demo-separated-usage" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={[agent, '11-24 14:05', status]} />
      {/* 空段（没有客服时）自动跳过，不会留下两个相邻的圆点 */}
      <SeparatedText testID="demo-separated-skip" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={['', '11-24 14:05', status]} />
    </View>
  )
}
```

## 示例

### 跟随字号

圆点放在 Text 里是行内元素，中心落在数字、汉字的中线；直径从 class 里的字阶类推出，也可以用 textSize 指定。

```tsx
import { View } from 'nsh'
import { SeparatedText, TEXT_SIZE } from 'nacre-ui'

export function SeparatedTextSizes() {
  const parts = ['会话详情', '#9002', '陈智源']
  return (
    <View testID="demo-separated-sizes" class="gap-3">
      <SeparatedText testID="demo-separated-12" class={`${TEXT_SIZE.small} text-foreground`} parts={parts} />
      <SeparatedText testID="demo-separated-13" class={`${TEXT_SIZE.body} text-foreground`} parts={parts} />
      <SeparatedText testID="demo-separated-16" class={`${TEXT_SIZE.title} font-medium text-foreground`} parts={parts} />
    </View>
  )
}
```

### 截断与折行

truncate 时整串从末尾截断，和原来一个 Text 一样；截断的是用户数据时用 tooltip 给全文（纯文字处用 joinText 连）。会折行时圆点留在上一行末尾，不落到下一行行首。

```tsx
import { View } from 'nsh'
import { SeparatedText, TEXT_SIZE, joinText, textTooltip } from 'nacre-ui'

export function SeparatedTextTruncate() {
  const parts = ['陈智源', '2026-12-16 10:23:45', '港股开户']
  return (
    <View class="w-56 max-w-full gap-2">
      <SeparatedText
        testID="demo-separated-truncate"
        class={`truncate ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}
        tooltip={textTooltip(joinText(parts))}
        parts={parts}
      />
      <View class="w-40">
        <SeparatedText testID="demo-separated-wrap" class={`${TEXT_SIZE.small} text-foreground tabular-nums`} parts={[...parts, '二线支持']} />
      </View>
    </View>
  )
}
```

### 接在元素后面

leading 在第一段前也画一个圆点，用于这行字接在徽记、可点的号码后面；圆点左侧不留白，由所在行的 gap 给（gap-1 时两侧都是 4）。

```tsx
import { Text, View } from 'nsh'
import { Pill, SeparatedText, TEXT_SIZE } from 'nacre-ui'

export function SeparatedTextLeading() {
  return (
    <View class="flex-row items-center gap-1 min-w-0">
      <Pill label="呼入" />
      <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>+852 9123 4567</Text>
      <SeparatedText testID="demo-separated-leading" leading class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={['香港', 'UID 10086']} />
    </View>
  )
}
```

### 段里放元素

段可以是嵌套的 Text 片段（换颜色）或行内元素，这时读屏名由调用方给。直接在自己的 Text 里放 SeparatorDot 也行，color="inherit" 让圆点跟随文字颜色。

```tsx
import { Text, View } from 'nsh'
import { SeparatedText, SeparatorDot, TEXT_SIZE, joinText } from 'nacre-ui'

export function SeparatedTextParts() {
  const group = '港股'
  const item = '融资交易'
  return (
    <View class="gap-2">
      <SeparatedText
        testID="demo-separated-spans"
        class={`${TEXT_SIZE.body} text-foreground`}
        accessibilityLabel={joinText([group, item])}
        parts={[<Text class="text-muted-foreground">{group}</Text>, item]}
      />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>
        已选 3 项
        <SeparatorDot textSize="small" color="inherit" />
        共 128 项
      </Text>
    </View>
  )
}
```

### 组件属性收分段

PaneHeader、DrawerHeader 的 title / detail，PageIntro 的 detail，MediaViewer 的 subtitle，SidebarAccount 的 status，GrowMenuFooter 的 subtitle，RecordDisclosure 的 meta，TouchGroup 的 title 收字符串或分段数组（PartedText），数组按分隔圆点画。

```tsx
import { View } from 'nsh'
import { PaneHeader } from 'nacre-ui'

export function SeparatedTextProps() {
  return (
    <View class="w-96 max-w-full rounded-xl border border-border">
      <PaneHeader
        testID="demo-separated-header"
        size="panel"
        divider={false}
        title={['会话详情', '#9002', '陈智源']}
        detail={['网页', '已结束']}
      />
    </View>
  )
}
```

## 无障碍

- 圆点是装饰，不进读屏树。
- 各段都是文字时，读屏名是各段用当前语言的逗号类标点连起来（中文「，」、英文「, 」、日文「、」）；段里有元素时传 accessibilityLabel。
- 画不了圆点的地方（系统通知、原生菜单、窗口标题、悬停提示、读屏名、复制与导出的文字）用 joinText 连，不写中点字符。

## 该用 / 不该用

**该用**

- 元信息行、标题后的补充信息用 SeparatedText
- 组件属性收 PartedText 时直接传数组
- 纯文字场景用 joinText
- 测试里按文字断言用 nacre-ui/testing 的 separatedTextContent 拼整串

**不该用**

- 用中点字符（U+00B7）或其他点状字符拼分隔
- 在 flex 行里把 SeparatorDot 直接当子项摆、自己包 Text 或写负边距；放进 Text 里，确实要横排时给 rowGap
- 为了分隔把一句话拆成多个并排的 Text（截断与基线会各管各的）

## API

### SeparatedText

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `parts` * | `string \| readonly SeparatedPart[]` | — | 各段，按顺序用圆点连起来；空串、null、undefined、false 跳过，不会留下相邻的两个圆点。传字符串就是只有一段（库组件收 PartedText 的属性直接交过来） |
| `class` | `string` | — | 原来那个 Text 的类：字号、颜色、`truncate`、`flex-1 min-w-0` 等原样给；圆点大小按其中的字阶类推出 |
| `classList` | `Record<string, boolean \| null \| undefined>` | — | 按条件加的类，同 Text 的 classList：键是类名，值为真时加上 |
| `leading` | `boolean` | — | 第一段前面也画一个圆点：这行字接在另一个元素（徽记、可点的号码）后面时用，圆点左侧的留白由所在行的 gap 给 |
| `textSize` | `TextSizeName` | — | 字阶，决定圆点大小；不给时从 class 里的字阶类推出 |
| `size` | `TextSizeName` | — | 已弃用，用 `textSize` |
| `dotColor` | `ColorToken \| 'inherit'` | `'text-tertiary'` | 圆点颜色，同 SeparatorDot 的 color |
| `tooltip` | `JSX.Element` | — | 悬停提示，同 Text 的 tooltip。不给时，各段都是文字又放不下的，悬停显示全文 |
| `onTruncate` | `(truncated: boolean) => void` | — | 放不下、出了省略号时报 true。文字所在的那层不接指针、提示要挂在外层控件上时用 |
| `accessibilityLabel` | `string` | — | 读屏名；不给时各段都是文字就用 joinText 连起来（「a，b」），有元素段时由调用方给 |
| `role` | `'header'` | — | 读屏角色：标题位置（栏头、抽屉标题）给 `header` |
| `accessibilityLevel` | `number` | — | 读屏标题层级，配 role="header" |
| `testID` | `string` | — | 圆点是 `<testID>-dot-<i>`（第 i 段前的那个，从 1 起；leading 的是 `-dot-lead`） |

\* 必填

### SeparatorDot

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `textSize` | `TextSizeName` | `'body'` | 所在文字的字阶，决定直径 |
| `size` | `TextSizeName` | `'body'` | 已弃用，用 `textSize`：别处的 size 是控件尺寸，这里收的是字阶名 |
| `fontSize` | `number` | — | 直接给所在文字的字号（SeparatedText 从类名推出来的就走这里）；给了就不看 textSize |
| `color` | `ColorToken \| 'inherit'` | `'text-tertiary'` | 颜色：语义 token，或 `'inherit'` 跟随所在文字的颜色（圆点要和文字同样醒目时） |
| `inset` | `'both' \| 'end'` | `'both'` | 左右留白：`both` 两侧各 4；`end` 只留右侧，左侧由所在行的 gap 给（接在另一个元素后面的第一个圆点） |
| `rowGap` | `number` | `0` | 不在 `<Text>` 里、直接放在 flex 行里时给：这一行 `gap-N` 的 N（没有 gap 给 0）。 圆点自带同字阶的 Text 外壳，并抵掉两侧的 gap，左右留白仍是各 4，不随行的 gap 变 |
| `class` | `string` | — | 布局类，挂在最外层 |
| `testID` | `string` | — | 测试用的标识，挂在圆点上 |

\* 必填

## 相关

- 分隔线 Divider（divider）
- 栏头 PaneHeader（pane-header）
- 记录条 RecordDisclosure（record-disclosure）
