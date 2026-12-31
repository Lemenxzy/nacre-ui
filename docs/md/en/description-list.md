# DescriptionList

> Read-only label / value rows: customer profile in the right panel, ticket details, call info, merge previews. Labels sit in a fixed-width gray column, values are 12pt and wrap, and can carry a copy button; empty values show a placeholder. Not a form field: use Field for editable values.

Status: experimental, Components: DescriptionList, DescriptionItem, CopyButton, RevealableValue, CopyText

## Import

```tsx
import { DescriptionList, DescriptionItem, CopyButton, RevealableValue, CopyText } from 'nacre-ui'
```

## Usage

Give plain-text values as value (an empty string shows emptyText, `EMPTY_VALUE` (a faint “--”) by default); copyValue makes the whole value pressable: the copy icon is always there, hovering tints the value and darkens the icon, and a check shows for 1.5 seconds after copying. Set the label width and spacing once on DescriptionList.

```tsx
import { View } from 'nsh'
import { DescriptionItem, DescriptionList } from 'nacre-ui'

export function DescriptionListUsage() {
  return (
    <View class="w-80 max-w-full">
      <DescriptionList testID="desc-usage">
        <DescriptionItem label="Chat ID" value="C202611050001" copyValue="C202611050001" testID="desc-usage-id" copyTestID="desc-usage-copy" />
        <DescriptionItem label="Channel" value="Acme app" />
        <DescriptionItem label="Started at" value="2026-11-05 09:12:30" detail="Queued 45s" />
        <DescriptionItem label="Ended at" value={undefined} testID="desc-usage-empty" />
      </DescriptionList>
    </View>
  )
}
```

## Examples

### Reveal, hide and copy a masked field

Pass the permitted display value and masked state; onChange receives the state the user wants. While loading the eye spins and ignores further presses, and masking removes the copy action. When the switch lives in a row menu use variant="indicator", which only shows the state. The application owns permissions, requests and customer changes.

```tsx
import { signal } from 'nsh'
import { RevealableValue } from 'nacre-ui'

export function RevealableContact() {
  const masked = signal(true)
  return (
    <RevealableValue
      testID="demo-secret" copyTestID="demo-secret-copy" copyable
      value={masked() ? '+852 6****67' : '+852 61234567'}
      masked={masked()}
      toggleLabel={masked() ? 'Show number' : 'Hide number'}
      onChange={(next) => masked.set(next)}
    />
  )
}
```

### Custom values, long text and masking

Put tags, links and the like in children, laid out in a wrapping row; long text wraps and the label stays on the first line. A masked value gets no copy button (copying a masked value is pointless), and its accessible name adds “masked”; actions such as reveal or dial go in children.

```tsx
import { View } from 'nsh'
import { Button, DescriptionItem, DescriptionList, Tag } from 'nacre-ui'

export function DescriptionListRich() {
  return (
    <View class="w-80 max-w-full">
      <DescriptionList testID="desc-rich">
        <DescriptionItem label="Status" testID="desc-rich-status">
          <Tag variant="status" label="In progress" tone="info" />
          <Tag variant="level" label="Major" tone="destructive" />
        </DescriptionItem>
        <DescriptionItem label="Merged tickets">
          <Button variant="link" size="inline" onPress={() => {}}>
            T20261101002
          </Button>
          <Button variant="link" size="inline" onPress={() => {}}>
            T20261101007
          </Button>
        </DescriptionItem>
        <DescriptionItem
          label="Customer demand"
          value="The customer says the funds from a winning HK IPO allotment did not arrive on time and asks for an explanation and compensation for lost interest."
          testID="desc-rich-long"
        />
        <DescriptionItem label="Phone" value="138****5678" copyValue="138****5678" masked testID="desc-rich-masked" copyTestID="desc-rich-masked-copy" />
      </DescriptionList>
    </View>
  )
}
```

### Compact and single-line

density="compact" uses 18pt rows 2pt apart (the default uses 20pt rows 6pt apart, so text rows match rows with tags), for a few plain-text rows in a preview box or card; keep the default for rows with Tags. Rows that copy on press are also 6pt apart here so their press areas don’t overlap. For long English labels widen labelWidth or use truncateLabel (single line, full text on hover). Use truncate for IDs and numbers that shouldn’t wrap.

```tsx
import { View } from 'nsh'
import { Card, DescriptionItem, DescriptionList } from 'nacre-ui'

export function DescriptionListDensity() {
  return (
    <View class="flex-row flex-wrap gap-8">
      <Card variant="muted" size="sm" class="w-75 max-w-full">
        <DescriptionList testID="desc-compact" density="compact" labelWidth={92}>
          <DescriptionItem label="Main ticket" value="T20261101002" />
          <DescriptionItem label="Handler" value="Jiayi Lin" />
          <DescriptionItem label="Related records" value="12" />
        </DescriptionList>
      </Card>
      <View class="w-65 max-w-full">
        <DescriptionList testID="desc-truncate" labelWidth={96} truncateLabel>
          <DescriptionItem label="Contact center call ID" value="a1b2c3d4-e5f6-7890-abcd-ef1234567890" copyValue="a1b2c3d4-e5f6-7890-abcd-ef1234567890" truncate testID="desc-truncate-value" />
          <DescriptionItem label="Customer number" value="+852 9123 4567" copyValue="+852 9123 4567" truncate />
        </DescriptionList>
      </View>
    </View>
  )
}
```

### Key facts as tiles: layout="tiles"

For a few facts people scan, such as the top of a side panel: two columns of light gray tiles, the label (12pt, muted) above the value (13pt, medium), tiles in a row matching heights; span={2} gives a long value the full row. An empty value keeps its tile and shows emptyText. Values stay on one line with the full text on hover; copying and children work as in rows. With more than six items, or when values are compared row by row, keep the default rows.

```tsx
import { View } from 'nsh'
import { DescriptionItem, DescriptionList } from 'nacre-ui'

export function DescriptionListTiles() {
  return (
    <View class="w-80 max-w-full">
      <DescriptionList layout="tiles" testID="desc-tiles">
        <DescriptionItem label="Account" value="20000001" copyValue="20000001" testID="desc-tile-account" />
        <DescriptionItem label="Legal name" value="陈＊远" testID="desc-tile-name" />
        <DescriptionItem label="Opened" value="2024-03-18" />
        <DescriptionItem label="Referrer" value="" testID="desc-tile-empty" />
        <DescriptionItem label="Email" value="c*****@gmail.com" masked span={2} testID="desc-tile-email" />
      </DescriptionList>
    </View>
  )
}
```

### Property rows: layout="spread"

Metadata inside a section (source, times, device): an icon and a muted label on the left, the value (12pt, medium) at the right edge, wrapping on the right when long; labels need no fixed width. icon is drawn only in this layout, one per row, to help scanning.

```tsx
import { View } from 'nsh'
import { DescriptionItem, DescriptionList } from 'nacre-ui'

export function DescriptionListSpread() {
  return (
    <View class="w-80 max-w-full">
      <DescriptionList layout="spread" testID="desc-spread">
        <DescriptionItem icon="chat" label="Entry" value="Assets › Cash › Help" testID="desc-spread-entry" />
        <DescriptionItem icon="globe" label="Client IP" value="203.0.113.24" copyValue="203.0.113.24" testID="desc-spread-ip" />
        <DescriptionItem icon="stop" label="Ended at" value={undefined} testID="desc-spread-end" />
      </DescriptionList>
    </View>
  )
}
```

### Click-to-copy text: CopyText

IDs and values in fields or cells: the whole text is a button, so clicking the text or the icon copies. The icon is always there; hover tints the text, pressing tints it deeper, a check shows for 1.5 seconds after copying, and a failed copy says so. Say what the value is with accessibilityLabel (“Customer ID”). Keep other buttons (a reveal eye) outside CopyText.

```tsx
import { Text, View } from 'nsh'
import { CopyText, TEXT_SIZE } from 'nacre-ui'

export function CopyTextUsage() {
  return (
    <View class="flex-row items-center gap-4">
      <CopyText value="1000000001" accessibilityLabel="Customer ID" testID="copy-text-usage">
        <Text class={`${TEXT_SIZE.body} tabular-nums text-foreground`}>1000000001</Text>
      </CopyText>
      <CopyText value="H10000001" accessibilityLabel="Account number" testID="copy-text-account">
        <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>H10000001</Text>
      </CopyText>
    </View>
  )
}
```

### Standalone CopyButton

Copy next to an ID or in a table cell. Always visible by default, in the same size as the buttons beside it; reveal shows it on hover or focus on desktop and keeps it visible on phones. A failed copy says so by itself; pass onError to word it differently.

Phone: On phones the copy button beside IDs and cells is always visible; tap to copy with a confirmation.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, CopyButton, TEXT_SIZE } from 'nacre-ui'

export function CopyButtonUsage() {
  const chatId = signal('C202611050001')
  return (
    <View class="gap-3 items-start">
      <View class="max-w-full flex-row flex-wrap items-center gap-2">
        <Text class={`${TEXT_SIZE.body} tabular-nums text-foreground`}>{chatId()}</Text>
        <CopyButton size="sm" value={chatId()} label="Copy chat ID" testID="copy-button-usage" />
        <Button size="sm" variant="secondary" testID="copy-next-chat" onPress={() => chatId.set(chatId().endsWith('1') ? 'C202611050002' : 'C202611050001')}>
          Switch chat
        </Button>
      </View>
      <View class="group flex-row items-center gap-1">
        <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>H10000001</Text>
        <CopyButton reveal value="H10000001" label="Copy account number" testID="copy-button-reveal" />
      </View>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus the copy button (a reveal button shows while focused) |
| Space / Return | Copy; the accessible name changes to “Copied” |

## Accessibility

- Labels and values are text and are read in order; an empty value reads emptyText, or “No data” when none is given, never the dash.
- A row that copies on press is named after its label and value by default (“Chat ID C202611050001, Copy”), so there is nothing to add. Give a CopyText used by itself an accessibilityLabel, and with several CopyButtons on one screen say what each copies in label (“Copy chat ID”).
- After copying, desktop announces “Copied” and phones show a message; a failed copy shows “Couldn’t copy. Try again.” on both.
- A masked value adds “masked” to its accessible name instead of leaving people to guess from asterisks.

## Do / Don’t

**Do**

- Lay out read-only fields in the right panel, details and previews with it
- Use one DescriptionList per group of rows to fix the label width
- Widen labelWidth or use truncateLabel for long English labels, and check English and Japanese

**Don’t**

- Use it as a form (use Field for editable values)
- Write your own clipboard call and check (use copyValue or CopyButton)
- Put a copy button on a masked value

## API

### DescriptionList

| Prop | Type | Default | Description |
|---|---|---|---|
| `labelWidth` | `number` | — | Label column width in points, 72 by default. Four-character Chinese labels take 64–72; for long English labels widen it to 96 or use truncateLabel. |
| `density` | `'default' \| 'compact' \| 'comfortable'` | `'default'` | default: rows 20 high (text rows and rows with `sm` tags are the same height) with 6 between rows, for the right column and details. compact: rows 18 high with 2 between, for a few lines of plain text in preview blocks and cards (use default for rows with a Tag); when there are press-to-copy rows the gap is also 6, so that the hit areas of adjacent rows do not overlap. On phones the two row heights are 24 and 20. `'comfortable'` is the old name of default (deprecated, use default); it still works with the same effect. |
| `truncateLabel` | `boolean` | — | Truncate labels to one line, with the full text on hover. By default they wrap when they do not fit (long English labels are not cut off). |
| `layout` | `'rows' \| 'tiles' \| 'spread'` | `'rows'` | rows (default): a fixed-width label column on the left and the value on the right, one item per row. tiles: two columns of light gray blocks, label (12, light gray) above and value (13, medium weight) below, with blocks in a row the same height; an item with `span={2}` fills the row. For “a few key facts” such as the top of a right column: looser than a long list of label / value rows and found at a glance. spread: property rows, icon and light gray label on the left, value (12, medium weight) at the right end, wrapping on the right when long. For metadata in right column sections: labels need no fixed width and are not squeezed in two by values in a narrow column. |
| `testID` | `string` | — | Set on the whole list. |
| `class` | `string` | — | Layout classes for the root (width, outer margin, flex). Does not change colors. |
| `children` | `JSX.Element` | — | The DescriptionItem rows. Wrap conditional rows directly in If. |

\* required

### DescriptionItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — | Label: what this value is (“Conversation ID”), in light gray. |
| `value` | `string` | — | Plain text value: 12 pt with tabular numbers, may wrap. An empty string or undefined shows emptyText (writing this prop lays it out as a text value, even when the value is undefined). Use either this or children. |
| `children` | `JSX.Element` | — | Custom value (tags, links, several parts), laid out horizontally and able to wrap. Not rendered when value is given. |
| `copyValue` | `string` | — | Content copied when the value is pressed: a copy icon follows the value and turns into a check for 1.5 seconds after copying (see CopyText). The screen reader says “Customer ID 1000000001, Copy”. An empty string cannot be pressed. |
| `copyLabel` | `string` | — | Deprecated. |
| `emptyText` | `string` | — | Placeholder for an empty value. Defaults to `EMPTY_VALUE` (“--”, faded). |
| `masked` | `boolean` | — | The value is masked (contains `*`): no copy button, and “masked” is added to the accessible name. |
| `truncate` | `boolean` | — | Truncate value to one line, with the full text on hover (for values that should not wrap, such as IDs and numbers). |
| `labelWidth` | `number` | — | Change the label width for this row only (usually set for all rows on DescriptionList). |
| `icon` | `IconName` | — | Icon before the label (14, one step fainter than the label): one per row in the spread layout to aid scanning. rows and tiles do not draw it. |
| `detail` | `string` | — | Secondary note after a text value in rows and spread (queue time, unit and so on). In a narrow column it prefers to wrap as a whole, and it is not included in copying. An empty value shows no note. |
| `span` | `1 \| 2` | — | Columns taken in the tiles layout: 1 (default) is half a row, 2 fills the row (long values: email, tags). |
| `testID` | `string` | — | testID of the value: on the text with value, on the value container with children. |
| `copyTestID` | `string` | — | Set on the press-to-copy part. Absent when copying is not possible. |
| `class` | `string` | — | Layout classes for the whole row (outer margin, self). Does not change colors. |

\* required

### CopyButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `string` | — | Value written to the clipboard. The button is disabled when it is an empty string. |
| `label` | `string` | — | Accessible name and hover tooltip, “Copy” by default. When there are several on one screen, say what is copied (“Copy conversation ID”). |
| `copiedLabel` | `string` | — | Accessible name for 1.5 seconds after a successful copy, also the message announced on desktop and shown on phones. Defaults to “Copied”. |
| `onError` | `(error: unknown) => void` | — | Called when copying failed, so the caller can tell the user. Without it the component shows “Couldn’t copy. Try again.” |
| `testID` | `string` | — | Test identifier, placed on the button. |
| `size` | `'2xs' \| 'sm'` | `'2xs'` | 2xs (the default) sits inside a line of small text. Use sm beside an IconButton in a toolbar or tab row; its hover fill matches. Phones pick from the same values, and hitSlop extends the 2xs press area to 44. |
| `reveal` | `boolean` | — | On desktop, appears when its `group` is hovered or the button itself is focused. The check mark after copying stays visible. Phones always show it. |
| `class` | `string` | — | Layout classes for the root (margin, self). They do not change colors. |

\* required

### RevealableValue

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `string` | — | Content currently allowed to be shown (masked or plain). The caller manages requests and permissions. |
| `masked` * | `boolean` | — | A masked value is being shown: it cannot be copied, and the screen reader adds “masked”. |
| `onChange` | `(masked: boolean) => void` | — | Called when the eye is pressed, with the state the user wants: false asks to see the real value. Without it the eye is not a button. |
| `onToggle` | `() => void` | — | Deprecated. Use onChange. When both are given, onChange wins. The old form takes no argument. |
| `variant` | `'button' \| 'indicator'` | `'button'` | button (the default) makes the eye a button, drawn only when onChange is given. indicator only shows whether the value is masked, for rows whose menu does the switching, and is not drawn without a value. |
| `indicator` | `boolean` | — | Deprecated. Use variant="indicator". Ignored when variant is given. |
| `toggleLabel` | `string` | — | Accessible name and hover tooltip of the eye button, changing with `masked` (“Show number”, “Hide number”). Defaults to “Expand” and “Collapse”. |
| `loading` | `boolean` | — | The plain value is being fetched: the eye turns into a spinner and pressing again does not request again. |
| `copyable` | `boolean` | — | The plain value can be copied. A masked value never can. |
| `copyMode` | `'button' \| 'text'` | — | Where copying happens. button (the default) places a copy icon after the eye button; text copies when the value itself is pressed, like CopyText, for field tables where the whole value is pressable. Set when the component is created. |
| `reveal` | `boolean` | — | Keep the copy button hidden until this value is hovered or the keyboard reaches it. Phones always show it. Same meaning as reveal on CopyButton. Ignored with copyMode="text". |
| `hoverCopy` | `boolean` | — | Deprecated. Use reveal. When both are given, reveal wins. |
| `truncate` | `boolean` | — | By default, only masked values are truncated. Set to false to wrap both masked and revealed values, or true to keep both on one line. |
| `textSize` | `TextSizeName` | `'small'` | Type step of the value. The component sets the color. Defaults to small. |
| `textClass` | `string` | — | Deprecated. Use textSize. Ignored when textSize is given. |
| `testID` | `string` | — | Placed on the text of the value. The eye button is `${testID}-reveal`. |
| `copyTestID` | `string` | — | testID of the copy entry point: the copy button, or the whole pressable block when `copyMode="text"`. |
| `copiedLabel` | `string` | — | Copy for a successful copy (message on phones, announcement on desktop and accessible name). Defaults to “Copied”. |
| `class` | `string` | — | Layout classes for the root (flex, width, margin). They do not change colors. |

\* required

### CopyText

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `string` | — | Value written to the clipboard. When it is an empty string, the content is only shown and cannot be pressed. |
| `children` * | `JSX.Element` | — | Content shown (usually a Text). Font size, color and truncation come from the caller. |
| `accessibilityLabel` | `string` | — | What the value is (“Customer ID”), without the word copy: it is read as “Customer ID 1000000001, Copy”. When the text on screen differs from value, include that text too. A name that already contains value or the word Copy does not repeat it. |
| `label` | `string` | — | Deprecated. Use accessibilityLabel. When both are given, accessibilityLabel wins. |
| `copiedLabel` | `string` | — | Accessible name for 1.5 seconds after a successful copy, also the message announced on desktop and shown on phones. Defaults to “Copied”. |
| `onError` | `(error: unknown) => void` | — | Called when copying failed, so the caller can tell the user. Without it the component shows “Couldn’t copy. Try again.” |
| `testID` | `string` | — | Placed on the whole pressable block. Not set when there is no value and it cannot be pressed. |
| `class` | `string` | — | Layout classes for the root (flex, width, margin). They do not change colors. |
| `iconSide` | `'start' \| 'end'` | `'end'` | Whether the copy icon goes before or after the text. When the value is right-aligned, use `start` so the icon does not push the value off the right edge. |

\* required

## Related

- Field (field)
- Timeline (timeline)
- Tag (tag)
- IconButton (icon-button)
