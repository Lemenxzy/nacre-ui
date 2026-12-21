# DescriptionList

> Read-only label / value rows: customer profile in the right panel, ticket details, call info, merge previews. Labels sit in a fixed-width gray column, values are 12pt and wrap, and can carry a copy button; empty values show a placeholder. Not a form field: use Field for editable values.

Status: experimental, Components: DescriptionList, DescriptionItem, CopyButton, RevealableValue, CopyText

## Import

```tsx
import { DescriptionList, DescriptionItem, CopyButton, RevealableValue, CopyText } from 'nacre-ui'
```

## Usage

Give plain-text values as value (an empty string shows emptyText, `EMPTY_VALUE` (a faint “--”) by default); copyValue adds a button that appears on row hover or Tab focus on desktop, stays visible on phones, and shows a check for 1.5 seconds after copying. Set the label width and spacing once on DescriptionList.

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

Pass the permitted display value and masked state. Loading disables the toggle, and masking removes the copy action. Use indicator for a row controlled from its menu. The application owns permissions, requests and customer changes.

```tsx
import { signal } from 'nsh'
import { RevealableValue } from 'nacre-ui'

export function RevealableContact() {
  const masked = signal(true)
  return (
    <RevealableValue
      testID="demo-secret" copyTestID="demo-secret-copy" copyable
      value={masked() ? '+852 6****42' : '+852 61234542'}
      masked={masked()}
      toggleLabel={masked() ? 'Show number' : 'Hide number'}
      onToggle={() => masked.set(!masked())}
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
          <Tag variant="dot" size="md" label="In progress" tone="info" />
          <Tag label="Major" tone="destructive" />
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

density="compact" uses 18pt rows 2pt apart (the default uses 20pt rows 6pt apart, so text rows match rows with tags), for a few plain-text rows in a preview box or card; keep the default for rows with Tags; for long English labels widen labelWidth or use truncateLabel (single line, full text on hover). Use truncate for IDs and numbers that shouldn’t wrap.

```tsx
import { View } from 'nsh'
import { DescriptionItem, DescriptionList } from 'nacre-ui'

export function DescriptionListDensity() {
  return (
    <View class="flex-row flex-wrap gap-8">
      <View class="w-75 max-w-full rounded-lg bg-secondary px-3 py-2.5">
        <DescriptionList testID="desc-compact" density="compact" labelWidth={92}>
          <DescriptionItem label="Main ticket" value="T20261101002" />
          <DescriptionItem label="Handler" value="Jiayi Lin" />
          <DescriptionItem label="Related records" value="12" />
        </DescriptionList>
      </View>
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

For a few facts people scan, such as the top of a side panel: two columns of light gray tiles, the label (12pt, muted) above the value (13pt, medium), tiles in a row matching heights; span={2} gives a long value the full row. Values stay on one line with the full text on hover; copying and children work as in rows. With more than six items, or when values are compared row by row, keep the default rows.

```tsx
import { View } from 'nsh'
import { DescriptionItem, DescriptionList } from 'nacre-ui'

export function DescriptionListTiles() {
  return (
    <View class="w-80 max-w-full">
      <DescriptionList layout="tiles" testID="desc-tiles">
        <DescriptionItem label="Account" value="12008846" copyValue="12008846" testID="desc-tile-account" />
        <DescriptionItem label="Legal name" value="陈＊远" testID="desc-tile-name" />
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

IDs and values in fields or cells: the whole text is a button, so clicking the text or the icon copies. Hover tints it, pressing tints it deeper, and the icon turns into a check for 1.5 seconds after copying. Keep other buttons (a reveal eye) outside CopyText.

```tsx
import { Text, View } from 'nsh'
import { CopyText, TEXT_SIZE } from 'nacre-ui'

export function CopyTextUsage() {
  return (
    <View class="flex-row items-center gap-4">
      <CopyText value="1006664209" label="Copy customer ID" testID="copy-text-usage">
        <Text class={`${TEXT_SIZE.body} tabular-nums text-foreground`}>1006664209</Text>
      </CopyText>
      <CopyText value="H17225823" testID="copy-text-account">
        <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>H17225823</Text>
      </CopyText>
    </View>
  )
}
```

### Standalone CopyButton

Copy next to an ID or in a table cell. Always visible by default; reveal shows it on hover or focus on desktop and keeps it visible on phones. Pass onError to log clipboard failures.

Phone: On phones the copy button beside IDs and cells is always visible; tap to copy with a confirmation.

```tsx
import { View, signal } from 'nsh'
import { Button, CopyButton, Tag } from 'nacre-ui'

export function CopyButtonUsage() {
  const chatId = signal('C202611050001')
  return (
    <View class="group flex-row items-center gap-1">
      <Tag label={chatId()} />
      <CopyButton value={chatId()} testID="copy-button-usage" />
      <CopyButton value={chatId()} label="Copy chat ID" reveal testID="copy-button-reveal" />
      <Button size="sm" variant="ghost" testID="copy-next-chat" onPress={() => chatId.set(chatId().endsWith('1') ? 'C202611050002' : 'C202611050001')}>
        Switch chat
      </Button>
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
- The copy button’s accessible name is “Copy” by default; with several on one screen, pass copyLabel to say what it copies (“Copy chat ID”).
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
| `labelWidth` | `number` | — | 标签列宽（pt），默认 72；中文四字标签 64–72，英文长标签放宽到 96 或用 truncateLabel |
| `density` | `'default' \| 'compact' \| 'comfortable'` | `'default'` | default（默认）行高 20（文字行与带标签的行一样高）、行间 6，右栏与详情；compact 行高 18、行间 2，预览块、卡片里的几行纯文字（有 Tag 的行用默认）。 `'comfortable'` 是 default 的旧名（已弃用，改用 default），仍可用、效果相同 |
| `truncateLabel` | `boolean` | — | 标签单行截断、悬停看全文；默认放不下时折行（英文长标签不被截掉） |
| `layout` | `'rows' \| 'tiles' \| 'spread'` | `'rows'` | rows（默认）：标签列定宽在左、值在右，一行一项。 tiles：两列浅灰小块，标签（11 淡灰）在上、值（13 中等字重）在下，同一行的块等高；`span={2}` 的项占满一行。 用在右栏头部这类「几个关键事实」：比一长串 label / value 行松，扫一眼就找到（Panelo 个人卡的 Member since / Local time）。 spread：属性行，图标 + 淡灰标签靠左、值（12 中等字重）靠右端，值长时在右侧折行（Panelo 会话详情的 Status / Source 行）； 用在右栏分区里的元信息，标签不用定宽，窄栏里也不会被值挤成两截 |
| `testID` | `string` | — |  |
| `class` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* required

### DescriptionItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — |  |
| `value` | `string` | — | 纯文字的值：12pt、数字等宽，可折行；空串 / undefined 显示 emptyText（写了这个属性就按文字值排，哪怕值是 undefined）。和 children 二选一 |
| `children` | `JSX.Element` | — | 自定义的值（标签、链接、多段），横排可折行；给了 value 时不渲染 |
| `copyValue` | `string` | — | 值后跟一个小复制钮（悬停整行或键盘聚焦才出现，复制后打勾 1.5 秒），复制的是这个值；空串不出 |
| `copyLabel` | `string` | — | 复制钮的读屏名，默认「复制 + 标签」（「复制客户 ID」）：同一列表里多个复制钮读屏分得开 |
| `emptyText` | `string` | — | 空值占位，默认 `EMPTY_VALUE`（「--」，淡色） |
| `masked` | `boolean` | — | 值已脱敏（含 `*`）：不出复制钮，读屏名补「已脱敏」 |
| `truncate` | `boolean` | — | value 单行截断、悬停看全文（编号、号码这类不该折行的值） |
| `labelWidth` | `number` | — | 只这一行改标签宽（一般在 DescriptionList 上统一给） |
| `icon` | `IconName` | — | 标签前的图标（13，三级灰，比标签再退一档）：spread 布局里每行一个，帮着扫读；rows / tiles 不画 |
| `detail` | `string` | — | rows、spread 文字值后的次要说明（排队时长、单位等）。窄栏中优先整段换行，不参与复制。空值不显示说明。 |
| `span` | `1 \| 2` | — | tiles 布局里占几列：1（默认）半行，2 占满一行（长值：邮箱、标签） |
| `testID` | `string` | — | 值的 testID：value 时在文字上，children 时在值容器上 |
| `copyTestID` | `string` | — |  |

\* required

### CopyButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `string` | — | 写进剪贴板的值；空串不复制 |
| `label` | `string` | — | 读屏名与悬停提示，默认「复制」 |
| `copiedLabel` | `string` | — | 复制成功后 1.5 秒内的读屏名，手机也是成功 toast 的文案；默认「已复制」 |
| `onError` | `(error: unknown) => void` | — | 复制失败时通知调用方；不会显示成功对勾 |
| `testID` | `string` | — |  |
| `size` | `'2xs' \| 'sm'` | `'2xs'` | 2xs（默认）嵌在一行小字里；sm 与工具栏、页签行里的 IconButton 并排时用，悬停底与它一致。手机同样按这里取，2xs 的点击区由 hitSlop 补足 44 |
| `reveal` | `boolean` | — | 桌面端所在 `group` 悬停或自己聚焦时出现；复制后的对勾保持可见。手机一直显示 |

\* required

### RevealableValue

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `string` | — | 当前允许显示的内容。请求与权限由调用方管理。 |
| `masked` * | `boolean` | — |  |
| `toggleLabel` | `string` | — |  |
| `onToggle` | `() => void` | — |  |
| `indicator` | `boolean` | — | 由行菜单负责切换时，用非交互图标显示当前状态。 |
| `loading` | `boolean` | — |  |
| `copyable` | `boolean` | — |  |
| `copyMode` | `'button' \| 'text'` | — | Where copying happens. button (the default) places a copy icon after the eye button; text copies when the value itself is pressed, like CopyText, for field tables where the whole value is pressable. Set when the component is created. |
| `hoverCopy` | `boolean` | — |  |
| `truncate` | `boolean` | — | By default, only masked values are truncated. Set to false to wrap both masked and revealed values, or true to keep both on one line. |
| `textClass` | `string` | — |  |
| `testID` | `string` | — |  |
| `copyTestID` | `string` | — |  |
| `copiedLabel` | `string` | — | 复制成功的文案（手机 toast、桌面读屏名），默认「已复制」 |

\* required

### CopyText

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `string` | — | 写进剪贴板的值；空串时只显示内容、不可点 |
| `children` * | `JSX.Element` | — | 显示的内容（通常是一段 Text）；字号、颜色、截断由调用方给 |
| `label` | `string` | — | 读屏名：「复制 客户 ID」；默认「复制」 |
| `copiedLabel` | `string` | — | 复制成功后 1.5 秒内的读屏名与提示，默认「已复制」 |
| `testID` | `string` | — |  |
| `class` | `string` | — | 根节点的布局逃生口（flex、宽、外边距），不改颜色 |
| `iconSide` | `'start' \| 'end'` | — | 复制图标在文字前还是后（默认 end）。值靠右对齐时（DescriptionList spread）放 start：平时透明的图标占位不把值从右缘推开 |

\* required

## Related

- Field (field)
- Timeline (timeline)
- Tag (tag)
- IconButton (icon-button)
