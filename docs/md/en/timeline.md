# Timeline

> A column of nodes in time order: ticket activity, the stages of a call. It only draws the dots and connectors (none after the last item, a ring around the current node); the caller supplies the content and the order (newest first or last). orientation="horizontal" lays it out as steps from left to right (account opening, transfer progress).

Status: experimental, Components: Timeline

## Import

```tsx
import { Timeline } from 'nacre-ui'
```

## Usage

Give each item an id, a time (pre-formatted, on the line above the content) and content; mark the newest with marker="strong" and history with subtle. The dot sits on the middle of the first line, and no connector is drawn below the last item.

```tsx
import { View } from 'nsh'
import { Timeline } from 'nacre-ui'

export function TimelineUsage() {
  return (
    <View class="w-80 max-w-full">
      <Timeline
        testID="timeline-usage"
        items={[
          {
            id: '3',
            time: '2026-11-05 14:20',
            marker: 'strong',
            content: 'Jiayi Lin marked the ticket as finished',
            testID: 'timeline-usage-first',
          },
          { id: '2', time: '2026-11-05 10:02', marker: 'subtle', content: 'Siyuan Chen took over' },
          { id: '1', time: '2026-11-04 18:45', marker: 'subtle', content: 'Customer created the ticket', testID: 'timeline-usage-last' },
        ]}
      />
    </View>
  )
}
```

## Examples

### Stages and the current node

Use marker’s status colors for stages that carry meaning, like a call’s; mark the stage in progress current, which adds a same-color ring around the dot and reports the current step. Text such as “Current” goes in content. md suits detail panels, with one step more spacing.

```tsx
import { Text, View } from 'nsh'
import { Timeline, TEXT_SIZE } from 'nacre-ui'

export function TimelineCurrent() {
  return (
    <View class="w-80 max-w-full">
      <Timeline
        testID="timeline-current"
        size="md"
        items={[
          { id: 'ivr', marker: 'default', content: 'Entered IVR' },
          { id: 'queue', marker: 'muted', content: 'Queued, 32s' },
          {
            id: 'talk',
            marker: 'success',
            current: true,
            testID: 'timeline-current-node',
            content: (
              <View class="flex-row items-baseline gap-1.5">
                <Text class={`${TEXT_SIZE.small} text-foreground`}>On call</Text>
                <Text class={`${TEXT_SIZE.caption} text-success-text`}>Current</Text>
              </View>
            ),
          },
        ]}
      />
    </View>
  )
}
```

### Time at the start

timePlacement="start" puts the time in a column left of the dot (right-aligned, tabular figures, caption muted); the dot, the time and the first line of the content share one vertical center and the connector runs on to the next item. The column is as wide as the widest time (measured, not estimated), or fixed with timeWidth. Use it for day-grouped lists whose times are just “HH:mm”, so the dots line up across rows.

```tsx
import { View } from 'nsh'
import { Timeline } from 'nacre-ui'

export function TimelineTimeStart() {
  return (
    <View class="w-80 max-w-full">
      <Timeline
        testID="timeline-start"
        timePlacement="start"
        items={[
          { id: 'c', time: '14:20', marker: 'subtle', testID: 'timeline-start-0', content: 'Signed in to the app' },
          { id: 'b', time: '09:05', marker: 'subtle', testID: 'timeline-start-1', content: 'Viewed holdings' },
          { id: 'a', time: '2026-11-04 18:45', marker: 'subtle', testID: 'timeline-start-2', content: 'Submitted a deposit request' },
        ]}
      />
    </View>
  )
}
```

### Collapse

collapseAfter={N}: beyond N items only the first N show, followed by a “Show M more” row that becomes “Collapse” once expanded, so it toggles both ways. The toggle lines up with the content’s left edge, and no connector is drawn below item N while folded. defaultExpanded sets the initial state.

```tsx
import { View, signal } from 'nsh'
import { Button, Timeline } from 'nacre-ui'

export function TimelineCollapse() {
  const steps = [
    'Lin Jiayi marked the ticket resolved',
    'Zhou Ya replied to the customer',
    'Assigned to Zhou Ya',
    'Escalated to a major complaint',
    'Customer created the ticket',
  ]
  // 方向可在挂载后切（按窗口宽在横排、竖排间换）：切走再切回，展开过的记录仍展开
  const horizontal = signal(false)
  return (
    <View class="w-80 max-w-full gap-3 items-start">
      <Button testID="timeline-collapse-orientation" size="sm" variant="secondary" onPress={() => horizontal.update((v) => !v)}>
        Toggle orientation
      </Button>
      <Timeline
        testID="timeline-collapse"
        collapseAfter={3}
        orientation={horizontal() ? 'horizontal' : 'vertical'}
        connector="compact"
        items={steps.map((content, i) => ({ id: String(i), time: `11-06 09:${String(40 - i * 5).padStart(2, '0')}`, marker: i === 0 ? 'strong' : 'subtle', content, testID: `timeline-collapse-${i}` }))}
      />
    </View>
  )
}
```

### Approval steps

For ordered steps such as an approval flow: nodes already passed use marker="done" (a solid success circle with a check), the step in progress current (a brand ring with a solid dot, reported as the current step), and the last one end (a hollow circle) for the end of the flow; rejected or terminated nodes and ends use failed (a solid destructive circle with a cross). All four are 14pt square; once any is used, every dot centers in a 14pt column. Put the step name in title and the time or notes in content; the current node’s elapsed time goes in tag (warning soft by default), right after the title, on the first line’s center line.

```tsx
import { Text, View } from 'nsh'
import { Timeline, TEXT_SIZE, SeparatedText } from 'nacre-ui'

export function TimelineSteps() {
  const time = (text: string) => <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{text}</Text>
  return (
    <View class="flex-row flex-wrap gap-8">
      <View class="w-80 max-w-full">
        <Timeline
          testID="timeline-steps"
          size="md"
          items={[
            { id: 'submit', marker: 'done', testID: 'timeline-steps-done', title: 'Jiayi Lin submitted the request', content: time('2026-11-05 09:30') },
            {
              id: 'review',
              marker: 'current',
              testID: 'timeline-steps-current',
              title: 'First review',
              tag: { label: 'Waiting 3 hours', testID: 'timeline-steps-tag' },
              content: time('2026-11-05 09:31'),
            },
            { id: 'end', marker: 'end', testID: 'timeline-steps-end', title: <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>End of flow</Text> },
          ]}
        />
      </View>
      <View class="w-80 max-w-full">
        <Timeline
          testID="timeline-steps-rejected"
          size="md"
          items={[
            { id: 'submit', marker: 'done', title: 'Jiayi Lin submitted the request', content: time('2026-11-05 09:30') },
            {
              id: 'review',
              marker: 'failed',
              testID: 'timeline-steps-failed',
              title: <SeparatedText parts={['First review', 'Rejected']} class={`${TEXT_SIZE.small} text-destructive-text`} />,
              content: time('2026-11-05 11:02'),
            },
            { id: 'end', marker: 'failed', title: 'End of flow, Rejected' },
          ]}
        />
      </View>
    </View>
  )
}
```

### Horizontal steps

orientation="horizontal": progress from left to right (account opening stages, transfer stages). The dot and the title share a row and content (time, IP) sits under the title, aligned with its left edge; the connector into a reached step (success / done) takes the success color. With content the title is a muted label; without it the title is the step name (foreground when reached, muted when not). connector defaults to fill, stretching across the space between steps with gap written in the middle (how long the step took); use compact in a card header, where each segment is 20 wide and the row wraps.

```tsx
import { Text, View } from 'nsh'
import { Timeline, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function TimelineHorizontal() {
  return (
    <View class="gap-4 w-[560px] max-w-full">
      <Timeline
        testID="timeline-horizontal"
        orientation="horizontal"
        items={[
          {
            id: 'submitted',
            title: 'Submitted',
            marker: 'success',
            gap: '2 hours',
            content: <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>2026-11-05 10:02</Text>,
            testID: 'timeline-horizontal-submitted',
          },
          {
            id: 'reviewed',
            title: 'Approved',
            marker: 'success',
            content: <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>2026-11-05 12:15</Text>,
            testID: 'timeline-horizontal-reviewed',
          },
          {
            id: 'opened',
            title: 'Opened',
            marker: 'subtle',
            tag: { label: 'Awaiting review', tone: 'warning', testID: 'timeline-horizontal-opened-tag' },
            content: <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{EMPTY_VALUE}</Text>,
            testID: 'timeline-horizontal-opened',
          },
        ]}
      />
      <View class="flex-row">
        <Timeline
          testID="timeline-compact"
          orientation="horizontal"
          connector="compact"
          items={[
            { id: 'a', title: 'Received', marker: 'success' },
            { id: 'b', title: 'Transferring', marker: 'success' },
            { id: 'c', title: 'Done', marker: 'subtle' },
          ]}
        />
      </View>
      {/* 不给标题：正文就是这一步，标签跟在正文后面 */}
      <Timeline
        testID="timeline-horizontal-untitled"
        orientation="horizontal"
        items={[
          { id: 'a', content: 'Submitted', marker: 'done' },
          { id: 'b', content: 'In review', marker: 'current', tag: { label: 'Waiting 3 hours', testID: 'timeline-untitled-tag' } },
        ]}
      />
      {/* 窄了折行：连线跟着后一步一起换行，不会剩一段横线挂在行尾 */}
      <View class="w-20">
        <Timeline
          testID="timeline-compact-narrow"
          orientation="horizontal"
          connector="compact"
          items={[
            { id: 'a', title: 'Received', marker: 'success', testID: 'timeline-narrow-a' },
            { id: 'b', title: 'Transferring', marker: 'success', testID: 'timeline-narrow-b' },
          ]}
        />
      </View>
    </View>
  )
}
```

### Long content

content can combine several lines and tags; the connector stretches with it and the dot stays on the first line.

```tsx
import { Text, View } from 'nsh'
import { Tag, Timeline, TEXT_SIZE } from 'nacre-ui'

export function TimelineRich() {
  return (
    <View class="w-70 max-w-full">
      <Timeline
        testID="timeline-rich"
        items={[
          {
            id: 'b',
            time: '2026-11-05 09:30',
            marker: 'warning',
            testID: 'timeline-rich-long',
            content: (
              <View class="gap-0.5">
                <Text class={`${TEXT_SIZE.small} text-foreground`}>
                  Ticket returned: the resolution lacks a screenshot of the customer’s confirmation. Add it and resubmit.
                </Text>
                <View class="flex-row items-center gap-1.5">
                  <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>Min Wang</Text>
                  <Tag label="QA" />
                </View>
              </View>
            ),
          },
          { id: 'a', time: '2026-11-04 16:12', marker: 'subtle', content: 'Resolution submitted' },
        ]}
      />
    </View>
  )
}
```

## Accessibility

- The container is a list; screen readers read each item’s time and content in order.
- The current node reports current (step); when color alone conveys status, say it in the content too.

## Do / Don’t

**Do**

- Use text-small for the first line of content so it lines up with the dot
- Write the status in the content when status colors carry meaning
- Fold beyond 5 items with collapseAfter={5}, which expands and collapses again
- Mark passed, current, final and rejected steps of an approval flow with done / current / end / failed

**Don’t**

- Use it as a wizard (switch steps with Tabs or a segmented control)
- Give every item an accent color
- Put editable forms in a Timeline

## API

### Timeline

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly TimelineItem[]` | — | 从上到下的顺序由调用方排（最新在顶或在底） |
| `size` | `'sm' \| 'md'` | — | sm（默认）：右栏，圆点与正文间 8、节点间 10；md：详情面板，间 12、节点间 12 |
| `timePlacement` | `'top' \| 'start'` | — | 时间放哪：top（默认）在正文上方一行；start 在圆点左侧一列（右对齐、等宽数字，同后台操作日志的行为时间线），圆点、时间、正文首行在同一条中线上 |
| `timeWidth` | `number` | — | start 时时间列的宽：不给就取各项时间里最宽的（量出来的，不估） |
| `collapseAfter` | `number` | — | 超过这么多条就折起来：只排前 N 条，下面一行「展开其余 M 条」，展开后同一处变「收起」（工单处理记录、行为时间线）。 折起时第 N 条下面不画连线。不给不折 |
| `defaultExpanded` | `boolean` | — | 折叠时一开始是否展开，默认否 |
| `onExpandedChange` | `(expanded: boolean) => void` | — | 展开 / 收起切换时回调 |
| `orientation` | `'vertical' \| 'horizontal'` | — | horizontal：从左到右的步骤条（开户进度、转仓阶段）。圆点与标题在一行，content 排在标题下面、和标题左缘对齐； 连线到达的一步（marker success / done）画成功色，其余发丝灰。没给 content 时标题就是步骤名：到达的前景色、 未到（subtle / end / muted）灰；给了 content 时标题是小标签（灰），值在下面。time、timePlacement、collapseAfter、size 只管竖排 |
| `connector` | `'fill' \| 'compact'` | — | 横排连线：fill（默认）撑满步骤间的空白，可带 gap 说明；compact 每段 20 宽、放不下就折行（卡片头里的阶段条） |
| `testID` | `string` | — |  |

\* required

## Related

- DescriptionList (description-list)
- Message timeline (chat-timeline)
