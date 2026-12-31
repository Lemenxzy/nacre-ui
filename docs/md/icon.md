# 图标 Icon

> 线性图标，五档尺寸（12 / 14 / 16 / 18 / 20，默认 16）；颜色传 token 名。可用的名字是 ICONS 的键（IconName）。出错、警告、成功、说明这类状态用 StatusIcon，图标加一句话用 StatusText，不自己挑图标。行首的类型徽记用 IconBadge；图标钮用 IconButton，它要求写名字。

状态：stable，组件：Icon、StatusIcon、StatusText、IconBadge

## 引入

```tsx
import { Icon, StatusIcon, StatusText, IconBadge } from 'nacre-ui'
```

## 用法

图标配文字时是装饰，不给 accessibilityLabel，读屏只读文字。

```tsx
import { Text, View } from 'nsh'
import { Icon, TEXT_SIZE } from 'nacre-ui'

export function IconUsage() {
  return (
    <View class="flex-row items-center gap-1.5">
      <Icon name="bell" size={14} color="muted-foreground" />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>新消息提醒</Text>
    </View>
  )
}
```

## 示例

### 类型徽记

通知、转接和客户资质行分别用 32、24、36pt 徽记。按语气配底色与图标色，小号圆底也可传自定义图标。只有徽记单独传意时才给 label。

```tsx
import { View } from 'nsh'
import { Icon, IconBadge } from 'nacre-ui'

export function IconBadges() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <IconBadge testID="icon-badge-alert" tone="warning" icon="warning-filled" accessibilityLabel="告警" />
      <IconBadge testID="icon-badge-done" tone="success" icon="circle-check-filled" accessibilityLabel="已完成" />
      <IconBadge testID="icon-badge-failed" tone="destructive" icon="circle-alert-filled" accessibilityLabel="失败" />
      <IconBadge testID="icon-badge-target" round size="xs" icon={(state) => <Icon name="user" size={state.size} color={state.color} />} />
      <IconBadge testID="icon-badge-certificate" size="lg" icon="building" />
    </View>
  )
}
```

### 尺寸

只用 12 / 14 / 16 / 18 / 20。行内配 small 字用 14，正文配 16。

```tsx
import { Text, View } from 'nsh'
import { Icon, TEXT_SIZE } from 'nacre-ui'

export function IconSizes() {
  return (
    <View class="flex-row items-end gap-4">
      {[12, 14, 16, 18, 20].map((size) => (
        <View class="items-center gap-1.5">
          <Icon name="bell" size={size} color="foreground" />
          <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{String(size)}</Text>
        </View>
      ))}
    </View>
  )
}
```

### 颜色

color 传 theme.json 的颜色 token 名（SVG 用 tintColor 着色，text-* 类管不到）。

```tsx
import { Text, View } from 'nsh'
import { Icon, TEXT_SIZE } from 'nacre-ui'

export function IconColors() {
  return (
    <View class="gap-2">
      <View class="flex-row items-center gap-1.5">
        <Icon name="building" size={16} color="foreground" />
        <Text class={`${TEXT_SIZE.small} text-foreground`}>企业客户</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Icon name="clock" size={16} color="muted-foreground" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>10 分钟前</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Icon name="star-filled" size={16} color="warning" />
        <Text class={`${TEXT_SIZE.small} text-foreground`}>已收藏</Text>
      </View>
    </View>
  )
}
```

### 状态图标

StatusIcon 按 tone 给图形和颜色：警告是三角，出错是圆圈感叹号，成功是圆圈勾，说明是圆圈 i，只看轮廓也分得开。大小跟旁边的字：12 号字配 14，13 号字配 16，16 号标题配 20。旁边的字也染了状态色时给 beside="toned"，图标和字同色。

```tsx
import { Text, View } from 'nsh'
import { StatusIcon, TEXT_SIZE } from 'nacre-ui'
import type { StatusTone } from 'nacre-ui'

export function IconStatus() {
  const rows: { tone: StatusTone; text: string }[] = [
    { tone: 'warning', text: '排队超过 5 分钟' },
    { tone: 'destructive', text: '呼叫失败' },
    { tone: 'success', text: '已解决' },
    { tone: 'neutral', text: '客户已离开会话' },
  ]
  return (
    <View class="gap-2">
      <Each of={rows}>
        {(row) => (
          <View class="flex-row items-center gap-2">
            <StatusIcon tone={row().tone} size={16} />
            <Text class={`${TEXT_SIZE.body} text-foreground`}>{row().text}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}
```

### 图标加一句状态

StatusText 跟在字段、列表行或消息旁边；放不下时折行，图标留在首行。带底色、带操作的说明用 Alert。操作之后才出现的结果给 announce，读屏会念。

```tsx
import { View } from 'nsh'
import { StatusText } from 'nacre-ui'

export function IconStatusText() {
  return (
    <View class="w-70 gap-2">
      <StatusText tone="destructive">发送失败</StatusText>
      <StatusText tone="warning">附件超过 20 MB，对方可能收不到</StatusText>
      <StatusText tone="success">已连接</StatusText>
      <StatusText tone="info">有新版本</StatusText>
      <StatusText tone="neutral" icon="clock">等待对方确认</StatusText>
    </View>
  )
}
```

### 图标全集

ICONS 里所有可用的名字，写在图标下面。敏感、受保护的内容用 shield，没有权限或已锁定用 lock；知识库、文档集用 book，单篇文件用 file。

```tsx
import { Text, View } from 'nsh'
import { ICONS, Icon, TEXT_SIZE, TOUCH } from 'nacre-ui'
import type { IconName } from 'nacre-ui'

export function IconCatalog() {
  const names = Object.keys(ICONS) as IconName[]
  return (
    <View class="gap-3">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`图标全集（${names.length}）`}</Text>
      <View class="flex-row flex-wrap gap-2">
        <Each of={names}>
          {(name) => (
            <View class={`${TOUCH ? 'w-36' : 'w-40'} h-16 items-center justify-center gap-1.5 rounded-lg bg-fill-subtle`}>
              <Icon name={name()} size={18} color="foreground" />
              <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{name()}</Text>
            </View>
          )}
        </Each>
      </View>
    </View>
  )
}
```

## 无障碍

- 默认不进读屏树（装饰）；图标单独表达含义时传 accessibilityLabel，它才会被读出。StatusIcon 用 label，旁边有文字就不给。
- 可点的图标不要用 Icon 自己包按钮，用 IconButton（label 必填，自动作为提示）。

## 该用 / 不该用

**该用**

- 尺寸只用 12 / 14 / 16 / 18 / 20
- 状态图标用 StatusIcon，只放在要一眼扫到的地方
- 颜色写 token 名（muted-foreground、warning…）

**不该用**

- 在对话框标题前、字段报错和加载失败行里放状态图标
- 用图标代替文字表达唯一含义
- 图标染品牌色当装饰
- 用 class 的 text-* 给图标上色（不生效）

## API

### Icon

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `name` * | `IconName` | — | 图标名 |
| `size` | `number` | `16` | 边长。手机上小图标画大一档：10 画成 12，12 画成 14，13 到 16 画成 16，更大的不变 |
| `color` | `ColorToken` | `'foreground'` | SVG 用 tintColor 着色，`text-*` 类管不到图片，所以颜色走 token 名 |
| `class` | `string` | — | 布局类（外边距）；颜色用 `color` |
| `accessibilityLabel` | `string` | — | 读屏名。图标旁边已经有同样意思的字就不给，读屏会跳过它 |

\* 必填

### StatusIcon

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `tone` * | `StatusTone` | — | 语气，定图形和颜色：neutral 一般说明，info 提醒，success 已完成，warning 要留意，destructive 出错 |
| `size` | `number` | `14` | 按旁边文字的字号取：12 号字用 14（默认），13 号字用 16，16 号标题用 20 |
| `beside` | `'neutral' \| 'toned'` | `'neutral'` | 旁边文字的颜色：neutral 是中性色，图标用醒目的颜色；toned 是字也染了同一种语气色，图标和字同色 |
| `label` | `string` | — | 图标单独表达状态时的读屏名；旁边有文字说清楚了就不给 |
| `testID` | `string` | — | 测试标识 |
| `class` | `string` | — | 根节点的布局类 |

\* 必填

### StatusText

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `tone` * | `StatusTone` | — | 图标的形状和整行的颜色；neutral 是次级灰 |
| `children` * | `string` | — | 一句状态：「发送失败」「结束后不可恢复」。放不下时折行，图标留在首行 |
| `icon` | `IconName` | — | 换掉按语气定的图标：neutral 的「已发送」配勾这类。出错和警告不换 |
| `size` | `'xs' \| 'sm'` | `'sm'` | xs 用 caption 字，sm 用 small 字 |
| `announce` | `'polite' \| 'assertive' \| 'off'` | `'off'` | 出现与变化时读屏怎么宣读；默认不宣读，操作之后才出现的结果给 polite |
| `testID` | `string` | — | 挂在文字上；图标是 `${testID}-icon` |
| `class` | `string` | — | 根节点的布局类 |

\* 必填

### IconBadge

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` * | `IconName \| IconRender` | — | 图标名；库里没有的图标给一个函数，它拿到该用的尺寸和颜色 |
| `tone` | `IconBadgeTone` | `'neutral'` | 颜色只表达状态：中性灰底，或成功、警告、危险的淡底。`brand` 是主色淡底，给系统自己发的消息 |
| `size` | `'xs' \| 'md' \| 'lg' \| 'sm'` | `'md'` | 按控件档位命名（component-standard §2）：xs 是 24pt 底座和 14pt 图标，md（默认）/ lg 分别是 32 / 36pt 底座与 16pt 图标。 `'sm'` 是 xs 的旧名（已弃用，改用 xs），仍可用、效果相同 |
| `round` | `boolean` | — | 圆形底座（来电、系统消息的头像位）；不给是圆角方块 |
| `accessibilityLabel` | `string` | — | 读屏名。和文字并排时是装饰，不用给；图标单独表达意思时才给 |
| `label` | `string` | — | 已弃用，改用 `accessibilityLabel`（component-standard §1：`label` 只叫看得见的字）；两个都给时以 `accessibilityLabel` 为准 |
| `class` | `string` | — | 根节点的布局类（外边距、定位），不改颜色 |
| `testID` | `string` | — | 根节点的测试标识 |

\* 必填

## 相关

- 图标钮 IconButton（icon-button）
- 按钮 Button（button）
