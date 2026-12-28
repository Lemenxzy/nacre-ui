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
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title="Chats handled" value="1,284" delta={{ label: '+5.0% vs. yesterday', trend: 'up', tone: 'good' }} />
      <StatCard title="Avg. response time" value="38s" delta={{ label: '+12.0% vs. yesterday', trend: 'up', tone: 'bad' }} />
    </View>
  )
}
```

## Examples

### Help and secondary metrics

help puts a question-mark explanation next to the title; the caller formats delta’s label, trend is the direction and tone is good or bad (the caller flips it for lower-is-better metrics); extra holds the secondary metrics below the divider, which can also carry help.

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre-ui'

export function StatCardDetail() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard
        title="Chats handled"
        help="Chats accepted today"
        value="1,284"
        delta={{ label: '+5.0% vs. yesterday', trend: 'up', tone: 'good' }}
        extra={[
          { label: 'Handled by agents', value: '932', help: 'Handled by an agent after transfer to a human' },
          { label: 'Handled by bot', value: '352' },
        ]}
      />
      <StatCard
        title="Avg. queue time"
        value="1m 12s"
        delta={{ label: '-8.0% vs. yesterday', trend: 'down', tone: 'good' }}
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

With onPress the card is a button: a faint border on hover, a slightly stronger border on press (no scaling), and a 1pt foreground border on the selected card.

Phone: With onPress it is a button: the outline darkens on press (no scaling), and the selected card gets a 1 pt foreground outline.

```tsx
import { View, signal } from 'nsh'
import { StatCard, TOUCH } from 'nacre-ui'

export function StatCardSelectable() {
  const metric = signal('sessions')
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title="Chats handled" value="1,284" selected={metric() === 'sessions'} onPress={() => metric.set('sessions')} />
      <StatCard title="Avg. response time" value="38s" selected={metric() === 'response'} onPress={() => metric.set('response')} />
      <StatCard title="Satisfaction" value="96.2%" selected={metric() === 'csat'} onPress={() => metric.set('csat')} />
    </View>
  )
}
```

### A row of tray cards (StatCardGroup)

variant="tray": a muted tray holds a raised card with the title, value and change, and the secondary metrics sit on the tray. Put a row of cards in StatCardGroup for equal heights and widths with --space-panel between them; when every card’s secondary metrics fit on one line they all lay out across, and when one does not (a narrow window, long labels) they all stack, so no card leaves an empty line at the bottom.

```tsx
import { Sparkline, StatCard, StatCardGroup } from 'nacre-ui'

export function StatCardTrayGroup() {
  return (
    <StatCardGroup>
      <StatCard
        variant="tray"
        title="Chats handled"
        value="128"
        delta={{ label: '+28.0%', trend: 'up', tone: 'good' }}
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
        delta={{ label: '-6.0%', trend: 'down', tone: 'good' }}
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

### Joined stat strip (StatCardGroup joined)

joined: a row of cards merges into one flat panel with a hairline between cells and the secondary metrics under one hairline running across; every cell’s top takes the tallest one’s height so that line stays straight. One layer lighter than a row of tray cards, for the first row of a page’s main area. Cards are still written as variant="tray". To color the change by direction instead of by good or bad, give tone rise or fall; the red and green follow setMarketColors, red up and green down by default, or green up and red down.

```tsx
import { StatCard, StatCardGroup } from 'nacre-ui'

export function StatCardJoinedGroup() {
  return (
    <StatCardGroup joined>
      <StatCard
        variant="tray"
        title="Chats handled"
        value="128"
        delta={{ label: '+28.0%', trend: 'up', tone: 'rise' }}
        extra={[
          { label: 'Online', value: '96' },
          { label: 'Calls', value: '32' },
        ]}
      />
      <StatCard
        variant="tray"
        title="Avg. response time"
        value="38s"
        delta={{ label: '-6.0%', trend: 'down', tone: 'fall' }}
        extra={[
          { label: 'First reply', value: '21s' },
          { label: 'Overdue', value: '3' },
        ]}
      />
    </StatCardGroup>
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
          { label: 'Suspended', value: '0s', muted: true },
        ]}
        trailing={<Button size="sm" variant="secondary">Reply</Button>}
      />
    </View>
  )
}
```

### Pressable, full-width StatStrip

Give a figure onPress and it becomes a button that opens the work behind the number: a faint fill on hover, one step darker on press, a focus ring, with the fill reaching 8 outward so the number does not move. fill spreads the figures evenly across the row, so a strip spanning the page does not bunch up at the left (“On my plate” on the dashboard). Mark zero counts muted; empty placeholders use the regular weight.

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
        items={cells.map((cell) => ({ label: cell.label, value: cell.value, muted: cell.value === '0', onPress: () => opened.set(cell.label), testID: `strip-press-${cell.key}` }))}
      />
      <Text testID="strip-press-opened" class={`${TEXT_SIZE.small} text-muted-foreground`}>{opened() ? `Opened: ${opened()}` : ' '}</Text>
    </View>
  )
}
```

### Inline StatStrip

variant="inline": no card, one line of “label value” at the same size, centered on one line, with a muted value one step quieter. It is 13pt by default with the height of a small control, for the line under a PageIntro title; size="small" is 12pt and as tall as its text, for a spot that already has a line height such as a card’s title row (“First online” on the dashboard’s Today card).

```tsx
import { Text, View } from 'nsh'
import { StatStrip, TEXT_SIZE } from 'nacre-ui'

export function StatStripInline() {
  return (
    <View class="gap-3">
      <StatStrip
        testID="strip-inline-body"
        variant="inline"
        items={[
          { label: 'First online', value: '09:02' },
          { label: 'Suspended', value: '–', muted: true },
        ]}
      />
      <View class="flex-row items-center justify-between gap-3 w-80 max-w-full">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Working today</Text>
        <StatStrip testID="strip-inline-small" variant="inline" size="small" items={[{ label: 'First online', value: '08:12', testID: 'strip-small-first' }]} />
      </View>
    </View>
  )
}
```

### Empty and loading

muted dims the value to the placeholder color, and note gives the reason; without value, the number area is a skeleton. icon gives each card a visual anchor, and the change direction becomes a small arrow next to the number.

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre-ui'

export function StatCardStates() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title="First contact resolution" value="– –" muted note="Unavailable under current filters" />
      <StatCard title="Satisfaction" />
      <StatCard icon="headset" title="Online agents" value="42" delta={{ label: '+3 vs. yesterday', trend: 'up' }} />
    </View>
  )
}
```

### Needs attention

attention takes the reason in a few words: a warning icon appears before the title, the border turns to the warning color, and resting the pointer on the icon shows the reason. It also opens when the keyboard reaches a pressable card; on a card you cannot press, the icon takes the Tab stop. When the card is selected the border shows the selection and the icon stays. Tray cells joined into one strip have no border of their own, so they only get the icon. Use delta, not attention, for a metric getting better or worse.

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

- The accessible name is “title value”. With attention the reason is read once: a pressable card says “title, reason, value”, and on other cards the icon says it. A pressable card has role button, and selected announces the selected state.
- Color alone doesn’t say whether a change is good: write the full direction and amount in delta’s label (“+5.0% vs. yesterday”).

## Do / Don’t

**Do**

- Place it on plane
- Let the metric’s direction decide whether a change is good (tone)
- Give cards in a row the same structure (all with or all without secondary metrics)

**Don’t**

- Place it directly on a white background
- Put long text or charts in the card (use viz for sparklines)

## API

### StatCard

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'tile' \| 'tray'` | — | `tile`（默认）：一张平面板，副指标在分隔线下； `tray`：托盘式：凸起的内卡放标题、大数与环比胶囊，下沉的托盘放副指标，主次靠面的高低分开。只在桌面，手机按 tile |
| `title` * | `string` | — |  |
| `value` | `string` | — | 已格式化的值；加载中不给 |
| `help` | `string` | — |  |
| `delta` | `StatDelta` | — |  |
| `extra` | `StatExtra[]` | — |  |
| `muted` | `boolean` | — | 值是空占位（--） |
| `attention` | `string` | — | 这个数需要注意时给一句原因（「超过上限 10 个」）：标题前出警示图标，卡片描边换成提醒色。指针停在图标上看原因，手机点图标看； 键盘走到可点的卡上时原因自己弹出，读屏跟在标题后面念。不可点的卡，图标自己能停 Tab，原因由它念。 拼在一起的托盘格没有自己的描边，只出图标；好坏变化用 delta，不用它 |
| `note` | `string` | — |  |
| `icon` | `IconName` | — | 标题前的着色小图标块（看板指标卡：图标给每张卡一个视觉锚点） |
| `viz` | `JSX.Element` | — | 迷你图（如 Sparkline）：平面卡放右上、有它时不画趋势方块；托盘格放在数字右边、底边对齐 |
| `selected` | `boolean` | — | 可点的卡（留言记录的状态切换）：当前项 selected |
| `onPress` | `() => void` | — |  |
| `testID` | `string` | — |  |

\* required

### StatCardGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` * | `JSX.Element` | — |  |
| `class` | `string` | — | 附加类（外边距） |
| `testID` | `string` | — |  |
| `joined` | `boolean` | — | 拼接式：一排卡合成一个平面板，格与格之间一根发丝竖线，副指标在一根贯穿的发丝横线下。 比一排托盘卡轻一层（没有托盘、没有内卡），适合页面上主区的第一行指标。卡用 variant="tray" 写，进了 joined 的组按格画 |

\* required

### StatStrip

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly StatFigure[]` | — |  |
| `variant` | `'tile' \| 'inline'` | — | `tile`（默认）：一张卡里小标签在上、20 号数字在下，自成一段； `inline`：不套卡、一行「标签 值」，跟在页面标题下面当一句补充 |
| `size` | `'body' \| 'small'` | `'body'` | 只对 `inline` 生效。`body`（默认）：13 号，行高按小号控件留足，跟在页面标题下当一行补充； `small`：12 号、行高随字，放进卡片标题行这类已有行高的位置（看板「今日」卡的「首次上线 08:12」） |
| `fill` | `boolean` | — | 只对 `tile` 生效：各格平分整行（一行横跨整页、格子少时不全挤在左边，看板「手上的事」） |
| `trailing` | `JSX.Element` | — | 行尾（右对齐）：一个要处理的数或一个动作 |
| `accessibilityLabel` | `string` | — | 整条的读屏名（「今天」） |
| `testID` | `string` | — |  |

\* required

## Related

- Card (card)
- Skeleton (skeleton)
- Tooltip (tooltip)
