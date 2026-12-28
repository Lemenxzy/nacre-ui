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
      <PresenceDot kind="online" accessibilityLabel="在线" />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>林嘉怡</Text>
      <Pill label="港股开户" />
    </View>
  )
}
```

## 示例

### 圆点

online / break / offline / neutral / error 五种；离线是空心圈，不只靠颜色区分；error 是在线但接不到分配（未接后的暂停派单），红实点，不要拿离线的空心圈代替。旁边已经写着同样的字，圆点就不给读屏名。

```tsx
import { Text, View } from 'nsh'
import { PresenceDot, TEXT_SIZE } from 'nacre-ui'

export function PresenceDots() {
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="online" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>在线</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="break" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>小休</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="offline" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>离线</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="neutral" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>未知</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="error" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>暂停派单</Text>
      </View>
    </View>
  )
}
```

### 胶囊

Pill 有 kind 时是状态圆点 + 文字；不给 kind 是纯文字胶囊，放坐席的分组与技能。文字超过 160 截断，悬停看全文。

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
      <View class="flex-row flex-wrap items-center gap-2">
        <Pill kind="error" label="暂停派单" />
        <Pill kind="neutral" label="未知" />
        <Pill label="香港区高净值客户专属理财顾问服务专线" />
      </View>
    </View>
  )
}
```

### 反色表面

Pill 放在主色实底上时用 surface="inverse"，只描 1pt 边、不铺底，字用该表面的前景色。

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

variant="overlay" 让圆点放大到 12，外面隔一圈和它所在的面同色的底，作为 Avatar 的 badge 叠在右下角；24 及以下的头像加 size="sm"，点是 8。Card、对话框、菜单、图标栏这些面自己报颜色，放在 ListRow 里时行悬停、选中也跟着变；应用自己画的底用 SurfaceToneContext 报；图标栏自己的底色会变时，用 ChromeFillContext 给那一圈的样式。

```tsx
import { View } from 'nsh'
import { Avatar, PresenceDot } from 'nacre-ui'

export function PresenceOnAvatar() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="林嘉怡" size={36} badge={<PresenceDot variant="overlay" kind="online" accessibilityLabel="在线" />} />
      <Avatar name="陈智源" size={36} badge={<PresenceDot variant="overlay" kind="break" accessibilityLabel="小休" />} />
      <Avatar name="王思敏" size={36} badge={<PresenceDot variant="overlay" kind="offline" accessibilityLabel="离线" />} />
      <Avatar name="周雨桐" size={24} badge={<PresenceDot variant="overlay" size="sm" kind="online" accessibilityLabel="在线" />} />
    </View>
  )
}
```

## 无障碍

- PresenceDot 单独出现、叠在头像上时给 accessibilityLabel（「在线」）；旁边已经写着同样的字就不给，圆点不进读屏树，免得念两遍。
- Pill 读它的文字，状态圆点不单独念。

## 该用 / 不该用

**该用**

- 颜色之外圆点形状也区分（离线是空心）
- 叠在头像上时用 variant="overlay"
- 人、技能、分组用 Pill

**不该用**

- 用来表示业务状态（用 Tag）
- 没有文字、也不给读屏名的孤立圆点

## API

### PresenceDot

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `kind` * | `PresenceKind` | — | 状态：`online` 实心、`break` 半实心、`offline` 空心圈、`neutral` 灰点（旁边要有字）、`error` 红点带一道横杠 |
| `accessibilityLabel` | `string` | — | 读屏名（「在线」）。点单独出现、叠在头像上时必须给；旁边已经写着同样的字就不给，免得念两遍 |
| `variant` | `'plain' \| 'overlay'` | `'plain'` | `plain` 是文字旁的 8pt 点。`overlay` 叠在头像上：点大一号，外面隔一圈和它所在的面同色的底 |
| `size` | `'sm' \| 'md'` | `'md'` | 叠在头像上时点的大小，跟着头像走（约头像直径的 1/3，同 macOS、Slack）： md 是 12 点 + 2 环，给 32 以上的头像；sm 是 8 点 + 1.5 环，给 24 及以下的头像（图标栏的自己）。`plain` 恒为 8 |
| `label` | `string` | — | 旧写法，效果一样 已弃用，用 `accessibilityLabel` |
| `ring` | `boolean` | — | 旧写法，效果和 `variant="overlay"` 一样 已弃用，用 `variant="overlay"` |
| `class` | `string` | — | 根节点的布局类 |
| `testID` | `string` | — | 测试用的标识 |

\* 必填

### Pill

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `kind` | `PresenceKind` | — | 字前面的状态点，取值同 `PresenceDot`；不给就没有点 |
| `label` * | `string` | — | 胶囊里的字，单行，放不下时截断、悬停看全文 |
| `surface` | `'default' \| 'inverse'` | `'default'` | 放在哪种底上。`default` 是页面和卡片。`inverse` 是主色实底：不铺底，描 1pt 边，字用前景色 |
| `class` | `string` | — | 根节点的布局类 |
| `testID` | `string` | — | 测试用的标识 |

\* 必填

## 相关

- 头像 Avatar（avatar）
- 标签 Tag（tag）
