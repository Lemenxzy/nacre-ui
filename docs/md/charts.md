# 图表总览

> 看板和报表里该用哪一种图，几张图怎么共用一套颜色。每一种图有自己的一页：柱图、折线图、组合图、环形图、横条、迷你趋势线、进度环，加载和没数据时外面包一层图表状态。颜色、圆角和间距取自主题。密度改变默认线宽和环形尺寸，显式指定的尺寸保持不变。开启减少动态效果后直接显示完整图表。

状态：experimental，组件：createSeriesColors、chartPalette

## 引入

```tsx
import { createSeriesColors, chartPalette } from 'nacre-ui'
```

## 挑一种图

先想清楚要回答什么问题，再选图。每一格是真的组件，名字下面写着什么时候用它。

```tsx
import { BarList, ColumnChart, ComboChart, DonutChart, LineChart, ProgressRing, Sparkline, TEXT_SIZE, TOUCH } from 'nacre-ui'
import type { JSX } from 'nsh'
import { Text, View } from 'nsh'

const HOURS = Array.from({ length: 9 }, (_, i) => `${String(9 + i).padStart(2, '0')}:00`)

const CHATS = [32, 48, 66, 81, 74, 58, 63, 88, 96]

const SCORE = [88, 91, 90, 86, 79, 84, 88, 93, 91]

const WIDE_HEIGHT = TOUCH ? 'h-80' : 'h-60'

function Kind(props: { name: string; use: string; wide?: boolean; children: JSX.Element }) {
  return (
    <View class={`${props.wide ? 'w-full' : 'flex-1 min-w-66'} gap-3 p-4 rounded-xl border border-border`}>
      <View class="gap-1">
        <Text class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{props.name}</Text>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{props.use}</Text>
      </View>
      <View class={`${props.wide ? WIDE_HEIGHT : 'h-32'} justify-center`}>{props.children}</View>
    </View>
  )
}

export function ChartsKinds() {
  const chats = '会话量'
  const score = '满意度'
  return (
    <View testID="charts-kinds" class="w-full flex-row flex-wrap gap-4">
      <Kind name="ColumnChart" use="一个量，每格比大小">
        <ColumnChart class="h-32" data={HOURS.map((label, i) => ({ key: label, label, value: CHATS[i], current: i === 7 }))} accessibilityLabel={chats} describe={(d) => `${d.label} ${d.value}`} />
      </Kind>
      <Kind name="LineChart" use="一个量，看走势">
        <LineChart class="h-32" area labels={HOURS} series={[{ key: 'chats', label: chats, values: CHATS }]} accessibilityLabel={chats} describe={(i) => `${HOURS[i]} ${CHATS[i]}`} />
      </Kind>
      <Kind wide name="ComboChart" use="两种单位，逐格对照">
        <ComboChart
          class={WIDE_HEIGHT}
          labels={HOURS}
          series={[
            { key: 'chats', label: chats, mark: 'bar', values: CHATS },
            { key: 'score', label: score, mark: 'line', axis: 'right', values: SCORE },
          ]}
          left={{ unit: '个' }}
          right={{ unit: '%', max: 100 }}
          accessibilityLabel={[chats, score].join(' ')}
        />
      </Kind>
      <Kind name="DonutChart" use="几类各占多少">
        <View class="items-center">
          <DonutChart size={112} segments={[{ key: 'app', label: 'App', value: 62 }, { key: 'web', label: '网页', value: 23 }, { key: 'phone', label: '电话', value: 15 }]} accessibilityLabel="渠道分布" />
        </View>
      </Kind>
      <Kind name="BarList" use="排名，或者名称很长">
        <BarList
          items={[
            { key: 'a', label: '一组', ratio: 0.94, value: '94%', tone: 'brand' },
            { key: 'b', label: '二组', ratio: 0.88, value: '88%' },
            { key: 'c', label: '三组', ratio: 0.81, value: '81%' },
          ]}
        />
      </Kind>
      <Kind name="Sparkline" use="数字旁边的一小段走势">
        <View class="flex-row items-center justify-center gap-4">
          <Text class="text-metric font-semibold text-foreground tabular-nums">96</Text>
          <Sparkline values={CHATS} accessibilityLabel={`${chats} 96`} />
        </View>
      </Kind>
      <Kind name="ProgressRing" use="一个比例">
        <View class="items-center">
          <ProgressRing value={0.82} size={88} thickness={8} accessibilityLabel={['解决率', '82%'].join(' ')}>
            <Text class={`${TEXT_SIZE.body} font-semibold text-foreground tabular-nums`}>82%</Text>
          </ProgressRing>
        </View>
      </Kind>
    </View>
  )
}
```

## 示例

### 几张图共用一套颜色

createSeriesColors 按 key 给每一类固定一个颜色，柱图、环形图和图例都从它取，换数据、少一类时其余的颜色不变。作者选过颜色的传 color，自动取的会避开它。

```tsx
import { Button, ChartLegend, ComboChart, DonutChart, createSeriesColors } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOURS = Array.from({ length: 9 }, (_, i) => `${String(9 + i).padStart(2, '0')}:00`)

const CHATS = [32, 48, 66, 81, 74, 58, 63, 88, 96]

export function ChartsSharedColors() {
  const channels = () => [
    { key: 'app', label: 'App', share: 0.46 },
    { key: 'web', label: '网页', share: 0.27 },
    { key: 'phone', label: '电话', share: 0.17 },
    { key: 'mail', label: '邮件', share: 0.1 },
  ]
  const web = signal(true)
  const shown = () => channels().filter((c) => web() || c.key !== 'web')
  const color = createSeriesColors(channels)
  const count = (share: number) => CHATS.reduce((sum, v) => sum + Math.round(v * share), 0)
  return (
    <View class="w-full gap-4">
      <View class="flex-row flex-wrap items-center gap-8">
        <View class="flex-1 min-w-80">
          <ComboChart
            testID="charts-shared-bars"
            class="h-56"
            stacked
            legend={false}
            labels={HOURS}
            series={shown().map((c) => ({ key: c.key, label: c.label, mark: 'bar' as const, color: color(c.key), values: CHATS.map((v) => Math.round(v * c.share)) }))}
            accessibilityLabel="各渠道会话"
          />
        </View>
        <DonutChart testID="charts-shared-ring" segments={shown().map((c) => ({ key: c.key, label: c.label, value: count(c.share), color: color(c.key) }))} accessibilityLabel="渠道占比" />
        <View class="w-40">
          <ChartLegend items={shown().map((c) => ({ key: c.key, label: c.label, color: color(c.key), value: String(count(c.share)) }))} />
        </View>
      </View>
      <View class="flex-row">
        <Button testID="charts-shared-toggle" size="xs" onPress={() => web.set(!web())}>
          {web() ? '去掉网页' : '加回网页'}
        </Button>
      </View>
    </View>
  )
}
```

### 默认的 24 个颜色

chartPalette 是自动取色的来源，按这个顺序取，跟着主题和浅深色变。要做「给系列选颜色」的面板时，用它列出可选项。

```tsx
import { TEXT_SIZE, chartPalette } from 'nacre-ui'
import { Text, View } from 'nsh'

export function ChartsPalette() {
  return (
    <View testID="charts-palette" class="w-90 max-w-full flex-row flex-wrap gap-2">
      <Each of={chartPalette()}>
        {(color, i) => (
          <View class="w-9 items-center gap-1">
            <View class="w-9 h-6 rounded-sm" style={{ backgroundColor: color() }} />
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{i() + 1}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}
```

### 自己画图时的颜色

库里没有的图（桑基图、矩形树图）直接用 nsh/base/plot 画，颜色用 chartClass 取：语义色写 chartClass('success')，按次序的系列色写 chartClass({ series: 2 })，要淡一档加 soft。节点、柱、扇区用默认的 fill，桑基图的连线用 link（同色更淡），折线用 line。颜色和库里的图是同一套，浅色、深色和换主题都跟着变。

```tsx
import { Plot, Sankey } from 'nsh/base/plot'
import { TEXT_SIZE, chartClass } from 'nacre-ui'
import type { ChartSeries, ChartTone } from 'nacre-ui'
import { View } from 'nsh'

export function ChartClassUsage() {
  const nodes: { label: string; tone?: ChartTone; series?: ChartSeries }[] = [
    { label: '进来的会话', tone: 'brand' },
    { label: 'AI 解决', tone: 'success' },
    { label: '转人工', series: 2 },
    { label: '客户离开', tone: 'neutral' },
    { label: '已解决', tone: 'success' },
    { label: '超时未回', tone: 'warning' },
  ]
  const links = [
    { source: 0, target: 1, value: 620 },
    { source: 0, target: 2, value: 290 },
    { source: 0, target: 3, value: 90 },
    { source: 2, target: 4, value: 240 },
    { source: 2, target: 5, value: 50 },
  ]
  return (
    // 首列、末列的标签画在图外两侧，中间一列的画在节点上面，都留出位置
    <View class="w-110 max-w-full pl-24 pr-20 pt-5">
      <Plot testID="chart-class" data={nodes} class="w-full" style={{ height: 200 }} accessibilityLabel="会话去向">
        <Sankey<(typeof nodes)[number]>
          links={links}
          nodeAlign="left"
          nodeWidth={12}
          nodePadding={24}
          nodeClass={(node) => chartClass(node)}
          linkClass={(link) => chartClass(nodes[link.target], 'link')}
          nodeLabel={(node) => node.label}
          nodeLabelClass={`px-2 ${TEXT_SIZE.caption} text-muted-foreground`}
        />
      </Plot>
    </View>
  )
}
```

## 无障碍

- 每种图都读得出完整数据：只读的图读成一句话，能指向的图逐格读。具体见各页。

## 该用 / 不该用

**该用**

- 一张图只回答一个问题：看走势用折线图，比大小用柱图，看占比用环形图，看排名用横条，两种单位要逐格对照才用组合图
- 同一类在每张图里用同一种颜色：报表作者选过的给 color，没选的不给，图会自动取色并避开已选的；自己排的几类用 series
- 只有一个数时不用画图：放指标卡，旁边配一条迷你趋势线

**不该用**

- 用品牌色画所有类别（品牌色只给要强调的那一档）
- 把 soft 给折线这种旁边没有数值的图形：淡一档对浅色卡片不到 2 : 1，看不清。第二条线用 series 2 到 5；soft 只给横条、环形图、分段条，名称和数值写在旁边
- 自己用 View 拼底轨或进度条当图

## API

### createSeriesColors

（见源码）

### chartPalette

（见源码）

## 相关

- 柱图 ColumnChart（column-chart）
- 折线图 LineChart（line-chart）
- 组合图 ComboChart（combo-chart）
- 环形图 DonutChart（donut-chart）
- 横条 BarList（bar-list）
- 迷你趋势线 Sparkline（sparkline）
- 进度环 ProgressRing（progress-ring）
- 图表状态 ChartFrame（chart-frame）
- 指标卡 StatCard（stat-card）
