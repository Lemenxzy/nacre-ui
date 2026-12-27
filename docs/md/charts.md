# 图表 Charts

> 看板和报表里的图。ColumnChart 柱图、LineChart 折线 / 面积图看一个量随时间的变化；ComboChart 是报表用的组合图，柱、折线、堆叠、双轴、参考线和图上的数值都在里面。BarList 横条与 DonutChart 环形图（配 ChartLegend 图例）看各类占比，Sparkline 是指标旁的迷你趋势线，ProgressRing 是一个比例。ChartFrame 包在图外面，加载、没数据、出错、未就绪时占同一块地方。颜色、圆角和间距取自主题。密度改变默认线宽和环形尺寸，显式指定的尺寸保持不变。开启减少动态效果后直接显示完整图表。

状态：experimental，组件：ColumnChart、LineChart、ComboChart、BarList、DonutChart、ChartLegend、Sparkline、ProgressRing、ChartFrame

## 引入

```tsx
import { ColumnChart, LineChart, ComboChart, BarList, DonutChart, ChartLegend, Sparkline, ProgressRing, ChartFrame } from 'nacre-ui'
```

## 柱图

调 r-control-sm 改变柱子和底轨的圆角，调 control-gap-sm 改变柱间距。每格一条淡色底轨表示「满格」，柱子按量升起；整张图只用品牌色的深浅：到 current 那一格为止是实色，之后还没到的淡一档；current 那一格外加一圈环、标签加粗。图上方放一行读数（固定高度）：不指向时说最值得看的那一格（最忙的时段），onActiveChange 告诉你指向了哪一格，读数换成那一格。换数据时柱子从原高度过渡（原生变换，不触发布局）。

```tsx
import { Button, ColumnChart, TEXT_SIZE, SeparatedText } from 'nacre-ui'
import type { ColumnDatum } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOURS = [6, 14, 22, 9, 18, 27, 20, 12, 0, 0]

const hourly = (counts: readonly number[], now: number): ColumnDatum[] =>
  counts.map((value, i) => ({ key: String(9 + i), label: `${String(9 + i).padStart(2, '0')}:00`, value, current: i === now }))

export function ColumnChartUsage() {
  const data = signal(hourly(HOURS, 7))
  const active = signal<number | null>(null)
  const unit = () => '个会话'
  const peak = () => data().reduce((best, d) => (d.value > best.value ? d : best), data()[0])
  // 读数行占固定高度：指向某一格时换成那一格，不指向时说最忙的一格
  const readout = () => {
    const i = active()
    const d = i === null ? peak() : data()[i]
    return i === null ? [['最忙', d.label].join(' '), `${d.value}${unit()}`] : [d.label, `${d.value}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-3">
      <SeparatedText testID="column-readout" class={`h-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <ColumnChart
        testID="column-usage"
        class="h-40"
        data={data()}
        accessibilityLabel="会话趋势"
        describe={(d) => `${d.label} ${d.value}${unit()}`}
        onActiveChange={(i) => active.set(i)}
      />
      <View class="flex-row gap-2">
        <Button testID="column-shuffle" size="xs" onPress={() => data.set(hourly(HOURS.map((v) => (v === 0 ? 0 : Math.round(v * (0.4 + Math.random() * 1.2)))), 7))}>
          换一组数据
        </Button>
      </View>
    </View>
  )
}
```

## 示例

### 多格与全部强调

格多了间距收窄、标签按 1 / 2 / 3 / 4 / 6 / 8 / 12 隔格标；emphasis="all" 时全部用品牌色（一个序列、没有「当前」时）。

```tsx
import { ColumnChart } from 'nacre-ui'
import { View } from 'nsh'

export function ColumnChartDaily() {
  const days = Array.from({ length: 30 }, (_, i) => ({
    key: `d${i}`,
    label: `11-${String(i + 1).padStart(2, '0')}`,
    value: Math.round(60 + 40 * Math.sin(i / 3) + (i % 7 === 5 || i % 7 === 6 ? -50 : 0)),
  }))
  return (
    <View class="w-110 max-w-full">
      <ColumnChart
        testID="column-daily"
        class="h-32"
        data={days}
        emphasis="all"
        accessibilityLabel="近 30 天"
        describe={(d) => `${d.label} ${d.value}`}
      />
    </View>
  )
}
```

### 折线 / 面积图

看连续的走势（一天里每小时、一个月里每天）。纵轴从 0 起，网格只有三条发丝线；current 标出当前这一格。图上方放一行固定高度的读数，onActiveChange 告诉你指向了哪一格。第一次出现时线从左往右描出（600ms）；之后换数据，线从此刻的形状变到新形状（300ms），格数不同也接得上。

```tsx
import { LineChart, TEXT_SIZE, SeparatedText } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]

export function LineChartUsage() {
  const active = signal<number | null>(null)
  const unit = () => '个会话'
  const readout = () => {
    const i = active()
    return i === null ? [['今日', `${CHATS.reduce((a, b) => a + b, 0)}${unit()}`].join(' ')] : [HOUR_LABELS[i], `${CHATS[i]}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-3">
      <SeparatedText testID="line-readout" class={`h-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <LineChart
        testID="line-usage"
        class="h-44"
        labels={HOUR_LABELS}
        series={[{ key: 'today', label: '今日', values: CHATS }]}
        area
        current={6}
        accessibilityLabel="今日会话量"
        describe={(i) => `${HOUR_LABELS[i]} ${CHATS[i]}${unit()}`}
        onActiveChange={(i) => active.set(i)}
      />
    </View>
  )
}
```

### 两条线对比

和上一期比：要看的那条用品牌色，参照的那条 tone="neutral"；多于一条线时图例自动出在上方。还没到的格给 null，线在那里停住，不画成 0；中间缺一段时线断开，断口两端各画一个小点。

```tsx
import { LineChart } from 'nacre-ui'
import { View } from 'nsh'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]

const LAST_WEEK = [6, 8, 13, 19, 21, 20, 24, 22, 17, 12, 9, 6, 4]

export function LineChartCompare() {
  const today = '今日'
  const lastWeek = '上周同日'
  return (
    <View class="w-110 max-w-full">
      <LineChart
        testID="line-compare"
        class="h-48"
        labels={HOUR_LABELS}
        series={[
          { key: 'today', label: today, values: [...CHATS.slice(0, 9), null, null, null, null] },
          { key: 'last', label: lastWeek, values: LAST_WEEK, tone: 'neutral' },
        ]}
        accessibilityLabel="会话量对比"
        describe={(i) => `${HOUR_LABELS[i]} ${today} ${CHATS[i]}，${lastWeek} ${LAST_WEEK[i]}`}
      />
    </View>
  )
}
```

### 柱线双轴

数量看柱、比率看折线，逐格对照。柱读左轴，折线读右轴，图例写清各自的单位和左右。指着一格，读数写出全部系列的值、和 compare 那一期比多了还是少了、离目标差多少。点图例显示或隐藏一个系列，刻度按还在的重算，它管着的参考线跟着变淡。换数据时从此刻的形状变到新形状。

```tsx
import { Button, ComboChart } from 'nacre-ui'
import { View, signal } from 'nsh'

const SLOTS = Array.from({ length: 12 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const slotRange = (i: number) => `${SLOTS[i]}–${String(9 + i).padStart(2, '0')}:00`

const ANSWERED = [32, 48, 66, 81, 74, 58, 63, 88, 96, 79, 54, 37]

const SCORE = [82, 88, 91, 86, 79, null, 84, 93, 95, 90, 87, 81]

const previous = (values: readonly (number | null)[]) => [null, ...values.slice(0, -1)]

const lastHour = () => '上一小时'

const chatUnit = () => '个'

export function ComboDualUsage() {
  const turn = signal(0)
  const answered = () => ANSWERED.map((v, i) => Math.round(v * (1 + 0.35 * Math.sin(turn() * (i + 1)))))
  const score = () => SCORE.map((v, i) => (v === null ? null : Math.min(100, Math.round(v + 6 * Math.sin(turn() * (i + 2))))))
  return (
    <View class="w-140 max-w-full gap-3">
      <ComboChart
        testID="combo-dual"
        class="h-72"
        labels={SLOTS}
        slotLabel={slotRange}
        compareLabel={lastHour()}
        series={[
          { key: 'answered', label: '接通量', mark: 'bar', values: answered(), compare: previous(answered()) },
          { key: 'score', label: '满意度', mark: 'line', axis: 'right', rise: 'good', values: score(), compare: previous(score()) },
        ]}
        left={{ unit: chatUnit() }}
        right={{ unit: '%', max: 100 }}
        references={[{ key: 'target', label: '目标', value: 85, axis: 'right', goal: 'above' }]}
        accessibilityLabel="每小时接通量与满意度"
      />
      <View class="flex-row">
        <Button testID="combo-shuffle" size="xs" onPress={() => turn.set(turn() + 1)}>换一组数据</Button>
      </View>
    </View>
  )
}
```

### 堆叠

stacked 把同单位、可以相加的系列堆成一摞，读数第一行是合计，参考线比的也是合计。有负数时，正数从 0 往上叠、负数从 0 往下叠，合计是相抵后的数，在柱上用一道横线标出来。默认每一处只标最高、最低和最新的数值；valueLabels="all" 每个都标，挤不下的自动不写；导出或投屏时用。

```tsx
import { ComboChart } from 'nacre-ui'
import { View } from 'nsh'

const SLOTS = Array.from({ length: 12 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const slotRange = (i: number) => `${SLOTS[i]}–${String(9 + i).padStart(2, '0')}:00`

const ANSWERED = [32, 48, 66, 81, 74, 58, 63, 88, 96, 79, 54, 37]

const chatUnit = () => '个'

export function ComboStackedUsage() {
  const parts = [
    { key: 'web', label: '网页', share: 0.5 },
    { key: 'phone', label: '电话', share: 0.3 },
    { key: 'mail', label: '邮件', share: 0.2 },
  ]
  return (
    <View class="w-140 max-w-full">
      <ComboChart
        testID="combo-stacked"
        class="h-72"
        stacked
        labels={SLOTS}
        slotLabel={slotRange}
        series={parts.map((p) => ({ key: p.key, label: p.label, mark: 'bar' as const, values: ANSWERED.map((v) => Math.round(v * p.share)) }))}
        left={{ unit: chatUnit() }}
        references={[{ key: 'floor', label: '下限', value: 40, goal: 'above' }]}
        accessibilityLabel="各渠道会话"
      />
    </View>
  )
}
```

### 参考线与达标

references 在指定数值处画线，右侧牌子写名称和数值，数据都在线以下时线仍然看得见。goal 说数据应当在线上方还是下方：没达标的柱换警示色，折线的点画成红圈，图例里各有说明。zone 给没达标的一侧铺一层淡底。

```tsx
import { ComboChart } from 'nacre-ui'
import { View } from 'nsh'

const SLOTS = Array.from({ length: 12 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const slotRange = (i: number) => `${SLOTS[i]}–${String(9 + i).padStart(2, '0')}:00`

const WAITS = [18, 24, 41, 66, 52, 29, 22, 35, 71, 48, 26, 19]

export function ComboReferenceUsage() {
  return (
    <View class="w-140 max-w-full">
      <ComboChart
        testID="combo-reference"
        class="h-64"
        labels={SLOTS}
        slotLabel={slotRange}
        series={[{ key: 'wait', label: '首次响应', mark: 'line', rise: 'bad', values: WAITS }]}
        left={{ unit: '秒' }}
        references={[
          { key: 'plan', label: '预期', value: 30, goal: 'below', tone: 'success' },
          { key: 'limit', label: '准入', value: 60, goal: 'below', tone: 'destructive', zone: true },
        ]}
        accessibilityLabel="首次响应时长"
      />
    </View>
  )
}
```

### 迷你趋势线

放在数字旁边看走势：没有坐标轴，纵向按数据撑满，末尾一个点是最新值。给 labels 就能指向，时间和数值浮在线的上方，不占布局；线贴着卡片上沿时用 readout="below"。跌了要提醒时 tone="warning"，只是陪衬时 neutral。换数据直接重画，不变形。

手机：手机没有悬停，labels 只供读屏：一次读出每一点的时间和数值，没有数据的点说「暂无数据」。要让人看清每一点时用大图。

```tsx
import { Sparkline, TEXT_SIZE } from 'nacre-ui'
import { Text, View } from 'nsh'

export function SparklineUsage() {
  const days = Array.from({ length: 7 }, (_, i) => `12-${String(i + 10).padStart(2, '0')}`)
  const rows = [
    { key: 'chats', label: '会话量', value: '26', values: [12, 15, 14, 18, 22, 21, 26], tone: undefined, unit: '' },
    { key: 'wait', label: '平均等待', value: '42s', values: [30, 32, 35, 33, 38, 41, 42], tone: 'warning' as const, unit: 's' },
    { key: 'csat', label: '满意度', value: '96%', values: [94, 95, 95, 96, 95, 96, 96], tone: 'neutral' as const, unit: '%' },
  ]
  return (
    <View class="w-90 max-w-full gap-3">
      <Each of={rows} key={(r) => r.key}>
        {(row) => (
          <View class="flex-row items-center gap-4">
            <Text class={`flex-1 ${TEXT_SIZE.body} text-muted-foreground`}>{row().label}</Text>
            <Sparkline testID={`spark-${row().key}`} values={row().values} labels={days} formatValue={(v) => `${v}${row().unit}`} tone={row().tone} accessibilityLabel={`${row().label} ${row().value}`} />
            <Text class={`w-12 text-right ${TEXT_SIZE.body} font-semibold text-foreground tabular-nums`}>{row().value}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}
```

### 环形图

几类的占比（渠道分布）。圆心放总数，旁边用 ChartLegend 一类一行列色点、名称、占比、个数；要强调的那段品牌色，同方向次一级 brand-soft，其余 chart-2…5 或中性；几段都不给颜色时按默认色依次取。段数多、要看清每一段时用下面的 labels。换数据时每段按 key 从原来的角度走到新角度（300ms）：删掉的段在原处收到 0，换了顺序的段在旧位置收掉、同时在新位置长出来，途中始终是完整的一圈。

```tsx
import { ChartLegend, DonutChart, TEXT_SIZE } from 'nacre-ui'
import { Text, View } from 'nsh'

export function DonutUsage() {
  const channels = [
    { key: 'app', label: 'App', value: 62, tone: 'brand' as const },
    { key: 'web', label: '网页', value: 23, tone: 'brand-soft' as const },
    { key: 'wa', label: 'WhatsApp', value: 15, tone: 'neutral' as const },
  ]
  const total = channels.reduce((a, c) => a + c.value, 0)
  return (
    <View class="flex-row items-center gap-8">
      <DonutChart testID="donut-usage" segments={channels} accessibilityLabel="渠道分布">
        <Text class="text-metric font-semibold text-foreground tabular-nums">{total}</Text>
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>会话</Text>
      </DonutChart>
      <View class="w-56">
        <ChartLegend
          testID="donut-legend"
          items={channels.map((c) => ({ key: c.key, label: c.label, tone: c.tone, value: `${Math.round((c.value / total) * 100)}%`, trailing: String(c.value), testID: `donut-legend-${c.key}` }))}
        />
      </View>
    </View>
  )
}
```

### 可以指向和点击的环形图

给 labels 后图占满容器，每段的名称和占比写在环外；小于 4% 的不写，超过 8 段或放不下时改成清单，段数不限。指着一段它抬起、其余变淡，圆心换成它的占比；onOpen 打开这一类。要和旁边的列表联动时，两边用同一个 active。

```tsx
import { DonutChart, TEXT_SIZE } from 'nacre-ui'
import { Text, View, signal } from 'nsh'

const chatUnit = () => '个'

export function DonutPickUsage() {
  const opened = signal<string | null>(null)
  const reasons = [
    { key: 'slow', label: '回复太慢', value: 42 },
    { key: 'unsolved', label: '没解决', value: 31 },
    { key: 'tone', label: '态度', value: 18 },
    { key: 'transfer', label: '反复转接', value: 14 },
    { key: 'wrong', label: '答错了', value: 9 },
    { key: 'other', label: '其他', value: 6 },
  ]
  return (
    <View class="w-120 max-w-full gap-2">
      <DonutChart testID="donut-pick" class="h-64" labels="auto" segments={reasons} unit={chatUnit()} onOpen={(key) => opened.set(key)} accessibilityLabel="不满意原因" />
      <Text class={`h-4 text-center ${TEXT_SIZE.small} text-muted-foreground`}>
        {opened() ? ['打开了', reasons.find((r) => r.key === opened())!.label].join(' ') : '点一段打开'}
      </Text>
    </View>
  )
}
```

### 进度环

一个比例（解决率、目标完成度）。换值时从原位置过渡 300ms；小环不放字，大环圆心写百分比。

```tsx
import { Button, ProgressRing, TEXT_SIZE } from 'nacre-ui'
import { Text, View, signal } from 'nsh'

export function ProgressRingUsage() {
  const value = signal(0.82)
  return (
    <View class="flex-row items-center gap-6">
      <ProgressRing testID="ring-usage" value={value()} size={64} thickness={6} accessibilityLabel={['解决率', `${Math.round(value() * 100)}%`].join(' ')}>
        <Text class={`${TEXT_SIZE.small} font-semibold text-foreground tabular-nums`}>{Math.round(value() * 100)}%</Text>
      </ProgressRing>
      <ProgressRing value={0.45} tone="warning" accessibilityLabel="目标完成 45%" />
      <Button testID="ring-shuffle" size="xs" onPress={() => value.set(Math.round(Math.random() * 100) / 100)}>
        换一个值
      </Button>
    </View>
  )
}
```

### 横条列表

参照 Panelo dashboard-pages-16 的 Delivery。每行名称、底轨上的条、条末端的数值、行尾一列。数值总写在条外（前景色）：条里写字在各皮肤的品牌色上对比度保证不了，条右侧留了放数值的位置，到 100% 也放得下。tone：要强调的那一档 brand，其余 neutral，不好的档 warning / destructive。

```tsx
import { BarList } from 'nacre-ui'
import type { BarListItem } from 'nacre-ui'
import { View } from 'nsh'

const LEVELS = (): BarListItem[] => [
  { key: '5', label: '非常满意', ratio: 0.615, value: '61.5%', trailing: '8', tone: 'brand', testID: 'bar-5' },
  { key: '4', label: '满意', ratio: 0.308, value: '30.8%', trailing: '4', testID: 'bar-4' },
  { key: '3', label: '一般', ratio: 0, value: '0%', trailing: '0', testID: 'bar-3' },
  { key: '2', label: '不满意', ratio: 0.077, value: '7.7%', trailing: '1', tone: 'warning', testID: 'bar-2' },
  { key: '1', label: '非常不满意', ratio: 0, value: '0%', trailing: '0', tone: 'destructive', testID: 'bar-1' },
]

export function BarListUsage() {
  return (
    <View class="w-100 max-w-full">
      <BarList testID="bar-usage" items={LEVELS()} />
    </View>
  )
}
```

### 横条与目标线

target 画一条贯穿全部行的目标线。没达标的行条换警示色，数值前加 ▼（应当更高）或 ▲（应当更低），不只靠颜色。换了名次时整行滑到新位置。给 onOpen 后每行可以点。

```tsx
import { BarList } from 'nacre-ui'
import { View } from 'nsh'

export function BarTargetUsage() {
  const teams = [
    { key: 'a', label: '一组', score: 94 },
    { key: 'b', label: '二组', score: 88 },
    { key: 'c', label: '三组', score: 81 },
    { key: 'd', label: '四组', score: 72 },
  ]
  return (
    <View class="w-110 max-w-full">
      <BarList testID="bar-target" items={teams.map((t) => ({ key: t.key, label: t.label, ratio: t.score / 100, value: `${t.score}%` }))} target={{ label: '目标', ratio: 0.85, value: '85%' }} />
    </View>
  )
}
```

### 加载、没数据、出错、未就绪

ChartFrame 包住任何一种图，几种状态占同一块地方，切换时页面不跳。出错可以重试；empty 是查过了没有数据，pending 是数据还没生成，用 description 说清什么时候能看到。换筛选、刷新时已经有图，保持 ready，图会从旧数据变到新数据。

```tsx
import { ChartFrame, LineChart, Segmented } from 'nacre-ui'
import type { ChartState } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]

const previous = (values: readonly (number | null)[]) => [null, ...values.slice(0, -1)]

export function ChartFrameUsage() {
  const state = signal<ChartState>('loading')
  return (
    <View class="w-110 max-w-full gap-3">
      <Segmented<ChartState>
        testID="frame-state"
        value={state()}
        onChange={(value) => state.set(value)}
        options={[
          { value: 'loading', label: '加载' },
          { value: 'empty', label: '没数据' },
          { value: 'error', label: '出错' },
          { value: 'pending', label: '未就绪' },
          { value: 'ready', label: '图' },
        ]}
      />
      <ChartFrame testID="frame-usage" class="h-44" state={state()} onRetry={() => state.set('ready')} description={state() === 'pending' ? '每天 09:00 更新前一天的数据' : undefined}>
        <LineChart labels={HOUR_LABELS} series={[{ key: 'today', label: '今日', values: CHATS }]} area accessibilityLabel="今日会话量" describe={(i) => `${HOUR_LABELS[i]} ${CHATS[i]}`} />
      </ChartFrame>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| ← → | ComboChart、给了 labels 的 Sparkline：从正在看的那一格读上一格、下一格。ComboChart 的读数表顶替图例时，焦点在表的行上也能用 |
| ← → ↑ ↓ | 能指向的 DonutChart：移到上一段、下一段 |
| Home / End | 移到第一格（段）、最后一格（段） |
| Return | 给了 onOpen 的 DonutChart、BarList、ChartLegend：打开选中的那一段或一行 |
| Space / Return | 在 ComboChart 的图例上：显示或隐藏这个系列，最后一个关不掉 |
| Esc | 焦点在图上、正指着时取消指向；图在对话框、抽屉、气泡里时，图最多用掉一下，再按就关外面那层；亮着的是固定住的（只给 active、不给 onActiveChange），图一下也不占。图上面还开着别的层，先关那一层 |

## 无障碍

- ColumnChart、LineChart 只读：整张图是一个读屏元素，读「名称：第一格；第二格…」（每格用 describe 说），不进键盘焦点。BarList 每行一个读屏元素（「满意 30.8% 4」），有目标线时读出达标还是没达标；给了 onOpen 才进键盘焦点。
- ComboChart 是一个键盘焦点，逐格读出全部可见系列的值、单位、同期对比和离目标差多少，缺数据的格读「暂无数据」。图例每一项是一个开关；有数据的系列都关掉时，图上写「暂无数据」，图例留着，点回来就恢复。
- 指向时其余格 / 行降到 40% 左右，150ms 淡出淡入；读数行占固定高度，换字不跳。
- 柱子、条的长短用原生变换过渡 300ms（软落定）；减少动态效果时直接落位。
- DonutChart 是一个读屏元素（describe 说每一段）；能指向时进键盘焦点，读选中那一段的值、占比和第几段。ProgressRing 和没给 labels 的 Sparkline 只读 accessibilityLabel，数值要写进去；给了 labels 的 Sparkline 读出每一点的时间和数值，手机上也读。
- 折线和环形的描出、变形用原生动画值驱动 Canvas，播放时 JS 不逐帧重画；减少动态效果时直接画完。
- 换数据后格数变了，折线和柱图改指指针下面的那一格；横条在指针下面没有行了就取消指向，读数回到默认。
- 折线的光标线和圆点在图里移动时滑到下一格（弹簧，不回弹），刚移进来时直接落在那一格；换数据时圆点跟着线走。

## 该用 / 不该用

**该用**

- 单个指标或同单位的多个指标使用一根纵轴。只有用户需要逐项对照两种单位，且横轴为相同时间格或一一对应的报表行，两侧刻度、图例与读数都清晰时，才使用双轴，例如数量与比率、数量与时长。
- 柱线图的柱从零起，有负数时往下长，读左轴，折线读右轴。两侧标清指标、单位和范围，刻度线对齐。满意度等有界百分比固定为 0–100%。一侧有负数时，两侧的 0 仍在同一条线上：上限定为 0、只看亏损的一侧，遇到另一侧有正数，0 以上也会留出高度；要让 0 顶到最上面，就分成两张图。用形状和文字说明系列归属，不用两轴的高度或交点判断数值大小。指针、键盘和读屏都能逐格查看所有可见系列的值、单位及可用的同期对比。缺值标明暂无数据，折线在缺值处断开。
- 超过两种单位、归属不清或空间不足时，分图或分段展示。旧配置保留全部原始数据并提示展示方式变化。仅同单位且可以相加的系列允许堆叠。
- ColumnChart、LineChart 上方放一行固定高度的读数，说出最值得看的一格；ComboChart 自带读数，不用另放
- 只有一格要强调时用 current（这个小时、今天）
- 同一类在每张图里用同一种颜色：报表作者选过的给 color，没选的不给，图会自动取色并避开已选的
- ColumnChart、LineChart、BarList 的比例和数值由调用方算好、格式化好
- ComboChart 的合计、同期对比和目标判断，BarList 的目标线，都会去掉乘除算出来的尾差，例如 (1 - 95 / 100) * 100 对 5 算正好达标。保证对的范围是金额到万亿、精确到分，比例精确到 0.01%；更细的差不保证精度。数特别小时先换单位，1.9 纳秒传 1.9，不传 0.0000000019
- 环形图和图例的 active 由外面给时，onActiveChange 报一次就当场照着改一次；要晚，也要在用户下一次指向或按键之前改完。晚过了头，移开后可能还有一项亮着，再指一下别的、移开就灭；也可能指着却不亮，比如移开后的清空还没改完就又指回同一项，移开再指一次就好。外面改选成图没报过的一项，用户没再指、点或按键，图就不换掉它；换了数据、别的一项到了不动的指针下面也不换，指针移进另一项才换。没答应的那一项，焦点或指针还在图上时外面自己又选了它，失焦或移开时会被清掉
- 图例的行给了 onOpen 才点得了。手机上没有指向，只给 onActiveChange 时点了没有反应，要两个都给
- 点开一类后要固定住它，就留着 active、撤下 onActiveChange：亮着的那一项算外面选的，图不再清它，按 Esc 直接关图所在的那一层

**不该用**

- 两种单位只是看走势、不用逐格对照，却画成双轴（分成两张图）
- 把单位不同或不能相加的系列堆在一起（满意度、平均时长）
- 用品牌色画所有类别（品牌色只给要强调的那一档）
- 用 brand-soft 画要单独读的线：细线和浅色卡片只有约 1.5 : 1，看不清；第二条线用 chart-2…5，brand-soft 留给横条和环这种粗的图形
- 自己用 View 拼底轨或进度条当图

## API

### ColumnChart

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `data` * | `readonly ColumnDatum[]` | — |  |
| `max` | `number` | — | 满格的值；默认取数据里的最大值 |
| `describe` * | `(datum: ColumnDatum) => string` | — | 读屏里每一格的说法（「14:00，27 个会话」）；整张图读成「名称：第一格；第二格…」 |
| `accessibilityLabel` * | `string` | — |  |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向的格变了（移出图为 null）：调用方据此换图上方的读数行，读数行要占固定高度，换字时不跳 |
| `emphasis` | `'elapsed' \| 'current' \| 'all'` | `'elapsed'` | 柱子的颜色，整张图只用主题色的深浅：elapsed（默认）到当前格为止是实色、当前格之后（还没到的）淡一档，没有当前格时全部实色 （Panelo dashboard-pages-16 Sprint hours：已发生的实、未到的淡）；current 只有当前格实色、其余淡；all 全部实色 |
| `class` | `string` | `'flex-1'` | 布局类（高度、flex），默认撑满父容器 |
| `testID` | `string` | — |  |

\* 必填

### LineChart

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `labels` * | `readonly string[]` | — | 横轴每一格的标签（「14:00」「11-28」），格数即点数 |
| `series` * | `readonly LineSeries[]` | — |  |
| `area` | `boolean` | — | 线下铺一层同色淡底（面积图）；多条线时只建议给一条 |
| `smooth` | `boolean` | — | 平滑曲线（单调插值，不画出比实际更高的峰），默认 true；离散的读数传 false 画折线 |
| `max` | `number` | — | 纵轴上限；默认取数据最大值向上取整到 1 / 2 / 2.5 / 5 × 10ⁿ |
| `current` | `number` | — | 当前这一格（这个小时、今天）：线上画一个点、标签加粗，且标签总显示 |
| `formatValue` | `(value: number) => string` | — | 纵轴刻度与读屏的数值写法；默认原样 |
| `yAxis` | `boolean` | — | 左侧纵轴刻度，默认显示；放进小卡、只看走势时传 false |
| `legend` | `boolean` | — | 图例（色点 + 名称），默认多于一条线时显示 |
| `describe` * | `(index: number) => string` | — | 读屏里每一格的说法；整张图读成「名称：第一格；第二格…」 |
| `accessibilityLabel` * | `string` | — |  |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向的格变了（移出图为 null）：调用方据此换图上方的读数行（占固定高度，换字不跳） |
| `class` | `string` | — | 布局类（高度、flex）；默认 flex-1 |
| `testID` | `string` | — |  |

\* 必填

### ComboChart

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `labels` * | `readonly string[]` | — | 横轴每一格的标签 |
| `series` * | `readonly ComboSeries[]` | — |  |
| `left` | `ComboAxis` | — |  |
| `right` | `ComboAxis` | — | 第二根纵轴：只在逐格对照两种单位时用，柱读左轴、折线读右轴 |
| `references` | `readonly ComboReference[]` | — |  |
| `stacked` | `boolean` | — | 柱堆成一摞：只用于同单位、可以相加的系列。正数从 0 往上叠，负数从 0 往下叠，合计是相抵后的数 |
| `valueLabels` | `'key' \| 'all' \| 'none'` | — | 图上常驻的数值：key 只标最高、最低和最新（柱只在有负数时标最低）；all 每个都标，挤不下的自动不写；none 不标。默认 key |
| `slotLabel` | `(index: number) => string` | — | 读数的标题，例如「12:00–13:00」；默认同横轴标签 |
| `compareLabel` | `string` | — | compare 是哪一期：「上周同期」 |
| `legend` | `boolean` | — | 图例，默认有多个系列、双轴或参考线时显示。点一下显示或隐藏一个系列，刻度按还在的重算 |
| `accessibilityLabel` * | `string` | — |  |
| `onActiveChange` | `(index: number \| null) => void` | — | 正在看的格变了。移出后回到方向键选的那一格，没有就是 null；失焦、没有数据时也是 null |
| `class` | `string` | — | 布局类（高度、flex），默认 flex-1。图例、图和窄图的读数都在这个高度里，建议不低于 220 |
| `testID` | `string` | — |  |

\* 必填

### BarList

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly BarListItem[]` | — |  |
| `labelWidth` | `number` | — | 名称列的宽（pt），默认 96；名称放不下截断，悬停看全名 |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向的行变了（移出为 null） |
| `onOpen` | `(key: string) => void` | — | 点一行，或聚焦后按回车；给了它每行就是一个按钮 |
| `target` | `BarTarget` | — | 目标线：一条竖虚线贯穿全部行，牌子在上方。没达标的行条换警示色、数值前加记号，默认色是品牌色； 数值单独一列、右对齐，items 换了顺序时整行滑到新位置 |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* 必填

### DonutChart

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `segments` * | `readonly DonutSegment[]` | — | 按显示顺序（从 12 点钟方向顺时针）排的各段；值为 0 的段不画 |
| `size` | `number` | `120` | 直径，标准密度为 120，随密度变化。传入数值可固定直径。 |
| `thickness` | `number` | `12` | 环的粗细，标准密度为 12，随密度变化。传入数值可固定线宽。 |
| `children` | `JSX.Element` | — | 圆心里的内容（总数、占比），调用方排版。能指向或给了 labels 时可以不给，默认写合计，指着一段时换成它的占比 |
| `describe` | `(segment: DonutSegment) => string` | — | 读屏里每一段的说法，默认「名称 值」；整张图读成「名称：第一段；第二段…」 |
| `active` | `string \| null` | — | 亮着的那一段的 key，null 是没有。和旁边的清单用同一个值，指着哪边两边都亮。不给就由图自己记 |
| `onActiveChange` | `(key: string \| null) => void` | — | 指向的段变了（指针或方向键）。移出后回到方向键选的那一段，没有就是 null；失焦、按 Esc、或者这一段从数据里撤走时也是 null。只撤图自己选的：外面改选过的 active 不动；报过、外面还没照做的，撤的时候把外面亮着的那一项报回来，值和 active 一样也会报这一次，回调里有请求或埋点的先比一下。给了它、active 或 onOpen，各段就能指向：指着的抬起，其余变淡 |
| `onOpen` | `(key: string) => void` | — | 点一段，或用方向键选中后按回车 |
| `labels` | `'auto' \| 'list'` | — | 图上写出每一段的名称和占比，图占满容器（size 不再起作用）。auto 写在环外、用线连过去，小于 4% 的不写； 超过 8 段或放不下时改成旁边的清单，窄时清单在环下面。list 总用清单 |
| `unit` | `string` | — | 单位，写进圆心、清单和读屏：「个」 |
| `formatValue` | `(value: number) => string` | — | 数值怎么写；给了就不再自动加单位 |
| `class` | `string` | — | 布局类，只在给了 labels 时用，默认 flex-1 |
| `accessibilityLabel` * | `string` | — |  |
| `testID` | `string` | — |  |

\* 必填

### ChartLegend

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly ChartLegendItem[]` | — |  |
| `active` | `string \| null` | — | 亮着的那一行的 key，null 是没有。和图用同一个值，指着哪边两边都亮 |
| `onActiveChange` | `(key: string \| null) => void` | — | 指向、点或聚焦的行变了；手机上靠点，要同时给 onOpen 才点得了。移出后回到键盘停着的那一行，没有就是 null；失焦、或者这一行从数据里撤走时也是 null。只撤图例自己选的：外面改选过的 active 不动；报过、外面还没照做的，撤的时候把外面亮着的那一项报回来，值和 active 一样也会报这一次，回调里有请求或埋点的先比一下 |
| `onOpen` | `(key: string) => void` | — | 点一行，或聚焦后按回车 |
| `class` | `string` | — | 布局类。给了高度（h-60、flex-1）就能滚动：亮着的那一行会滚进来，行少时上下居中 |
| `testID` | `string` | — |  |

\* 必填

### Sparkline

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `values` * | `readonly (number \| null)[]` | — | 按时间排的一列值；null 是没有数据，线在这里断开 |
| `tone` | `ChartTone` | — | 默认品牌色；跌了要提醒时给 warning / destructive，只是陪衬时给 neutral |
| `area` | `boolean` | — | 线下的淡底，默认有 |
| `min` | `number` | — | 纵向范围，默认按数据的最小、最大值撑满（迷你线看走势，不从 0 起） |
| `max` | `number` | — |  |
| `labels` | `readonly string[]` | — | 每个点是什么时候（「10:00」），与 values 一一对应。给了读屏就能读到每一点的时间和数值； 桌面上还能指向、用方向键逐点读，读数浮在线的旁边，不占布局 |
| `formatValue` | `(value: number) => string` | — | 读数里的数值写法，带上单位；默认按本地数字格式 |
| `readout` | `'above' \| 'below'` | — | 读数浮在线的哪一边，默认上方；线贴着卡片上沿时（平面指标卡的右上角）用 below，不伸出卡片 |
| `accessibilityLabel` * | `string` | — | 读屏名：说走势本身（「近 7 天会话量，从 12 升到 30」）。没给 labels 时图没有别的读屏内容 |
| `class` | `string` | — | 尺寸类，默认宽 80、高 32，随密度调整高度 |
| `testID` | `string` | — |  |

\* 必填

### ProgressRing

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `number` | — | 0 到 1；超出的截掉 |
| `tone` | `ChartTone` | — | 默认品牌色；没达标给 warning |
| `size` | `number` | `40` | 直径，标准密度为 40，随密度变化。传入数值可固定直径。 |
| `thickness` | `number` | `4` | 环的粗细，标准密度为 4，随密度变化。传入数值可固定线宽。 |
| `children` | `JSX.Element` | — | 圆心里的内容（百分比），调用方排版；小环一般不放 |
| `accessibilityLabel` * | `string` | — | 读屏名，连数值一起说（「解决率 82%」） |
| `testID` | `string` | — |  |

\* 必填

### ChartFrame

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `state` * | `ChartState` | — | 只有 ready 才建里面的图。换筛选、刷新时已经有图，保持 ready，图会从旧数据变到新数据 |
| `onRetry` | `() => void` | — | 重试，error 时显示按钮；不给就没有按钮 |
| `retrying` | `boolean` | — | 重试正在进行 |
| `title` | `string` | — | 这个状态的标题，默认库内文案 |
| `description` | `string` | — | 标题下的一句说明，例如什么时候能看到；用于 empty、pending |
| `class` | `string` | `'flex-1'` | 高度要由外面给定（类或父容器），各个状态占同一块地方，切换时页面不跳；默认 flex-1 |
| `testID` | `string` | — |  |
| `children` * | `JSX.Element` | — |  |

\* 必填

## 相关

- 指标卡 StatCard（stat-card）
- 进度条 Progress（progress）
