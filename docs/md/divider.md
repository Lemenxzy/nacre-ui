# 分隔线 Divider

> 1pt border 色的细线，给同一块内容里的分组；默认横向撑满宽，vertical 竖向撑满高。块与块之间用留白，不用线。

状态：stable，组件：Divider

## 引入

```tsx
import { Divider } from 'nacre-ui'
```

## 用法

横向：父容器给宽，线撑满；上下的间距由父容器的 gap 决定。

```tsx
import { Text, View } from 'nsh'
import { Divider, TEXT_SIZE } from 'nacre-ui'

export function DividerUsage() {
  return (
    <View class="w-80 max-w-full gap-3">
      <Text class={`${TEXT_SIZE.small} text-foreground`}>进行中的会话</Text>
      <Divider testID="demo-divider-h" />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>已结束的会话</Text>
    </View>
  )
}
```

## 示例

### 竖向

vertical：工具条里把两组操作隔开，不给 length 时高度跟随父行（父行要有确定高度）；给 length（sm 12、md 16）时定长并在父行里垂直居中。

```tsx
import { View } from 'nsh'
import { Divider, IconButton } from 'nacre-ui'

export function DividerVertical() {
  return (
    <View class="h-7 flex-row items-center gap-2">
      <IconButton icon="copy" size="sm" label="复制" />
      <IconButton icon="reply" size="sm" label="引用回复" />
      <Divider testID="demo-divider-v" vertical />
      <IconButton icon="trash" size="sm" label="撤回" />
    </View>
  )
}
```

### 定长竖线

父行比线高时（顶栏、工具条）给 length，线定长并在行内垂直居中。

```tsx
import { View } from 'nsh'
import { Divider, IconButton } from 'nacre-ui'

export function DividerFixed() {
  return (
    <View class="h-10 flex-row items-center gap-2">
      <IconButton icon="minus" label="缩小" />
      <IconButton icon="plus" label="放大" />
      <Divider testID="demo-divider-fixed" vertical length="md" />
      <IconButton icon="trash" label="删除" />
    </View>
  )
}
```

### 元信息行

一行里几组彼此独立的元信息（各自带图标或可点）用竖线隔开，小字行给 length="sm"（12 高）；同一句话里的几段文字（人、时间、状态）用 SeparatedText 的分隔圆点。

```tsx
import { Text, View } from 'nsh'
import { Divider, Icon, TEXT_SIZE } from 'nacre-ui'

export function DividerMeta() {
  return (
    <View class="flex-row items-center gap-2">
      <View class="flex-row items-center gap-1">
        <Icon name="history" size={12} color="muted-foreground" />
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>11-22 14:05</Text>
      </View>
      <Divider testID="demo-divider-meta" vertical length="sm" />
      <View class="flex-row items-center gap-1">
        <Icon name="globe" size={12} color="muted-foreground" />
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>网页</Text>
      </View>
      <Divider vertical length="sm" />
      <View class="flex-row items-center gap-1">
        <Icon name="user" size={12} color="muted-foreground" />
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>陈智源</Text>
      </View>
    </View>
  )
}
```

### 卡片里的分组

同一张卡片里的两组字段用一根线分开；卡片与卡片之间不画线。

```tsx
import { Text, View } from 'nsh'
import { Button, Card, Divider, SectionHeader, TEXT_SIZE, SeparatedText } from 'nacre-ui'

export function DividerInCard() {
  return (
    <Card size="sm">
      <SectionHeader title="客户资料" action={<Button testID="demo-divider-edit" size="sm" variant="outline">编辑</Button>} />
      <View class="gap-1">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>姓名：林嘉怡</Text>
        <SeparatedText parts={['账户：港股', '美股']} class={`${TEXT_SIZE.small} text-muted-foreground`} />
      </View>
      <Divider testID="demo-divider-card" />
      <View class="gap-1">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>最近来访：11-22 14:05</Text>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>服务坐席：陈智源</Text>
      </View>
    </Card>
  )
}
```

## 无障碍

- 纯装饰，不进读屏树；分组的含义要靠标题或文字表达。

## 该用 / 不该用

**该用**

- 同一块内容里分组
- 横竖两种：列表里横向，工具条里竖向
- 竖向线的父行给定高（如 h-6）

**不该用**

- 每行之间都画线（用行距、ListBox 的间隔）
- 用线分隔两个卡片或两块区域（用留白）
- 自己写 h-px bg-border

## API

### Divider

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `vertical` | `boolean` | — | 画竖线，隔开一行里的几组；不给是横线，撑满父容器的宽 |
| `length` | `'sm' \| 'md'` | — | 竖线的定长：`sm` 12（小字的元信息行）、`md` 16（按钮行），在父行里垂直居中；不给就撑满父行的高 |
| `class` | `string` | — | 布局类（外边距、self），不改颜色 |
| `testID` | `string` | — | 测试用的标识，挂在线上 |

\* 必填

## 相关

- 卡片 Card（card）
- 列表 List（list）
