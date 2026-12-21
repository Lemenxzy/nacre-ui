# 分段 Segmented

> 在 2–5 个互斥值里选一个，全部选项一眼可见；受控 value + onChange，选中块滑到选中项（240ms ease-in-out）。

状态：stable，组件：Segmented

## 引入

```tsx
import { Segmented } from 'nacre-ui'
```

## 用法

```tsx
import { signal } from 'nsh'
import { Segmented } from 'nacre-ui'

export function SegmentedUsage() {
  const range = signal<'today' | 'week' | 'month'>('today')
  return (
    <Segmented
      accessibilityLabel="时间段"
      value={range()}
      onChange={(value) => range.set(value)}
      options={[
        { value: 'today', label: '今日' },
        { value: 'week', label: '本周' },
        { value: 'month', label: '本月' },
      ]}
    />
  )
}
```

## 示例

### 带计数

count 跟在名称后，等宽数字；读屏名合成「待处理 3」。

```tsx
import { signal } from 'nsh'
import { Segmented } from 'nacre-ui'

const sessionTabs = () => [
  { value: 'current' as const, label: '当前会话' },
  { value: 'pending' as const, label: '待处理', count: '3' },
  { value: 'closed' as const, label: '已关闭' },
]

export function SegmentedCounts() {
  const tab = signal<'current' | 'pending' | 'closed'>('current')
  return <Segmented accessibilityLabel="会话" value={tab()} onChange={(value) => tab.set(value)} options={sessionTabs()} />
}
```

### 尺寸

xs 24（区块标题行里）/ sm 28（默认）/ md 32；没有 lg。同一行的控件用同一档。

手机：手机档 xs 28 / sm 32（默认，iOS 分段）/ md 40，铺满整行时各项等宽；每个选项的点击区上下补到 44。

```tsx
import { View, signal } from 'nsh'
import { Segmented } from 'nacre-ui'

const sessionTabs = () => [
  { value: 'current' as const, label: '当前会话' },
  { value: 'pending' as const, label: '待处理', count: '3' },
  { value: 'closed' as const, label: '已关闭' },
]

export function SegmentedSizes() {
  const tab = signal<'current' | 'pending' | 'closed'>('pending')
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md'] as const).map((size) => (
        <Segmented size={size} accessibilityLabel={`$会话 ${size}`} value={tab()} onChange={(value) => tab.set(value)} options={sessionTabs()} />
      ))}
    </View>
  )
}
```

### 铺满

列表筛选用 fill 与搜索框等宽。各段按内容宽度平分剩余空间。桌面 sm 在窄栏中先缩小左右留白，再截断标签。窄栏里省去计数。

```tsx
import { View, signal } from 'nsh'
import { Segmented } from 'nacre-ui'

export function SegmentedFill() {
  const filter = signal('all')
  return (
    <View class="w-57.5 max-w-full">
      <Segmented
        fill
        testID="seg-fill"
        accessibilityLabel="会话筛选"
        value={filter()}
        onChange={(v) => filter.set(v)}
        options={[
          { value: 'all', label: '全部' },
          { value: 'on', label: '在线' },
          { value: 'todo', label: '待办' },
          { value: 'closed', label: '已关闭' },
        ]}
      />
    </View>
  )
}
```

### 禁用

整组不可点、降到 40% 不透明度。

```tsx
import { Segmented } from 'nacre-ui'

export function SegmentedDisabled() {
  return (
    <Segmented
      disabled
      accessibilityLabel="时间段（无权限）"
      value="today"
      onChange={() => {}}
      options={[
        { value: 'today', label: '今日' },
        { value: 'week', label: '本周' },
      ]}
    />
  )
}
```

### 会话统计

切换时间段或渠道，查看会话总量和高峰时段。指向柱形可查看该时段的会话量。

```tsx
import { Text, View, computed, signal } from 'nsh'
import { Card, ColumnChart, SectionHeader, Segmented, SelectMenu, SelectTrigger, TEXT_SIZE, SeparatedText, joinText } from 'nacre-ui'

const volume = {
  today: {
    labels: ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
    chat: [7, 5, 2, 4, 17, 31, 12, 20, 42, 32, 23, 13],
    email: [3, 1, 1, 1, 5, 7, 8, 10, 6, 5, 4, 2],
  },
  week: {
    labels: ['22', '23', '24', '25', '26', '27', '28'],
    chat: [265, 192, 310, 246, 328, 153, 208], email: [42, 86, 68, 55, 91, 30, 53],
  },
  month: {
    labels: ['1–7', '8–14', '15–21', '22–28'],
    chat: [1284, 1830, 1406, 1702], email: [380, 215, 493, 425],
  },
}

const reportChannels = () => [
  { value: 'all', label: '全部渠道' },
  { value: 'chat', label: '在线聊天' },
  { value: 'email', label: '邮件' },
]

export function TrafficReport() {
  const range = signal<keyof typeof volume>('today')
  const compact = signal(false)
  const channel = signal('all')
  const active = signal<number | null>(null)
  const channels = reportChannels()
  const filter = '渠道'
  const unit = () => range() === 'today' ? '' : '日'
  const data = computed(() => {
    const series = volume[range()]
    return series.labels.map((label, i) => ({
      key: range() + label, label: label + unit(),
      value: (channel() === 'email' ? 0 : series.chat[i]) + (channel() === 'chat' ? 0 : series.email[i]),
    }))
  })
  const total = () => data().reduce((sum, point) => sum + point.value, 0)
  const peak = () => data().reduce((a, b) => a.value > b.value ? a : b)
  const point = () => data()[active() ?? -1] ?? peak()
  return (
    <Card variant="tile" class="w-96 max-w-full" onLayout={e => compact.set(e.bounds.size.width < 320)}>
      <SectionHeader title="会话量"
        action={<SelectMenu testID="report-channel" accessibilityLabel={filter}
          options={channels} value={channel()} onChange={channel.set} searchable={false}
          trigger={<SelectTrigger accessibilityLabel={filter}
            value={channels.find(o => o.value === channel())?.label} />} />} />
      <Segmented fill value={range()} onChange={value => { active.set(null); range.set(value) }}
        accessibilityLabel="时间段"
        options={[
          { value: 'today', label: compact() ? '日' : '今日' },
          { value: 'week', label: compact() ? '周' : '本周' },
          { value: 'month', label: compact() ? '月' : '本月' },
        ]} />
      <View class="flex-row items-center justify-between">
        <Text class={`${TEXT_SIZE.heading} font-semibold text-foreground tabular-nums`}>{total()}</Text>
        <SeparatedText class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={[`${active() === null ? '峰值 ' : ''}${point().label}`, point().value]} />
      </View>
      <ColumnChart testID="report-chart" class="h-40" data={data()} onActiveChange={active.set}
        describe={d => joinText([d.label, d.value])}
        accessibilityLabel="会话趋势" />
    </Card>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 整组只停一次：进组落在选中的那一段，再按离开这一组 |
| ← → | 左右键直接选中相邻段，到头回绕；页签模式另有 Home / End 到首尾。横排页签把上下键留给页面 |
| Space / Return | 选中聚焦的段 |

## 无障碍

- 默认是单选组（radio group，nsh/base RadioGroup）：选中态读作 checked；切内容面板（预览 / 代码、页面分区）时给 tabs，是一组页签（nsh/base Tabs），选中态读作 selected。accessibilityLabel 写这组选的是什么（「时间段」）。
- 选中段用比轨道亮的底和一层近影。键盘导航另加 1pt 内环，两态字重与宽度相同。

## 该用 / 不该用

**该用**

- 项数少且都要一眼看到
- 可带计数（「待处理 3」）
- 选项文字短（2–4 个字）

**不该用**

- 超过 5 项（用选择框）
- 当导航用
- 用字重表示选中

## API

### Segmented

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` * | `readonly SegmentedOption<T>[]` | — | 按显示顺序排列的分段，每项含值、标签和可选计数。 |
| `value` * | `T` | — | 当前值（受控）：照组件库统一契约 `value + onChange`，不收 Signal（漏传回调会静默失效） |
| `onChange` * | `(value: T) => void` | — | 选中另一项时调用；选项的 testID 是 `${testID}-${value}` |
| `size` | `'xs' \| 'sm' \| 'md'` | — | xs 24（区块标题行里）/ sm 28（默认）/ md 32 |
| `accessibilityLabel` | `string` | — | 整组的读屏名（「时间段」） |
| `testID` | `string` | — | 分段组的测试标识前缀。 |
| `disabled` | `boolean` | — | 禁用整组分段。 |
| `tabs` | `boolean` | — | 切内容面板（预览 / 代码、页面内分区）时给 true：用页签语义（nsh/base Tabs），读屏读成一组页签，方向键切到哪个就显示哪个； 默认是选一个值（单选组语义）。外观相同，创建时读一次 |
| `fill` | `boolean` | — | 铺满所在的宽（列表栏顶的筛选，和上面的搜索框同宽）：各段按内容宽平分剩余空间。 桌面 sm 窄栏优先缩小两侧留白，再截断文字。默认按内容宽（手机一律铺满） |
| `focusRef` | `(focus: () => void) => void` | — | 拿到一个「把焦点交给选中的那一段」的函数（焦点区域的入口、F6 落点） |

\* 必填

## 相关

- 选择 Select（select）
- 单选 Radio（radio）
