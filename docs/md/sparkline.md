# 迷你趋势线 Sparkline

> 放在数字旁边的一小段走势，没有坐标轴，末尾一个点是最新值。给 labels 后可以指着看每一点的时间和数值。

状态：experimental，组件：Sparkline

## 引入

```tsx
import { Sparkline } from 'nacre-ui'
```

## 迷你趋势线

放在数字旁边看走势：没有坐标轴，纵向按数据撑满，末尾一个点是最新值。给 labels 就能指向，时间和数值浮在线的上方，不占布局；线贴着卡片上沿时用 readout="below"。快到上限给 tone="warning"，已经超了给 destructive，只是陪衬时 neutral。读屏先读 accessibilityLabel，把数和走势写进去。换数据直接重画，不变形。

```tsx
import { Sparkline, TEXT_SIZE } from 'nacre-ui'
import { Text, View } from 'nsh'

export function SparklineUsage() {
  const days = Array.from({ length: 7 }, (_, i) => `12-${String(i + 10).padStart(2, '0')}`)
  const rows = [
    { key: 'chats', label: '会话量', value: '26', values: [12, 15, 14, 18, 22, 21, 26], tone: undefined, unit: '' },
    { key: 'wait', label: '平均等待', value: '42s', values: [30, 32, 35, 33, 38, 41, 42], tone: 'warning' as const, unit: 's' },
    { key: 'lost', label: '放弃率', value: '12%', values: [4, 5, 5, 7, 8, 10, 12], tone: 'destructive' as const, unit: '%' },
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

## 示例

### 系列色

几类并排时用 series（1 到 5），和同一页环形图、折线图里的同一类对得上。折线、环形图的段、横条、图例、只读占比都收 series；给了它就不看 tone。要和看板使用同一种自定义颜色，给 color，写法同 BarList，优先于 series 和 tone。

```tsx
import { Sparkline, TEXT_SIZE } from 'nacre-ui'
import type { ChartSeries } from 'nacre-ui'
import { Text, View } from 'nsh'

const CHANNELS = (): { key: string; label: string; values: number[]; series: ChartSeries }[] => [
  { key: 'app', label: 'App', values: [30, 34, 33, 41, 46, 52, 58], series: 1 },
  { key: 'web', label: '网页', values: [22, 21, 25, 24, 28, 26, 29], series: 2 },
  { key: 'wa', label: 'WhatsApp', values: [9, 12, 11, 15, 14, 18, 17], series: 3 },
  { key: 'mail', label: '邮件', values: [14, 12, 13, 10, 9, 9, 8], series: 4 },
  { key: 'phone', label: '电话', values: [6, 8, 5, 7, 9, 6, 7], series: 5 },
]

export function SparklineSeries() {
  return (
    <View class="w-90 max-w-full gap-3">
      <Each of={CHANNELS()} key={(c) => c.key}>
        {(channel) => {
          const latest = () => channel().values[channel().values.length - 1]
          return (
            <View class="flex-row items-center gap-4">
              <Text class={`flex-1 ${TEXT_SIZE.body} text-muted-foreground`}>{channel().label}</Text>
              <Sparkline testID={`spark-series-${channel().key}`} values={channel().values} series={channel().series} accessibilityLabel={`${channel().label} ${latest()}`} />
              <Text class={`w-12 text-right ${TEXT_SIZE.body} font-semibold text-foreground tabular-nums`}>{latest()}</Text>
            </View>
          )
        }}
      </Each>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| ← → | 给了 labels 时：读上一点、下一点 |
| Home / End | 移到第一点、最后一点 |
| Esc | 焦点在线上、正指着时取消指向 |

## 无障碍

- 没给 labels 时只读 accessibilityLabel，数值要写进去；给了 labels 时读出每一点的时间和数值，手机上也读。

## 该用 / 不该用

**该用**

- 数字写在旁边，线只用来看走势
- 同一列里的几条线用一样的宽高和点数

**不该用**

- 用来比较两个指标的大小：每条线都按自己的数据撑满

## API

### Sparkline

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `values` * | `readonly (number \| null)[]` | — | 按时间排的一列值；null 是没有数据，线在这里断开 |
| `tone` | `ChartTone` | `'brand'` | 语义色：跌了要提醒时给 `warning`、`destructive`，只是陪衬时给 `neutral` |
| `series` | `ChartSeries` | — | 几个指标并排时用第几个系列色；给了就不看 tone |
| `color` | `string` | — | 线和圆点的任意颜色，优先于 tone、series |
| `area` | `boolean` | `true` | 线下的淡底 |
| `min` | `number` | — | 纵向范围的下限，默认取数据的最小值（迷你线看走势，不从 0 起） |
| `max` | `number` | — | 纵向范围的上限，默认取数据的最大值 |
| `labels` | `readonly string[]` | — | 每个点是什么时候（「10:00」），与 values 一一对应。给了读屏就能读到每一点的时间和数值； 桌面支持指向和方向键，手机支持点按和横拖，读数固定在线下方 |
| `formatValue` | `(value: number) => string` | — | 读数里的数值写法，带上单位；默认按本地数字格式 |
| `readout` | `'above' \| 'below'` | `'above'` | 桌面读数浮在线的哪一边；线贴着卡片上沿时（平面指标卡的右上角）用 below，不伸出卡片 |
| `accessibilityLabel` * | `string` | — | 读屏名：说走势本身（「近 7 天会话量，从 12 升到 30」）。没给 labels 时图没有别的读屏内容 |
| `class` | `string` | — | 尺寸类，默认宽 80、高 32，随密度调整高度。手机设置 labels 后至少高 44 |
| `testID` | `string` | — | 根节点的测试标识 |

\* 必填

## 相关

- 图表总览（charts）
- 折线图 LineChart（line-chart）
- 指标卡 StatCard（stat-card）
