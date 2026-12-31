# 徽标 Badge

> 未读与待处理的计数：0 不显示，超过 99 显示 99+；也能换成一个圆点，只说有没有，不说几件。只要格式化后的文字（窗口标题、Dock 角标）用 formatBadge(count)。

状态：stable，组件：Badge

## 引入

```tsx
import { Badge } from 'nacre-ui'
```

## 用法

```tsx
import { Text, View, signal } from 'nsh'
import { Badge, Button, TEXT_SIZE } from 'nacre-ui'

export function BadgeUsage() {
  const unread = signal(3)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Text class={`${TEXT_SIZE.body} text-foreground`}>会话</Text>
      <Badge count={unread()} accessibilityLabel={`${unread()} 条未读消息`} />
      <Button size="xs" onPress={() => unread.update((n) => n + 1)}>
        来一条新消息
      </Button>
      <Button size="xs" variant="ghost" onPress={() => unread.set(0)}>
        全部已读
      </Button>
    </View>
  )
}
```

## 示例

### 计数

18 高的淡底胶囊；0 整个不渲染，超过 99 显示 99+。挂载时已有数不播入场，从 0 变成有数才淡入，计数变化时只滚变了的位，归零时缩小淡出。

```tsx
import { View } from 'nsh'
import { Badge } from 'nacre-ui'

export function BadgeCounts() {
  return (
    <View class="flex-row items-center gap-3">
      <Badge count={3} />
      <Badge count={28} />
      <Badge count={128} />
      <Badge count={0} />
    </View>
  )
}
```

### 外观与色调

从左到右是 soft（默认）、solid、plain。brand 给未读，neutral 给不催人的条数，destructive 只给出错和失败。plain 只有灰色数字。

```tsx
import { Text, View } from 'nsh'
import { Badge, TEXT_SIZE } from 'nacre-ui'

export function BadgeTones() {
  const tones = () => [
    { tone: 'brand' as const, label: '未读' },
    { tone: 'neutral' as const, label: '待处理' },
    { tone: 'destructive' as const, label: '失败' },
  ]
  return (
    <View class="gap-2">
      <Each of={tones()} key={(t) => t.tone}>
        {(t) => (
          <View class="flex-row items-center gap-3">
            <Text class={`w-14 ${TEXT_SIZE.small} text-muted-foreground`}>{t().label}</Text>
            <View class="w-9 items-start"><Badge tone={t().tone} count={12} /></View>
            <View class="w-9 items-start"><Badge variant="solid" tone={t().tone} count={12} /></View>
            <If when={t().tone === 'neutral'}><Badge variant="plain" tone="neutral" count={12} /></If>
          </View>
        )}
      </Each>
    </View>
  )
}
```

### 叠在图标角上

variant="overlay" 在图标右上角显示 8pt 圆点，外面隔一圈和图标所在的面同色的底。桌面收起的侧栏里，导航项和通知铃铛自动用 6pt 圆点，避开图标轮廓。读屏优先读 accessibilityLabel，没给就读条数。

```tsx
import { View } from 'nsh'
import { Badge, Icon } from 'nacre-ui'

export function BadgeRing() {
  return (
    <View class="flex-row items-center gap-6">
      <View>
        <Icon name="chat" size={18} color="muted-foreground" />
        <View class="absolute -top-0.5 -right-0.5">
          <Badge variant="overlay" count={5} accessibilityLabel="5 条未读消息" />
        </View>
      </View>
      <View>
        <Icon name="bell" size={18} color="muted-foreground" />
        <View class="absolute -top-0.5 -right-0.5">
          <Badge variant="overlay" count={128} accessibilityLabel="128 条未读通知" />
        </View>
      </View>
    </View>
  )
}
```

### 读屏说法

accessibilityLabel 给读屏念完整的一句（「3 条待处理留言」）；不给就只念数字。

```tsx
import { Text, View } from 'nsh'
import { Badge, TEXT_SIZE } from 'nacre-ui'

export function BadgeLabel() {
  return (
    <View class="w-55 max-w-full gap-2">
      <View class="flex-row items-center justify-between">
        <Text class={`${TEXT_SIZE.small} text-foreground`}>留言</Text>
        <Badge count={3} accessibilityLabel="3 条待处理留言" />
      </View>
      <View class="flex-row items-center justify-between">
        <Text class={`${TEXT_SIZE.small} text-foreground`}>客诉工单</Text>
        <Badge count={12} accessibilityLabel="12 条待处理客诉" />
      </View>
    </View>
  )
}
```

### 圆点

variant="dot" 是 8pt 实心点，只说「这里有事」不说几件；size="xs" 是 6pt，放在录音、通话这类状态文字旁边。brand（默认）是有新内容没看，destructive 是有问题要处理，success 是正在进行。色弱的人分不出颜色，两种点会同时出现时，旁边要写字。显隐由调用方控制。坐席在线与小休用 PresenceDot。

```tsx
import { Text, View } from 'nsh'
import { Badge, TEXT_SIZE } from 'nacre-ui'

export function BadgeDot() {
  return (
    <View class="w-60 max-w-full gap-2">
      <View class="flex-row items-center gap-1.5">
        <Badge variant="dot" tone="destructive" size="xs" testID="badge-dot-recording" />
        <Text class={`${TEXT_SIZE.small} text-destructive-text`}>录音中</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Badge variant="dot" tone="success" size="xs" />
        <Text class={`${TEXT_SIZE.small} text-foreground`}>通话中</Text>
      </View>
      <View class="flex-row items-center gap-2">
        <Text class={`flex-1 ${TEXT_SIZE.small} text-foreground`}>系统维护通知</Text>
        <Badge variant="dot" testID="badge-dot-unread" accessibilityLabel="未读" />
      </View>
      <View class="flex-row items-center gap-2">
        <Text class={`flex-1 ${TEXT_SIZE.small} text-foreground`}>林嘉怡</Text>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>质检提醒</Text>
        <Badge variant="dot" tone="destructive" testID="badge-dot-qc" />
      </View>
    </View>
  )
}
```

## 无障碍

- 默认读数字；在侧栏、标签页里用 accessibilityLabel 写成完整说法（「12 条未读消息」）。
- 计数为 0 时不在读屏树里。
- 圆点单独出现时给 accessibilityLabel（「未读」）；旁边已经写着同样的字就不给，读屏只读一次。

## 该用 / 不该用

**该用**

- 0 不显示，超过 99 显示 99+
- 未读与待处理用同一种徽标
- 读屏名写全
- 行里只需要「有没有」时用 variant="dot"
- 两种颜色的点同屏出现时，旁边写字

**不该用**

- 放非数字内容（用 Tag）
- 只想提示「有新结果」时放数字（用 IconButton 的 dot）
- 用圆点表示坐席在线、忙碌（用 PresenceDot）
- 自己写 w-2 h-2 rounded-full 的圆点

## API

### Badge

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `count` | `number` | `0` | 计数；0 不显示。`dot` 不看它；`overlay` 给了就在大于 0 时亮，读屏念条数，不给由调用方控制显隐 |
| `variant` | `BadgeVariant` | `'soft'` | 计数的样子，或者换成一个圆点。放进收起的侧栏时自动变成 `overlay` |
| `tone` | `BadgeTone \| BadgeDotTone` | `'brand'` | 色调。只靠颜色分不清两种圆点，旁边要有字（`success` 只给圆点用，计数写它按 brand 画） |
| `size` | `'xs' \| 'sm'` | `'sm'` | 圆点的大小：sm 是 8pt 提醒点；xs 是 6pt，放在计时、状态文字旁边。计数不看它 |
| `accessibilityLabel` | `string` | — | 读屏念的完整说法（「3 条待处理留言」）。计数不给就只念数字；圆点单独出现时必须给，旁边已经写着同样的字就不给，免得念两遍 |
| `label` | `string` | — | 旧写法，效果一样 已弃用，用 `accessibilityLabel` |
| `dot` | `boolean` | — | 旧写法，效果和 `variant="dot"` 一样；和 `ring` 一起给等于没给条数的 `variant="overlay"` 已弃用，用 `variant="dot"` |
| `ring` | `boolean` | — | 旧写法，效果和 `variant="overlay"` 一样 已弃用，用 `variant="overlay"` |
| `class` | `string` | — | 根节点的布局类 |
| `testID` | `string` | — | 根节点的 testID；圆点另有 `${testID}-fill`，叠角时外圈是 `${testID}-ring` |

\* 必填

## 相关

- 图标钮 IconButton（icon-button）
- 标签 Tag（tag）
- 侧栏 Sidebar（sidebar）
- 在线状态（presence）
