# 指标卡 StatCard

> 看板上的一项指标：标题、数值、环比、分隔线下的副指标；可点可选中（点卡切换趋势图的指标）。放在 plane 上。

状态：stable，组件：StatCard、StatCardGroup、StatStrip

## 引入

```tsx
import { StatCard, StatCardGroup, StatStrip } from 'nacre-ui'
```

## 用法

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre-ui'

export function StatCardUsage() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title="接待量" value="1,284" delta={{ label: '较昨日 +5.0%', trend: 'up', tone: 'good' }} />
      <StatCard title="平均响应时长" value="38s" delta={{ label: '较昨日 +12.0%', trend: 'up', tone: 'bad' }} />
    </View>
  )
}
```

## 示例

### 说明与副指标

help 在标题旁放问号说明；delta 的 label 由调用方格式化，trend 是方向、tone 是好坏（越低越好的指标由调用方反过来）；extra 是分隔线下的副指标，也可以带 help。

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre-ui'

export function StatCardDetail() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard
        title="接待量"
        help="今日已接入的会话数"
        value="1,284"
        delta={{ label: '较昨日 +5.0%', trend: 'up', tone: 'good' }}
        extra={[
          { label: '人工接待', value: '932', help: '转人工后由坐席接待' },
          { label: '机器人接待', value: '352' },
        ]}
      />
      <StatCard
        title="平均排队时长"
        value="1m 12s"
        delta={{ label: '较昨日 -8.0%', trend: 'down', tone: 'good' }}
        extra={[
          { label: '最长排队', value: '6m 40s' },
          { label: '放弃排队', value: '17' },
        ]}
      />
    </View>
  )
}
```

### 可点与选中

给 onPress 就是按钮：悬停加淡描边、按下描边再深一档（不缩放），当前项 selected 加 1pt foreground 描边。

手机：给 onPress 就是按钮：按下描边加深（不缩放），当前项 selected 加 1pt foreground 描边。

```tsx
import { View, signal } from 'nsh'
import { StatCard, TOUCH } from 'nacre-ui'

export function StatCardSelectable() {
  const metric = signal('sessions')
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title="接待量" value="1,284" selected={metric() === 'sessions'} onPress={() => metric.set('sessions')} />
      <StatCard title="平均响应时长" value="38s" selected={metric() === 'response'} onPress={() => metric.set('response')} />
      <StatCard title="满意度" value="96.2%" selected={metric() === 'csat'} onPress={() => metric.set('csat')} />
    </View>
  )
}
```

### 托盘式一排 StatCardGroup

variant="tray"：外层 muted 托盘、里面凸起的卡放标题、数字与环比，副指标落在托盘上。一排卡放进 StatCardGroup：等高等宽、间距 --space-panel；副指标都能一行放下时全部横排，有一张放不下（窄窗口、长标签）时全部改竖排，哪张卡底下都不空一行。

```tsx
import { Sparkline, StatCard, StatCardGroup } from 'nacre-ui'

export function StatCardTrayGroup() {
  return (
    <StatCardGroup>
      <StatCard
        variant="tray"
        title="接待量"
        value="128"
        delta={{ label: '+28.0%', trend: 'up', tone: 'good' }}
        viz={<Sparkline class="w-16 h-8 mb-1" values={[4, 9, 7, 15, 12, 18]} min={0} accessibilityLabel="接待量走势" />}
        extra={[
          { label: '在线', value: '96' },
          { label: '呼叫', value: '32' },
        ]}
      />
      <StatCard
        variant="tray"
        title="平均响应时长"
        value="38s"
        delta={{ label: '-6.0%', trend: 'down', tone: 'good' }}
        extra={[
          { label: '首响', value: '21s' },
          { label: '最长', value: '4m' },
          { label: '超时', value: '3' },
        ]}
      />
    </StatCardGroup>
  )
}
```

### 拼接式指标条 StatCardGroup joined

joined：一排卡合成一个平面板，格与格之间一根发丝竖线，副指标在一根贯穿的发丝横线下；各格上半取最高的那格，横线连成一条。比一排托盘卡轻一层，放页面主区的第一行。卡仍写 variant="tray"。环比按涨跌上色时 tone 给 rise / fall（不看好坏），红绿跟 setMarketColors 的设置：默认红涨绿跌，可换成绿涨红跌。

```tsx
import { StatCard, StatCardGroup } from 'nacre-ui'

export function StatCardJoinedGroup() {
  return (
    <StatCardGroup joined>
      <StatCard
        variant="tray"
        title="接待量"
        value="128"
        delta={{ label: '+28.0%', trend: 'up', tone: 'rise' }}
        extra={[
          { label: '在线', value: '96' },
          { label: '呼叫', value: '32' },
        ]}
      />
      <StatCard
        variant="tray"
        title="平均响应时长"
        value="38s"
        delta={{ label: '-6.0%', trend: 'down', tone: 'fall' }}
        extra={[
          { label: '首响', value: '21s' },
          { label: '超时', value: '3' },
        ]}
      />
    </StatCardGroup>
  )
}
```

### 统计横条 StatStrip

同一口径的几个数排成一行（小标签、20 号数字、淡一档的注），放不下自动换行。口径不同的两组用 separated 隔一条竖线；行尾 trailing 放要处理的那个数或动作。标签悬停看 help。variant="inline" 不套卡、一行「标签 值」，跟在 PageIntro 标题下面当补充（见栏头页的页面开头）。

```tsx
import { View } from 'nsh'
import { Button, StatStrip } from 'nacre-ui'

export function StatStripUsage() {
  return (
    <View class="w-140 max-w-full">
      <StatStrip
        testID="strip-usage"
        accessibilityLabel="今天"
        items={[
          { label: '首次在线', value: '09:02', testID: 'strip-first' },
          { label: '工作时长', value: '5h 12m', help: '今天在线且可接待的时长' },
          { label: '小休', value: '22m', note: '7%' },
          { label: '挂起', value: '0s', muted: true },
        ]}
        trailing={<Button size="sm" variant="secondary">去回复</Button>}
      />
    </View>
  )
}
```

### 可点、平分整行 StatStrip

每格给 onPress 就是按钮，去处理那个数：悬停淡底、按下深一档、键盘焦点环，淡底向外让出 8，数字不挪位。fill 让各格平分整行，一行横跨整页、格子少时不全挤在左边（看板「手上的事」）。0 件给 muted，空占位用常规字重。

```tsx
import { Text, View, signal } from 'nsh'
import { StatStrip, TEXT_SIZE } from 'nacre-ui'

export function StatStripPressable() {
  const opened = signal('')
  const cells = [
    { key: 'chatting', label: '进行中会话', value: '3' },
    { key: 'pending', label: '待办会话', value: '2' },
    { key: 'comments', label: '待处理留言', value: '0' },
  ]
  return (
    <View class="gap-2">
      <StatStrip
        testID="strip-press"
        fill
        accessibilityLabel="手上的事"
        items={cells.map((cell) => ({ label: cell.label, value: cell.value, muted: cell.value === '0', onPress: () => opened.set(cell.label), testID: `strip-press-${cell.key}` }))}
      />
      <Text testID="strip-press-opened" class={`${TEXT_SIZE.small} text-muted-foreground`}>{opened() ? `打开了：${opened()}` : ' '}</Text>
    </View>
  )
}
```

### 行内一行 StatStrip inline

variant="inline"：不套卡，一行「标签 值」，两段同字号、按中线对齐，muted 的值淡一档。默认 13 号，行高按小号控件留足，跟在 PageIntro 标题下；size="small" 是 12 号、行高随字，放进卡片标题行这类已有行高的位置（看板「今日」卡的「首次上线」）。

```tsx
import { Text, View } from 'nsh'
import { StatStrip, TEXT_SIZE } from 'nacre-ui'

export function StatStripInline() {
  return (
    <View class="gap-3">
      <StatStrip
        testID="strip-inline-body"
        variant="inline"
        items={[
          { label: '首次在线', value: '09:02' },
          { label: '挂起', value: '–', muted: true },
        ]}
      />
      <View class="flex-row items-center justify-between gap-3 w-80 max-w-full">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>今日工作时长</Text>
        <StatStrip testID="strip-inline-small" variant="inline" size="small" items={[{ label: '首次上线', value: '08:12', testID: 'strip-small-first' }]} />
      </View>
    </View>
  )
}
```

### 空值与加载

muted 把值降成占位色，note 写原因；value 不给时数值处是骨架。icon 给每张卡一个视觉锚点，这时环比方向改为数字旁的小箭头。

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre-ui'

export function StatCardStates() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title="一次解决率" value="– –" muted note="当前条件下不可用" />
      <StatCard title="满意度" />
      <StatCard icon="headset" title="在线坐席" value="42" delta={{ label: '较昨日 +3', trend: 'up' }} />
    </View>
  )
}
```

### 需要注意

attention 写一句原因：标题前出警示图标，卡片描边换成提醒色，指针停在图标上看原因；用键盘走到可点的卡上时原因自己弹出，不可点的卡由图标停 Tab。选中时描边让给选中的样子，图标还在。拼成一条的托盘格没有自己的描边，只出图标。指标变好变坏用 delta，不用它。

手机：attention 写一句原因：标题前出警示图标，卡片描边换成提醒色，点图标看原因。指标变好变坏用 delta，不用它。

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre-ui'

export function StatCardAttention() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard testID="stat-attention" title="排队人数" value="12" attention="超过上限 10 人" onPress={() => {}} />
      <StatCard title="在线坐席" value="42" onPress={() => {}} />
      <StatCard title="满意度" value="96.2%" onPress={() => {}} />
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦到可点的卡（有 onPress 时）与说明问号 |
| Space / Return | 按下卡片（切换选中） |

## 无障碍

- 读屏名是「标题 数值」。给了 attention 时原因只念一遍：可点的卡念「标题，原因，数值」，不可点的卡由图标念原因。可点时 role 是 button，selected 报选中态。
- 环比只靠颜色时读不出好坏：delta 的 label 要写全方向与幅度（「较昨日 +5.0%」）。

## 该用 / 不该用

**该用**

- 放在 plane 上
- 环比的好坏由指标方向决定（tone）
- 一行的卡用同样的结构（都有或都没有副指标）

**不该用**

- 在白底上直接放
- 在卡里放大段文字或图表（迷你图用 viz）

## API

### StatCard

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `'tile' \| 'tray'` | — | `tile`（默认）：一张平面板，副指标在分隔线下； `tray`：托盘式：凸起的内卡放标题、大数与环比胶囊，下沉的托盘放副指标，主次靠面的高低分开。只在桌面，手机按 tile |
| `title` * | `string` | — |  |
| `value` | `string` | — | 已格式化的值；加载中不给 |
| `help` | `string` | — |  |
| `delta` | `StatDelta` | — |  |
| `extra` | `StatExtra[]` | — |  |
| `muted` | `boolean` | — | 值是空占位（--） |
| `attention` | `string` | — | 这个数需要注意时给一句原因（「超过上限 10 个」）：标题前出警示图标，卡片描边换成提醒色。指针停在图标上看原因，手机点图标看； 键盘走到可点的卡上时原因自己弹出，读屏跟在标题后面念。不可点的卡，图标自己能停 Tab，原因由它念。 拼在一起的托盘格没有自己的描边，只出图标；好坏变化用 delta，不用它 |
| `note` | `string` | — |  |
| `icon` | `IconName` | — | 标题前的着色小图标块（看板指标卡：图标给每张卡一个视觉锚点） |
| `viz` | `JSX.Element` | — | 迷你图（如 Sparkline）：平面卡放右上、有它时不画趋势方块；托盘格放在数字右边、底边对齐 |
| `selected` | `boolean` | — | 可点的卡（留言记录的状态切换）：当前项 selected |
| `onPress` | `() => void` | — |  |
| `testID` | `string` | — |  |

\* 必填

### StatCardGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` * | `JSX.Element` | — |  |
| `class` | `string` | — | 附加类（外边距） |
| `testID` | `string` | — |  |
| `joined` | `boolean` | — | 拼接式：一排卡合成一个平面板，格与格之间一根发丝竖线，副指标在一根贯穿的发丝横线下。 比一排托盘卡轻一层（没有托盘、没有内卡），适合页面上主区的第一行指标。卡用 variant="tray" 写，进了 joined 的组按格画 |

\* 必填

### StatStrip

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly StatFigure[]` | — |  |
| `variant` | `'tile' \| 'inline'` | — | `tile`（默认）：一张卡里小标签在上、20 号数字在下，自成一段； `inline`：不套卡、一行「标签 值」，跟在页面标题下面当一句补充 |
| `size` | `'body' \| 'small'` | `'body'` | 只对 `inline` 生效。`body`（默认）：13 号，行高按小号控件留足，跟在页面标题下当一行补充； `small`：12 号、行高随字，放进卡片标题行这类已有行高的位置（看板「今日」卡的「首次上线 08:12」） |
| `fill` | `boolean` | — | 只对 `tile` 生效：各格平分整行（一行横跨整页、格子少时不全挤在左边，看板「手上的事」） |
| `trailing` | `JSX.Element` | — | 行尾（右对齐）：一个要处理的数或一个动作 |
| `accessibilityLabel` | `string` | — | 整条的读屏名（「今天」） |
| `testID` | `string` | — |  |

\* 必填

## 相关

- 卡片 Card（card）
- 骨架 Skeleton（skeleton）
- 提示 Tooltip（tooltip）
