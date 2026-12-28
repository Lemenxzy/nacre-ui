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

Use marker’s status colors for stages that carry meaning, like a call’s; mark the stage in progress current, which adds a same-color ring 1pt away from the dot and reports the current step. Text such as “Current” goes in content. md suits detail panels, with one step more spacing.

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

### More below

continues: the last item keeps its connector and spacing so it joins the next Timeline. When loading by page, set it while there is another page; in a virtual list with one single-item Timeline per row, set it on every row but the last. Keep the time and dot columns the same width in every row: pass the same timeWidth when time is at the start, and don’t mix step markers with plain dots. It has no effect above a “Show more” row.

```tsx
import { View, signal } from 'nsh'
import { Button, Timeline } from 'nacre-ui'

export function TimelineContinues() {
  const all = [
    'v5 Lin Jiayi changed the reply tone',
    'v4 Zhou Ya added two handoff rules',
    'v3 Zhou Ya turned off night replies',
    'v2 Lin Jiayi switched the knowledge base',
  ]
  const shown = signal(2)
  return (
    <View class="w-80 max-w-full gap-3 items-start">
      <View class="self-stretch">
        <Each of={all.slice(0, shown())} key={(content) => content}>
          {(content, index) => (
            <Timeline
              size="md"
              timePlacement="start"
              timeWidth={36}
              continues={index() < all.length - 1}
              items={[{ id: 'row', testID: `timeline-continues-${index()}`, time: `09:${String(40 - index() * 5).padStart(2, '0')}`, marker: index() === 0 ? 'strong' : 'subtle', content: content() }]}
            />
          )}
        </Each>
      </View>
      <Button testID="timeline-continues-more" size="sm" variant="secondary" onPress={() => shown.set(shown() === 2 ? all.length : 2)}>
        {shown() === 2 ? 'Load more' : 'Start over'}
      </Button>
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

orientation="horizontal": progress from left to right (account opening stages, transfer stages). The dot and the title share a row and content (time, IP) sits under the title, aligned with its left edge; the connector into a reached step (success / done) takes the success color. With content the title is a muted label; without it the title is the step name (foreground when reached, muted when not); with no title the content sits on the dot’s row. connector defaults to fill, stretching across the space between steps with gap written in the middle (how long the step took); use compact in a card header, where each segment is 20 wide and the row wraps.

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
          { id: 'a', content: 'Submitted', marker: 'done', testID: 'timeline-untitled-a' },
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

### One item, no items

A single item is just the dot, with no connector. With no items Timeline draws nothing: the section around it shows an EmptyState that says what is missing.

```tsx
import { View } from 'nsh'
import { EmptyState, Timeline } from 'nacre-ui'
import type { TimelineItem } from 'nacre-ui'

export function TimelineFewItems() {
  const one: TimelineItem[] = [{ id: 'a', time: '2026-11-04 18:45', marker: 'strong', content: 'Customer created the ticket', testID: 'timeline-single-node' }]
  const none: TimelineItem[] = []
  return (
    <View class="flex-row flex-wrap items-start gap-8">
      <View class="w-60 max-w-full">
        <Timeline testID="timeline-single" items={one} />
      </View>
      <View class="w-60 max-w-full">
        <If when={none.length > 0} else={<EmptyState testID="timeline-none" size="sm" title="No activity yet" />}>
          <Timeline items={none} />
        </If>
      </View>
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
- In a long list with one Timeline per row, give continues on every row but the last so the connector runs on

**Don’t**

- Use it as a wizard (switch steps with Tabs or a segmented control)
- Give every item an accent color
- Put editable forms in a Timeline

## API

### Timeline

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly TimelineItem[]` | — | The caller orders them from top to bottom (newest at the top or the bottom). |
| `size` | `'sm' \| 'md'` | — | sm (default): for a right column, 8 between dot and body and 10 between nodes. md: for a detail panel, 12 between dot and body and 12 between nodes. |
| `timePlacement` | `'top' \| 'start'` | — | Where the time goes: top (default) on a line above the body; start in a column left of the dot (right aligned, tabular numbers, like the activity timeline in back-office operation logs), with time, dot and the first line of the body on the same center line. |
| `timeWidth` | `number` | — | Width of the time column with start. Without it, the widest of the items’ times is used (measured, not estimated). |
| `collapseAfter` | `number` | — | Collapse when there are more items than this: only the first N are laid out, with a “Show M more” row below that becomes “Collapse” in the same place once expanded (ticket handling history, activity timeline). While collapsed no connector is drawn below item N. Without it nothing collapses. |
| `continues` | `boolean` | — | More follows the last item: it keeps its connector and spacing so it joins the next `Timeline`. When loading by page, remove it once the last page arrives. In a virtual list with one single-item `Timeline` per row, set it on every row but the last. The time and marker columns must be equally wide in every row: pass the same `timeWidth` when time is at the start, and don’t mix step markers (done, current, end, failed) with plain ones. Vertical only. Ignored when `collapseAfter` can fold the list, because the toggle row comes next. |
| `defaultExpanded` | `boolean` | — | Whether a collapsed timeline starts expanded. Defaults to no. |
| `onExpandedChange` | `(expanded: boolean) => void` | — | Called when it is expanded or collapsed. |
| `orientation` | `'vertical' \| 'horizontal'` | — | horizontal: a left-to-right step bar (account opening progress, position transfer stages). Dot and title share a row, and content sits below the title, aligned with its left edge. The connector into a reached step (marker success / done) is drawn in the success color, the rest in hairline gray. Without content the title is the step name: foreground color when reached, gray when not (subtle / end / muted). With content the title is a small gray label with the value below. time, timePlacement, collapseAfter and size apply to vertical only. |
| `connector` | `'fill' \| 'compact'` | — | Horizontal connectors: fill (default) stretches across the space between steps and can carry a gap note; compact makes each segment 20 wide and wraps when they do not fit (a stage bar in a card header). |
| `testID` | `string` | — | Test identifier, set on the whole timeline. Each entry uses its own testID. |

\* required

## Related

- DescriptionList (description-list)
- Message timeline (chat-timeline)
