# 进度环 ProgressRing

> 一个比例，例如解决率、目标完成度。大环圆心写百分比，小环放在文字旁边。

状态：experimental，组件：ProgressRing

## 引入

```tsx
import { ProgressRing } from 'nacre-ui'
```

## 进度环

一个比例（解决率、目标完成度）。换值时从原位置过渡 300ms。环自己不写字：大环圆心写百分比、旁边写名称，小环把名称和数值都写在旁边。

```tsx
import { Button, ProgressRing, TEXT_SIZE } from 'nacre-ui'
import { Text, View, signal } from 'nsh'

export function ProgressRingUsage() {
  const value = signal(0.82)
  const percent = () => `${Math.round(value() * 100)}%`
  const resolved = '解决率'
  const goal = '目标完成'
  return (
    <View class="flex-row flex-wrap items-center gap-x-8 gap-y-4">
      <View class="flex-row items-center gap-3">
        <ProgressRing testID="ring-usage" value={value()} size={64} thickness={6} accessibilityLabel={`${resolved} ${percent()}`}>
          <Text class={`${TEXT_SIZE.small} font-semibold text-foreground tabular-nums`}>{percent()}</Text>
        </ProgressRing>
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{resolved}</Text>
      </View>
      <View class="flex-row items-center gap-3">
        <ProgressRing value={0.45} tone="warning" accessibilityLabel={`${goal} 45%`} />
        <Text class={`${TEXT_SIZE.body} text-foreground tabular-nums`}>{`${goal} 45%`}</Text>
      </View>
      <Button testID="ring-shuffle" size="xs" onPress={() => value.set(Math.round(Math.random() * 100) / 100)}>
        换一个值
      </Button>
    </View>
  )
}
```

## 示例

### 进度环的颜色

默认 brand；达标 success，没达标 warning，超限 destructive，不参与比较的 neutral。

```tsx
import { ProgressRing, TEXT_SIZE } from 'nacre-ui'
import { Text, View } from 'nsh'

export function ProgressRingTones() {
  const rings = [
    { tone: 'brand' as const, label: '解决率', value: 0.82 },
    { tone: 'success' as const, label: '准时接听', value: 0.96 },
    { tone: 'warning' as const, label: '目标完成', value: 0.45 },
    { tone: 'destructive' as const, label: '超时', value: 0.12 },
    { tone: 'neutral' as const, label: '休息中', value: 0.3 },
  ]
  return (
    <View class="w-110 max-w-full flex-row flex-wrap gap-x-8 gap-y-4">
      <Each of={rings} key={(r) => r.tone}>
        {(ring) => {
          const text = () => `${ring().label} ${Math.round(ring().value * 100)}%`
          return (
            <View class="w-50 flex-row items-center gap-3">
              <ProgressRing testID={`ring-${ring().tone}`} value={ring().value} tone={ring().tone} accessibilityLabel={text()} />
              <Text class={`${TEXT_SIZE.body} text-foreground tabular-nums`}>{text()}</Text>
            </View>
          )
        }}
      </Each>
    </View>
  )
}
```

## 无障碍

- 只读 accessibilityLabel，数值要写进去。
- 描出和变形用原生动画值驱动 Canvas，播放时 JS 不逐帧重画；减少动态效果时直接画完。

## 该用 / 不该用

**该用**

- 超过 100% 时在圆心写真实的数，环停在一整圈

**不该用**

- 表示几类的占比（用环形图）
- 表示正在加载、还要多久（用进度条）

## API

### ProgressRing

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `number` | — | 0 到 1；超出的截掉 |
| `tone` | `ChartTone` | `'brand'` | 语义色：没达标给 `warning`，超了给 `destructive` |
| `series` | `ChartSeries` | — | 几个环并排、各说一类时用第几个系列色；给了就不看 tone |
| `size` | `number` | `40` | 直径，标准密度为 40，随密度变化。传入数值可固定直径。 |
| `thickness` | `number` | `4` | 环的粗细，标准密度为 4，随密度变化。传入数值可固定线宽。 |
| `children` | `JSX.Element` | — | 圆心里的内容（百分比），调用方排版；小环一般不放，名称和数值写在旁边 |
| `accessibilityLabel` * | `string` | — | 读屏名，连数值一起说（「解决率 82%」） |
| `class` | `string` | — | 根节点的布局类（外边距、flex），尺寸用 size |
| `testID` | `string` | — | 根节点的测试标识 |

\* 必填

## 相关

- 图表总览（charts）
- 环形图 DonutChart（donut-chart）
- 进度条 Progress（progress）
- 指标卡 StatCard（stat-card）
