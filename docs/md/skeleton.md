# 骨架 Skeleton

> 首屏加载的占位块（fill-strong 底、脉动，减少动效时不脉动）：尺寸和圆角由 class 给，按数据算的宽度用 style 给，拼成和真实内容一样的形状，数据到了不跳。加载很快结束时不该闪一下骨架：delayed 让它挂上后先透明 SKELETON_DELAY（300ms）。

状态：stable，组件：Skeleton、SkeletonRows

## 引入

```tsx
import { Skeleton, SkeletonRows } from 'nacre-ui'
```

## 用法

一个 Skeleton 是一块：用 h-* / w-* 给出和真实文字行一样的高宽。

```tsx
import { View } from 'nsh'
import { Skeleton } from 'nacre-ui'

export function SkeletonUsage() {
  return (
    <View class="w-80 max-w-full gap-2" accessible accessibilityLabel="加载中…" accessibilityState={{ busy: true }}>
      <Skeleton testID="demo-skeleton-line" class="h-2.5 w-full" />
      <Skeleton class="h-2.5 w-5/6" />
      <Skeleton class="h-2.5 w-2/3" />
    </View>
  )
}
```

## 示例

### 列表行

头像用 rounded-full，标题与副行一长一短；行高与真实 ListRow 相同。

```tsx
import { View } from 'nsh'
import { Skeleton, TOUCH } from 'nacre-ui'

export function SkeletonListRow() {
  return (
    <View class={`${TOUCH ? 'w-full p-1.5' : 'w-70 max-w-full rounded-xl border border-border p-1.25'} gap-0.5`} accessible accessibilityLabel="加载中…" accessibilityState={{ busy: true }}>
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

### 卡片

指标卡的标题、数值、环比各占一块，卡片外框照常画。

```tsx
import { View } from 'nsh'
import { Card, Skeleton, TOUCH } from 'nacre-ui'

export function SkeletonCard() {
  return (
    <View classList={{ 'flex-row gap-(--space-section) p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH, 'gap-3': TOUCH }} accessible accessibilityLabel="加载中…" accessibilityState={{ busy: true }}>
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

### 成组的整块 SkeletonRows

记录卡、候选项、提单卡还没到：variant="block"，height 给真实卡片的高度，gap 给真实列表的间距；圆角跟着高度走，56 起和 Card 一样，更矮的按列表行。整组一起脉动。delayed 让它挂上后先透明 300ms，点「重新加载」重新挂上。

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
          重新加载
        </Button>
      </View>
    </View>
  )
}
```

### 图标加两行字

variant="media"：通知是方形图标，会话列表是圆形头像并给固定行高（和真实行同高、行间不留空），通话分组没有前导图。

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

### 标题加两行

variant="lines"：知识库条目这类标题、一行短说明、一行正文。

```tsx
import { SkeletonRows } from 'nacre-ui'

export function SkeletonRowsLines() {
  return <SkeletonRows testID="demo-rows-lines" variant="lines" count={3} class="w-80 max-w-full" />
}
```

### 加载切换

首次加载出骨架，数据到了换成真实内容；占位和内容同高，切换不跳。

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
        accessibilityLabel={loading() ? '加载中…' : undefined}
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
          <Avatar name="林嘉怡" size={22} />
          <View class="flex-1 gap-0.5">
            <Text class={`${TEXT_SIZE.body} text-foreground`}>林嘉怡</Text>
            <SeparatedText parts={['港股开户', '一线']} class={`${TEXT_SIZE.caption} text-muted-foreground`} />
          </View>
        </If>
      </View>
      <View class="flex-row">
        <Button testID="demo-skeleton-toggle" size="sm" variant="outline" onPress={() => loading.update((v) => !v)}>
          {loading() ? '模拟数据到达' : '重新加载'}
        </Button>
      </View>
    </View>
  )
}
```

## 无障碍

- 骨架块不进读屏树。SkeletonRows、PanelLoading 自己报「加载中…」和忙；自己用 Skeleton 拼的，在外框上写 accessible、accessibilityLabel 和 accessibilityState={{ busy: true }}。

## 该用 / 不该用

**该用**

- 行高、列宽与真实内容相同
- 只在首屏（没有旧数据时）用骨架
- 一屏的骨架行数和真实内容差不多，只画可视区以内的
- 加载态过 SKELETON_DELAY 才出骨架（delayed，或自己的状态用 delayed(when)）
- 一组灰条由外层容器统一脉动，灰条传 pulse={false}
- 成组的整块、图标加两行字、标题加两行用 SkeletonRows，形状不同的再拿 Skeleton 拼

**不该用**

- 翻页、刷新时整块换成骨架（保留旧数据，给 loading）
- 骨架块用品牌色或自定义动画
- 加载超过几秒还只有骨架（给错误或重试）

## API

### Skeleton

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `class` | `string` | — | 尺寸、圆角这些布局类：`h-3 w-1/2`、`rounded-full` |
| `style` | `StyleProp<ViewStyle>` | — | 直接给尺寸、位置（按数据算出来的宽度），省掉外面再套一层定宽 View |
| `testID` | `string` | — | 测试用的标识 |
| `pulse` | `boolean` | — | 自己脉动（默认）；一组灰条由外层容器统一脉动时传 false，一屏只跑一个动画 |
| `delayed` | `boolean` | — | 挂上后先透明 SKELETON_DELAY，加载很快结束时不闪 |

\* 必填

### SkeletonRows

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `SkeletonRowsVariant` | — | 行的样子： - block（默认）：等高的整块（卡片、记录项、候选项还没到），高度给 height - media：前导图（头像、图标；头像是圆，用 circle，图标用 square）+ 一长一短两行字（通知、会话、通话分组）；leadingShape="none" 只有两行字 - lines：一行标题 + 一行短的说明 + 一行正文（知识库条目） |
| `shape` | `SkeletonRowsVariant` | `'block'` | 已弃用，用 `variant` |
| `count` | `number` | `3` | 几行，默认 3；0 不画 |
| `height` | `number` | `56` | block：每块的高度（pt），默认 56。 media：给了就是固定行高、内容竖直居中、行间不留空（贴着排的列表行，和真实行同高）；不给按内容高，行间 16 |
| `radius` | `'md' \| 'lg' \| 'xl'` | — | block 的圆角：md 8（列表行）、lg 10（小块）、xl 和 Card 一样（桌面 14、手机 18）。默认按高度：56 起 xl，48 起 lg，更矮 md；和真实内容不同时按它给 |
| `gap` | `number` | — | 行间距（pt），默认 block 6、media 与 lines 16；真实列表的间距不同时按它给，数据到了不跳 |
| `leadingShape` | `'circle' \| 'square' \| 'none'` | — | media 的前导图：圆形头像、方形图标或没有，默认 circle |
| `leading` | `'circle' \| 'square' \| 'none'` | — | 已弃用，用 `leadingShape`：别处的 leading 是插槽 |
| `leadingSize` | `number` | — | media 前导图的边长（pt），默认 32 |
| `delayed` | `boolean` | — | 挂上后先透明 SKELETON_DELAY，接口很快返回时不闪 |
| `accessibilityLabel` | `string` | — | 读屏名，默认「加载中…」；说得出在加载什么时给全（「加载会话」） |
| `class` | `string` | — | 补充布局类（外边距、限宽） |
| `testID` | `string` | — | 测试用的标识；每行是 `<testID>-row-<序号>` |

\* 必填

## 相关

- 空态 EmptyState（empty-state）
- 查询表格 QueryTable（table）
- 指标卡 StatCard（stat-card）
