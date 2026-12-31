# 分段 Segmented

> 在 2–5 个互斥值里选一个，全部选项一眼可见；受控 value + onChange，选中块滑到选中项（240ms ease-in-out）。所在的宽放不下全部选项时，整条换成同一档的下拉。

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
        <Segmented size={size} accessibilityLabel={`会话 ${size}`} value={tab()} onChange={(value) => tab.set(value)} options={sessionTabs()} />
      ))}
    </View>
  )
}
```

### 铺满

列表筛选用 fill 与搜索框等宽。各段按内容宽度平分剩余空间，桌面 sm 在窄栏里先把左右留白缩到 3。带计数的给 dropCounts，窄栏里先去掉计数。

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

### 放不下时换成下拉

选项文字不截断。所在的宽放不下全部选项时，整条换成同一档的下拉，计数跟着进选项；宽够了再换回来。常年放不下就直接用选择框。

```tsx
import { View, signal } from 'nsh'
import { Segmented } from 'nacre-ui'

export function SegmentedCrowded() {
  const tab = signal<'current' | 'pending' | 'closed'>('pending')
  return (
    <View class="w-50 max-w-full">
      <Segmented
        fill
        testID="seg-crowded"
        accessibilityLabel="留言"
        value={tab()}
        onChange={tab.set}
        options={[
          { value: 'current', label: '我正在跟进的' },
          { value: 'pending', label: '等待分配的', count: '3' },
          { value: 'closed', label: '已经结束的' },
        ]}
      />
    </View>
  )
}
```

### 放不下先去计数

给 dropCounts：放得下时显示「处理中 12」，放不下先去掉所有计数，名称也放不下才换成下拉，宽了再回来，读屏一直念得到。计数变短时宽度不缩回去，旁边的内容不会左右挪。要放在能收窄的横排里，或配 fill。不配 fill 时，去掉计数以后仍占着原来的位置，右边会空一块；后面紧跟别的控件时用 fill，或把那个控件推到行尾。

```tsx
import { View, signal } from 'nsh'
import { Segmented } from 'nacre-ui'

export function SegmentedDropCounts() {
  const status = signal('open')
  const options = [
    { value: 'open', label: '处理中', count: '12' },
    { value: 'waiting', label: '待回复', count: '5' },
    { value: 'closed', label: '已关闭', count: '128' },
  ]
  return (
    <View class="max-w-full gap-3">
      {['w-80', 'w-52'].map((width) => (
        <View class={`${width} max-w-full flex-row`}>
          <Segmented dropCounts testID={`seg-drop-${width}`} accessibilityLabel="会话状态" value={status()} onChange={(value) => status.set(value)} options={options} />
        </View>
      ))}
    </View>
  )
}
```

### 带图标

icon 画在名称前，14 大小。每一段都给或都不给。

```tsx
import { signal } from 'nsh'
import { Segmented } from 'nacre-ui'

export function SegmentedIcons() {
  const channel = signal('chat')
  return (
    <Segmented
      accessibilityLabel="渠道"
      value={channel()}
      onChange={(value) => channel.set(value)}
      options={[
        { value: 'chat', icon: 'chat', label: '聊天' },
        { value: 'email', icon: 'mail', label: '邮件' },
        { value: 'phone', icon: 'phone', label: '电话' },
      ]}
    />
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

### 单项禁用

只有某一段不能选：这一段给 disabled 和 disabledReason。它降到 40%，按不动，方向键跳过，悬停看到原因，读屏跟在名称后面念。整组都禁用时，单项的原因不显示也不念，要说明就写在旁边。

手机：手机没有悬停，原因只有读屏念得到，要让人看到就写在分段下面。

```tsx
import { signal } from 'nsh'
import { Segmented } from 'nacre-ui'

export function SegmentedOptionDisabled() {
  const lang = signal('zh')
  return (
    <Segmented
      testID="seg-option-disabled"
      accessibilityLabel="文章语言"
      value={lang()}
      onChange={(value) => lang.set(value)}
      options={[
        { value: 'zh', label: '中文' },
        { value: 'en', label: '英文', disabled: true, disabledReason: '这篇文章没有英文版' },
        { value: 'ja', label: '日文' },
      ]}
    />
  )
}
```

### 标出没填对的段

分语言、分层级填的表单里，给没填对的那几段 error：名称后出一枚出错的图标，切到别的段也还在，读屏念「有错误」。填对了就去掉。

```tsx
import { View, signal } from 'nsh'
import { Field, Segmented, TextField } from 'nacre-ui'

export function SegmentedErrors() {
  const lang = signal<'zh' | 'en'>('zh')
  const titles = { zh: signal('开户需要哪些材料'), en: signal('') }
  const missing = (value: 'zh' | 'en') => titles[value]().trim() === ''
  return (
    <View class="w-72 max-w-full gap-3">
      <Segmented
        tabs
        testID="seg-errors"
        accessibilityLabel="填写语言"
        value={lang()}
        onChange={(value) => lang.set(value)}
        options={[
          { value: 'zh', label: '中文', error: missing('zh') },
          { value: 'en', label: '英文', error: missing('en') },
        ]}
      />
      <Field label="标题" error={missing(lang()) ? '请填写标题' : undefined}>
        <TextField testID="seg-errors-title" value={titles[lang()]()} invalid={missing(lang())} onChange={(value) => titles[lang()].set(value)} />
      </Field>
    </View>
  )
}
```

### 别的段有动静

dot：那一段来了没看过的内容，右上角亮一个主色圆点，切过去看到后由调用方去掉，读屏念「有新内容」。flash：东西刚归到那一段，把这个数加一，那一段亮一下主色淡底，900ms 后自己退掉。都不改分段的宽。

```tsx
import { View, signal } from 'nsh'
import { Button, Segmented } from 'nacre-ui'

export function SegmentedSignals() {
  const tab = signal<'open' | 'waiting' | 'closed'>('waiting')
  const unseen = signal(false)
  const closed = signal(0)
  const pick = (value: 'open' | 'waiting' | 'closed') => {
    tab.set(value)
    if (value === 'open') unseen.set(false)
  }
  return (
    <View class="w-72 max-w-full gap-3">
      <Segmented
        fill
        testID="seg-signals"
        accessibilityLabel="会话筛选"
        value={tab()}
        onChange={pick}
        options={[
          { value: 'open', label: '处理中', dot: unseen() },
          { value: 'waiting', label: '待办' },
          { value: 'closed', label: '已关闭', flash: closed() },
        ]}
      />
      <View class="flex-row gap-2">
        <Button size="sm" variant="outline" testID="seg-signals-arrive" onPress={() => unseen.set(tab() !== 'open')}>来一条</Button>
        <Button size="sm" variant="outline" testID="seg-signals-close" onPress={() => closed.update((n) => n + 1)}>关一条</Button>
      </View>
    </View>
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
      <View class="flex-row items-baseline justify-between">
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
- 选中段用比轨道亮的底和一层近影。键盘导航另加 1.5pt 内环，两态字重与宽度相同。

## 该用 / 不该用

**该用**

- 项数少且都要一眼看到
- 可带计数（「待处理 3」）
- 选项文字短（2–4 个字）
- 不能选的那一段写清楚原因

**不该用**

- 超过 5 项，或者大多数时候都放不下（用选择框）
- 当导航用
- 用字重表示选中

## API

### Segmented

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` * | `readonly SegmentedOption<T>[]` | — | 按显示顺序排列的分段，每项含值、标签和可选计数。 |
| `value` * | `T` | — | 当前值（受控）：照组件库统一契约 `value + onChange`，不收 Signal（漏传回调会静默失效） |
| `onChange` * | `(value: T) => void` | — | 选中另一项时调用 |
| `size` | `'xs' \| 'sm' \| 'md'` | `'sm'` | xs 24（区块标题行里）、sm 28、md 32 |
| `accessibilityLabel` | `string` | — | 整组的读屏名（「时间段」） |
| `class` | `string` | — | 整组的布局类；要定宽写在这里，配 `fill` |
| `testID` | `string` | — | 整组的 testID；各项是 `${testID}-${value}`。放不下换成下拉时，触发器是 `${testID}`，选项是 `${testID}-list-option-${value}` |
| `disabled` | `boolean` | — | 整组按不动，变淡 |
| `tabs` | `boolean` | — | 切内容面板（预览 / 代码、页面内分区）时给 true：用页签语义（nsh/base Tabs），读屏读成一组页签，方向键切到哪个就显示哪个； 默认是选一个值（单选组语义）。外观相同，创建时读一次 |
| `fill` | `boolean` | — | 铺满所在的宽（列表栏顶的筛选，和上面的搜索框同宽）：各段按内容宽平分剩余空间，桌面 sm 先把两侧留白缩到 3。 默认按内容宽（手机一律铺满） |
| `dropCounts` | `boolean` | — | 放不下时先去掉计数，名称也放不下才换成下拉；放得下了计数再回来，读屏一直念得到。 计数变短时宽度不缩回去，旁边的段不会跟着数字左右挪 |
| `focusRef` | `(focus: () => void) => void` | — | 拿到一个「把焦点交给选中的那一段」的函数（焦点区域的入口、F6 落点） |

\* 必填

## 相关

- 选择 Select（select）
- 单选 Radio（radio）
