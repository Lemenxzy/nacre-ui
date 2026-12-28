# 进度条 Progress

> Progress 表示任务进度。额度、评分分布等只读占比用 RatioBar。

状态：experimental，组件：Progress、RatioBar、SegmentBar

## 引入

```tsx
import { Progress, RatioBar, SegmentBar } from 'nacre-ui'
```

## 用法

value / max 给进度（max 默认 100），accessibilityLabel 写在做什么；横向撑满父容器，上面一行文字写「第 3 / 8 项」这类具体说明。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Progress, TEXT_SIZE } from 'nacre-ui'

export function ProgressUsage() {
  const done = signal(3)
  const total = 8
  return (
    <View class="w-70 max-w-full gap-2">
      <Text testID="progress-usage-text" class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>
        {'正在检测第 {n} / {total} 项'
          .replace('{n}', String(Math.min(done() + 1, total)))
          .replace('{total}', String(total))}
      </Text>
      <Progress testID="progress-usage" value={done()} max={total} accessibilityLabel="环境自检" />
      <View class="flex-row gap-2">
        <Button testID="progress-usage-next" size="xs" onPress={() => done.update((n) => Math.min(n + 1, total))}>
          下一项
        </Button>
        <Button size="xs" variant="ghost" onPress={() => done.set(0)}>
          重新开始
        </Button>
      </View>
    </View>
  )
}
```

## 示例

### 只读比例

参照 HTML meter（https://developer.mozilla.org/docs/Web/HTML/Element/meter）：表示一个范围内的量，不表示任务进度。原生接口没有 meter 角色，读屏提供名称和百分比；不接受键盘调节。阈值、语气和旁边的文案由调用方决定：success 表示安全、生效中，warning、destructive 表示临界与超限。它自己不写字，旁边必须写着名称和数值；指着时提示里说名称和精确到 0.1% 的比例。

```tsx
import { Text, View } from 'nsh'
import { RatioBar, TEXT_SIZE } from 'nacre-ui'

export function RatioReading() {
  const label = '剩余额度'
  const validity = '有效期'
  return (
    <View class="w-50 gap-3">
      <View class="gap-2">
        <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>{`${label} 25%`}</Text>
        <RatioBar testID="ratio-reading" accessibilityLabel={label} size="sm" tone="warning" ratio={0.25} />
      </View>
      <View class="gap-2">
        <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>{`${validity} 80%`}</Text>
        <RatioBar testID="ratio-reading-success" accessibilityLabel={validity} size="sm" tone="success" ratio={0.8} />
      </View>
    </View>
  )
}
```

### 分段条 SegmentBar

一个总量由哪几块组成（macOS 存储空间条、预算条）：段宽按 value 占合计的比例，段间 2pt 底色缝，下面一行图例（色点、段名、text）。单一比例用 RatioBar，任务进度用 Progress。要强调的一段 tone="brand"，也算在内、但次一级的再加 soft，不计入的 tone="neutral"。指着一段时提示里说名称、值和占比；legend={false} 时旁边要另外写出每一段。

```tsx
import { View } from 'nsh'
import { SegmentBar } from 'nacre-ui'

export function SegmentComposition() {
  return (
    <View class="w-72">
      <SegmentBar
        testID="segment-usage"
        accessibilityLabel="今日时长"
        segments={[
          { testID: 'segment-online', label: '在线', tone: 'brand', value: 290, text: '4h 50m' },
          { testID: 'segment-break', label: '小休', tone: 'brand', soft: true, value: 22, text: '22m' },
          { testID: 'segment-away', label: '挂起', tone: 'neutral', value: 15, text: '15m' },
        ]}
      />
    </View>
  )
}
```

### 分段条：数据多少

value 为 0 的段不画、图例照列；合计为 0 只画空轨。段多了图例换行；再窄的段也露出 2pt，指着能读出数。

```tsx
import { Text, View } from 'nsh'
import { SegmentBar, TEXT_SIZE } from 'nacre-ui'

export function SegmentStates() {
  const topics = [
    '入金出金',
    '开户',
    '交易',
    '行情',
    '认证',
    '活动',
    '其他',
  ]
  const counts = [420, 260, 180, 90, 40, 12, 4]
  const groups = [
    { key: 'empty', title: '合计为 0', values: [0, 0, 0], size: 'md' as const },
    { key: 'one', title: '只有一段', values: [420], size: 'md' as const },
    { key: 'many', title: '七段', values: counts, size: 'md' as const },
    { key: 'small', title: '小号', values: counts.slice(0, 3), size: 'sm' as const },
  ]
  return (
    <View class="w-72 max-w-full gap-6">
      <Each of={groups} key={(g) => g.key}>
        {(group) => (
          <View class="gap-2">
            <Text class={`${TEXT_SIZE.small} text-foreground`}>{group().title}</Text>
            <SegmentBar
              testID={`segment-${group().key}`}
              accessibilityLabel="问题分类"
              size={group().size}
              segments={group().values.map((value, i) => ({ testID: `segment-${group().key}-${i}`, label: topics[i], value, text: String(value), ...(i < 5 ? { series: ([1, 2, 3, 4, 5] as const)[i] } : i === 5 ? { series: 1 as const, soft: true } : { tone: 'neutral' as const }) }))}
            />
          </View>
        )}
      </Each>
    </View>
  )
}
```

### 尺寸

sm 2pt（默认）放在对话框、卡片里一行文字下面；md 4pt 给单独一块的上传、导出。

手机：手机上 sm 4pt（默认）、md 6pt（iOS 进度条），轨道深一档，户外光线下也看得出。

```tsx
import { Text, View } from 'nsh'
import { Progress, TEXT_SIZE } from 'nacre-ui'

export function ProgressSizes() {
  const importing = '导入'
  const uploading = '上传附件'
  return (
    <View class="w-70 max-w-full gap-4">
      <View class="gap-2">
        <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>{`${importing} 40%`}</Text>
        <Progress value={40} accessibilityLabel={importing} />
      </View>
      <View class="gap-2">
        <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>{`${uploading} 72%`}</Text>
        <Progress testID="progress-md" size="md" value={72} accessibilityLabel={uploading} />
      </View>
    </View>
  )
}
```

### 不定进度

indeterminate：不知道总量（等服务端、排队）时整条缓慢呼吸，不画具体进度；减少动态效果时静止。知道总量就别用。

```tsx
import { Text, View } from 'nsh'
import { Progress, TEXT_SIZE } from 'nacre-ui'

export function ProgressIndeterminate() {
  return (
    <View class="w-70 max-w-full gap-2">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>正在排队，等待服务端处理…</Text>
      <Progress testID="progress-indeterminate" indeterminate value={0} accessibilityLabel="导出会话记录" />
    </View>
  )
}
```

## 无障碍

- role="progressbar"，读 accessibilityLabel 和百分比；不定进度读「忙碌」，不读数值。
- RatioBar、SegmentBar 是只读文字：RatioBar 读名称和百分比，SegmentBar 一次读完每一段。都不进键盘焦点。
- 进度变化有 150ms 过渡；减少动态效果时直接落位，不定进度不呼吸。

## 该用 / 不该用

**该用**

- 几秒以上、能数清步数的任务（自检、批量导出）
- 旁边用文字写清做到第几项
- accessibilityLabel 写在做什么（「环境自检」），看得见的说明写在上面一行

**不该用**

- 一两秒就完成的请求（用按钮的 loading）
- 首屏加载占位（用 Skeleton）
- 知道总量时用 indeterminate
- 自己写 h-0.5 bg-secondary 的进度条

## API

### Progress

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `number` | — | 已完成的量，0..max；超出两端按两端算 |
| `max` | `number` | `100` | 总量 |
| `accessibilityLabel` | `string` | — | 在做什么（「环境自检」），只给读屏，读屏同时念进度值；看得见的说明写在进度条上面 |
| `label` | `string` | — | 旧写法，效果一样；两个都给时以 accessibilityLabel 为准 已弃用，用 `accessibilityLabel` |
| `indeterminate` | `boolean` | — | 不知道总量（等服务端、排队中）：整条缓慢呼吸，不画具体进度；减少动态效果时静止 |
| `size` | `ProgressSize` | `'sm'` | 轨道的粗细：sm 2，放在对话框、卡片里一行文字下面；md 4，单独一块的上传、导出。手机上各粗 2 |
| `class` | `string` | — | 布局类（宽度、外边距）；默认横向撑满父容器 |
| `testID` | `string` | — | 根节点的测试标识；填充是 `${testID}-fill` |

\* 必填

### RatioBar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `ratio` * | `number` | — | 部分占整体的比例，0–1；超界时裁到轨道内 |
| `tone` | `RatioTone` | `'neutral'` | 语义色：安全、生效中 `success`，临界 `warning`，超限 `destructive`，要强调的那一条 `brand` |
| `series` | `ChartSeries` | — | 几条并排、各说一类时用第几个系列色；给了就不看 tone |
| `soft` | `boolean` | — | 同色淡一档：中性的给还没有结论的一条，对轨道不到 3∶1，旁边写清楚 |
| `accessibilityLabel` | `string` | — | 比例的名称，只给读屏；数值单独提供给读屏 |
| `label` | `string` | — | 旧写法，效果一样；两个都给时以 accessibilityLabel 为准 已弃用，用 `accessibilityLabel` |
| `size` | `'sm' \| 'md'` | `'md'` | 轨道的粗细：sm 6，md 8 |
| `class` | `string` | — | 根节点的布局类（宽度、外边距），默认撑满父容器 |
| `testID` | `string` | — | 根节点的测试标识 |

\* 必填

### SegmentBar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `segments` * | `SegmentBarItem[]` | — | 各段按顺序从左到右，宽按 value 占合计的比例；value 为 0 的段不画条、图例照列 |
| `accessibilityLabel` | `string` | — | 整条的名称，只给读屏（「今日时长构成」） |
| `label` | `string` | — | 旧写法，效果一样；两个都给时以 accessibilityLabel 为准 已弃用，用 `accessibilityLabel` |
| `legend` | `boolean` | `true` | 条下列图例：色点、段名、值。传 false 时旁边必须另外写出每一段的名称和数值 |
| `size` | `'sm' \| 'md'` | `'md'` | 条的粗细：sm 6，md 8 |
| `class` | `string` | — | 根节点的布局类（宽度、外边距），默认撑满父容器 |
| `testID` | `string` | — | 根节点的测试标识 |

\* 必填

## 相关

- 骨架 Skeleton（skeleton）
- 按钮 Button（button）
- 对话框 Dialog（dialog）
