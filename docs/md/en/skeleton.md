# Skeleton

> A placeholder block for first-load content (muted fill, pulsing; no pulse with reduced motion). Size and corner radius come from class, widths computed from data from style, so the blocks take the shape of the real content and nothing jumps when data arrives. A load that ends quickly should not flash a skeleton: delayed keeps it transparent for SKELETON_DELAY (300ms) after it mounts.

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
    <View class="w-80 max-w-full gap-2">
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
    <View class={`${TOUCH ? 'w-full' : 'w-70 max-w-full rounded-xl border border-border'} p-1.5 gap-0.5`}>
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
    <View classList={{ 'flex-row gap-[21px] p-(--space-section) rounded-xl bg-plane': !TOUCH, 'gap-3': TOUCH }}>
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

Record cards, candidates or ticket cards still loading: shape="block", height matches the real card and gap matches the real list spacing; the whole group pulses together. delayed keeps it transparent for 300ms after it mounts; Reload mounts it again.

```tsx
import { View, signal } from 'nsh'
import { Button, SkeletonRows } from 'nacre-ui'

export function SkeletonRowsBlock() {
  const round = signal(0)
  return (
    <View class="w-80 max-w-full gap-3">
      {/* delayed：每次重新挂上先透明 300ms，接口很快返回时不闪 */}
      <Each of={[round()]} key={(n) => n}>
        {() => <SkeletonRows testID="demo-rows-block" shape="block" count={2} height={56} delayed />}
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

shape="media": notifications use a square icon, the chat list uses a round avatar with a fixed row height (same as the real row, no gap between rows), and call groups have no leading image.

```tsx
import { View } from 'nsh'
import { SkeletonRows } from 'nacre-ui'

export function SkeletonRowsMedia() {
  return (
    <View class="w-80 max-w-full gap-6">
      <SkeletonRows testID="demo-rows-media" shape="media" leading="square" count={2} />
      <SkeletonRows testID="demo-rows-avatar" shape="media" leadingSize={40} height={80} count={2} />
      <SkeletonRows testID="demo-rows-text" shape="media" leading="none" count={1} />
      {/* count 0：一行都不画（列表还没有数据时也不会多出一行灰条） */}
      <SkeletonRows testID="demo-rows-empty" shape="media" count={0} />
    </View>
  )
}
```

### Title with two lines

shape="lines": a title, a short meta line and a line of body text, as in knowledge base entries.

```tsx
import { SkeletonRows } from 'nacre-ui'

export function SkeletonRowsLines() {
  return <SkeletonRows testID="demo-rows-lines" shape="lines" count={3} class="w-80 max-w-full" />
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
      <View class="w-70 max-w-full h-13 px-2.5 flex-row items-center gap-2.5 rounded-xl border border-border">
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
        <Button size="sm" variant="outline" onPress={() => loading.update((v) => !v)}>
          {loading() ? 'Simulate data arrival' : 'Reload'}
        </Button>
      </View>
    </View>
  )
}
```

## Accessibility

- Skeleton blocks are not in the accessibility tree; give the loading region a separate readable state (such as the list’s “Loading”).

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
| `class` | `string` | — |  |
| `style` | `StyleProp<ViewStyle>` | — | 直接给尺寸、位置（按数据算出来的宽度），省掉外面再套一层定宽 View |
| `testID` | `string` | — |  |
| `pulse` | `boolean` | — | 自己脉动（默认）；一组灰条由外层容器统一脉动时传 false，一屏只跑一个动画 |
| `delayed` | `boolean` | — | 挂上后先透明 SKELETON_DELAY，加载很快结束时不闪 |

\* required

### SkeletonRows

| Prop | Type | Default | Description |
|---|---|---|---|
| `shape` * | `SkeletonRowsShape` | — | 行的形状： - block：等高的整块（卡片、记录项、候选项还没到），高度给 height - media：前导图（头像、图标；头像是圆，用 circle，图标用 square）+ 一长一短两行字（通知、会话、通话分组）；leading="none" 只有两行字 - lines：一行标题 + 一行短的说明 + 一行正文（知识库条目） |
| `count` | `number` | — | 几行，默认 3；0 不画 |
| `height` | `number` | — | block：每块的高度（pt），默认 56；低于 48 用小圆角，和真实列表行一致。 media：给了就是固定行高、内容竖直居中、行间不留空（贴着排的列表行，和真实行同高）；不给按内容高，行间 16 |
| `radius` | `'md' \| 'lg'` | — | block 的圆角，默认按高度：低于 48 是 md，否则 lg；真实卡片圆角不同时按它给 |
| `gap` | `number` | — | 行间距（pt），默认 block 6、media 与 lines 16；真实列表的间距不同时按它给，数据到了不跳 |
| `leading` | `'circle' \| 'square' \| 'none'` | — | media 的前导图：圆形头像、方形图标或没有，默认 circle |
| `leadingSize` | `number` | — | media 前导图的边长（pt），默认 32 |
| `delayed` | `boolean` | — | 挂上后先透明 SKELETON_DELAY，接口很快返回时不闪 |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* required

## Related

- EmptyState (empty-state)
- QueryTable (table)
- StatCard (stat-card)
