# 栏头 PaneHeader

> 一栏或一块面板顶上的标题行：高 48，左右 16，底部 1pt 线；左返回、标题与次要信息、右侧动作与关闭。布局里的栏用 pane（13 号），浮层与抽屉用 panel（16 号）。

状态：experimental，组件：PaneHeader、TitleSelect、PageIntro、PaneStack

## 引入

```tsx
import { PaneHeader, TitleSelect, PageIntro, PaneStack } from 'nacre-ui'
```

## 用法

布局里的一栏（右栏、通话信息栏）用默认的 pane：标题 13 semibold，与正文同号；detail 放计数这类小元素，actions 放 sm 档的按钮。

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Badge, Button, PaneHeader } from 'nacre-ui'

function Frame(props: { width?: number; children?: JSX.Element }) {
  return (
    // 宽度是上限：手机画廊只有 320 宽，按钮不能被挤出屏幕
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: props.width ?? 380 }}>
      {props.children}
      <Text class="p-(--space-panel) text-body text-muted-foreground">面板内容</Text>
    </View>
  )
}

export function PaneHeaderUsage() {
  const n = signal(0)
  return (
    <Frame>
      <PaneHeader
        testID="demo-pane"
        title="服务小记"
        detail={<Badge count={3} />}
        actions={
          <Button testID="demo-pane-new" size="sm" variant="secondary" icon="plus" onPress={() => n.set(n() + 1)}>
            新建
          </Button>
        }
      />
      <If when={n() > 0}>
        <Text testID="demo-pane-count" class="px-(--space-panel) pt-2 text-small text-muted-foreground tabular-nums">已新建 {n()}</Text>
      </If>
    </Frame>
  )
}
```

## 示例

### 标题即切换 TitleSelect

一栏能换整份数据（在线 / 呼叫留言、不同热线）时，titleSelect 让标题本身成为切换：「在线留言 ⌄」，按下弹单选菜单、当前项打勾，计数照常跟在后面。外观仍是标题，悬停才出淡底，文字与栏头内边对齐。同一份数据里的筛选（待处理 / 已处理）用 Segmented，不用它；只有一项可选时用普通 title。表格视图的筛选条最左可单独放 TitleSelect。浮层与抽屉的栏头（size="panel"）里标题是 16 号，按钮按最长的选项留宽，换成短的时箭头和计数不挪。

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { IconButton, PaneHeader, formatCount } from 'nacre-ui'

function Frame(props: { width?: number; children?: JSX.Element }) {
  return (
    // 宽度是上限：手机画廊只有 320 宽，按钮不能被挤出屏幕
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: props.width ?? 380 }}>
      {props.children}
      <Text class="p-(--space-panel) text-body text-muted-foreground">面板内容</Text>
    </View>
  )
}

export function PaneHeaderTitleSelect() {
  const source = signal('online')
  const hotline = signal('hk')
  return (
    <View class="max-w-full gap-4 items-center">
    <Frame>
      <PaneHeader
        testID="demo-source"
        titleSelect={{
          testID: 'demo-source-title',
          accessibilityLabel: '留言来源',
          value: source(),
          options: [
            { value: 'online', label: '在线留言' },
            { value: 'call', label: '呼叫留言' },
          ],
          onChange: (value) => source.set(value),
        }}
        detail={formatCount(source() === 'online' ? 1160 : 86)}
        actions={<IconButton icon="refresh" label="刷新" />}
      />
    </Frame>
    {/* 浮层与抽屉的 panel 档：标题 16 号，按钮按最长的选项留宽，换成短的箭头和计数不挪 */}
    <Frame>
      <PaneHeader
        testID="demo-hotline"
        size="panel"
        titleSelect={{
          testID: 'demo-hotline-title',
          accessibilityLabel: '热线',
          value: hotline(),
          options: [
            { value: 'hk', label: '香港热线' },
            { value: 'sg', label: '新加坡' },
          ],
          onChange: (value) => hotline.set(value),
        }}
        detail={formatCount(hotline() === 'hk' ? 312 : 48)}
      />
    </Frame>
    </View>
  )
}
```

### 浮层面板

size="panel"：标题 16 semibold，和标题条的页面标题同号。close 给最右的关闭钮，右内边随之收到 8；back 的 variant: "icon" 只显示箭头。下面紧接页签或列表自带上边线时 divider={false}。

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, PaneHeader } from 'nacre-ui'

function Frame(props: { width?: number; children?: JSX.Element }) {
  return (
    // 宽度是上限：手机画廊只有 320 宽，按钮不能被挤出屏幕
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: props.width ?? 380 }}>
      {props.children}
      <Text class="p-(--space-panel) text-body text-muted-foreground">面板内容</Text>
    </View>
  )
}

export function PaneHeaderPanel() {
  const open = signal(true)
  const view = signal<'recent' | 'history'>('recent')
  // 换上来的那颗接住键盘焦点：查看全部 ⇄ 返回，关闭 ⇄ 重新打开
  let all: ViewRef | undefined
  let back: ViewRef | undefined
  let close: ViewRef | undefined
  let reopen: ViewRef | undefined
  return (
    <If
      when={open()}
      else={
        <Button testID="demo-panel-reopen" size="sm" variant="secondary" viewRef={(node) => { reopen = node }} returnFocus={() => close} onPress={() => open.set(true)}>
          重新打开
        </Button>
      }
    >
      <Frame width={360}>
        <PaneHeader
          size="panel"
          testID="demo-panel"
          title="下载中心"
          back={view() === 'history' ? { label: '返回', variant: 'icon', viewRef: (node) => { back = node }, returnFocus: () => all, onPress: () => view.set('recent') } : undefined}
          actions={
            <If when={view() === 'recent'}>
              <Button testID="demo-panel-all" variant="ghost" size="sm" viewRef={(node) => { all = node }} returnFocus={() => back} onPress={() => view.set('history')}>
                查看全部
              </Button>
            </If>
          }
          close={{ label: '关闭', viewRef: (node) => { close = node }, returnFocus: () => reopen, onPress: () => open.set(false) }}
        />
      </Frame>
    </If>
  )
}
```

### 返回上一层

多级面板的「返回 上一层」显示上一层标题，最多占整条的 45%（自定义标题区的，占返回和标题区合起来的 45%）：放得下写全，放不下写「返回」，再放不下只留箭头，不出省略号。没写全时悬停看全名，读屏一直念全名。标题与右侧按钮不被挤出，再放不下才截断 detail。DrawerHeader 就是这样搭在 PaneHeader 上的。

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, PaneHeader, Swap } from 'nacre-ui'

export function PaneHeaderBack() {
  const level = signal(2)
  // 前进 / 返回换层：整层（栏头 + 内容）用 Swap 按方向滑入，进下一级从右、返回从左，不瞬切（component-standard §7）
  let direction: 'forward' | 'back' = 'forward'
  const go = (to: number) => {
    direction = to > level() ? 'forward' : 'back'
    level.set(to)
  }
  // 换上来的那颗接住键盘焦点：打开工单 ⇄ 返回
  let open: ViewRef | undefined
  let back: ViewRef | undefined
  return (
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: 420 }}>
      <Swap value={level()} motion={() => direction}>
        <PaneHeader
          size="panel"
          testID="demo-back"
          title={level() === 2 ? '客诉工单' : '通话详情'}
          detail={level() === 2 ? 'CS-20261126-0042' : undefined}
          back={level() === 2 ? { label: '返回 通话详情', viewRef: (node) => { back = node }, returnFocus: () => open, onPress: () => go(1) } : undefined}
          actions={
            <If when={level() === 1}>
              <Button testID="demo-back-open" size="sm" variant="ghost" viewRef={(node) => { open = node }} returnFocus={() => back} onPress={() => go(2)}>
                打开工单
              </Button>
            </If>
          }
        />
        <Text class="p-(--space-panel) text-body text-muted-foreground">
          {level() === 2 ? '工单内容' : '通话内容'}
        </Text>
      </Swap>
    </View>
  )
}
```

### 推入下一层 PaneStack

同一面板里从列表进入详情。base 保留列表和滚动位置，value 指定当前详情。详情从右侧滑入，列表向左退 30%，整个过程持续 240ms。返回时反向播放，详情滑出后卸载。被盖住的列表不接收点击、键盘焦点或读屏访问。连续改选时显示最后选择的内容。长正文等 settled 为真后再挂载。局部内容切换用 Swap。

```tsx
import { Text, View, signal } from 'nsh'
import { ListRow, PaneHeader, PaneStack, TEXT_SIZE } from 'nacre-ui'

export function PaneStackUsage() {
  const items = ['系统维护通知', '节假日排班']
  const open = signal<string | null>(null)
  return (
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: 380, height: 220 }}>
      <PaneStack
        testID="demo-stack"
        class="flex-1"
        surfaceClass="bg-background"
        value={open()}
        base={
          <View class="flex-1">
            <PaneHeader size="panel" testID="demo-stack-list" title="通知中心" />
            {/* 行自己左右各留 8：外面再留 8，行里的字和栏头标题在同一条竖线上 */}
            <View class="p-2">
              {items.map((label, i) => (
                <ListRow testID={`demo-stack-row-${i}`} onPress={() => open.set(label)} content={<Text class={`${TEXT_SIZE.body} text-foreground`}>{label}</Text>} />
              ))}
            </View>
          </View>
        }
      >
        {(label) => (
          <View testID="demo-stack-detail" class="flex-1">
            <PaneHeader size="panel" testID="demo-stack-detail" title={label()} back={{ label: '返回', variant: 'icon', onPress: () => open.set(null) }} />
            <Text class={`p-(--space-panel) ${TEXT_SIZE.body} text-muted-foreground`}>详情正文</Text>
          </View>
        )}
      </PaneStack>
    </View>
  )
}
```

### 页面开头 PageIntro

看板这类「打开先看一眼」的页面：内容的第一段就是 20 号标题，后跟淡一档的 detail，右端 aside 放新鲜度（一行小字时和标题同一条基线），下面最多一行（常配 StatStrip variant="inline"）。不起栏头、不画分隔线、不套卡；列表、详情这类工作页仍用 PaneHeader。

```tsx
import { Text, View } from 'nsh'
import { Button, PageIntro, StatStrip, TEXT_SIZE } from 'nacre-ui'

export function PageIntroUsage() {
  return (
    <View class="w-160 max-w-full p-6 rounded-xl bg-background">
      <PageIntro
        testID="intro-usage"
        title="下午好，林嘉怡"
        detail={['11月5日周四', 'VIP 客服组', '港股组']}
        aside={
          <View class="flex-row items-center gap-1.5">
            <View class="w-1.5 h-1.5 rounded-full bg-success" />
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>每 15 秒更新</Text>
          </View>
        }
      >
        <StatStrip
          variant="inline"
          testID="intro-usage-stats"
          items={[
            { label: '首次在线', value: '09:02' },
            { label: '工作时长', value: '5h 12m' },
            { label: '小休', value: '22m' },
          ]}
          trailing={<Button size="sm" variant="primary">回复等最久的</Button>}
        />
      </PageIntro>
    </View>
  )
}
```

### 自定义标题区

不给 title 时 children 占标题区：会话列表栏的搜索框、会话头的头像与身份。高度、内边和分隔线仍由栏头给。

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { PaneHeader, SearchField } from 'nacre-ui'

function Frame(props: { width?: number; children?: JSX.Element }) {
  return (
    // 宽度是上限：手机画廊只有 320 宽，按钮不能被挤出屏幕
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: props.width ?? 380 }}>
      {props.children}
      <Text class="p-(--space-panel) text-body text-muted-foreground">面板内容</Text>
    </View>
  )
}

export function PaneHeaderCustom() {
  const q = signal('')
  return (
    <Frame width={264}>
      <PaneHeader>
        <SearchField testID="demo-custom-search" class="flex-1" value={q()} onChange={(v) => q.set(v)} />
      </PaneHeader>
    </Frame>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 依次访问返回、标题前的 leading 控件、标题切换（titleSelect）、右侧动作和关闭。跳过纯文字标题。 |
| Space / Enter | 焦点在标题切换上时打开菜单；↑ ↓ 移动，Enter 选中，Esc 收起并把焦点还给标题。 |
| Esc | 面板已绑定关闭键时可传 close.shortcut，在悬停提示里显示该键。栏头本身不注册快捷键。 |

## 无障碍

- 标题切换是弹出按钮，读屏名是「选的是什么：当前值」（留言来源：在线留言），读出展开态；菜单项报选中。
- 返回与关闭都是带读屏名的按钮，只显示箭头的返回（variant: "icon"）读屏名就是 label。
- 标题是读屏标题，层级默认 2（栏）；页面标题条是 1，区块标题是 3，不同层级用 level 改。
- PaneStack 推进下一层，焦点进到那一层（有输入框就进输入框，没有就落在这一层上，再按一下 Tab 到「返回」）；返回时回到刚才按的那一行。那一行已经不在了，就落在底层上。
- 不用 PaneStack、自己换层的，在「返回」和打开它的按钮上互相写 returnFocus；关闭以后面板收走的，在 close 里写。

## 该用 / 不该用

**该用**

- 整份数据的切换放进标题（titleSelect），不在栏上方另起一条分段
- 一栏、一块浮层或抽屉的顶部都用它，保证 48 高、16 内边、1pt 线一致
- 布局里的栏用 pane，浮层与抽屉用 panel
- 关闭用 close，不放进 actions
- testID 给前缀，部件是 -bar（整行）、-return、-title、-detail、-close

**不该用**

- 把换数据源和同一份数据里的筛选做成上下两条分段
- 自己写 h-12 px-(--space-panel) border-b 的标题行
- 同一层级的栏一处 13 号、一处 16 号
- 在 actions 里放两个以上的主要按钮（收进更多菜单）
- 用它做卡片里的小节标题（用 SectionHeader）

## API

### PaneHeader

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `leading` | `JSX.Element` | — | 标题区左侧的独立控件，例如栏的展开或收起按钮。返回上一层使用 back。 |
| `title` | `PartedText` | — | 标题；几段时传数组（「会话详情」「#9002」「昵称」），段间画分隔圆点。不给时由 children 占标题区（会话头的身份、列表栏的搜索框） |
| `size` | `PaneHeaderSize` | `'pane'` | 标题字号：pane 13（布局里的一栏）、panel 16（浮层与抽屉） |
| `detail` | `PartedText \| number \| JSX.Element` | — | 标题后的次要信息：文字、数字或分段数组 muted、等宽，空间不够先截断它；也可以放计数等小元素（同样可收缩） |
| `copy` | `PaneHeaderCopy` | — | 标题可复制：悬停在标题后露出复制图标，点标题复制 value（如编号），label 说明复制的是什么 |
| `back` | `PaneHeaderBack` | — | 返回上一层；不给就没有返回钮 |
| `actions` | `JSX.Element` | — | 右侧动作，按 sm 档放 Button / IconButton；关闭钮用 close，不放这里 |
| `close` | `{ label: string; shortcut?: string; disabled?: boolean; onPress: () => void; viewRef?: (node: ViewRef) => void; returnFocus?: () => { focus(): void } \| undefined }` | — | 最右的关闭钮，右内边收到 8。shortcut 在悬停提示里显示，按键由所属面板绑定。按完面板就收走的，用 returnFocus 把键盘焦点交给当初打开它的控件 |
| `divider` | `boolean` | `true` | 底部 1pt 分隔线；浮层里紧接着页签或内容自带上边线时关掉 |
| `level` | `number` | `2` | 读屏标题层级：页面 1、栏 2、区块 3 |
| `titleSelect` | `TitleSelectProps<string>` | — | 标题即切换：给了就用 TitleSelect 代替 title（「在线留言 ⌄」），换的是整份数据；detail 照常跟在后面。 只有一项可选时别给，用 title |
| `children` | `JSX.Element` | — | 自定义标题区，替换 title 与 detail |
| `testID` | `string` | — | 前缀：生成 `-bar`（整行）、`-return`、`-title`、`-detail`、`-close`；给了 titleSelect 时读屏标题是 `-heading` |

\* 必填

### TitleSelect

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `T` | — | 当前看的那一份数据 |
| `options` * | `readonly TitleSelectOption<T>[]` | — | 可切换的数据源，至少两项；只有一项时调用方改用纯文字标题。 桌面按最长的一项给标题留宽（换值时箭头和计数不挪），所以名字要短到栏头放得下：留出的宽不会再收缩，太长会把计数和右侧按钮挤出栏外 |
| `onChange` * | `(value: T) => void` | — | 选了另一项才调；选当前项只收起菜单 |
| `accessibilityLabel` * | `string` | — | 选的是什么（「留言来源」「热线」），读屏读作「留言来源：在线留言」，冒号跟着它的语言走 |
| `disabled` | `boolean` | `false` | 暂时不能切换（正在提交、没有权限看别的来源）：整体变淡，按了不展开 |
| `size` | `'pane' \| 'panel'` | `'pane'` | 标题字号：pane 13（栏头）、panel 16（浮层与抽屉的栏头） |
| `testID` | `string` | — | 触发器；标题文字是 `${testID}-label`，菜单是 `${testID}-menu`，菜单行 `${testID}-menu-item-<n>` |
| `class` | `string` | — | 布局逃生口（外边距、伸缩），不改颜色和字号 |

\* 必填

### PageIntro

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` * | `string` | — | 页面大标题（「下午好，林嘉怡」） |
| `leading` | `JSX.Element` | — | 标题前的头像（看板问候前的坐席头像，28 = 标题行高），和标题行垂直居中 |
| `detail` | `PartedText` | — | 标题后淡一档的一句（日期、分组）；几段时传数组，段间画分隔圆点。放不下先截断它，标题不截。和标题按基线对齐，所以只收文字 |
| `detailTooltip` | `string` | — | detail 截断后悬停看全文（分组标签很多时） |
| `aside` | `JSX.Element` | — | 标题行右端（数据新鲜度、一个页面级动作）；标题行放不下时整块落到标题下面一行、左对齐，不和标题叠在一起。 是一行小字时落在标题的基线上，是按钮、分段这类控件时和标题按中线对齐 |
| `children` | `JSX.Element` | — | 标题下面的一行（当天的几个数、一句说明） |
| `testID` | `string` | — | 根节点的测试标识；标题是 `${testID}-title`，次要信息 `-detail`，右端 `-aside` |

\* 必填

### PaneStack

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `T \| null \| undefined` | — | 推上来的那一层的值；null / undefined 是只剩底层 |
| `base` * | `JSX.Element` | — | 底层（列表）：一直挂着，推上去时只是藏起来，返回不用重建 |
| `children` * | `(value: Accessor<T>, settled: Accessor<boolean>) => JSX.Element` | — | 上层（详情），按 value 画；返回时退场动画播完才卸载。 settled 在推入播完后变 true：重的内容（长正文、Markdown）等它再挂，滑入那一帧只建骨架 |
| `surfaceClass` | `string` | `'bg-popover'` | 上层的底色：放在浮层里用默认的，放在内容区时给 bg-background |
| `class` | `string` | — | 根节点的布局类：两层都是绝对定位、不撑高，高度由这里给（flex-1、h-N） |
| `testID` | `string` | — | 根节点的测试标识 |

\* 必填

## 相关

- 抽屉 Drawer（drawer）
- 卡片 Card（card）
- 浮层 Popover（popover）
