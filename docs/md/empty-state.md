# 空态 EmptyState

> 整块内容为空时，EmptyState 用标题、说明和可选动作给出下一步。仅一部分加载失败时，用 RetryRow 在列表或详情里原位重试。

> 手机：说明为什么空、接下来能做什么：一个次要色图标 + 标题 + 一句引导 + 可选动作，不套图标块。md 撑满整块、略高于正中；sm 用在分区、面板、列表里。

状态：stable，组件：EmptyState、PanelLoading、RetryRow、LoadMore

## 引入

```tsx
import { EmptyState, PanelLoading, RetryRow, LoadMore } from 'nacre-ui'
```

## 用法

整页空态（md，默认）：撑满父容器，父容器要有高度。整页和主内容区都给 art，在标题上方画彩色插画，桌面标题 16 半粗；动作放 action。

```tsx
import { View, signal } from 'nsh'
import { Button, EmptyState, TOUCH } from 'nacre-ui'

export function EmptyStateUsage() {
  const refreshed = signal(false)
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
      <EmptyState
        icon="chat"
        art="no-data"
        title="暂无会话"
        description={refreshed() ? '已刷新，暂无新会话' : '新的会话接入后会出现在这里'}
        action={<Button size="sm" onPress={() => refreshed.set(true)}>刷新</Button>}
      />
    </View>
  )
}
```

## 示例

### 小号

size="sm"：右栏分区、浮层里，不撑满，上下边距小一档，给 art 时画灰色小图；一般不放动作。旁边还有别的内容、只要说一句「没有」时用 variant="inline"，一行小字（旧写法 size="inline" 仍可用）。

手机：size="sm"：放在分区、面板、列表里，不撑满，图标 28；一般不放动作。旁边还有别的内容时用 variant="inline"，一行小字。

```tsx
import { View } from 'nsh'
import { EmptyState, TOUCH } from 'nacre-ui'

export function EmptyStateSmall() {
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-65 max-w-full rounded-lg border border-border'}`}>
      <EmptyState
        size="sm"
        icon="clipboard-list"
        title="暂无客诉记录"
        description="客户提交的客诉会出现在这里"
      />
    </View>
  )
}
```

### 筛选无结果

空是因为筛选：标题说「没有符合条件的…」，动作给「清空筛选」。

```tsx
import { View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, EmptyState, TOUCH } from 'nacre-ui'

export function EmptyStateFiltered() {
  const conditions = ['渠道：网页', '状态：未解决']
  const filters = signal(conditions)
  let filter: ViewRef | undefined
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
      <View class="flex-row px-3 pt-3">
        <Button size="xs" variant="outline" icon="filter" testID="empty-filter" viewRef={(node) => (filter = node)} onPress={() => filters.set(conditions)}>
          筛选
        </Button>
      </View>
      <EmptyState
        icon="filter"
        art="no-results"
        title={
          filters().length > 0
            ? '没有符合条件的会话记录'
            : '暂无会话记录'
        }
        description={
          filters().length > 0
            ? `当前筛选：${filters().join('、')}`
            : '结束的会话会出现在这里'
        }
        action={
          filters().length > 0 ? (
            <Button size="sm" variant="outline" testID="empty-filter-clear" onPress={() => filters.set([])}>
              清空筛选
            </Button>
          ) : undefined
        }
        returnFocus={() => filter}
      />
    </View>
  )
}
```

### 加载失败

空是因为出错：说清原因，动作给「重试」，不要写成「暂无数据」。

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, EmptyState, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function EmptyStateError() {
  const loaded = signal(false)
  let again: ViewRef | undefined
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
      <If when={!loaded()} else={
        <View class="p-3 flex-row items-center gap-2">
          <Text class={`${TEXT_SIZE.body} text-foreground`}>客户资料已载入</Text>
          <Button size="xs" variant="outline" testID="empty-error-reset" viewRef={(node) => (again = node)} onPress={() => loaded.set(false)}>
            再显示
          </Button>
        </View>
      }>
        <EmptyState
          icon="warning"
          art="error"
          title="加载失败"
          description="网络异常，客户资料没有加载出来"
          action={
            <Button size="sm" variant="outline" icon="refresh" testID="empty-error-retry" onPress={() => loaded.set(true)}>
              重试
            </Button>
          }
          returnFocus={() => again}
        />
      </If>
    </View>
  )
}
```

### 分区加载中

PanelLoading 是右栏分区、详情面板首次加载的骨架：不画转圈，也不写「加载中…」，读屏仍读到「加载中」。挂上 300ms 内透明，接口很快返回就不闪；脉动在系统减少动态效果时停。已有数据的刷新不要再显示它，保持旧内容静默刷新。

手机：PanelLoading 是分区、面板首次加载的提示：一个 loader 加一行「加载中…」，水平居中。挂上 300ms 内什么都不画，之后淡入。已有数据的刷新不要再显示它。

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { Button, PanelLoading, TEXT_SIZE } from 'nacre-ui'

export function PanelLoadingExample() {
  const loading = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const load = () => {
    loading.set(true)
    timer = setTimeout(() => loading.set(false), 1500)
  }
  const tickets = [
    { title: '出金三天还没到账', note: 'T1224，处理中' },
    { title: '修改绑定手机号', note: 'T1219，已完结' },
    { title: '开通美股期权', note: 'T1207，已完结' },
  ]
  return (
    <View class="w-65 max-w-full gap-2">
      <Button testID="demo-panel-reload" size="sm" class="self-start" onPress={load}>首次加载</Button>
      <View class="rounded-lg border border-border">
        <If
          when={loading()}
          else={
            <View testID="demo-panel-loaded" class="p-4 gap-2">
              <Each of={tickets} key={(ticket) => ticket.note}>
                {(ticket) => (
                  <View>
                    <Text class={`${TEXT_SIZE.body} text-foreground`}>{ticket().title}</Text>
                    <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{ticket().note}</Text>
                  </View>
                )}
              </Each>
            </View>
          }
        >
          <PanelLoading testID="demo-panel-loading" shape="list" />
        </If>
      </View>
    </View>
  )
}
```

### 骨架形态

shape 选最接近真实内容的一种：detail（缺省）是标签加值的字段行，给表单和详情；list 是两行字的列表项，给小记、工单、记录列表；cards 是等高的卡片块。count 改行数。

手机：触控端不画骨架，shape 与 count 不起作用。

```tsx
import { View } from 'nsh'
import { PanelLoading } from 'nacre-ui'

export function PanelLoadingShapes() {
  return (
    <View class="w-full flex-row flex-wrap gap-3">
      <View class="w-56 rounded-lg border border-border">
        <PanelLoading testID="demo-panel-detail" />
      </View>
      <View class="w-56 rounded-lg border border-border">
        <PanelLoading testID="demo-panel-list" shape="list" />
      </View>
      <View class="w-56 rounded-lg border border-border">
        <PanelLoading testID="demo-panel-cards" shape="cards" count={2} />
      </View>
    </View>
  )
}
```

### 分区加载失败

RetryRow 只占一行、不放图标，一句话说清没加载出来，出现时读屏念一遍；旁边已加载的数据仍然可读。按钮触发 onRetry，loading 期间保持原位并阻止重复提交（旧名 busy 仍可用）。次要操作放 actions，排在「重试」左边；重试也没用的失败不给 onRetry，只留次要操作。

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { IconButton, RetryRow, TEXT_SIZE } from 'nacre-ui'

export function RetryRowExample() {
  const status = signal<'failed' | 'loading' | 'ready'>('failed')
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const copied = signal(false)
  const retry = () => {
    status.set('loading')
    timer = setTimeout(() => status.set('ready'), 1000)
  }
  return (
    <View class="w-65 max-w-full">
      <If when={status() !== 'ready'} else={<Text class={`${TEXT_SIZE.small} text-foreground`}>列表已更新</Text>}>
        <RetryRow
          testID="demo-retry-row"
          loading={status() === 'loading'}
          onRetry={retry}
          actions={<IconButton testID="demo-retry-copy" size="xs" icon={copied() ? 'check' : 'copy'} label="复制错误信息" onPress={() => copied.set(true)} />}
        />
      </If>
    </View>
  )
}
```

### 加载更多

LoadMore 放在列表末尾：平时一个有底的「加载更多」按钮，loading 时转圈，failed 时原位换成 RetryRow，重试仍调 onLoad。两种样子互换时，键盘焦点跟到新的按钮上。要带剩余条数就传 label。滚到底自动加载的列表不放按钮，只在失败时放 RetryRow。

手机：触屏是撑满一行的次要按钮，便于拇指点按；失败同样原位换成重试行。

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { LoadMore, TEXT_SIZE } from 'nacre-ui'

export function LoadMoreExample() {
  const count = signal(3)
  const loading = signal(false)
  const failed = signal(false)
  // 第一次加载失败，重试后成功：演示三种状态
  let attempts = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const load = () => {
    loading.set(true)
    timer = setTimeout(() => {
      loading.set(false)
      attempts += 1
      if (attempts === 1) return failed.set(true)
      failed.set(false)
      count.set(count() + 3)
    }, 600)
  }
  return (
    <View class="w-65 max-w-full gap-2">
      <Each of={Array.from({ length: count() }, (_, i) => i)} key="index">
        {(i) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{`记录 ${i() + 1}`}</Text>}
      </Each>
      <If when={count() < 9}>
        <LoadMore testID="demo-load-more" loading={loading()} failed={failed()} onLoad={load} />
      </If>
    </View>
  )
}
```

### 插画种类

art 选库内插画：pick-chat 没选会话、no-chats 没有会话、no-data 没有内容、no-results 搜索或筛选无结果、error 加载失败、no-access 无权限、not-found 链接打不开。几种同时碰上按这个顺序选：无权限、打不开、加载失败、无结果、没内容。整块只有它时用默认的 md，画 192 宽、跟主题色的彩色图；旁边还有别的内容时用 size="sm"，画 128 宽的灰色图；只有一行的地方不放图。

```tsx
import { View } from 'nsh'
import { EmptyState, TOUCH } from 'nacre-ui'
import type { EmptyArt } from 'nacre-ui'

export function EmptyStateArt() {
  const page = (art: EmptyArt, title: string) => (
    <View class={`${TOUCH ? 'w-full' : 'w-72 max-w-full rounded-lg border border-border'} min-h-50`}>
      <EmptyState testID={`demo-art-${art}`} art={art} title={title} />
    </View>
  )
  return (
    <View class="w-full flex-row flex-wrap gap-3">
      {page('pick-chat', '选一个会话开始')}
      {page('no-chats', '暂无会话')}
      {page('no-data', '暂无记录')}
      {page('no-results', '找不到匹配的客户')}
      {page('error', '加载失败')}
      {page('no-access', '没有查看权限')}
      {page('not-found', '页面不存在')}
      <View class={TOUCH ? 'w-full' : 'w-72 max-w-full rounded-lg border border-border self-start'}>
        <EmptyState testID="demo-art-off" size="sm" icon="chat" title="暂无会话" />
      </View>
    </View>
  )
}
```

### 插画

illustration 代替图标放在标题上方（会话区没选会话时的欢迎示意图）。插画是装饰，在应用里画，只用语义 token；库只管位置和间距（md 下方 24、sm 下方 16）。给了插画就不画 icon。

```tsx
import { View } from 'nsh'
import { EmptyState, TOUCH } from 'nacre-ui'

function Sketch() {
  return (
    <View class="flex-row items-end gap-2">
      <View class="gap-1.5 px-3 py-2 rounded-xl rounded-bl-sm bg-card border border-border">
        <View class="h-1.5 w-11.5 rounded-full bg-muted-foreground/30" />
        <View class="h-1.5 w-7.5 rounded-full bg-muted-foreground/30" />
      </View>
      <View class="flex-row items-center gap-1 px-3 py-3 rounded-xl rounded-br-sm bg-bubble-self">
        <View class="w-1.5 h-1.5 rounded-full bg-primary" />
        <View class="w-1.5 h-1.5 rounded-full bg-primary" />
        <View class="w-1.5 h-1.5 rounded-full bg-primary" />
      </View>
    </View>
  )
}

export function EmptyStateIllustration() {
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-55`}>
      <EmptyState
        testID="empty-illustration"
        illustration={<Sketch />}
        icon="chat"
        title="选择一个会话开始"
        description="左侧有 3 个进行中的会话"
      />
    </View>
  )
}
```

## 无障碍

- 标题与说明是普通文字，读屏按顺序读；动作是普通按钮，Tab 可达。
- 图标只是装饰，含义要写在标题里。
- 「加载更多」失败换成重试行、成功后换回来，键盘焦点都跟过去；焦点已经走到别处就不抢回来。全部取完、按钮收走时，焦点交给 returnFocus，写新取来的第一条。
- 用键盘按了「重试」「清空筛选」，按钮跟着空态换走，焦点交给 returnFocus：写换上来的内容，或者「筛选」钮。

## 该用 / 不该用

**该用**

- 整块区域的欢迎页用 illustration 放应用自己的插画
- 有筛选时给「清空筛选」
- 标题说清楚是什么空了（「暂无会话」）
- 说明写下一步或什么时候会有内容

**不该用**

- 插画里放文字（读屏读不到，换语言也不变）
- 只写「暂无数据」
- 出错和真的没有数据用同一个空态
- 在空态里放多个主按钮

## API

### EmptyState

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `'block' \| 'inline'` | `'block'` | `block`：一整块，图标或插画、标题、说明、动作；`inline`：只有一行小字的标题，用在旁边还有别的内容的分区里 |
| `icon` | `IconName \| ImageAsset` | — | 库图标名，或应用自己的图标资源（单色 SVG，按次要色着色） |
| `iconSize` | `number` | — | 图标边长，缺省 20；触屏随 size，sm 28、md 40 |
| `illustration` | `JSX.Element` | — | 插画：代替图标放在标题上方（会话区欢迎页那种整块示意图）。插画是装饰，留在应用里画，库只管位置与间距； 给了就不画 icon |
| `illustrationAsArt` | `boolean` | `false` | `illustration` 是和库内 md 插画一样大（192 × 112）的整页大图时打开：标题字号和间距跟传 `art` 时一样 |
| `art` | `EmptyArt` | — | 库内插画，代替图标放在标题上方；不传或 false 不画。md 画 192 × 112、跟主题色的彩色图，给整块只有它的地方； sm 画 128 × 75 的灰色图，给旁边还有别的内容的地方（表格、右栏、浮层、列表）。给了 illustration 时不画 |
| `title` * | `string` | — | 什么空了（「暂无会话」）；`inline` 只显示它 |
| `description` | `string` | — | 标题下面一句：下一步做什么，或什么时候会有内容 |
| `action` | `JSX.Element` | — | 说明下面的动作，一颗按钮（「清空筛选」「重试」） |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | 用键盘按了动作、按钮跟着换走时，焦点交给谁：换上来的内容，或者「筛选」钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起 |
| `testID` | `string` | — | 根节点的测试标识；图标、插画是 `${testID}-icon`、`${testID}-art`、`${testID}-illustration` |
| `size` | `'sm' \| 'md' \| 'inline'` | `'md'` | `md` 撑满父容器、上下等距居中，给整页和主内容区；`sm` 不撑满、边距小一档，给右栏分区、浮层、列表。 `inline` 是旧写法，改用 `variant="inline"` |
| `class` | `string` | — | 根节点的布局类（外边距、伸缩） |

\* 必填

### PanelLoading

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `shape` | `PanelLoadingShape` | `'detail'` | 桌面骨架的形态，选最接近真实内容的一种，缺省 detail；触控端不看它 |
| `count` | `number` | — | 几行或几块，缺省 detail 4、list 与 cards 3 |
| `label` | `string` | — | 读屏名，缺省为当前语言的「加载中…」；桌面不显示成文字，触控端是 loader 旁的小字 |
| `testID` | `string` | — | 根节点的测试标识；骨架是 `<testID>-skeleton`，每行 `<testID>-skeleton-row-<序号>` |
| `class` | `string` | — | 补充布局类。 |

\* 必填

### RetryRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `message` | `string` | — | 失败原因，要让人看得出是没加载出来。缺省时显示当前语言的「加载失败」。 |
| `loading` | `boolean` | `false` | 正在重试：按钮转圈，再按不重复触发，行的位置不变。 |
| `busy` | `boolean` | — | 已弃用，用 `loading`；两个都给时以 `loading` 为准 |
| `onRetry` | `() => void` | — | 用户激活重试按钮时调用。不给就不显示「重试」，`actions` 照样能用。 |
| `actions` | `JSX.Element` | — | 重试左边的次要操作，如复制错误信息的图标按钮。 |
| `focusRef` | `(focus: () => void) => void` | — | 拿到一个「把焦点交给重试按钮」的函数：别的控件失败后换成这一行时，接住它的键盘焦点。 |
| `testID` | `string` | — | 行的 testID，重试按钮使用同一名称加 -retry。 |

\* 必填

### LoadMore

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | — | 按钮文字。缺省时显示当前语言的「加载更多」；要带剩余条数时传完整文字。 |
| `loading` | `boolean` | — | 下一页正在加载：按钮转圈，再按不重复触发；失败行的重试按钮同样。 |
| `failed` | `boolean` | — | 上一次加载失败：原位换成 RetryRow，重试仍调 onLoad。 |
| `message` | `string` | — | 失败原因。缺省时显示「加载失败」。 |
| `onLoad` * | `() => void` | — | 用户点「加载更多」或「重试」时调用。 |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | 全部加载完、按钮收走那一刻键盘焦点还在上面，交给它：新加载出来的第一行。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点 |
| `testID` | `string` | — | 按钮的 testID；失败行用同一名称加 -failed，其重试按钮再加 -retry。 |

\* 必填

## 相关

- 骨架 Skeleton（skeleton）
- 查询表格 QueryTable（table）
- 列表 List（list）
