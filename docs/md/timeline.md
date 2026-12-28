# 时间轴 Timeline

> 一列按时间排的节点：工单处理记录、通话的各个阶段。只管圆点与连线（末项无连线、当前节点外加同色细环），正文由调用方给；顺序（最新在顶还是在底）由调用方排。orientation="horizontal" 排成从左到右的步骤条（开户、转仓进度）。

状态：experimental，组件：Timeline

## 引入

```tsx
import { Timeline } from 'nacre-ui'
```

## 用法

每项给 id、time（已格式化，在正文上一行）、content；最新一条用 marker="strong"，历史用 subtle。圆点停在首行的中线上，末项下面不画连线。

```tsx
import { View } from 'nsh'
import { Timeline } from 'nacre-ui'

export function TimelineUsage() {
  return (
    <View class="w-80 max-w-full">
      <Timeline
        testID="timeline-usage"
        items={[
          {
            id: '3',
            time: '2026-11-05 14:20',
            marker: 'strong',
            content: '林嘉怡 将工单标记为已完结',
            testID: 'timeline-usage-first',
          },
          { id: '2', time: '2026-11-05 10:02', marker: 'subtle', content: '陈思远 接手处理' },
          { id: '1', time: '2026-11-04 18:45', marker: 'subtle', content: '客户创建工单', testID: 'timeline-usage-last' },
        ]}
      />
    </View>
  )
}
```

## 示例

### 阶段与当前节点

通话这类有颜色语义的阶段用 marker 的状态色；进行中所处的阶段 current，圆点外隔 1 加一圈同色细环、读屏报当前步骤。「当前」这类文字标记由调用方写在 content 里。md 用在详情面板，间距大一档。

```tsx
import { Text, View } from 'nsh'
import { Timeline, TEXT_SIZE } from 'nacre-ui'

export function TimelineCurrent() {
  return (
    <View class="w-80 max-w-full">
      <Timeline
        testID="timeline-current"
        size="md"
        items={[
          { id: 'ivr', marker: 'default', content: '进入 IVR' },
          { id: 'queue', marker: 'muted', content: '排队，32 秒' },
          {
            id: 'talk',
            marker: 'success',
            current: true,
            testID: 'timeline-current-node',
            content: (
              <View class="flex-row items-baseline gap-1.5">
                <Text class={`${TEXT_SIZE.small} text-foreground`}>通话中</Text>
                <Text class={`${TEXT_SIZE.caption} text-success-text`}>当前</Text>
              </View>
            ),
          },
        ]}
      />
    </View>
  )
}
```

### 时间在左

timePlacement="start"：时间放到圆点左侧一列（右对齐、等宽数字、caption muted），圆点、时间、正文首行在同一条垂直中线上，连线贯穿到下一项。列宽取各项时间里最宽的（量出来的），也可用 timeWidth 定死；按天分组、时间只写「时:分」的列表用它，同日各行的圆点才对得齐。

```tsx
import { View } from 'nsh'
import { Timeline } from 'nacre-ui'

export function TimelineTimeStart() {
  return (
    <View class="w-80 max-w-full">
      <Timeline
        testID="timeline-start"
        timePlacement="start"
        items={[
          { id: 'c', time: '14:20', marker: 'subtle', testID: 'timeline-start-0', content: '登录 App' },
          { id: 'b', time: '09:05', marker: 'subtle', testID: 'timeline-start-1', content: '查看持仓' },
          { id: 'a', time: '2026-11-04 18:45', marker: 'subtle', testID: 'timeline-start-2', content: '提交入金申请' },
        ]}
      />
    </View>
  )
}
```

### 折叠

collapseAfter={N}：超过 N 条只排前 N 条，下面一行「展开其余 M 条」，展开后同一处变「收起」，来回切；切换行和正文左缘对齐，折起时第 N 条下面不画连线。defaultExpanded 定初始是否展开。

```tsx
import { View, signal } from 'nsh'
import { Button, Timeline } from 'nacre-ui'

export function TimelineCollapse() {
  const steps = [
    '林嘉怡 将工单标记为已完结',
    '周雅 回复客户',
    '分配给 周雅',
    '升级为重大客诉',
    '客户创建工单',
  ]
  // 方向可在挂载后切（按窗口宽在横排、竖排间换）：切走再切回，展开过的记录仍展开
  const horizontal = signal(false)
  return (
    <View class="w-80 max-w-full gap-3 items-start">
      <Button testID="timeline-collapse-orientation" size="sm" variant="secondary" onPress={() => horizontal.update((v) => !v)}>
        切换横排 / 竖排
      </Button>
      <Timeline
        testID="timeline-collapse"
        collapseAfter={3}
        orientation={horizontal() ? 'horizontal' : 'vertical'}
        connector="compact"
        items={steps.map((content, i) => ({ id: String(i), time: `11-06 09:${String(40 - i * 5).padStart(2, '0')}`, marker: i === 0 ? 'strong' : 'subtle', content, testID: `timeline-collapse-${i}` }))}
      />
    </View>
  )
}
```

### 后面还有

continues：最后一项下面照样画连线、留出间距，和下一个 Timeline 接上。分页加载时，还有下一页就给；虚拟列表一行放一个只有一项的 Timeline，除了最后一行都给。各行的时间列和圆点列要一样宽：时间在左时给同一个 timeWidth，步骤类圆点和普通圆点不混用。下面是「展开其余」时不起作用。

```tsx
import { View, signal } from 'nsh'
import { Button, Timeline } from 'nacre-ui'

export function TimelineContinues() {
  const all = [
    'v5 林嘉怡 改了自动回复的语气',
    'v4 周雅 加了两条转人工规则',
    'v3 周雅 关掉了夜间回复',
    'v2 林嘉怡 换了知识库',
  ]
  const shown = signal(2)
  return (
    <View class="w-80 max-w-full gap-3 items-start">
      <View class="self-stretch">
        <Each of={all.slice(0, shown())} key={(content) => content}>
          {(content, index) => (
            <Timeline
              size="md"
              timePlacement="start"
              timeWidth={36}
              continues={index() < all.length - 1}
              items={[{ id: 'row', testID: `timeline-continues-${index()}`, time: `09:${String(40 - index() * 5).padStart(2, '0')}`, marker: index() === 0 ? 'strong' : 'subtle', content: content() }]}
            />
          )}
        </Each>
      </View>
      <Button testID="timeline-continues-more" size="sm" variant="secondary" onPress={() => shown.set(shown() === 2 ? all.length : 2)}>
        {shown() === 2 ? '加载更多' : '重新来'}
      </Button>
    </View>
  )
}
```

### 审批步骤

审批流程这类有先后的步骤：已走过的节点 marker="done"（实心成功色圆 + 勾），当前所处的 current（品牌色细环 + 实心点，读屏报当前步骤），最后一个 end（空心圈）表示流程终点；驳回、终止的节点与终点用 failed（实心危险色圆 + 叉）。四者 14 见方，用了任一个时整列圆点按 14 宽居中。步骤名放 title，时间、说明放 content；当前节点的耗时放 tag（默认 warning 淡底），紧跟在标题后面、和首行同一条中线。

```tsx
import { Text, View } from 'nsh'
import { Timeline, TEXT_SIZE, SeparatedText } from 'nacre-ui'

export function TimelineSteps() {
  const time = (text: string) => <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{text}</Text>
  return (
    <View class="flex-row flex-wrap gap-8">
      <View class="w-80 max-w-full">
        <Timeline
          testID="timeline-steps"
          size="md"
          items={[
            { id: 'submit', marker: 'done', testID: 'timeline-steps-done', title: '林嘉怡 发起申请', content: time('2026-11-05 09:30') },
            {
              id: 'review',
              marker: 'current',
              testID: 'timeline-steps-current',
              title: '一级审批',
              tag: { label: '已等待 3 小时', testID: 'timeline-steps-tag' },
              content: time('2026-11-05 09:31'),
            },
            { id: 'end', marker: 'end', testID: 'timeline-steps-end', title: <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>流程结束</Text> },
          ]}
        />
      </View>
      <View class="w-80 max-w-full">
        <Timeline
          testID="timeline-steps-rejected"
          size="md"
          items={[
            { id: 'submit', marker: 'done', title: '林嘉怡 发起申请', content: time('2026-11-05 09:30') },
            {
              id: 'review',
              marker: 'failed',
              testID: 'timeline-steps-failed',
              title: <SeparatedText parts={['一级审批', '已驳回']} class={`${TEXT_SIZE.small} text-destructive-text`} />,
              content: time('2026-11-05 11:02'),
            },
            { id: 'end', marker: 'failed', title: '流程结束，已驳回' },
          ]}
        />
      </View>
    </View>
  )
}
```

### 横排步骤条

orientation="horizontal"：从左到右的进度（开户各阶段、转仓阶段）。圆点与标题一行，content（时间、IP）排在标题下面、和标题左缘对齐；连线到达的一步（success / done）画成功色。给了 content 时标题是灰色小标签，没给时标题就是步骤名（到达前景、未到灰）；没给标题时正文就在圆点这一行。connector 默认 fill 撑满步骤间空白，gap 写在连线中间（两步隔了多久）；卡片头里放不下时用 compact，每段 20 宽、可折行。

```tsx
import { Text, View } from 'nsh'
import { Timeline, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function TimelineHorizontal() {
  return (
    <View class="gap-4 w-[560px] max-w-full">
      <Timeline
        testID="timeline-horizontal"
        orientation="horizontal"
        items={[
          {
            id: 'submitted',
            title: '提交申请',
            marker: 'success',
            gap: '2 小时',
            content: <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>2026-11-05 10:02</Text>,
            testID: 'timeline-horizontal-submitted',
          },
          {
            id: 'reviewed',
            title: '审核通过',
            marker: 'success',
            content: <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>2026-11-05 12:15</Text>,
            testID: 'timeline-horizontal-reviewed',
          },
          {
            id: 'opened',
            title: '开户完成',
            marker: 'subtle',
            tag: { label: '待复核', tone: 'warning', testID: 'timeline-horizontal-opened-tag' },
            content: <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{EMPTY_VALUE}</Text>,
            testID: 'timeline-horizontal-opened',
          },
        ]}
      />
      <View class="flex-row">
        <Timeline
          testID="timeline-compact"
          orientation="horizontal"
          connector="compact"
          items={[
            { id: 'a', title: '已受理', marker: 'success' },
            { id: 'b', title: '转入中', marker: 'success' },
            { id: 'c', title: '已完成', marker: 'subtle' },
          ]}
        />
      </View>
      {/* 不给标题：正文就是这一步，标签跟在正文后面 */}
      <Timeline
        testID="timeline-horizontal-untitled"
        orientation="horizontal"
        items={[
          { id: 'a', content: '已提交', marker: 'done', testID: 'timeline-untitled-a' },
          { id: 'b', content: '审核中', marker: 'current', tag: { label: '已等待 3 小时', testID: 'timeline-untitled-tag' } },
        ]}
      />
      {/* 窄了折行：连线跟着后一步一起换行，不会剩一段横线挂在行尾 */}
      <View class="w-20">
        <Timeline
          testID="timeline-compact-narrow"
          orientation="horizontal"
          connector="compact"
          items={[
            { id: 'a', title: '已受理', marker: 'success', testID: 'timeline-narrow-a' },
            { id: 'b', title: '转入中', marker: 'success', testID: 'timeline-narrow-b' },
          ]}
        />
      </View>
    </View>
  )
}
```

### 长正文

content 可以是多行与标签的组合；连线跟着正文拉长，圆点仍对齐首行。

```tsx
import { Text, View } from 'nsh'
import { Tag, Timeline, TEXT_SIZE } from 'nacre-ui'

export function TimelineRich() {
  return (
    <View class="w-70 max-w-full">
      <Timeline
        testID="timeline-rich"
        items={[
          {
            id: 'b',
            time: '2026-11-05 09:30',
            marker: 'warning',
            testID: 'timeline-rich-long',
            content: (
              <View class="gap-0.5">
                <Text class={`${TEXT_SIZE.small} text-foreground`}>
                  工单被退回：处理结论缺少客户确认的截图，请补充后重新提交。
                </Text>
                <View class="flex-row items-center gap-1.5">
                  <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>王敏</Text>
                  <Tag label="质检" />
                </View>
              </View>
            ),
          },
          { id: 'a', time: '2026-11-04 16:12', marker: 'subtle', content: '提交处理结论' },
        ]}
      />
    </View>
  )
}
```

### 只有一条、没有记录

只有一条时只画圆点，没有连线。一条都没有时 Timeline 什么也不画，由外面的分区换成 EmptyState，说清还没有什么。

```tsx
import { View } from 'nsh'
import { EmptyState, Timeline } from 'nacre-ui'
import type { TimelineItem } from 'nacre-ui'

export function TimelineFewItems() {
  const one: TimelineItem[] = [{ id: 'a', time: '2026-11-04 18:45', marker: 'strong', content: '客户创建工单', testID: 'timeline-single-node' }]
  const none: TimelineItem[] = []
  return (
    <View class="flex-row flex-wrap items-start gap-8">
      <View class="w-60 max-w-full">
        <Timeline testID="timeline-single" items={one} />
      </View>
      <View class="w-60 max-w-full">
        <If when={none.length > 0} else={<EmptyState testID="timeline-none" size="sm" title="还没有处理记录" />}>
          <Timeline items={none} />
        </If>
      </View>
    </View>
  )
}
```

## 无障碍

- 容器是 list，读屏按顺序读每项的时间与正文。
- current 的节点报 current（step）；只靠颜色表达状态时，正文里写出状态文字。

## 该用 / 不该用

**该用**

- 正文首行用 text-small，和圆点对齐
- 用状态色表达阶段的好坏时在正文里写出状态
- 超过 5 条用 collapseAfter={5} 折起，能展开也能收起
- 审批流程用 done / current / end / failed 标出走过的、当前的、终点与驳回
- 长列表一行放一个 Timeline 时，除了最后一行都给 continues，连线接着往下画

**不该用**

- 当向导用（可点的步骤切换用 Tabs / 分段控件）
- 每项都用强调色
- 在 Timeline 里放可编辑的表单

## API

### Timeline

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly TimelineItem[]` | — | 从上到下的顺序由调用方排（最新在顶或在底） |
| `size` | `'sm' \| 'md'` | — | sm（默认）：右栏，圆点与正文间 8、节点间 10；md：详情面板，间 12、节点间 12 |
| `timePlacement` | `'top' \| 'start'` | — | 时间放哪：top（默认）在正文上方一行；start 在圆点左侧一列（右对齐、等宽数字，同后台操作日志的行为时间线），圆点、时间、正文首行在同一条中线上 |
| `timeWidth` | `number` | — | start 时时间列的宽：不给就取各项时间里最宽的（量出来的，不估） |
| `collapseAfter` | `number` | — | 超过这么多条就折起来：只排前 N 条，下面一行「展开其余 M 条」，展开后同一处变「收起」（工单处理记录、行为时间线）。 折起时第 N 条下面不画连线。不给不折 |
| `continues` | `boolean` | — | 最后一项下面还有：照样画向下的连线、留出两项之间的间距，和下一个 `Timeline` 接上。分页加载时最后一页到了再去掉； 虚拟列表一行放一个只有一项的 `Timeline` 时，除了最后一行都给。时间列和圆点列各行要一样宽，线才对得上： 时间在左时给同一个 `timeWidth`，步骤类圆点（done / current / end / failed）和普通圆点不混用。 只管竖排；超过 `collapseAfter` 能折起时下面是切换行，不起作用 |
| `defaultExpanded` | `boolean` | — | 折叠时一开始是否展开，默认否 |
| `onExpandedChange` | `(expanded: boolean) => void` | — | 展开 / 收起切换时回调 |
| `orientation` | `'vertical' \| 'horizontal'` | — | horizontal：从左到右的步骤条（开户进度、转仓阶段）。圆点与标题在一行，content 排在标题下面、和标题左缘对齐； 连线到达的一步（marker success / done）画成功色，其余发丝灰。没给 content 时标题就是步骤名：到达的前景色、 未到（subtle / end / muted）灰；给了 content 时标题是小标签（灰），值在下面。time、timePlacement、collapseAfter、continues、size 只管竖排 |
| `connector` | `'fill' \| 'compact'` | — | 横排连线：fill（默认）撑满步骤间的空白，可带 gap 说明；compact 每段 20 宽、放不下就折行（卡片头里的阶段条） |
| `testID` | `string` | — | 测试用的标识，挂在整条时间线上；每一条用它自己的 testID |

\* 必填

## 相关

- 描述列表 DescriptionList（description-list）
- 消息时间线（chat-timeline）
