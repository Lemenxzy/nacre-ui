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
    <View testID="stat-card-usage" class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <StatCard title="接待量" value="1,284" delta={{ label: '较昨日 +5.0%', trend: 'up', tone: 'success' }} />
      <StatCard title="平均响应时长" value="38s" delta={{ label: '较昨日 +12.0%', trend: 'up', tone: 'destructive' }} />
    </View>
  )
}
```

## 示例

### 说明与副指标

help 在标题旁放问号说明；delta 的 label 由调用方格式化，trend 是方向、tone 是好坏：success 变好、destructive 变差，越低越好的指标由调用方反过来给。没有可比的上一段时不给 trend，label 写「较昨日 --」，不画箭头。extra 是分隔线下的副指标，也可以带 help。

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre-ui'

export function StatCardDetail() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <StatCard
        title="接待量"
        help="今日已接入的会话数"
        value="1,284"
        delta={{ label: '较昨日 +5.0%', trend: 'up', tone: 'success' }}
        extra={[
          { label: '人工接待', value: '932', help: '转人工后由坐席接待' },
          { label: '机器人接待', value: '352' },
        ]}
      />
      <StatCard
        title="平均排队时长"
        value="1m 12s"
        delta={{ label: '较昨日 -8.0%', trend: 'down', tone: 'success' }}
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

给 onPress 整张卡就是按钮：悬停铺一层淡底，按下和选中再深一档，边不动。选中的那张在标题行末尾打勾。能选的几张卡都给 selected（真或假），勾的位置一直留着，换选时标题不挪。

手机：给 onPress 整张卡就是按钮：按下铺一层淡底；选中的那张底留着，在标题行末尾打勾。

```tsx
import { View, signal } from 'nsh'
import { StatCard, TOUCH } from 'nacre-ui'

export function StatCardSelectable() {
  const metric = signal('sessions')
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <StatCard title="接待量" value="1,284" selected={metric() === 'sessions'} onPress={() => metric.set('sessions')} />
      <StatCard title="平均响应时长" value="38s" selected={metric() === 'response'} onPress={() => metric.set('response')} />
      <StatCard title="满意度" value="96.2%" selected={metric() === 'csat'} onPress={() => metric.set('csat')} />
    </View>
  )
}
```

### 上下两截的一排 StatCardGroup

variant="tray"：一条通栏的分隔线把卡分成两截，上面是标题、数字与环比，迷你图放在数字右边，下面是副指标。一排卡放进 StatCardGroup：等高等宽、间距 --space-panel；副指标都能一行放下时全部横排，有一张放不下（窄窗口、长标签）时全部改竖排，哪张卡底下都不空一行。

```tsx
import { Sparkline, StatCard, StatCardGroup } from 'nacre-ui'

export function StatCardTrayGroup() {
  return (
    <StatCardGroup>
      <StatCard
        variant="tray"
        title="接待量"
        value="128"
        delta={{ label: '+28.0%', trend: 'up', tone: 'success' }}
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
        delta={{ label: '-6.0%', trend: 'down', tone: 'success' }}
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

### 拼接式指标条 StatCardGroup variant="joined"

一排卡合成一个平面板，格与格之间一根发丝竖线，副指标在一根贯穿的横线下；各格上半取最高的那格，横线连成一条。比几张分开的卡轻一层，放页面主区的第一行。卡仍写 variant="tray"。环比按涨跌上色时给 market：只看 trend 的方向，不看好坏，红绿跟 setMarketColors 的设置，默认红涨绿跌，可换成绿涨红跌。

```tsx
import { StatCard, StatCardGroup } from 'nacre-ui'

export function StatCardJoinedGroup() {
  return (
    <StatCardGroup variant="joined">
      <StatCard
        variant="tray"
        title="接待量"
        value="128"
        delta={{ label: '+28.0%', trend: 'up', market: true }}
        extra={[
          { label: '在线', value: '96' },
          { label: '呼叫', value: '32' },
        ]}
      />
      <StatCard
        variant="tray"
        title="平均响应时长"
        value="38s"
        delta={{ label: '-6.0%', trend: 'down', market: true }}
        extra={[
          { label: '首响', value: '21s' },
          { label: '超时', value: '3' },
        ]}
      />
    </StatCardGroup>
  )
}
```

### 空值与加载

muted 把值降成占位色，值写 EMPTY_VALUE，note 写原因；0 是真数，照常写。value 不给时数值处是同样高的骨架，数据到了卡不变高。icon 给一排卡各一个记号，带图标的卡和不带的，标题、数字仍在同一条线上。

```tsx
import { View } from 'nsh'
import { EMPTY_VALUE, StatCard, TOUCH } from 'nacre-ui'

export function StatCardStates() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <StatCard title="一次解决率" value={EMPTY_VALUE} muted note="当前条件下不可用" />
      <StatCard title="满意度" />
      <StatCard icon="headset" title="在线坐席" value="42" delta={{ label: '较昨日 +3', trend: 'up' }} />
    </View>
  )
}
```

### 放不下的数

数字放不下时从 30 号降到 20 号，卡不变高；一个 StatCardGroup 里有一张要降，整排一起降。还放不下才出省略号，悬停看全数。上面一排是这样。常常这么长的，值写成缩写，全数交给 fullValue：悬停看它，读屏念它。下面一排是这样。

手机：数字放不下时从 28 号降到 20 号，卡不变高。同组有一张要降，整排一起降。这里给组加了 flex-wrap。标题或小号数字仍放不下时，卡片分行显示。常常这么长的，值写成缩写，全数交给 fullValue，读屏念它。

```tsx
import { View } from 'nsh'
import { StatCard, StatCardGroup, TOUCH } from 'nacre-ui'

export function StatCardLongValue() {
  const messages = '累计消息数'
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <View class="gap-3" classList={{ 'w-96': !TOUCH }}>
        <StatCardGroup class={TOUCH ? 'flex-wrap' : undefined}>
          <StatCard testID="stat-long-total" title={messages} value="123,456,789" />
          <StatCard testID="stat-long-chats" title="接待量" value="1,284" />
        </StatCardGroup>
        <StatCardGroup class={TOUCH ? 'flex-wrap' : undefined}>
          <StatCard testID="stat-long-abbreviated" title={messages} value="1.23 亿" fullValue="123,456,789" />
          <StatCard testID="stat-long-count" title="接待量" value="1,284" />
        </StatCardGroup>
      </View>
    </View>
  )
}
```

### 一排里的空值、加载和很长的标题

一排卡里有的在加载、有的没有数据、有的标题很长时，仍然等高，标题、数字、横线各在一条线上。标题放不下截断，悬停看全文。

```tsx
import { View } from 'nsh'
import { EMPTY_VALUE, StatCard, StatCardGroup } from 'nacre-ui'

export function StatCardGroupStates() {
  const cards = () => (
    <>
      <StatCard
        variant="tray"
        title="使用移动端香港站转接到人工客服的会话接入总量"
        value="12,345,678"
        delta={{ label: '较昨日 +5.0%', change: '+5.0%', caption: '较昨日', trend: 'up', tone: 'success' }}
        extra={[
          { label: '转接后由人工继续接待', value: '9,876,543' },
          { label: '机器人接待', value: '0' },
        ]}
      />
      <StatCard
        variant="tray"
        title="一次解决率"
        value={EMPTY_VALUE}
        muted
        extra={[
          { label: '已评价', value: '0' },
          { label: '评分', value: EMPTY_VALUE, note: '还没有人评价' },
        ]}
      />
      <StatCard
        variant="tray"
        title="平均响应时长"
        extra={[
          { label: '首响', value: EMPTY_VALUE },
          { label: '超时', value: EMPTY_VALUE },
        ]}
      />
    </>
  )
  return (
    <View class="gap-4">
      <StatCardGroup>{cards()}</StatCardGroup>
      <StatCardGroup variant="joined">{cards()}</StatCardGroup>
    </View>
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
          { label: '挂起', value: '0s' },
        ]}
        trailing={<Button size="sm" variant="secondary">去回复</Button>}
      />
    </View>
  )
}
```

### 可点、平分整行 StatStrip

每格给 onPress 就是按钮，去处理那个数。标签后面带一个箭头，不悬停也看得出能点；悬停淡底、按下深一档、键盘焦点环，淡底向外让出 8，数字不挪位。fill 让各格平分整行，一行横跨整页、格子少时不全挤在左边（看板「手上的事」）。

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
        items={cells.map((cell) => ({ label: cell.label, value: cell.value, onPress: () => opened.set(cell.label), testID: `strip-press-${cell.key}` }))}
      />
      <Text testID="strip-press-opened" class={`${TEXT_SIZE.small} text-muted-foreground`}>{opened() ? `打开了：${opened()}` : ' '}</Text>
    </View>
  )
}
```

### 行内一行 StatStrip inline

variant="inline"：不套卡，一行「标签 值」，两段同字号、按中线对齐，muted 的值淡一档。默认 size="sm" 是 13 号，行高按小号控件留足，跟在 PageIntro 标题下；size="xs" 是 12 号、行高随字，放进卡片标题行这类已有行高的位置（看板「今日」卡的「首次上线」）。

```tsx
import { Text, View } from 'nsh'
import { EMPTY_VALUE, StatStrip, TEXT_SIZE } from 'nacre-ui'

export function StatStripInline() {
  return (
    <View class="gap-3">
      <StatStrip
        testID="strip-inline-body"
        variant="inline"
        items={[
          { label: '首次在线', value: '09:02' },
          { label: '挂起', value: EMPTY_VALUE, muted: true },
        ]}
      />
      <View class="flex-row items-center justify-between gap-3 w-80 max-w-full">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>今日工作时长</Text>
        <StatStrip testID="strip-inline-small" variant="inline" size="xs" items={[{ label: '首次上线', value: '08:12', testID: 'strip-small-first' }]} />
      </View>
    </View>
  )
}
```

### 需要注意

attention 写一句原因：标题前出警示图标，卡片描边换成提醒色，指针停在图标上看原因；用键盘走到可点的卡上时原因自己弹出，不可点的卡由图标停 Tab。选中时描边和图标都不变，标题行末尾照样打勾。拼成一条的托盘格没有自己的描边，只出图标。指标变好变坏用 delta，不用它。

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

- 读屏名是「标题 数值」，值写成缩写时念 fullValue 的全数，空占位念「暂无数据」；可点时 role 是 button，名字里接着念环比和说明，selected 报选中态。给了 attention 时原因只念一遍：可点的卡念「标题，原因，数值」，不可点的卡由图标念原因。
- 环比只靠颜色时读不出好坏：delta 的 label 要写全方向与幅度（「较昨日 +5.0%」）。

## 该用 / 不该用

**该用**

- 放在 plane 上
- 环比的好坏由指标方向决定（tone），行情类的涨跌用 market
- 一行的卡用同样的结构（都有或都没有副指标）
- 空值写 EMPTY_VALUE 并给 muted，0 照常写
- 常常放不下的数写成缩写，全数给 fullValue

**不该用**

- 在白底上直接放
- 在卡里放大段文字或图表（迷你图用 viz）

## API

### StatCard

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `'tile' \| 'tray'` | `'tile'` | `tile`：标题、大数和环比，副指标在分隔线下竖排。 `tray`：上下两截，中间一条通栏分隔线。上面是标题、大数、环比胶囊和迷你图，下面是副指标；一排放进 StatCardGroup，横线和副指标各在一条线上。只在桌面，手机按 `tile` |
| `title` * | `string` | — | 指标名，单行，放不下截断，悬停看全文 |
| `value` | `string` | — | 已格式化的值；加载中不给，画同样高的骨架。放不下时从 30 号（手机 28）降到 20 号，还放不下才出省略号、悬停看全数，卡不变高。 常常这么长的给缩写（「1,234.6 万」「12.3M」），全数交给 `fullValue` |
| `fullValue` | `string` | — | `value` 写成缩写时的全数（「12,345,678」）：悬停看它，读屏念它 |
| `help` | `string` | — | 口径说明，标题后面放问号 |
| `delta` | `StatDelta` | — | 和上一段时间比的变化 |
| `extra` | `StatExtra[]` | — | 副指标，在分隔线下 |
| `muted` | `boolean` | — | 值是空占位（`EMPTY_VALUE`）：淡一档、常规字重，读屏念「暂无数据」。0 是真数，不要给 |
| `attention` | `string` | — | 这个数需要注意时给一句原因（「超过上限 10 个」）：标题前出警示图标，卡片描边换成提醒色。指针停在图标上看原因，手机点图标看； 键盘走到可点的卡上时原因自己弹出，读屏跟在标题后面念。不可点的卡，图标自己能停 Tab，原因由它念。 拼成一块的格子没有自己的描边，只出图标；好坏变化用 delta，不用它 |
| `note` | `string` | — | 卡底一行说明：为什么没有值、为什么点不了 |
| `icon` | `IconName` | — | 标题前的小图标块，给一排卡各一个记号；要给就整排都给 |
| `viz` | `JSX.Element` | — | 迷你图（如 Sparkline）：`tile` 放右上，有它时手机不画趋势块；`tray` 放在数字右边、底边对齐，放不下就不画 |
| `selected` | `boolean` | — | 当前项：铺淡底，标题行末尾打勾。能选的几张卡都要给（真或假），不给的不留勾的位置 |
| `onPress` | `() => void` | — | 给了整张卡就是按钮：切换趋势图的指标、按这个状态筛选 |
| `disabled` | `boolean` | `false` | 现在点不了：整张 40%，没有悬停和按下。原因写在 note 里 |
| `class` | `string` | — | 根节点的布局类（宽度、外边距、flex） |
| `testID` | `string` | — | 根节点的测试标识；大数是 `${testID}-value`，环比是 `${testID}-delta`、`${testID}-trend`，勾是 `${testID}-check`，问号是 `${testID}-help`，提醒图标是 `${testID}-attention` |

\* 必填

### StatCardGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` * | `JSX.Element` | — | 一排 StatCard，用同一种 variant |
| `variant` | `'separate' \| 'joined'` | `'separate'` | `separate`：几张卡分开排，间距 --space-panel。 `joined`：合成一个平面板，格与格之间一根发丝竖线，副指标在一根贯穿的横线下，放页面主区的第一行；卡用 `variant="tray"`。只在桌面，手机照常分开排 |
| `joined` | `boolean` | — | 旧写法，等于 `variant="joined"`；两个都给时以 variant 为准 已弃用，用 `variant="joined"` |
| `class` | `string` | — | 根节点的布局类（宽度、外边距） |
| `testID` | `string` | — | 根节点的测试标识；拼成一块时里面那层是 `${testID}-cells` |

\* 必填

### StatStrip

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly StatFigure[]` | — | 一行里的几个数，同一口径；标签不要重复 |
| `variant` | `'tile' \| 'inline'` | `'tile'` | `tile`：一张卡里小标签在上、20 号数字在下，自成一段。 `inline`：不套卡、一行「标签 值」，跟在页面标题下面当一句补充 |
| `size` | `'xs' \| 'sm' \| 'body' \| 'small'` | `'sm'` | 只对 `inline` 生效。`sm`：13 号，行高按小号控件留足，跟在页面标题下当一行补充。 `xs`：12 号、行高随字，放进卡片标题行这类已有行高的位置（看板「今日」卡的「首次上线 08:12」）。 `body`、`small` 是旧写法，等于 `sm`、`xs` |
| `fill` | `boolean` | — | 只对 `tile` 生效：各格平分整行（一行横跨整页、格子少时不全挤在左边，看板「手上的事」） |
| `trailing` | `JSX.Element` | — | 行尾（右对齐）：一个要处理的数或一个动作 |
| `accessibilityLabel` | `string` | — | 整条的读屏名（「今天」） |
| `class` | `string` | — | 根节点的布局类（宽度、外边距、flex） |
| `testID` | `string` | — | 根节点的测试标识 |

\* 必填

## 相关

- 卡片 Card（card）
- 骨架 Skeleton（skeleton）
- 提示 Tooltip（tooltip）
