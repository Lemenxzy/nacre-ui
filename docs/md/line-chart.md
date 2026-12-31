# 折线图 LineChart

> 看一个量连续的走势，也可以和上一期比。area 在线下铺一层淡色；还没到的时间给 null，线在那里停住。

状态：experimental，组件：LineChart

## 引入

```tsx
import { LineChart } from 'nacre-ui'
```

## 折线 / 面积图

看连续的走势（一天里每小时、一个月里每天）。纵轴从 0 起，网格只有三条发丝线；current 标出当前这一格，后面还没到的给 null，线停在这里。桌面上在图上方放一行固定高度的读数，onActiveChange 告诉你指向了哪一格。第一次出现时线从左往右描出（600ms）；之后换数据，线从此刻的形状变到新形状（300ms），格数不同也接得上。

```tsx
import { LineChart, TEXT_SIZE, TOUCH, SeparatedText } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]
/** 13:00 那一格没采到：线在两边停住 */

const until = (values: readonly number[], now: number) => values.map((v, i) => (i > now ? null : v))

const notYet = () => '还没有数据'

export function LineChartUsage() {
  const active = signal<number | null>(null)
  const now = 6
  const today = until(CHATS, now)
  const unit = () => ' 个会话'
  const read = (i: number) => [HOUR_LABELS[i], today[i] === null ? notYet() : `${today[i]}${unit()}`]
  const readout = () => {
    const i = active()
    return i === null ? [`今日 ${today.reduce<number>((a, b) => a + (b ?? 0), 0)}${unit()}`] : read(i)
  }
  return (
    <View class="w-110 max-w-full gap-3" classList={{ 'flex-col-reverse': TOUCH }}>
      <SeparatedText testID="line-readout" class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <LineChart
        testID="line-usage"
        class="h-44"
        labels={HOUR_LABELS}
        series={[{ key: 'today', label: '今日', values: today }]}
        area
        current={now}
        accessibilityLabel="今日会话量"
        describe={(i) => read(i).join(' ')}
        onActiveChange={(i) => active.set(i)}
      />
    </View>
  )
}
```

## 示例

### 两条线对比

和上一期比：要看的那条用品牌色，参照的那条 tone="neutral"；多于一条线时图例自动出在上方。中间缺一格时线断开，断口两端各画一个小点，不画成 0。读数行和读屏的 describe 从画图的同一份数据取：没有数就说没有数据。

```tsx
import { LineChart, TEXT_SIZE, TOUCH, SeparatedText, joinText } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]
/** 13:00 那一格没采到：线在两边停住 */

const LAST_WEEK = [6, 8, 13, 19, 21, null, 24, 22, 17, 12, 9, 6, 4]

const until = (values: readonly number[], now: number) => values.map((v, i) => (i > now ? null : v))

const notYet = () => '还没有数据'

export function LineChartCompare() {
  const active = signal<number | null>(null)
  const now = 8
  const today = { label: '今日', values: until(CHATS, now) }
  const lastWeek = { label: '上周同日', values: LAST_WEEK }
  const say = (line: { label: string; values: readonly (number | null)[] }, i: number) =>
    `${line.label} ${line.values[i] ?? (i > now ? notYet() : '没有数据')}`
  // 读数行和读屏说同一份数据，和画出来的一致
  const read = (i: number) => [say(today, i), say(lastWeek, i)]
  return (
    <View class="w-110 max-w-full gap-3" classList={{ 'flex-col-reverse': TOUCH }}>
      <SeparatedText testID="line-compare-readout" class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={[HOUR_LABELS[active() ?? now], ...read(active() ?? now)]} />
      <LineChart
        testID="line-compare"
        class="h-48"
        labels={HOUR_LABELS}
        series={[
          { key: 'today', label: today.label, values: today.values },
          { key: 'last', label: lastWeek.label, values: lastWeek.values, tone: 'neutral' },
        ]}
        accessibilityLabel="会话量对比"
        describe={(i) => `${HOUR_LABELS[i]} ${joinText(read(i))}`}
        onActiveChange={(i) => active.set(i)}
      />
    </View>
  )
}
```

## 无障碍

- 整张图是一个读屏元素，读「名称：第一格；第二格…」（每格用 describe 说），不进键盘焦点。
- 描出和变形用原生动画值驱动 Canvas，播放时 JS 不逐帧重画；减少动态效果时直接画完。
- 换数据后格数变了，改指指针下面的那一格。
- 折线的光标线和圆点在图里移动时滑到下一格（弹簧，不回弹），刚移进来时直接落在那一格；换数据时圆点跟着线走。

## 该用 / 不该用

**该用**

- 读数行保持固定高度，桌面放在图上方，手机放在图下方
- 一张图只有一根纵轴，只放一个指标或同单位的几个指标。两种单位要逐格对照时用组合图
- 比例和数值由调用方算好、格式化好
- describe 和读数行从画图的同一份数据取，没有数的格说「还没有数据」

**不该用**

- 把 soft 给折线这种旁边没有数值的图形：淡一档对浅色卡片不到 2 : 1，看不清。第二条线用 series 2 到 5；soft 只给横条、环形图、分段条，名称和数值写在旁边

## API

### LineChart

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `labels` * | `readonly string[]` | — | 横轴每一格的标签（「14:00」「11-28」），格数即点数 |
| `series` * | `readonly LineSeries[]` | — | 几条线，按顺序画、按顺序列进图例 |
| `area` | `boolean` | — | 线下铺一层同色淡底（面积图）；多条线时只建议给一条 |
| `smooth` | `boolean` | — | 平滑曲线（单调插值，不画出比实际更高的峰），默认 true；离散的读数传 false 画折线 |
| `max` | `number` | — | 纵轴上限；默认取数据最大值向上取整到 1 / 2 / 2.5 / 5 × 10ⁿ |
| `current` | `number` | — | 当前这一格（这个小时、今天）：线上画一个点、标签加粗，且标签总显示 |
| `formatValue` | `(value: number) => string` | — | 纵轴刻度与读屏的数值写法；默认原样 |
| `yAxis` | `boolean` | — | 左侧纵轴刻度，默认显示；放进小卡、只看走势时传 false |
| `legend` | `boolean` | — | 图例（色点 + 名称），默认多于一条线时显示 |
| `describe` * | `(index: number) => string` | — | 读屏里每一格的说法；整张图读成「名称：第一格；第二格…」。从画图的同一份数据取，空的说「还没有数据」 |
| `accessibilityLabel` * | `string` | — | 图的名称，只给读屏 |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向或触摸的格变了，移出或收起时为 null。可据此自绘固定高度的读数行，手机上不给时用横轴那一行显示 describe |
| `class` | `string` | — | 布局类（高度、flex）；默认 flex-1 |
| `testID` | `string` | — | 根节点的测试标识；绘图区是 `${testID}-plot`，横轴标签是 `${testID}-label-0` |

\* 必填

## 相关

- 图表总览（charts）
- 迷你趋势线 Sparkline（sparkline）
- 组合图 ComboChart（combo-chart）
- 图表状态 ChartFrame（chart-frame）
