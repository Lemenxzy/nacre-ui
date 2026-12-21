# Separator dot SeparatedText

> Joins a few pieces of text (person, time, status) into one line with a small filled dot between them. The dot is a vector shape drawn by the library rather than a middle-dot character, whose height, weight and spacing change with the font and the language.

Status: experimental, Components: SeparatedText, SeparatorDot

## Import

```tsx
import { SeparatedText, SeparatorDot } from 'nacre-ui'
```

## Usage

Pass the pieces as parts; empty strings, null, undefined and false are skipped. Copy the class of the Text it replaces (size, color, truncation): it is still one Text, so its baseline and truncation stay the same. The dot uses the decorative text-tertiary color, its diameter follows the font size (3pt for 12–14, 4pt for 16, 5pt for 20), with 4 on each side.

```tsx
import { View } from 'nsh'
import { SeparatedText, TEXT_SIZE } from 'nacre-ui'

export function SeparatedTextUsage() {
  const agent = 'Lin Jiayi'
  const status = 'Handled'
  return (
    <View class="gap-2">
      <SeparatedText testID="demo-separated-usage" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={[agent, '11-24 14:05', status]} />
      {/* 空段（没有客服时）自动跳过，不会留下两个相邻的圆点 */}
      <SeparatedText testID="demo-separated-skip" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={['', '11-24 14:05', status]} />
    </View>
  )
}
```

## Examples

### Follows the font size

Inside a Text the dot is inline and centered on the midline of digits and CJK characters; its diameter comes from the type-scale class in class, or from size.

```tsx
import { View } from 'nsh'
import { SeparatedText, TEXT_SIZE } from 'nacre-ui'

export function SeparatedTextSizes() {
  const parts = ['Chat details', '#9002', 'Chen Zhiyuan']
  return (
    <View testID="demo-separated-sizes" class="gap-3">
      <SeparatedText testID="demo-separated-12" class={`${TEXT_SIZE.small} text-foreground`} parts={parts} />
      <SeparatedText testID="demo-separated-13" class={`${TEXT_SIZE.body} text-foreground`} parts={parts} />
      <SeparatedText testID="demo-separated-16" class={`${TEXT_SIZE.title} font-medium text-foreground`} parts={parts} />
    </View>
  )
}
```

### Truncation and wrapping

With truncate the whole line is cut at the end, as a single Text would be; when user data is cut, give the full text as a tooltip (joined with joinText). When it wraps, a dot stays at the end of the line and never starts the next one.

```tsx
import { View } from 'nsh'
import { SeparatedText, TEXT_SIZE, joinText, textTooltip } from 'nacre-ui'

export function SeparatedTextTruncate() {
  const parts = ['Chen Zhiyuan', '2026-12-16 10:23:45', 'HK account opening']
  return (
    <View class="w-56 max-w-full gap-2">
      <SeparatedText
        testID="demo-separated-truncate"
        class={`truncate ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}
        tooltip={textTooltip(joinText(parts))}
        parts={parts}
      />
      <View class="w-40">
        <SeparatedText testID="demo-separated-wrap" class={`${TEXT_SIZE.small} text-foreground`} parts={[...parts, 'Tier 2 support']} />
      </View>
    </View>
  )
}
```

### After another element

leading draws a dot before the first piece too, for text that follows a badge or a pressable number; the space left of it comes from the row’s gap (both sides are 4 with gap-1).

```tsx
import { Text, View } from 'nsh'
import { Pill, SeparatedText, TEXT_SIZE } from 'nacre-ui'

export function SeparatedTextLeading() {
  return (
    <View class="flex-row items-center gap-1 min-w-0">
      <Pill label="Inbound" />
      <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>+852 9123 4567</Text>
      <SeparatedText testID="demo-separated-leading" leading class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={['Hong Kong', 'UID 10086']} />
    </View>
  )
}
```

### Elements as pieces

A piece can be a nested Text span (another color) or an inline element; pass accessibilityLabel then. You can also put a SeparatorDot in your own Text; color="inherit" gives it the text color.

```tsx
import { Text, View } from 'nsh'
import { SeparatedText, SeparatorDot, TEXT_SIZE, joinText } from 'nacre-ui'

export function SeparatedTextParts() {
  const group = 'HK stocks'
  const item = 'Margin trading'
  return (
    <View class="gap-2">
      <SeparatedText
        testID="demo-separated-spans"
        class={`${TEXT_SIZE.body} text-foreground`}
        accessibilityLabel={joinText([group, item])}
        parts={[<Text class="text-muted-foreground">{group}</Text>, item]}
      />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>
        3 selected
        <SeparatorDot size="small" color="inherit" />
        Clear all
      </Text>
    </View>
  )
}
```

### Props that take pieces

PaneHeader and DrawerHeader title / detail, PageIntro detail, MediaViewer subtitle, SidebarAccount status, GrowMenuFooter subtitle, RecordDisclosure meta and TouchGroup title take a string or an array of pieces (PartedText), drawn with separator dots.

```tsx
import { View } from 'nsh'
import { PaneHeader } from 'nacre-ui'

export function SeparatedTextProps() {
  return (
    <View class="w-96 max-w-full rounded-lg border border-border">
      <PaneHeader
        testID="demo-separated-header"
        size="panel"
        title={['Chat details', '#9002', 'Chen Zhiyuan']}
        detail={['Web', 'Ended']}
      />
    </View>
  )
}
```

## Accessibility

- The dot is decorative and not in the screen reader tree.
- When every piece is text, the accessible name joins them with the locale’s list punctuation (Chinese “，”, English “, ”, Japanese “、”); pass accessibilityLabel when a piece is an element.
- Where a dot can’t be drawn (system notifications, native menus, window titles, tooltips, accessible names, copied or exported text), join with joinText instead of a middle-dot character.

## Do / Don’t

**Do**

- Use SeparatedText for metadata lines and the details after a title
- Pass an array to props that take PartedText
- Use joinText for plain text
- In tests, build the expected text with separatedTextContent from nacre-ui/testing

**Don’t**

- Join pieces with a middle-dot character (U+00B7) or another dot-like character
- Put a SeparatorDot straight into a flex row, wrap it in your own Text or offset it with negative margins; put it inside a Text, or pass rowGap when it has to sit in a row
- Split one line into side-by-side Texts just to separate it (truncation and baselines would each go their own way)

## API

### SeparatedText

| Prop | Type | Default | Description |
|---|---|---|---|
| `parts` * | `string \| readonly SeparatedPart[]` | — | 各段，按顺序用圆点连起来；空串、null、undefined、false 跳过，不会留下相邻的两个圆点。传字符串就是只有一段（库组件收 PartedText 的属性直接交过来） |
| `class` | `string` | — | 原来那个 Text 的类：字号、颜色、`truncate`、`flex-1 min-w-0` 等原样给；圆点大小按其中的字阶类推出 |
| `classList` | `Record<string, boolean \| null \| undefined>` | — |  |
| `leading` | `boolean` | — | 第一段前面也画一个圆点：这行字接在另一个元素（徽记、可点的号码）后面时用，圆点左侧的留白由所在行的 gap 给 |
| `size` | `TextSizeName` | — | 字阶；不给时从 class 里的字阶类推出 |
| `dotColor` | `ColorToken \| 'inherit'` | `'text-tertiary'` | 圆点颜色，同 SeparatorDot 的 color |
| `tooltip` | `JSX.Element` | — | 悬停提示（截断时看全文），同 Text 的 tooltip |
| `accessibilityLabel` | `string` | — | 读屏名；不给时各段都是文字就用 joinText 连起来（「a，b」），有元素段时由调用方给 |
| `role` | `'header'` | — | 读屏角色：标题位置（栏头、抽屉标题）给 `header` |
| `accessibilityLevel` | `number` | — | 读屏标题层级，配 role="header" |
| `testID` | `string` | — | 圆点是 `<testID>-dot-<i>`（第 i 段前的那个，从 1 起；leading 的是 `-dot-lead`） |

\* required

### SeparatorDot

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `TextSizeName` | `'body'` | 所在文字的字阶，决定直径 |
| `fontSize` | `number` | — | 直接给所在文字的字号（SeparatedText 从类名推出来的就走这里）；给了就不看 size |
| `color` | `ColorToken \| 'inherit'` | `'text-tertiary'` | 颜色：语义 token，或 `'inherit'` 跟随所在文字的颜色（圆点要和文字同样醒目时） |
| `inset` | `'both' \| 'end'` | `'both'` | 左右留白：`both` 两侧各 4；`end` 只留右侧，左侧由所在行的 gap 给（接在另一个元素后面的第一个圆点） |
| `rowGap` | `number` | `0` | 不在 `<Text>` 里、直接放在 flex 行里时给：这一行 `gap-N` 的 N（没有 gap 给 0）。 圆点自带同字阶的 Text 外壳，并抵掉两侧的 gap，左右留白仍是各 4，不随行的 gap 变 |
| `testID` | `string` | — |  |

\* required

## Related

- Divider (divider)
- PaneHeader (pane-header)
- RecordDisclosure (record-disclosure)
