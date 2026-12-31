# 组合图 ComboChart

> 报表用的组合图：柱、折线、堆叠、双轴、参考线和图上的数值都在里面。指针、方向键和读屏都能逐格查看全部系列，图例可以显示或隐藏一个系列。

状态：experimental，组件：ComboChart

## 引入

```tsx
import { ComboChart } from 'nacre-ui'
```

## 柱线双轴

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

## 示例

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

### 停在当前这一格

current 是没指着图时看的那一格，例如「现在」，或播放到的那一格：底色停在这里，横轴上的字加粗，图上只写这一格的数值，挤不下的不写。指着别的格先看那一格，移开后回来。readout="dock" 把读数固定在图下方；readout="none" 不写读数，页面按 onActiveChange 写在自己的位置。tickCount 定纵轴写几个刻度，图矮得放不下时少写几个；参考线的 tag 定牌子上的字。

```tsx
import { ComboChart } from 'nacre-ui'
import { View } from 'nsh'

const SLOTS = Array.from({ length: 12 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const slotRange = (i: number) => `${SLOTS[i]}–${String(9 + i).padStart(2, '0')}:00`

const ANSWERED = [32, 48, 66, 81, 74, 58, 63, 88, 96, 79, 54, 37]

const SCORE = [82, 88, 91, 86, 79, null, 84, 93, 95, 90, 87, 81]

const chatUnit = () => '个'

export function ComboCurrentUsage() {
  return (
    <View class="w-140 max-w-full">
      <ComboChart
        testID="combo-current"
        class="h-80"
        labels={SLOTS}
        slotLabel={slotRange}
        series={[
          { key: 'answered', label: '接通量', mark: 'bar', values: ANSWERED },
          { key: 'score', label: '满意度', mark: 'line', axis: 'right', values: SCORE },
        ]}
        current={8}
        readout="dock"
        tickCount={5}
        left={{ unit: chatUnit(), max: 200 }}
        right={{ unit: '%', max: 100 }}
        references={[{ key: 'target', label: '目标', value: 85, axis: 'right', goal: 'above', tag: '目标 85%' }]}
        accessibilityLabel="16 点的接通量与满意度"
      />
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 图例停一次，图停一次。读数表顶替图例时，整张表也只停一次 |
| ← → | 在图上：从正在看的那一格读上一格、下一格；读数表顶替图例时，焦点在表的行上也能用。在图例上：移到前一项、后一项 |
| ↑ ↓ | 在图例或读数表的行上：移到前一项、后一项 |
| Home / End | 在图上移到第一格、最后一格，在图例上移到第一项、最后一项 |
| Space / Return | 在图例上：显示或隐藏这个系列，最后一个关不掉 |
| Esc | 焦点在图上、正指着时取消指向；图在对话框、抽屉、气泡里时，图最多用掉一下，再按就关外面那层；亮着的是固定住的（只给 active、不给 onActiveChange），图一下也不占。图上面还开着别的层，先关那一层 |

## 无障碍

- 图是一个键盘焦点，逐格读出全部可见系列的值、单位、同期对比和离目标差多少，缺数据的格读「暂无数据」。图例每一项是一个开关；有数据的系列都关掉时，图上写「暂无数据」，图例留着，点回来就恢复。
- 指向时那一格铺一层底色，折线上出现圆点；读数占固定高度，换字不跳。
- 描出和变形用原生动画值驱动 Canvas，播放时 JS 不逐帧重画；减少动态效果时直接画完。

## 该用 / 不该用

**该用**

- 刻度想写得短（「1k」）就给 tick，它只管刻度；format 会连读数和图上的数值一起改
- 单个指标或同单位的多个指标使用一根纵轴。只有用户需要逐项对照两种单位，且横轴为相同时间格或一一对应的报表行，两侧刻度、图例与读数都清晰时，才使用双轴，例如数量与比率、数量与时长。
- 柱线图的柱从零起，有负数时往下长，读左轴，折线读右轴。两侧标清指标、单位和范围，刻度线对齐。满意度等有界百分比固定为 0–100%。一侧有负数时，两侧的 0 仍在同一条线上：上限定为 0、只看亏损的一侧，遇到另一侧有正数，0 以上也会留出高度；要让 0 顶到最上面，就分成两张图。用形状和文字说明系列归属，不用两轴的高度或交点判断数值大小。指针、键盘和读屏都能逐格查看所有可见系列的值、单位及可用的同期对比。缺值标明暂无数据，折线在缺值处断开。
- 超过两种单位、归属不清或空间不足时，分图或分段展示。旧配置保留全部原始数据并提示展示方式变化。仅同单位且可以相加的系列允许堆叠。
- 读数图里自带，不用在上方另放一行
- 合计、同期对比和目标判断会去掉乘除算出来的尾差，例如 (1 - 95 / 100) * 100 对 5 算正好达标。保证对的范围是金额到万亿、精确到分，比例精确到 0.01%；更细的差不保证精度。数特别小时先换单位，1.9 纳秒传 1.9，不传 0.0000000019

**不该用**

- 两种单位只是看走势、不用逐格对照，却画成双轴（分成两张图）
- 把单位不同或不能相加的系列堆在一起（满意度、平均时长）
- 把 soft 给折线这种旁边没有数值的图形：淡一档对浅色卡片不到 2 : 1，看不清。第二条线用 series 2 到 5；soft 只给横条、环形图、分段条，名称和数值写在旁边

## API

### ComboChart

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `labels` * | `readonly string[]` | — | 横轴每一格的标签 |
| `series` * | `readonly ComboSeries[]` | — | 各个系列，图例、读数、并排的柱都按这个顺序 |
| `left` | `ComboAxis` | — | 左边的纵轴，柱都读它：单位、上限、数值写法 |
| `right` | `ComboAxis` | — | 第二根纵轴：只在逐格对照两种单位时用，柱读左轴、折线读右轴 |
| `references` | `readonly ComboReference[]` | — | 参考线：目标、上限。没达标的数据跟着标出来 |
| `stacked` | `boolean` | — | 柱堆成一摞：只用于同单位、可以相加的系列。正数从 0 往上叠，负数从 0 往下叠，合计是相抵后的数 |
| `valueLabels` | `'key' \| 'all' \| 'none'` | `'key'` | 图上常驻的数值：key 只标最高、最低和最新（柱只在有负数时标最低）；all 每个都标，挤不下的自动不写；none 不标 |
| `current` | `number` | — | 没指着图时看的是哪一格（「现在」、播放到的那一格）：底色停在这里，横轴上的字加粗，key 只写这一格的数值，挤不下的不写，图下方的读数也写它。 指着别的格时先看那一格，移开后回来。越界就当没给 |
| `readout` | `'auto' \| 'dock' \| 'none'` | `'auto'` | 读数放哪：auto 放得下就跟着指针，手机或放不下时固定在图下方；dock 总在图下方；none 不写，由页面按 onActiveChange 自己写。读屏都念得到 |
| `tickCount` | `number` | — | 纵轴写几个刻度，0 也算（5 就是 0、50、100、150、200），两根轴一样多；有负数时是大约，图矮得放不下时少写几个。不给就按高度取 3–6 个 |
| `slotLabel` | `(index: number) => string` | — | 读数的标题，例如「12:00–13:00」；默认同横轴标签 |
| `compareLabel` | `string` | — | compare 是哪一期：「上周同期」 |
| `legend` | `boolean` | — | 图例，默认有多个系列、双轴或参考线时显示。点一下显示或隐藏一个系列，刻度按还在的重算 |
| `accessibilityLabel` * | `string` | — | 图的名称，只给读屏 |
| `onActiveChange` | `(index: number \| null) => void` | — | 正在看的格变了。指针移出后回到方向键选的那一格，没有就是 null。手机点同一格或图外收起时回传 null |
| `class` | `string` | — | 布局类（高度、flex），默认 flex-1。图例、图和窄图的读数都在这个高度里，建议不低于 220 |
| `testID` | `string` | — | 根节点的测试标识 |

\* 必填

## 相关

- 图表总览（charts）
- 柱图 ColumnChart（column-chart）
- 折线图 LineChart（line-chart）
- 横条 BarList（bar-list）
- 图表状态 ChartFrame（chart-frame）
