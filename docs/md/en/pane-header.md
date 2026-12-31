# PaneHeader

> The title row at the top of a pane or panel: 48 tall, 16 side insets, a 1pt line below; back on the left, title and secondary detail, actions and close on the right. Panes in the layout use pane (13pt), popovers and drawers use panel (16pt).

Status: experimental, Components: PaneHeader, TitleSelect, PageIntro, PaneStack

## Import

```tsx
import { PaneHeader, TitleSelect, PageIntro, PaneStack } from 'nacre-ui'
```

## Usage

A pane in the layout (the right panel, the call info pane) uses the default pane: a 13pt semibold title, the same size as body text. detail holds small elements such as a count; actions holds sm buttons.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Badge, Button, PaneHeader } from 'nacre-ui'

function Frame(props: { width?: number; children?: JSX.Element }) {
  return (
    // 宽度是上限：手机画廊只有 320 宽，按钮不能被挤出屏幕
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: props.width ?? 380 }}>
      {props.children}
      <Text class="p-(--space-panel) text-body text-muted-foreground">Panel content</Text>
    </View>
  )
}

export function PaneHeaderUsage() {
  const n = signal(0)
  return (
    <Frame>
      <PaneHeader
        testID="demo-pane"
        title="Service notes"
        detail={<Badge count={3} />}
        actions={
          <Button testID="demo-pane-new" size="sm" variant="secondary" icon="plus" onPress={() => n.set(n() + 1)}>
            New
          </Button>
        }
      />
      <If when={n() > 0}>
        <Text testID="demo-pane-count" class="px-(--space-panel) pt-2 text-small text-muted-foreground tabular-nums">Created {n()}</Text>
      </If>
    </Frame>
  )
}
```

## Examples

### Title as a switch (TitleSelect)

When a pane can show a whole different data set (online messages or voicemails, one hotline or another), titleSelect turns the title itself into the switch: "Online messages ⌄" opens a single-choice menu with the current item checked, and the count still follows. It still looks like a title, with a faint fill only on hover, and the text lines up with the header inset. Filters within one data set (pending, done) use Segmented instead; with only one option use a plain title. A table view can put TitleSelect alone at the left of its filter bar. In a popover or drawer header (size="panel") the title is 16pt and the button keeps the width of its longest option, so the chevron and count stay put when a shorter one is chosen.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { IconButton, PaneHeader, formatCount } from 'nacre-ui'

function Frame(props: { width?: number; children?: JSX.Element }) {
  return (
    // 宽度是上限：手机画廊只有 320 宽，按钮不能被挤出屏幕
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: props.width ?? 380 }}>
      {props.children}
      <Text class="p-(--space-panel) text-body text-muted-foreground">Panel content</Text>
    </View>
  )
}

export function PaneHeaderTitleSelect() {
  const source = signal('online')
  const hotline = signal('hk')
  return (
    <View class="max-w-full gap-4 items-center">
    <Frame>
      <PaneHeader
        testID="demo-source"
        titleSelect={{
          testID: 'demo-source-title',
          accessibilityLabel: 'Message source',
          value: source(),
          options: [
            { value: 'online', label: 'Online messages' },
            { value: 'call', label: 'Voicemails' },
          ],
          onChange: (value) => source.set(value),
        }}
        detail={formatCount(source() === 'online' ? 1160 : 86)}
        actions={<IconButton icon="refresh" label="Refresh" />}
      />
    </Frame>
    {/* 浮层与抽屉的 panel 档：标题 16 号，按钮按最长的选项留宽，换成短的箭头和计数不挪 */}
    <Frame>
      <PaneHeader
        testID="demo-hotline"
        size="panel"
        titleSelect={{
          testID: 'demo-hotline-title',
          accessibilityLabel: 'Hotline',
          value: hotline(),
          options: [
            { value: 'hk', label: 'Hong Kong' },
            { value: 'sg', label: 'Singapore' },
          ],
          onChange: (value) => hotline.set(value),
        }}
        detail={formatCount(hotline() === 'hk' ? 312 : 48)}
      />
    </Frame>
    </View>
  )
}
```

### Popover panel

size="panel": a 16pt semibold title, the same size as the page title in the title bar. close adds the rightmost close button and tightens the right inset to 8; back with variant: "icon" shows only the arrow. Turn divider off when tabs follow directly or the list draws its own top line.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, PaneHeader } from 'nacre-ui'

function Frame(props: { width?: number; children?: JSX.Element }) {
  return (
    // 宽度是上限：手机画廊只有 320 宽，按钮不能被挤出屏幕
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: props.width ?? 380 }}>
      {props.children}
      <Text class="p-(--space-panel) text-body text-muted-foreground">Panel content</Text>
    </View>
  )
}

export function PaneHeaderPanel() {
  const open = signal(true)
  const view = signal<'recent' | 'history'>('recent')
  // 换上来的那颗接住键盘焦点：查看全部 ⇄ 返回，关闭 ⇄ 重新打开
  let all: ViewRef | undefined
  let back: ViewRef | undefined
  let close: ViewRef | undefined
  let reopen: ViewRef | undefined
  return (
    <If
      when={open()}
      else={
        <Button testID="demo-panel-reopen" size="sm" variant="secondary" viewRef={(node) => { reopen = node }} returnFocus={() => close} onPress={() => open.set(true)}>
          Reopen
        </Button>
      }
    >
      <Frame width={360}>
        <PaneHeader
          size="panel"
          testID="demo-panel"
          title="Downloads"
          back={view() === 'history' ? { label: 'Back', variant: 'icon', viewRef: (node) => { back = node }, returnFocus: () => all, onPress: () => view.set('recent') } : undefined}
          actions={
            <If when={view() === 'recent'}>
              <Button testID="demo-panel-all" variant="ghost" size="sm" viewRef={(node) => { all = node }} returnFocus={() => back} onPress={() => view.set('history')}>
                View all
              </Button>
            </If>
          }
          close={{ label: 'Close', viewRef: (node) => { close = node }, returnFocus: () => reopen, onPress: () => open.set(false) }}
        />
      </Frame>
    </If>
  )
}
```

### Back to the previous level

In a stacked panel, Back shows the previous level’s title in at most 45% of the header (with a custom title area, 45% of Back and that area together): in full when it fits, “Back” when it does not, and only the arrow when there is no room for that either. It is never cut with an ellipsis. Hover a shortened label for the full title; screen readers always get the full title. The title and right-hand buttons stay visible, and detail truncates only after that. DrawerHeader is built on PaneHeader this way.

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, PaneHeader, Swap } from 'nacre-ui'

export function PaneHeaderBack() {
  const level = signal(2)
  // 前进 / 返回换层：整层（栏头 + 内容）用 Swap 按方向滑入，进下一级从右、返回从左，不瞬切（component-standard §7）
  let direction: 'forward' | 'back' = 'forward'
  const go = (to: number) => {
    direction = to > level() ? 'forward' : 'back'
    level.set(to)
  }
  // 换上来的那颗接住键盘焦点：打开工单 ⇄ 返回
  let open: ViewRef | undefined
  let back: ViewRef | undefined
  return (
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: 420 }}>
      <Swap value={level()} motion={() => direction}>
        <PaneHeader
          size="panel"
          testID="demo-back"
          title={level() === 2 ? 'Complaint ticket' : 'Call details'}
          detail={level() === 2 ? 'CS-20261126-0042' : undefined}
          back={level() === 2 ? { label: 'Back to Call details', viewRef: (node) => { back = node }, returnFocus: () => open, onPress: () => go(1) } : undefined}
          actions={
            <If when={level() === 1}>
              <Button testID="demo-back-open" size="sm" variant="ghost" viewRef={(node) => { open = node }} returnFocus={() => back} onPress={() => go(2)}>
                Open ticket
              </Button>
            </If>
          }
        />
        <Text class="p-(--space-panel) text-body text-muted-foreground">
          {level() === 2 ? 'Ticket content' : 'Call content'}
        </Text>
      </Swap>
    </View>
  )
}
```

### Pushing the next level (PaneStack)

Use base for the list and value for the selected detail. The detail slides in from the right over 240ms as the list shifts left by 30%. Back reverses the motion, then unmounts the detail. The list retains its scroll position and stays out of pointer, keyboard and screen reader navigation while covered. Rapid selections show the latest detail. Wait for settled before mounting long content. Use Swap for smaller changes.

```tsx
import { Text, View, signal } from 'nsh'
import { ListRow, PaneHeader, PaneStack, TEXT_SIZE } from 'nacre-ui'

export function PaneStackUsage() {
  const items = ['Maintenance notice', 'Holiday rota']
  const open = signal<string | null>(null)
  return (
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: 380, height: 220 }}>
      <PaneStack
        testID="demo-stack"
        class="flex-1"
        surfaceClass="bg-background"
        value={open()}
        base={
          <View class="flex-1">
            <PaneHeader size="panel" testID="demo-stack-list" title="Notifications" />
            {/* 行自己左右各留 8：外面再留 8，行里的字和栏头标题在同一条竖线上 */}
            <View class="p-2">
              {items.map((label, i) => (
                <ListRow testID={`demo-stack-row-${i}`} onPress={() => open.set(label)} content={<Text class={`${TEXT_SIZE.body} text-foreground`}>{label}</Text>} />
              ))}
            </View>
          </View>
        }
      >
        {(label) => (
          <View testID="demo-stack-detail" class="flex-1">
            <PaneHeader size="panel" testID="demo-stack-detail" title={label()} back={{ label: 'Back', variant: 'icon', onPress: () => open.set(null) }} />
            <Text class={`p-(--space-panel) ${TEXT_SIZE.body} text-muted-foreground`}>Detail body</Text>
          </View>
        )}
      </PaneStack>
    </View>
  )
}
```

### Page intro (PageIntro)

For glance-first pages such as a dashboard: the first thing in the content is a 20pt title with a muted detail after it, aside on the right for freshness (a line of small text shares the title’s baseline), and at most one line below (often StatStrip variant="inline"). No header bar, no divider, no card; working pages such as lists and details keep PaneHeader.

```tsx
import { Text, View } from 'nsh'
import { Button, PageIntro, StatStrip, TEXT_SIZE } from 'nacre-ui'

export function PageIntroUsage() {
  return (
    <View class="w-160 max-w-full p-6 rounded-xl bg-background">
      <PageIntro
        testID="intro-usage"
        title="Good afternoon, Lin"
        detail={['Thu, Nov 5', 'VIP', 'HK stocks']}
        aside={
          <View class="flex-row items-center gap-1.5">
            <View class="w-1.5 h-1.5 rounded-full bg-success" />
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Updates every 15s</Text>
          </View>
        }
      >
        <StatStrip
          variant="inline"
          testID="intro-usage-stats"
          items={[
            { label: 'First online', value: '09:02' },
            { label: 'Working', value: '5h 12m' },
            { label: 'On break', value: '22m' },
          ]}
          trailing={<Button size="sm" variant="primary">Reply to the longest wait</Button>}
        />
      </PageIntro>
    </View>
  )
}
```

### Custom title area

Without title, children fill the title area: the search field of the conversation list, the avatar and identity of the conversation header. Height, insets and the divider still come from the header.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { PaneHeader, SearchField } from 'nacre-ui'

function Frame(props: { width?: number; children?: JSX.Element }) {
  return (
    // 宽度是上限：手机画廊只有 320 宽，按钮不能被挤出屏幕
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: props.width ?? 380 }}>
      {props.children}
      <Text class="p-(--space-panel) text-body text-muted-foreground">Panel content</Text>
    </View>
  )
}

export function PaneHeaderCustom() {
  const q = signal('')
  return (
    <Frame width={264}>
      <PaneHeader>
        <SearchField testID="demo-custom-search" class="flex-1" value={q()} onChange={(v) => q.set(v)} />
      </PaneHeader>
    </Frame>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Tab moves through Back, leading controls, the title switch (titleSelect), actions and Close. Plain text titles are skipped. |
| Space / Enter | Space or Enter on the title switch opens its menu; ↑ ↓ move, Enter chooses, Esc closes and returns focus to the title. |
| Esc | If the pane handles Esc, pass it as close.shortcut to show it in the tooltip. The header leaves key bindings to the pane. |

## Accessibility

- The title switch is a pop-up button named "what is chosen: current value" (Message source: Online messages) and reports whether it is expanded; menu items report the selected one.
- Back and Close are buttons with screen reader names; an icon-only Back (variant: "icon") reads its label.
- The title is a screen reader heading, level 2 by default (a pane); use level for another depth: the page title bar is 1, a section 3.
- When PaneStack pushes a level, focus moves into it: to its first input, or to the level itself, where one Tab reaches Back. Going back returns focus to the row that opened it, or to the base when that row is gone.
- If you change levels without PaneStack, name each other in returnFocus on Back and on the button that opens the level. For a panel that goes away when closed, set it in close.

## Do / Don’t

**Do**

- Put a switch between whole data sets in the title (titleSelect) rather than a separate segmented bar above the pane
- Use it at the top of every pane, popover panel and drawer so height, insets and the line stay consistent
- Use pane in the layout, panel in popovers and drawers
- Put Close in close, not in actions
- Give testID as a prefix; parts are -bar (the row), -return, -title, -detail, -close

**Don’t**

- Stack a data source switch and a filter within that data as two segmented controls
- Hand-write an h-12 px-(--space-panel) border-b title row
- Mix 13pt and 16pt titles across panes of the same level
- Put more than one primary button in actions (move the rest into a More menu)
- Use it for section titles inside a card (use SectionHeader)

## API

### PaneHeader

| Prop | Type | Default | Description |
|---|---|---|---|
| `leading` | `JSX.Element` | — | A separate control to the left of the title area, such as a button that expands or collapses a column. Use back to go back a level. |
| `title` | `PartedText` | — | Title. Pass an array for several parts (“Conversation details”, “#9002”, “Nickname”); separator dots are drawn between parts. Without it children take the title area (the identity in a conversation header, the search box of a list column). |
| `size` | `PaneHeaderSize` | `'pane'` | Title font size: pane 13 (a column in a layout), panel 16 (popovers and drawers). |
| `detail` | `PartedText \| number \| JSX.Element` | — | Secondary information after the title: text, a number or an array of parts, muted with tabular numbers, truncated first when space runs short. It can also hold small elements such as a count (which shrink too). |
| `copy` | `PaneHeaderCopy` | — | Make the title copyable: hovering reveals a copy icon after the title, and pressing the title copies value (such as a number); label says what is being copied. |
| `back` | `PaneHeaderBack` | — | Go back a level. Without it there is no back button. |
| `actions` | `JSX.Element` | — | Actions on the right. Place Button / IconButton at size sm. Use close for the close button instead of putting it here. |
| `close` | `{ label: string; shortcut?: string; disabled?: boolean; onPress: () => void; viewRef?: (node: ViewRef) => void; returnFocus?: () => { focus(): void } \| undefined }` | — | Close button at the far right, with the right padding reduced to 8. shortcut is shown in the hover tooltip; the owning panel binds the key. |
| `divider` | `boolean` | `true` | 1 pt divider at the bottom. Turn it off in a popover when tabs follow immediately or the content has its own top line. |
| `level` | `number` | `2` | Screen reader heading level: page 1, column 2, section 3. |
| `titleSelect` | `TitleSelectProps<string>` | — | The title is a switcher: when given, TitleSelect replaces title (“Online messages ⌄”) and switches the whole data set; detail still follows. Do not pass it when there is only one option; use title. |
| `children` | `JSX.Element` | — | Custom title area, replacing title and detail. |
| `testID` | `string` | — | Prefix: produces `-bar` (the whole row), `-return`, `-title`, `-detail` and `-close`. With titleSelect the screen reader heading is `-heading`. |

\* required

### TitleSelect

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `T` | — | The data set being viewed now. |
| `options` * | `readonly TitleSelectOption<T>[]` | — | Data sources to switch between, at least two. With only one, the caller should use a plain text title. On desktop the title reserves width for the longest item (so the arrow and count don’t move when the value changes), so names must be short enough to fit in the pane header: the reserved width does not shrink, and too long a name pushes the count and the right-hand buttons out. |
| `onChange` * | `(value: T) => void` | — | Called only when a different item is chosen. Choosing the current item just closes the menu. |
| `accessibilityLabel` * | `string` | — | What is being selected (“Message source”, “Hotline”). The screen reader reads it as “Message source: Online message”, with the colon following its language. |
| `disabled` | `boolean` | `false` | Can’t switch for now (submitting, no permission to see other sources): dimmed as a whole, and pressing doesn’t open it. |
| `size` | `'pane' \| 'panel'` | `'pane'` | Title size: pane is 13 (pane header), panel is 16 (header of popovers and drawers). |
| `testID` | `string` | — | The trigger. The title text is `${testID}-label`, the menu is `${testID}-menu` and menu rows are `${testID}-menu-item-<n>`. |
| `class` | `string` | — | Layout escape hatch (margin, flex). It doesn’t change colors or font size. |

\* required

### PageIntro

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `string` | — | Large page title (“Good afternoon, Grace Lam”). |
| `leading` | `JSX.Element` | — | Avatar before the title (the agent’s avatar before a dashboard greeting, 28 = title line height), centered vertically with the title row. |
| `detail` | `PartedText` | — | A sentence one step fainter after the title (date, group). Pass an array for several parts; separator dots are drawn between them. It truncates first when space runs short; the title does not. It aligns with the title on the baseline, so it accepts text only. |
| `detailTooltip` | `string` | — | Full text on hover once detail is truncated (when there are many group tags). |
| `aside` | `JSX.Element` | — | Right end of the title row (data freshness, one page-level action). When the title row cannot fit it, the whole block drops to the next line, left aligned, instead of overlapping the title. A line of small text sits on the title’s baseline; controls such as buttons and segments are center-aligned with the title. |
| `children` | `JSX.Element` | — | A line below the title (a few numbers for the day, a short explanation). |
| `testID` | `string` | — | Test identifier for the root. The title is `${testID}-title`, the secondary information `-detail` and the right end `-aside`. |

\* required

### PaneStack

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `T \| null \| undefined` | — | Value of the pushed layer. null / undefined leaves only the base layer. |
| `base` * | `JSX.Element` | — | The base layer (list): stays mounted and is only hidden while a layer is pushed, so going back does not rebuild it. |
| `children` * | `(value: Accessor<T>, settled: Accessor<boolean>) => JSX.Element` | — | The upper layer (detail), drawn from value. When going back, it unmounts only after the exit animation finishes. settled turns true after the push finishes: mount heavy content (long text, Markdown) after that, so the sliding frame builds only the placeholder. |
| `surfaceClass` | `string` | `'bg-popover'` | Background color of the upper layer: keep the default inside a popover, and pass bg-background in a content area. |
| `class` | `string` | — | Layout classes for the root: both layers are absolutely positioned and give it no height, so set the height here (flex-1, h-N). |
| `testID` | `string` | — | Test identifier for the root. |

\* required

## Related

- Drawer (drawer)
- Card (card)
- Popover (popover)
