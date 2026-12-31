# StatCard

> One metric on a dashboard: title, value, change, and secondary metrics below a divider. It can be pressable and selected (press a card to switch the trend chart’s metric). Place it on plane.

Status: stable, Components: StatCard, StatCardGroup, StatStrip

## Import

```tsx
import { StatCard, StatCardGroup, StatStrip } from 'nacre-ui'
```

## Usage

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre-ui'

export function StatCardUsage() {
  return (
    <View testID="stat-card-usage" class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <StatCard title="Chats handled" value="1,284" delta={{ label: '+5.0% vs. yesterday', trend: 'up', tone: 'success' }} />
      <StatCard title="Avg. response time" value="38s" delta={{ label: '+12.0% vs. yesterday', trend: 'up', tone: 'destructive' }} />
    </View>
  )
}
```

## Examples

### Help and secondary metrics

help puts a question-mark explanation next to the title; the caller formats delta’s label, trend is the direction and tone is success when the change is good or destructive when it is bad (the caller flips it for lower-is-better metrics). With no earlier period to compare, leave trend out and write “vs. yesterday --” in label: no arrow is drawn. extra holds the secondary metrics below the divider, which can also carry help.

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre-ui'

export function StatCardDetail() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <StatCard
        title="Chats handled"
        help="Chats accepted today"
        value="1,284"
        delta={{ label: '+5.0% vs. yesterday', trend: 'up', tone: 'success' }}
        extra={[
          { label: 'Handled by agents', value: '932', help: 'Handled by an agent after transfer to a human' },
          { label: 'Handled by bot', value: '352' },
        ]}
      />
      <StatCard
        title="Avg. queue time"
        value="1m 12s"
        delta={{ label: '-8.0% vs. yesterday', trend: 'down', tone: 'success' }}
        extra={[
          { label: 'Longest wait', value: '6m 40s' },
          { label: 'Abandoned', value: '17' },
        ]}
      />
    </View>
  )
}
```

### Pressable and selected

With onPress the whole card is a button: a faint fill on hover, one step darker on press and while selected, and the border never moves. The selected card also shows a check at the end of its title row. Give selected (true or false) to every card in a set you can pick from: the check’s place stays reserved, so titles do not shift.

Phone: With onPress the whole card is a button: a faint fill on press; the selected card keeps the fill and shows a check at the end of its title row.

```tsx
import { View, signal } from 'nsh'
import { StatCard, TOUCH } from 'nacre-ui'

export function StatCardSelectable() {
  const metric = signal('sessions')
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <StatCard title="Chats handled" value="1,284" selected={metric() === 'sessions'} onPress={() => metric.set('sessions')} />
      <StatCard title="Avg. response time" value="38s" selected={metric() === 'response'} onPress={() => metric.set('response')} />
      <StatCard title="Satisfaction" value="96.2%" selected={metric() === 'csat'} onPress={() => metric.set('csat')} />
    </View>
  )
}
```

### A row of two-part cards (StatCardGroup)

variant="tray": a full-width divider splits the card in two, with the title, value and change above (a sparkline sits to the right of the value) and the secondary metrics below. Put a row of cards in StatCardGroup for equal heights and widths with --space-panel between them; when every card’s secondary metrics fit on one line they all lay out across, and when one does not (a narrow window, long labels) they all stack, so no card leaves an empty line at the bottom.

```tsx
import { Sparkline, StatCard, StatCardGroup } from 'nacre-ui'

export function StatCardTrayGroup() {
  return (
    <StatCardGroup>
      <StatCard
        variant="tray"
        title="Chats handled"
        value="128"
        delta={{ label: '+28.0%', trend: 'up', tone: 'success' }}
        viz={<Sparkline class="w-16 h-8 mb-1" values={[4, 9, 7, 15, 12, 18]} min={0} accessibilityLabel="Chats handled trend" />}
        extra={[
          { label: 'Online', value: '96' },
          { label: 'Calls', value: '32' },
        ]}
      />
      <StatCard
        variant="tray"
        title="Avg. response time"
        value="38s"
        delta={{ label: '-6.0%', trend: 'down', tone: 'success' }}
        extra={[
          { label: 'First reply', value: '21s' },
          { label: 'Longest', value: '4m' },
          { label: 'Overdue', value: '3' },
        ]}
      />
    </StatCardGroup>
  )
}
```

### Joined stat strip (StatCardGroup variant="joined")

A row of cards merges into one flat panel with a hairline between cells and the secondary metrics under one line running across; every cell’s top takes the tallest one’s height so that line stays straight. One layer lighter than separate cards, for the first row of a page’s main area. Cards are still written as variant="tray". To color the change by market direction instead of by good or bad, give market: only trend counts, and the red and green follow setMarketColors, red up and green down by default, or green up and red down.

```tsx
import { StatCard, StatCardGroup } from 'nacre-ui'

export function StatCardJoinedGroup() {
  return (
    <StatCardGroup variant="joined">
      <StatCard
        variant="tray"
        title="Chats handled"
        value="128"
        delta={{ label: '+28.0%', trend: 'up', market: true }}
        extra={[
          { label: 'Online', value: '96' },
          { label: 'Calls', value: '32' },
        ]}
      />
      <StatCard
        variant="tray"
        title="Avg. response time"
        value="38s"
        delta={{ label: '-6.0%', trend: 'down', market: true }}
        extra={[
          { label: 'First reply', value: '21s' },
          { label: 'Overdue', value: '3' },
        ]}
      />
    </StatCardGroup>
  )
}
```

### Empty and loading

muted dims the value to the placeholder color; write the value as EMPTY_VALUE and give the reason in note. Zero is a real number, so write it as usual. Without value, the number area is a skeleton of the same height, so the card does not change size when data arrives. icon gives each card in a row its own mark, and titles and numbers stay on one line with cards that have none.

```tsx
import { View } from 'nsh'
import { EMPTY_VALUE, StatCard, TOUCH } from 'nacre-ui'

export function StatCardStates() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <StatCard title="First contact resolution" value={EMPTY_VALUE} muted note="Unavailable under current filters" />
      <StatCard title="Satisfaction" />
      <StatCard icon="headset" title="Online agents" value="42" delta={{ label: '+3 vs. yesterday', trend: 'up' }} />
    </View>
  )
}
```

### Numbers that do not fit

A number that does not fit goes from 30pt to 20pt and the card keeps its height. When one card in a StatCardGroup has to do this, the whole row does. Only a number that still does not fit is truncated; hover to read it in full. The upper row shows this. If a metric is often this long, abbreviate the value and pass the full number as fullValue: hover shows it and screen readers read it. The lower row shows this.

Phone: A number that does not fit goes from 28pt to 20pt and the card keeps its height. When one card in a StatCardGroup has to do this, the whole row does. This example adds flex-wrap to the group so cards move to separate rows if a title or the smaller number still needs more room. If a metric is often this long, abbreviate the value and pass the full number as fullValue, which screen readers read.

```tsx
import { View } from 'nsh'
import { StatCard, StatCardGroup, TOUCH } from 'nacre-ui'

export function StatCardLongValue() {
  const messages = 'Messages to date'
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <View class="gap-3" classList={{ 'w-96': !TOUCH }}>
        <StatCardGroup class={TOUCH ? 'flex-wrap' : undefined}>
          <StatCard testID="stat-long-total" title={messages} value="123,456,789" />
          <StatCard testID="stat-long-chats" title="Chats handled" value="1,284" />
        </StatCardGroup>
        <StatCardGroup class={TOUCH ? 'flex-wrap' : undefined}>
          <StatCard testID="stat-long-abbreviated" title={messages} value="123.5M" fullValue="123,456,789" />
          <StatCard testID="stat-long-count" title="Chats handled" value="1,284" />
        </StatCardGroup>
      </View>
    </View>
  )
}
```

### Empty, loading and long titles in one row

When some cards in a row are loading, some have no data and some have very long titles, they stay equal in height, and titles, numbers and dividers each stay on one line. A title that does not fit is truncated; hover to read it in full.

```tsx
import { View } from 'nsh'
import { EMPTY_VALUE, StatCard, StatCardGroup } from 'nacre-ui'

export function StatCardGroupStates() {
  const cards = () => (
    <>
      <StatCard
        variant="tray"
        title="Chats accepted from the Hong Kong mobile site after transfer to an agent"
        value="12,345,678"
        delta={{ label: '+5.0% vs. yesterday', change: '+5.0%', caption: 'vs. yesterday', trend: 'up', tone: 'success' }}
        extra={[
          { label: 'Handled by an agent after the transfer', value: '9,876,543' },
          { label: 'By bot', value: '0' },
        ]}
      />
      <StatCard
        variant="tray"
        title="First contact resolution"
        value={EMPTY_VALUE}
        muted
        extra={[
          { label: 'Rated', value: '0' },
          { label: 'Score', value: EMPTY_VALUE, note: 'No ratings yet' },
        ]}
      />
      <StatCard
        variant="tray"
        title="Avg. response time"
        extra={[
          { label: 'First reply', value: EMPTY_VALUE },
          { label: 'Overdue', value: EMPTY_VALUE },
        ]}
      />
    </>
  )
  return (
    <View class="gap-4">
      <StatCardGroup>{cards()}</StatCardGroup>
      <StatCardGroup variant="joined">{cards()}</StatCardGroup>
    </View>
  )
}
```

### StatStrip

A few numbers of the same scope in one row (small label, 20pt number, a quieter note), wrapping when narrow. Separate two groups of different scope with separated, which draws a vertical rule; trailing holds the one number to act on or an action. Hovering a label shows its help. variant="inline" drops the card for one line of “label value” under a PageIntro title (see Page intro on the PaneHeader page).

```tsx
import { View } from 'nsh'
import { Button, StatStrip } from 'nacre-ui'

export function StatStripUsage() {
  return (
    <View class="w-140 max-w-full">
      <StatStrip
        testID="strip-usage"
        accessibilityLabel="Today"
        items={[
          { label: 'First online', value: '09:02', testID: 'strip-first' },
          { label: 'Working', value: '5h 12m', help: 'Time online and available today' },
          { label: 'On break', value: '22m', note: '7%' },
          { label: 'Suspended', value: '0s' },
        ]}
        trailing={<Button size="sm" variant="secondary">Reply</Button>}
      />
    </View>
  )
}
```

### Pressable, full-width StatStrip

Give a figure onPress and it becomes a button that opens the work behind the number. An arrow after the label shows that it can be pressed; it gets a faint fill on hover, one step darker on press, and a focus ring, with the fill reaching 8 outward so the number does not move. fill spreads the figures evenly across the row, so a strip spanning the page does not bunch up at the left (“On my plate” on the dashboard).

```tsx
import { Text, View, signal } from 'nsh'
import { StatStrip, TEXT_SIZE } from 'nacre-ui'

export function StatStripPressable() {
  const opened = signal('')
  const cells = [
    { key: 'chatting', label: 'Active chats', value: '3' },
    { key: 'pending', label: 'To-do chats', value: '2' },
    { key: 'comments', label: 'Pending comments', value: '0' },
  ]
  return (
    <View class="gap-2">
      <StatStrip
        testID="strip-press"
        fill
        accessibilityLabel="On my plate"
        items={cells.map((cell) => ({ label: cell.label, value: cell.value, onPress: () => opened.set(cell.label), testID: `strip-press-${cell.key}` }))}
      />
      <Text testID="strip-press-opened" class={`${TEXT_SIZE.small} text-muted-foreground`}>{opened() ? `Opened: ${opened()}` : ' '}</Text>
    </View>
  )
}
```

### Inline StatStrip

variant="inline": no card, one line of “label value” at the same size, centered on one line, with a muted value one step quieter. The default size="sm" is 13pt with the height of a small control, for the line under a PageIntro title; size="xs" is 12pt and as tall as its text, for a spot that already has a line height such as a card’s title row (“First online” on the dashboard’s Today card).

```tsx
import { Text, View } from 'nsh'
import { EMPTY_VALUE, StatStrip, TEXT_SIZE } from 'nacre-ui'

export function StatStripInline() {
  return (
    <View class="gap-3">
      <StatStrip
        testID="strip-inline-body"
        variant="inline"
        items={[
          { label: 'First online', value: '09:02' },
          { label: 'Suspended', value: EMPTY_VALUE, muted: true },
        ]}
      />
      <View class="flex-row items-center justify-between gap-3 w-80 max-w-full">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Working today</Text>
        <StatStrip testID="strip-inline-small" variant="inline" size="xs" items={[{ label: 'First online', value: '08:12', testID: 'strip-small-first' }]} />
      </View>
    </View>
  )
}
```

### Needs attention

attention takes the reason in a few words: a warning icon appears before the title, the border turns to the warning color, and resting the pointer on the icon shows the reason. It also opens when the keyboard reaches a pressable card; on a card you cannot press, the icon takes the Tab stop. When the card is selected the border and the icon stay, and the check still shows at the end of the title row. Tray cells joined into one strip have no border of their own, so they only get the icon. Use delta, not attention, for a metric getting better or worse.

Phone: attention takes the reason in a few words: a warning icon appears before the title, the border turns to the warning color, and tapping the icon shows the reason. Use delta, not attention, for a metric getting better or worse.

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre-ui'

export function StatCardAttention() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard testID="stat-attention" title="In queue" value="12" attention="Over the limit of 10" onPress={() => {}} />
      <StatCard title="Online agents" value="42" onPress={() => {}} />
      <StatCard title="Satisfaction" value="96.2%" onPress={() => {}} />
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus a pressable card (with onPress) and the help question mark |
| Space / Return | Press the card (toggle selection) |

## Accessibility

- The accessible name is “title value”, with the full number from fullValue when the value is abbreviated, and an empty placeholder reads as “No data”; a pressable card has role button, its name goes on with the change and the note, and selected announces the selected state. With attention the reason is read once: a pressable card says “title, reason, value”, and on other cards the icon says it.
- Color alone doesn’t say whether a change is good: write the full direction and amount in delta’s label (“+5.0% vs. yesterday”).

## Do / Don’t

**Do**

- Place it on plane
- Let the metric’s direction decide whether a change is good (tone); use market for price moves
- Give cards in a row the same structure (all with or all without secondary metrics)
- Write empty values as EMPTY_VALUE with muted; write zero as usual
- Abbreviate numbers that often do not fit, and pass the full number as fullValue

**Don’t**

- Place it directly on a white background
- Put long text or charts in the card (use viz for sparklines)

## API

### StatCard

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'tile' \| 'tray'` | `'tile'` | `tile`: title, big number and period-over-period change, with secondary metrics stacked below a divider. `tray`: two sections split by a full-width divider; title, big number, change pill and sparkline on top, secondary metrics below. Put a row of them in StatCardGroup so the dividers and secondary metrics each line up. Desktop only; phones use `tile`. |
| `title` * | `string` | — | Metric name, on one line. Truncates when it doesn’t fit, and shows in full on hover. |
| `value` | `string` | — | The formatted value. Omit it while loading; a skeleton of the same height is drawn. When it does not fit it goes from 30pt (28 on phones) to 20pt, and only then is it truncated, with the full number on hover; the card keeps its height. Abbreviate values that are often this long (“12.3M”) and pass the full number as `fullValue`. |
| `fullValue` | `string` | — | The full number (“12,345,678”) when `value` is abbreviated: shown on hover and read by screen readers. |
| `help` | `string` | — | Explains how the metric is calculated; puts a question mark after the title. |
| `delta` | `StatDelta` | — | Change compared with the previous period. |
| `extra` | `StatExtra[]` | — | Secondary metrics, below the divider. |
| `muted` | `boolean` | — | The value is an empty placeholder (`EMPTY_VALUE`): one shade lighter, regular weight, announced as “No data”. 0 is a real number, so don’t set this for it. |
| `attention` | `string` | — | The reason this number needs attention, in a few words (“Over the limit of 10”): a warning icon appears before the title and the border turns to the warning color. Rest the pointer on the icon to see the reason, or tap it on a phone. When the keyboard reaches a pressable card, the reason opens on its own and screen readers say it after the title. On a card that can’t be pressed, the icon takes the Tab stop and says it. Cells joined into one strip have no border of their own and only get the icon. Use delta, not this, for a number getting better or worse. |
| `note` | `string` | — | One line of explanation at the bottom of the card: why there is no value, or why it can’t be pressed. |
| `icon` | `IconName` | — | Small icon tile before the title, giving each card in a row its own mark. If you use it, give it to the whole row. |
| `viz` | `JSX.Element` | — | Sparkline or other mini chart: `tile` puts it at the top right, and phones drop the trend block when it is present; `tray` puts it to the right of the number, bottom aligned, and leaves it out when it doesn’t fit. |
| `selected` | `boolean` | — | The current item: light fill and a check mark at the end of the title row. Set it (true or false) on every selectable card; cards without it reserve no space for the check. |
| `onPress` | `() => void` | — | When given, the whole card is a button: switch the metric of a trend chart, or filter by this status. |
| `disabled` | `boolean` | `false` | Can’t be pressed for now: the whole card is at 40%, with no hover or pressed state. State the reason in note. |
| `class` | `string` | — | Layout classes for the root (width, margin, flex). |
| `testID` | `string` | — | Test identifier for the root. The big number is `${testID}-value`, the change is `${testID}-delta` and `${testID}-trend`, the check is `${testID}-check`, the question mark is `${testID}-help` and the attention icon is `${testID}-attention`. |

\* required

### StatCardGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` * | `JSX.Element` | — | A row of StatCard, all with the same variant. |
| `variant` | `'separate' \| 'joined'` | `'separate'` | `separate`: several cards laid out apart, spaced by --space-panel. `joined`: merged into one flat panel with a vertical hairline between cells and secondary metrics below a single horizontal line running across, for the first row of a page’s main area; cards use `variant="tray"`. Desktop only; phones still lay them out apart. |
| `joined` | `boolean` | — | Deprecated. Use `variant="joined"`. |
| `class` | `string` | — | Layout classes for the root (width, outer margin). |
| `testID` | `string` | — | Test identifier for the root. When joined into one, the inner layer is `${testID}-cells`. |

\* required

### StatStrip

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly StatFigure[]` | — | Several figures in a row, measured on the same basis. Do not repeat labels. |
| `variant` | `'tile' \| 'inline'` | `'tile'` | `tile`: in a card, a small label above and a size 20 number below, as a section of its own. `inline`: no card, a single “label value” line following the page title as an added note. |
| `size` | `'xs' \| 'sm' \| 'body' \| 'small'` | `'sm'` | Applies to `inline` only. `sm`: size 13, with a row height leaving room for small controls, as an added line under the page title. `xs`: size 12 with the row height following the text, for places that already have a row height such as a card title row (“First online 08:12” on a dashboard’s “Today” card). `body` and `small` are old forms equal to `sm` and `xs`. |
| `fill` | `boolean` | — | Applies to `tile` only: cells share the whole row equally (so that a row spanning the page with few cells does not bunch up on the left, as in the “On your plate” block of a dashboard). |
| `trailing` | `JSX.Element` | — | End of the row (right aligned): a number that needs attention, or an action. |
| `accessibilityLabel` | `string` | — | Accessible name of the whole strip (“Today”). |
| `class` | `string` | — | Layout classes for the root (width, margin, flex). |
| `testID` | `string` | — | Test identifier for the root. |

\* required

## Related

- Card (card)
- Skeleton (skeleton)
- Tooltip (tooltip)
