# Skeleton

> A placeholder block for first-load content (fill-strong fill, pulsing; no pulse with reduced motion). Size and corner radius come from class, widths computed from data from style, so the blocks take the shape of the real content and nothing jumps when data arrives. A load that ends quickly should not flash a skeleton: delayed keeps it transparent for SKELETON_DELAY (300ms) after it mounts.

Status: stable, Components: Skeleton, SkeletonRows

## Import

```tsx
import { Skeleton, SkeletonRows } from 'nacre-ui'
```

## Usage

One Skeleton is one block: give it the same height and width as the real text line with h-* / w-*.

```tsx
import { View } from 'nsh'
import { Skeleton } from 'nacre-ui'

export function SkeletonUsage() {
  return (
    <View class="w-80 max-w-full gap-2" accessible accessibilityLabel="Loading…" accessibilityState={{ busy: true }}>
      <Skeleton testID="demo-skeleton-line" class="h-2.5 w-full" />
      <Skeleton class="h-2.5 w-5/6" />
      <Skeleton class="h-2.5 w-2/3" />
    </View>
  )
}
```

## Examples

### List row

The avatar uses rounded-full; the title and subtitle are one long, one short. The row height matches a real ListRow.

```tsx
import { View } from 'nsh'
import { Skeleton, TOUCH } from 'nacre-ui'

export function SkeletonListRow() {
  return (
    <View class={`${TOUCH ? 'w-full p-1.5' : 'w-70 max-w-full rounded-xl border border-border p-1.25'} gap-0.5`} accessible accessibilityLabel="Loading…" accessibilityState={{ busy: true }}>
      {[0, 1, 2].map(() => (
        <View class="h-13 px-2.5 flex-row items-center gap-2.5">
          <Skeleton class="w-5.5 h-5.5 rounded-full" />
          <View class="flex-1 gap-2">
            <Skeleton class="h-3 w-1/2" />
            <Skeleton class="h-2.5 w-3/4" />
          </View>
        </View>
      ))}
    </View>
  )
}
```

### Card

The stat card’s title, value and change each get a block; the card frame is drawn as usual.

```tsx
import { View } from 'nsh'
import { Card, Skeleton, TOUCH } from 'nacre-ui'

export function SkeletonCard() {
  return (
    <View classList={{ 'flex-row gap-(--space-section) p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH, 'gap-3': TOUCH }} accessible accessibilityLabel="Loading…" accessibilityState={{ busy: true }}>
      {[0, 1, 2].map(() => (
        <View class="flex-1">
          <Card variant="tile" size="sm">
            <Skeleton class="h-3 w-16" />
            <Skeleton class="h-6 w-24" />
            <Skeleton class="h-2.5 w-20" />
          </Card>
        </View>
      ))}
    </View>
  )
}
```

### Grouped blocks with SkeletonRows

Record cards, candidates or ticket cards still loading: variant="block", height matches the real card and gap matches the real list spacing; the radius follows the height, the same as Card from 56 up and a list row below 48. The whole group pulses together. delayed keeps it transparent for 300ms after it mounts; Reload mounts it again.

```tsx
import { View, signal } from 'nsh'
import { Button, SkeletonRows } from 'nacre-ui'

export function SkeletonRowsBlock() {
  const round = signal(0)
  return (
    <View class="w-80 max-w-full gap-3">
      {/* delayed：每次重新挂上先透明 300ms，接口很快返回时不闪 */}
      <Each of={[round()]} key={(n) => n}>
        {() => <SkeletonRows testID="demo-rows-block" variant="block" count={2} height={56} delayed />}
      </Each>
      <View class="flex-row">
        <Button testID="demo-rows-block-reload" size="sm" variant="outline" onPress={() => round.update((n) => n + 1)}>
          Reload
        </Button>
      </View>
    </View>
  )
}
```

### Icon with two lines

variant="media": notifications use a square icon, the chat list uses a round avatar with a fixed row height (same as the real row, no gap between rows), and call groups have no leading image.

```tsx
import { View } from 'nsh'
import { SkeletonRows } from 'nacre-ui'

export function SkeletonRowsMedia() {
  return (
    <View class="w-80 max-w-full gap-6">
      <SkeletonRows testID="demo-rows-media" variant="media" leadingShape="square" count={2} />
      <SkeletonRows testID="demo-rows-avatar" variant="media" leadingSize={40} height={80} count={2} />
      <SkeletonRows testID="demo-rows-text" variant="media" leadingShape="none" count={1} />
      {/* count 0：一行都不画（列表还没有数据时也不会多出一行灰条） */}
      <SkeletonRows testID="demo-rows-empty" variant="media" count={0} />
    </View>
  )
}
```

### Title with two lines

variant="lines": a title, a short meta line and a line of body text, as in knowledge base entries.

```tsx
import { SkeletonRows } from 'nacre-ui'

export function SkeletonRowsLines() {
  return <SkeletonRows testID="demo-rows-lines" variant="lines" count={3} class="w-80 max-w-full" />
}
```

### Loading transition

The first load shows a skeleton, replaced by real content when data arrives; placeholder and content are the same height, so nothing jumps.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, Button, Skeleton, TEXT_SIZE, SeparatedText } from 'nacre-ui'

export function SkeletonLoading() {
  const loading = signal(true)
  return (
    <View class="gap-3">
      <View
        testID="demo-skeleton-region"
        class="w-70 max-w-full h-13 px-2.5 flex-row items-center gap-2.5 rounded-xl border border-border"
        accessible={loading()}
        accessibilityLabel={loading() ? 'Loading…' : undefined}
        accessibilityState={{ busy: loading() }}
      >
        <If
          when={!loading()}
          else={
            <>
              <Skeleton class="w-5.5 h-5.5 rounded-full" />
              <View class="flex-1 gap-2">
                <Skeleton class="h-3 w-1/2" />
                <Skeleton class="h-2.5 w-3/4" />
              </View>
            </>
          }
        >
          <Avatar name="Lin Jiayi" size={22} />
          <View class="flex-1 gap-0.5">
            <Text class={`${TEXT_SIZE.body} text-foreground`}>Lin Jiayi</Text>
            <SeparatedText parts={['HK stock account opening', 'Tier 1']} class={`${TEXT_SIZE.caption} text-muted-foreground`} />
          </View>
        </If>
      </View>
      <View class="flex-row">
        <Button testID="demo-skeleton-toggle" size="sm" variant="outline" onPress={() => loading.update((v) => !v)}>
          {loading() ? 'Simulate data arrival' : 'Reload'}
        </Button>
      </View>
    </View>
  )
}
```

## Accessibility

- Skeleton blocks are not in the accessibility tree. SkeletonRows and PanelLoading report “Loading…” and busy themselves; for a layout built from Skeleton, put accessible, accessibilityLabel and accessibilityState={{ busy: true }} on its container.

## Do / Don’t

**Do**

- Match the row height and column width of the real content
- Use skeletons only on first load (when there is no previous data)
- Show about as many skeleton rows as the real content fills, and only what is in view
- Show the skeleton only after SKELETON_DELAY of loading (delayed, or delayed(when) for your own state)
- Let one container pulse a group of bars, with pulse={false} on each bar
- Use SkeletonRows for grouped blocks, icon-with-two-lines rows and title-with-two-lines rows; build other shapes from Skeleton

**Don’t**

- Swap the whole block for a skeleton on paging or refresh (keep the old data and show loading)
- Use brand colors or custom animation on skeleton blocks
- Show only a skeleton after several seconds of loading (show an error or retry)

## API

### Skeleton

| Prop | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | — | Layout classes such as size and corner radius: `h-3 w-1/2`, `rounded-full`. |
| `style` | `StyleProp<ViewStyle>` | — | Size and position given directly (a width computed from data), saving a fixed-width View around it. |
| `testID` | `string` | — | Test identifier. |
| `pulse` | `boolean` | — | Pulse on its own (default). Pass false for a group of gray bars whose outer container pulses them together, so only one animation runs per screen. |
| `delayed` | `boolean` | — | Stay transparent for SKELETON_DELAY after mounting, so there is no flash when loading finishes quickly. |

\* required

### SkeletonRows

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `SkeletonRowsVariant` | — | Shape of the rows: - block (default): equal-height blocks (cards, records or options that have not arrived), with the height set by height - media: a leading graphic (avatar, icon; avatars are round, use circle, icons use square) plus one long and one short line of text (notifications, conversations, call groups); `leadingShape="none"` leaves only the two lines - lines: a title line, a short description line and a body line (knowledge base entries) |
| `shape` | `SkeletonRowsVariant` | `'block'` | Deprecated. Use `variant`. |
| `count` | `number` | `3` | Number of rows, 3 by default. 0 draws nothing. |
| `height` | `number` | `56` | block: height of each block in points, 56 by default. media: when given, a fixed row height with content centered vertically and no space between rows (list rows packed together, the same height as real rows). Without it the height follows the content, with 16 between rows. |
| `radius` | `'md' \| 'lg' \| 'xl'` | — | Corner radius of block: md 8 (list rows), lg 10 (small blocks), xl the same as Card (14 on desktop, 18 on phones). By default it follows height: xl from 56, lg from 48, md when shorter. Set it when it differs from the real content. |
| `gap` | `number` | — | Space between rows in points, 6 for block and 16 for media and lines by default. Set it when the real list is spaced differently, so nothing jumps when data arrives. |
| `leadingShape` | `'circle' \| 'square' \| 'none'` | — | Leading graphic for media: a round avatar, a square icon or none. Defaults to circle. |
| `leading` | `'circle' \| 'square' \| 'none'` | — | Deprecated. Use `leadingShape`. |
| `leadingSize` | `number` | — | Side length of the media leading graphic in points, 32 by default. |
| `delayed` | `boolean` | — | Stay transparent for SKELETON_DELAY after mounting, so there is no flash when the API returns quickly. |
| `accessibilityLabel` | `string` | — | Accessible name, “Loading…” by default. Give the full phrase when you can say what is loading (“Loading conversations”). |
| `class` | `string` | — | Additional layout classes (outer margin, width limit). |
| `testID` | `string` | — | Test identifier. Each row is `<testID>-row-` followed by its index. |

\* required

## Related

- EmptyState (empty-state)
- QueryTable (table)
- StatCard (stat-card)
