# 环形图 DonutChart

> 几类各占多少，圆心放总数。旁边配 ChartLegend 图例，或者用 labels 把名称和占比写在环外；可以指向、点击，也能和旁边的列表联动。

状态：experimental，组件：DonutChart、ChartLegend

## 引入

```tsx
import { DonutChart, ChartLegend } from 'nacre-ui'
```

## 环形图

几类的占比（渠道分布）。圆心放总数，旁边用 ChartLegend 一类一行列色点、名称、占比、个数；要强调的那段 tone="brand"，同方向次一级再加 soft，其余用 series 或 neutral；几段都不给颜色时按默认系列色依次取。环和图例用同一个 active：指着哪边，两边的同一类都亮，其余的变淡，圆心换成它。段数多、要看清每一段时用下面的 labels。换数据时每段按 key 从原来的角度走到新角度（300ms）：删掉的段在原处收到 0，换了顺序的段在旧位置收掉、同时在新位置长出来，途中始终是完整的一圈。

```tsx
import { ChartLegend, DonutChart, TEXT_SIZE } from 'nacre-ui'
import type { DonutSegment } from 'nacre-ui'
import { Text, View, signal } from 'nsh'

export function DonutUsage() {
  const active = signal<string | null>(null)
  const channels: DonutSegment[] = [
    { key: 'app', label: 'App', value: 62, tone: 'brand' },
    { key: 'web', label: '网页', value: 23, tone: 'brand', soft: true },
    { key: 'wa', label: 'WhatsApp', value: 15, tone: 'neutral' },
  ]
  const total = channels.reduce((a, c) => a + c.value, 0)
  // 不指着时圆心是总数，指着一段时换成那一段
  const shown = () => channels.find((c) => c.key === active()) ?? { value: total, label: '会话' }
  return (
    <View class="flex-row flex-wrap items-center justify-center gap-x-8 gap-y-4">
      <DonutChart testID="donut-usage" segments={channels} accessibilityLabel="渠道分布" active={active()} onActiveChange={(key) => active.set(key)}>
        {/* 大数字的行高收到贴近字高，两行字才在圆心正中 */}
        <Text testID="donut-value" class="text-metric leading-6 font-semibold text-foreground tabular-nums">{shown().value}</Text>
        <Text testID="donut-label" class={`${TEXT_SIZE.caption} text-muted-foreground`}>{shown().label}</Text>
      </DonutChart>
      <View class="w-56">
        <ChartLegend
          testID="donut-legend"
          active={active()}
          onActiveChange={(key) => active.set(key)}
          items={channels.map((c) => ({ key: c.key, label: c.label, tone: c.tone, soft: c.soft, value: `${Math.round((c.value / total) * 100)}%`, trailing: String(c.value), testID: `donut-legend-${c.key}` }))}
        />
      </View>
    </View>
  )
}
```

## 示例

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

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 环停一次，给了 onOpen 的图例和清单再停一次：落在亮着的那一行，没有就是上次停的那一行 |
| ← → ↑ ↓ | 能指向时：移到上一段、下一段；在图例和清单里用上下键换行 |
| Home / End | 移到第一段、最后一段，或第一行、最后一行 |
| Return | 给了 onOpen 的环形图和图例：打开选中的那一段或一行 |
| Esc | 焦点在图上、正指着时取消指向；图在对话框、抽屉、气泡里时，图最多用掉一下，再按就关外面那层；亮着的是固定住的（只给 active、不给 onActiveChange），图一下也不占。图上面还开着别的层，先关那一层 |

## 无障碍

- 环是一个读屏元素（describe 说每一段）；能指向时进键盘焦点，读选中那一段的值、占比和第几段。
- 指向时其余的段降到 40%，150ms 淡出淡入，名称和数值不变淡；圆心占固定高度，换字不跳。
- 描出和变形用原生动画值驱动 Canvas，播放时 JS 不逐帧重画；减少动态效果时直接画完。

## 该用 / 不该用

**该用**

- 同一类在每张图里用同一种颜色：报表作者选过的给 color，没选的不给，图会自动取色并避开已选的；自己排的几类用 series
- 环形图和图例的 active 由外面给时，onActiveChange 报一次就当场照着改一次；要晚，也要在用户下一次指向或按键之前改完。晚过了头，移开后可能还有一项亮着，再指一下别的、移开就灭；也可能指着却不亮，比如移开后的清空还没改完就又指回同一项，移开再指一次就好。外面改选成图没报过的一项，用户没再指、点或按键，图就不换掉它；换了数据、别的一项到了不动的指针下面也不换，指针移进另一项才换。没答应的那一项，焦点或指针还在图上时外面自己又选了它，失焦或移开时会被清掉
- 图例的行给了 onOpen 才点得了。手机上没有指向，只给 onActiveChange 时点了没有反应，要两个都给
- 点开一类后要固定住它，就留着 active、撤下 onActiveChange：亮着的那一项算外面选的，图不再清它，按 Esc 直接关图所在的那一层

**不该用**

- 用品牌色画所有类别（品牌色只给要强调的那一档）
- 比较大小相近的几类（差几个百分点在环上看不出来，用横条）

## API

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
| `accessibilityLabel` * | `string` | — | 图的名称，只给读屏 |
| `class` | `string` | — | 根节点的布局类（外边距、flex）。给了 labels 时图占满容器，默认 `flex-1`；没给时尺寸用 size |
| `testID` | `string` | — | 根节点的测试标识 |

\* 必填

### ChartLegend

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly ChartLegendItem[]` | — | 各类，一类一行，顺序同图上的段 |
| `active` | `string \| null` | — | 亮着的那一行的 key，null 是没有。和图用同一个值，指着哪边两边都亮 |
| `onActiveChange` | `(key: string \| null) => void` | — | 指向、点或聚焦的行变了；手机上靠点，要同时给 onOpen 才点得了。移出后回到键盘停着的那一行，没有就是 null；失焦、或者这一行从数据里撤走时也是 null。只撤图例自己选的：外面改选过的 active 不动；报过、外面还没照做的，撤的时候把外面亮着的那一项报回来，值和 active 一样也会报这一次，回调里有请求或埋点的先比一下 |
| `onOpen` | `(key: string) => void` | — | 点一行，或聚焦后按回车 |
| `class` | `string` | — | 布局类。给了高度（h-60、flex-1）就能滚动：亮着的那一行会滚进来，行少时上下居中 |
| `testID` | `string` | — | 根节点的测试标识 |

\* 必填

## 相关

- 图表总览（charts）
- 横条 BarList（bar-list）
- 进度环 ProgressRing（progress-ring）
- 图表状态 ChartFrame（chart-frame）
