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

Inside a Text the dot is inline and centered on the midline of digits and CJK characters; its diameter comes from the type-scale class in class, or from textSize.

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
        <SeparatedText testID="demo-separated-wrap" class={`${TEXT_SIZE.small} text-foreground tabular-nums`} parts={[...parts, 'Tier 2 support']} />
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
        <SeparatorDot textSize="small" color="inherit" />
        128 in total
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
    <View class="w-96 max-w-full rounded-xl border border-border">
      <PaneHeader
        testID="demo-separated-header"
        size="panel"
        divider={false}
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
| `parts` * | `string \| readonly SeparatedPart[]` | — | The parts, joined in order with dots. Empty strings, null, undefined and false are skipped, leaving no two dots next to each other. A string means a single part (library components pass their PartedText props straight through). |
| `class` | `string` | — | The classes of the Text it replaces: pass font size, color, `truncate`, `flex-1 min-w-0` and so on as they are. The dot size is inferred from the type step class among them. |
| `classList` | `Record<string, boolean \| null \| undefined>` | — | Classes added conditionally, same as classList on Text: keys are class names, added when the value is truthy. |
| `leading` | `boolean` | — | Draw a dot before the first part too: for a line that follows another element (a badge, a pressable number). The space to the left of the dot comes from the containing row’s gap. |
| `textSize` | `TextSizeName` | — | Type step, which decides the dot size. Without it the step is inferred from the type step class in class. |
| `size` | `TextSizeName` | — | Deprecated. Use `textSize`. |
| `dotColor` | `ColorToken \| 'inherit'` | `'text-tertiary'` | Dot color, same as color on SeparatorDot. |
| `tooltip` | `JSX.Element` | — | Hover tooltip, same as tooltip on Text. Without it, when every part is text and does not fit, hovering shows the full text. |
| `onTruncate` | `(truncated: boolean) => void` | — | Reports true when the text does not fit and shows an ellipsis. Use it when the text’s own layer takes no pointer events and the tooltip has to go on an outer control. |
| `accessibilityLabel` | `string` | — | Accessible name. Without it, when every part is text they are joined with joinText (“a, b”); with element parts the caller provides it. |
| `role` | `'header'` | — | Screen reader role: pass `header` in a title position (column header, drawer title). |
| `accessibilityLevel` | `number` | — | Screen reader heading level, used with `role="header"`. |
| `testID` | `string` | — | Dots are `<testID>-dot-<i>` (the one before part i, counting from 1; the leading one is `-dot-lead`). |

\* required

### SeparatorDot

| Prop | Type | Default | Description |
|---|---|---|---|
| `textSize` | `TextSizeName` | `'body'` | Type step of the surrounding text, which decides the diameter. |
| `size` | `TextSizeName` | `'body'` | Deprecated. Use `textSize`. |
| `fontSize` | `number` | — | The font size of the surrounding text given directly (what SeparatedText infers from class names comes through here). When given, textSize is ignored. |
| `color` | `ColorToken \| 'inherit'` | `'text-tertiary'` | Color: a semantic token, or `'inherit'` to follow the surrounding text color (when the dot should be as prominent as the text). |
| `inset` | `'both' \| 'end'` | `'both'` | Space on the left and right: `both` is 4 on each side; `end` keeps only the right side, with the left coming from the containing row’s gap (the first dot after another element). |
| `rowGap` | `number` | `0` | Pass it when the dot is not inside `<Text>` but placed directly in a flex row: the N of the row’s `gap-N` (0 without a gap). The dot brings its own Text wrapper at the same type step and cancels the gap on both sides, so the space stays 4 on each side whatever the row’s gap. |
| `class` | `string` | — | Layout classes, set on the outermost layer. |
| `testID` | `string` | — | Test identifier, set on the dot. |

\* required

## Related

- Divider (divider)
- PaneHeader (pane-header)
- RecordDisclosure (record-disclosure)
