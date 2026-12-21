# 在线状态

> 坐席的在线 / 小休 / 离线：PresenceDot 是 8pt 圆点（可叠在头像上），Pill 是圆点 + 文字的胶囊；不带状态的 Pill 是纯文字的分组、技能标签。

状态：stable，组件：PresenceDot、Pill

## 引入

```tsx
import { PresenceDot, Pill } from 'nacre-ui'
```

## 用法

```tsx
import { Text, View } from 'nsh'
import { Pill, PresenceDot, TEXT_SIZE } from 'nacre-ui'

export function PresenceUsage() {
  return (
    <View class="flex-row items-center gap-2">
      <PresenceDot kind="online" label="在线" />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>林嘉怡</Text>
      <Pill label="港股开户" />
    </View>
  )
}
```

## 示例

### 圆点

online / break / offline / neutral / error 五种；离线是空心圈，不只靠颜色区分；error 是在线但接不到分配（未接后的暂停派单），红实点，不要拿离线的空心圈代替。圆点没有文字，label 必填。

```tsx
import { Text, View } from 'nsh'
import { PresenceDot, TEXT_SIZE } from 'nacre-ui'

export function PresenceDots() {
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="online" label="在线" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>在线</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="break" label="小休" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>小休</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="offline" label="离线" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>离线</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="neutral" label="未知" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>未知</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="error" label="暂停派单" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>暂停派单</Text>
      </View>
    </View>
  )
}
```

### 胶囊

Pill 有 kind 时是状态圆点 + 文字；不给 kind 是纯文字胶囊，放坐席的分组与技能。文字超过 160 截断。

```tsx
import { View } from 'nsh'
import { Pill } from 'nacre-ui'

export function PresencePills() {
  return (
    <View class="gap-2">
      <View class="flex-row flex-wrap items-center gap-2">
        <Pill kind="online" label="在线" />
        <Pill kind="break" label="小休" />
        <Pill kind="offline" label="离线" />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Pill label="香港团队" />
        <Pill label="美股交易" />
        <Pill label="高净值专线" />
      </View>
    </View>
  )
}
```

### 反色表面

Pill 放在主色实底上时用 surface="inverse"，标签使用该表面的前景色和淡底。

```tsx
import { Text, View } from 'nsh'
import { Pill, TEXT_SIZE } from 'nacre-ui'

export function PresenceInverse() {
  return (
    <View class="flex-row items-center gap-2">
      <View class="h-7 px-2 rounded-lg bg-primary flex-row items-center gap-1.5">
        <Pill testID="presence-pill-inverse" surface="inverse" label="优先" />
        <Text class={`${TEXT_SIZE.small} font-medium text-primary-foreground`}>待处理</Text>
      </View>
      <View class="h-7 px-2 rounded-lg border border-border flex-row items-center gap-1.5">
        <Pill testID="presence-pill-default" label="优先" />
      </View>
    </View>
  )
}
```

### 叠在头像上

ring 让圆点放大到 12 并加一圈底色描边，作为 Avatar 的 badge 叠在右下角。

```tsx
import { View } from 'nsh'
import { Avatar, PresenceDot } from 'nacre-ui'

export function PresenceOnAvatar() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="林嘉怡" size={36} badge={<PresenceDot ring kind="online" label="在线" />} />
      <Avatar name="陈智源" size={36} badge={<PresenceDot ring kind="break" label="小休" />} />
      <Avatar name="王思敏" size={36} badge={<PresenceDot ring kind="offline" label="离线" />} />
    </View>
  )
}
```

## 无障碍

- PresenceDot 是独立的读屏节点，读 label（「在线」）；旁边已有同样的文字时也照样给 label。
- Pill 读它的文字，状态圆点不单独念。

## 该用 / 不该用

**该用**

- 颜色之外圆点形状也区分（离线是空心）
- 叠在头像上时加 ring
- 人、技能、分组用 Pill

**不该用**

- 用来表示业务状态（用 Tag）
- 不给 label 的孤立圆点

## API

### PresenceDot

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `kind` * | `PresenceKind` | — |  |
| `label` * | `string` | — | 不带文字时必须给，读屏用 |
| `ring` | `boolean` | — | 叠在头像上时加一圈底色描边 |
| `size` | `'sm' \| 'md'` | — | 叠在头像上时点的大小，跟着头像走（约头像直径的 1/3，同 macOS、Slack）： md（默认）12 点 + 2 环，给 32 以上的头像；sm 8 点 + 1.5 环，给 24 及以下的头像（图标栏的自己）。不叠头像（没有 ring）时恒为 8 |
| `testID` | `string` | — |  |

\* 必填

### Pill

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `kind` | `PresenceKind` | — |  |
| `label` * | `string` | — |  |
| `surface` | `'default' \| 'inverse'` | — | default 白卡与 plane 上；inverse 主色实底上：前景色的淡底、前景色字 |
| `testID` | `string` | — |  |

\* 必填

## 相关

- 头像 Avatar（avatar）
- 标签 Tag（tag）
