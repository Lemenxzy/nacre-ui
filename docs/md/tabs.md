# 页签 Tabs

> 用受控的 value 和 onChange 在内容页之间切换。默认 underline 用文字和 2pt 下划线标记当前分区，桌面放不下的项收进「更多」。variant="pill" 是无分隔线的胶囊文字页签，给二级视图。variant="rail" 用图标切换检查器面板，支持收起与紧凑横排。

> 手机：切一块区域里几个大分区的一级导航：栏高 44，当前项前景色 + 底部 3pt 品牌色指示条，其余次要色；放不下时整条横向滚动、右缘渐隐。受控 value + onChange。

状态：experimental，组件：Tabs、TabPanel

## 引入

```tsx
import { Tabs, TabPanel } from 'nacre-ui'
```

## 用法

放在区域顶部，底部分隔线撑满根节点。通过 class 设置栏的左右内边距时，页签文字另有 8pt 内缩。桌面默认 sm 栏高 40pt，md 栏高 44pt，页签名称均用 body 字阶。「更多」在 sm 用 small，在 md 用 body。

```tsx
import { Text, View, signal } from 'nsh'
import { Tabs, TEXT_SIZE, TOUCH } from 'nacre-ui'
import type { TabItem } from 'nacre-ui'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: '客户资料' },
  { value: 'assets', label: '资产' },
  { value: 'trading', label: '交易流水' },
  { value: 'access', label: '账户与权限' },
  { value: 'marketing', label: '营销' },
  { value: 'service', label: '服务' },
]

export function TabsUsage() {
  const section = signal<Section>('profile')
  return (
    <View class="rounded-lg border border-border overflow-hidden bg-card">
      <Tabs
        testID="tabs-usage"
        accessibilityLabel="客户资料分区"
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
        class="px-2"
      />
      <View class={TOUCH ? 'px-5 py-4' : 'p-4'}>
        <Text testID="tabs-usage-current" class={`${TEXT_SIZE.body} text-foreground`}>
          {sections().find((s) => s.value === section())?.label ?? ''}
        </Text>
      </View>
    </View>
  )
}
```

## 示例

### 放不下时

按顺序装，装不下的进「更多 ⌄」；从菜单里选中的项换到可见的最后一位，被挤下去的回到菜单。宽度变化时重新分配。

手机：手机上不收进「更多」：放不下时整条横向滚动，右缘渐隐，提示后面还有项。

```tsx
import { Text, View, signal } from 'nsh'
import { Tabs, TEXT_SIZE, TOUCH } from 'nacre-ui'
import type { TabItem } from 'nacre-ui'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: '客户资料' },
  { value: 'assets', label: '资产' },
  { value: 'trading', label: '交易流水' },
  { value: 'access', label: '账户与权限' },
  { value: 'marketing', label: '营销' },
  { value: 'service', label: '服务' },
]

export function TabsOverflow() {
  const section = signal<Section>('profile')
  return (
    <View class="w-60 rounded-lg border border-border bg-card">
      <Tabs
        testID="tabs-overflow"
        size="md"
        accessibilityLabel="客户资料分区"
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
        class="px-2"
      />
      <View class={TOUCH ? 'px-5 py-4' : 'p-4'}>
        <Text testID="tabs-overflow-current" class={`${TEXT_SIZE.body} text-foreground`}>
          {sections().find((s) => s.value === section())?.label ?? ''}
        </Text>
      </View>
    </View>
  )
}
```

### 胶囊页签

variant="pill" 用于内容区首行的二级视图：没有分隔线和下划线，选中项淡底、正文色、500 字重，其余次要色，悬停只有更浅的底。项高 24、项间距 4，放不下的同样收进「更多」。三层导航的分工：一级 underline、二级 pill、三级卡片内 Segmented。

```tsx
import { Text, View, signal } from 'nsh'
import { Tabs, TEXT_SIZE } from 'nacre-ui'
import type { TabItem } from 'nacre-ui'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: '客户资料' },
  { value: 'assets', label: '资产' },
  { value: 'trading', label: '交易流水' },
  { value: 'access', label: '账户与权限' },
  { value: 'marketing', label: '营销' },
  { value: 'service', label: '服务' },
]

export function TabsPill() {
  const section = signal<Section>('profile')
  return (
    <View class="w-60 gap-3 rounded-lg border border-border bg-card p-3">
      <Tabs
        variant="pill"
        testID="tabs-pill"
        accessibilityLabel="客户资料分区"
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
      />
      <Text testID="tabs-pill-current" class={`${TEXT_SIZE.body} text-foreground`}>
        {sections().find((s) => s.value === section())?.label ?? ''}
      </Text>
    </View>
  )
}
```

### 切换时保留草稿

每个需要保留状态的页签配一个 TabPanel，名称与页签相同。active 只控制显隐。备注输入后切去资料、再回来，草稿还在。

```tsx
import { Text, View, signal } from 'nsh'
import { TabPanel, Tabs, TextField, TEXT_SIZE } from 'nacre-ui'
import type { IconTabItem, TabItem } from 'nacre-ui'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: '客户资料' },
  { value: 'assets', label: '资产' },
  { value: 'trading', label: '交易流水' },
  { value: 'access', label: '账户与权限' },
  { value: 'marketing', label: '营销' },
  { value: 'service', label: '服务' },
]

function NoteDraft() {
  const draft = signal('')
  return (
    <TextField
      testID="tabs-note-draft"
      accessibilityLabel="备注草稿"
      placeholder="写备注"
      value={draft()}
      onChange={(value) => draft.set(value)}
    />
  )
}

export function TabsWithPanels() {
  const active = signal<'profile' | 'note'>('profile')
  const items = () => [
    { value: 'profile' as const, label: '客户资料' },
    { value: 'note' as const, label: '备注' },
  ]
  return (
    <View class="rounded-lg border border-border bg-card">
      <Tabs
        testID="tabs-panels"
        accessibilityLabel="客户资料分区"
        items={items()}
        value={active()}
        onChange={(value) => active.set(value)}
        class="px-2"
      />
      <Each of={items()} key={(item) => item.value}>
        {(item) => (
          <TabPanel active={active() === item().value} accessibilityLabel={item().label} class="p-4">
            <If
              when={item().value === 'note'}
              else={<Text class={`${TEXT_SIZE.body} text-foreground`}>林嘉怡</Text>}
            >
              <NoteDraft />
            </If>
          </TabPanel>
        )}
      </Each>
    </View>
  )
}

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): IconTabItem<Panel>[] => [
  { value: 'member', label: '客户资料', shortLabel: '资料', icon: 'user' },
  { value: 'copilot', label: '智能回答', shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: '服务小记', shortLabel: '小记', icon: 'pencil' },
  { value: 'quickReply', label: '快捷语', shortLabel: '快捷语', icon: 'zap' },
]
```

### 图标页签

在检查器外沿用 variant="rail"。每项 52 × 46pt，用图标和短名辨认面板，悬停显示全称。collapsible 允许再点当前项收起面板，此时 onChange 收到 null，页签栏保留。

```tsx
import { Text, View, signal } from 'nsh'
import { Swap, Tabs, TEXT_SIZE } from 'nacre-ui'
import type { IconTabItem } from 'nacre-ui'

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): IconTabItem<Panel>[] => [
  { value: 'member', label: '客户资料', shortLabel: '资料', icon: 'user' },
  { value: 'copilot', label: '智能回答', shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: '服务小记', shortLabel: '小记', icon: 'pencil' },
  { value: 'quickReply', label: '快捷语', shortLabel: '快捷语', icon: 'zap' },
]

export function TabsRail() {
  const panel = signal<Panel | null>('member')
  const current = () => panels().find((p) => p.value === panel())
  return (
    <View class="flex-row w-110 max-w-full h-60 rounded-lg border border-border overflow-hidden">
      <View class="flex-1 p-3 bg-card">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>会话区</Text>
      </View>
      {/* 面板开合：轨道页签在收起 / 打开前自己配好布局动画，面板宽度 0 ↔ 180 顺滑过去；面板之间切换用 Swap 换内容 */}
      <If when={current()}>
        {(item) => (
          <View testID="rail-tabs-usage-panel" class="w-45 p-3 border-l border-border bg-card overflow-hidden">
            <Swap value={item().value}>
              <Text testID="rail-tabs-usage-current" class="text-body font-medium text-foreground">{item().label}</Text>
            </Swap>
          </View>
        )}
      </If>
      <View class="w-15 items-center py-2 border-l border-border bg-background">
        <Tabs
          variant="rail"
          testID="rail-tabs-usage"
          accessibilityLabel="面板"
          items={panels()}
          value={panel()}
          onChange={(value) => panel.set(value)}
          collapsible
        />
      </View>
    </View>
  )
}
```

### 竖排与紧凑横排

默认竖排。检查器顶栏使用 orientation="horizontal" 和 size="sm"，28pt 见方的图标项保留悬停提示与读屏全称。指定 overflowLabel 后会占满容器，放不下才收进菜单，优先保留当前项。onItemContextMenu 可为每项添加右键操作。

```tsx
import { View, signal } from 'nsh'
import { Tabs } from 'nacre-ui'
import type { IconTabItem } from 'nacre-ui'

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): IconTabItem<Panel>[] => [
  { value: 'member', label: '客户资料', shortLabel: '资料', icon: 'user' },
  { value: 'copilot', label: '智能回答', shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: '服务小记', shortLabel: '小记', icon: 'pencil' },
  { value: 'quickReply', label: '快捷语', shortLabel: '快捷语', icon: 'zap' },
]

export function TabsRailLayouts() {
  const panel = signal<Panel | null>('copilot')
  return (
    <View class="flex-row flex-wrap items-start gap-6">
      <Tabs
        variant="rail"
        testID="rail-tabs-fixed"
        accessibilityLabel="面板（不可收起）"
        items={panels()}
        value={panel()}
        onChange={(value) => panel.set(value)}
      />
      <View class="w-40 max-w-full">
        <Tabs
          variant="rail"
          testID="rail-tabs-row"
          orientation="horizontal"
          size="sm"
          overflowLabel="更多工具"
          accessibilityLabel="面板（横排）"
          items={panels()}
          value={panel()}
          onChange={(value) => panel.set(value)}
        />
      </View>
    </View>
  )
}
```

### 关闭和排列文档页签

variant="document" 沿用桌面浏览器的标签栏。首项省略 closeLabel 可固定为首页，宽度随内容变化，窄栏只保留图标。当前页始终可见。传入 onReorder 即可拖动可见文档，松手时回传含首页与溢出项的完整顺序。调用方按此更新 items，保留当前选中项。onClose 只报告目标，调用方负责确认未保存的修改和选择下一页。

```tsx
import { Text, View, signal } from 'nsh'
import { Tabs, TEXT_SIZE } from 'nacre-ui'

export function TabsDocuments() {
  const current = signal('first')
  const files = signal([
    { value: 'first', label: '回访记录', suffix: '#104' },
    { value: 'second', label: '客户反馈', suffix: '#105' },
  ])
  const home = () => '概览'
  return (
    <View class="rounded-lg overflow-hidden border border-border bg-background">
      <Tabs<string> variant="document" testID="tabs-files"
        accessibilityLabel="打开的文档"
        items={[
          { value: 'home', label: home(), icon: 'dashboard' },
          ...files().map((item) => ({ ...item, closeLabel: '关闭' + ' ' + item.label })),
        ]}
        value={current()} onChange={(value) => current.set(value)}
        onReorder={(order) => files.update((items) => [...items].sort((a, b) => order.indexOf(a.value) - order.indexOf(b.value)))}
        onClose={(id) => {
          files.update((items) => items.filter((item) => item.value !== id))
          if (current() === id) current.set(files()[0]?.value ?? 'home')
        }}
      />
      <Text class={`p-4 ${TEXT_SIZE.body} text-foreground`}>{files().find((item) => item.value === current())?.label ?? home()}</Text>
    </View>
  )
}
```

### 有事要看的页签

给 badge，这一页有事要看或要处理时才给，处理完就不给。文字页签在名称后面亮一个点，给了 count 就显示数字，0 和负数当没有提示。图标页签总是在图标右上角亮一个点。收进「更多」的，点亮在「更多」上，菜单里那一行的行尾写 badge.label。count 是另一回事：它写这一页有多少，不表示有事。

手机：点和数字跟在名称后面，随页签一起横向滚动。

```tsx
import { View, signal } from 'nsh'
import { Button, Tabs, TOUCH } from 'nacre-ui'
import type { IconTabItem, TabItem } from 'nacre-ui'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: '客户资料' },
  { value: 'assets', label: '资产' },
  { value: 'trading', label: '交易流水' },
  { value: 'access', label: '账户与权限' },
  { value: 'marketing', label: '营销' },
  { value: 'service', label: '服务' },
]

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): IconTabItem<Panel>[] => [
  { value: 'member', label: '客户资料', shortLabel: '资料', icon: 'user' },
  { value: 'copilot', label: '智能回答', shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: '服务小记', shortLabel: '小记', icon: 'pencil' },
  { value: 'quickReply', label: '快捷语', shortLabel: '快捷语', icon: 'zap' },
]

export function TabsBadge() {
  const section = signal<Section>('profile')
  const panel = signal<Panel | null>('member')
  const waiting = signal(true)
  const unread = signal(3)
  // 有事才给 badge：确认过、读完了就不给
  const confirm = () => (waiting() ? { label: '等你确认' } : undefined)
  const messages = () => ({ label: `${unread()} 条未读`, count: unread() })
  return (
    <View class="gap-4">
      <Tabs
        testID="tabs-badge"
        accessibilityLabel="客户资料分区"
        items={sections().map((item) => (item.value === 'assets' ? { ...item, badge: confirm() } : item.value === 'service' ? { ...item, badge: messages() } : item))}
        value={section()}
        onChange={(value) => section.set(value)}
      />
      <If when={!TOUCH}>
        <Tabs
          variant="rail"
          orientation="horizontal"
          testID="tabs-badge-rail"
          accessibilityLabel="面板"
          items={panels().map((item) => (item.value === 'copilot' ? { ...item, badge: confirm() } : item.value === 'note' ? { ...item, badge: messages() } : item))}
          value={panel()}
          onChange={(value) => panel.set(value)}
        />
      </If>
      <View class="flex-row gap-2">
        <Button testID="tabs-badge-confirm" onPress={() => waiting.set(!waiting())}>{waiting() ? '确认' : '再来一件'}</Button>
        <Button testID="tabs-badge-read" onPress={() => unread.set(unread() ? 0 : 3)}>{unread() ? '全部已读' : '来新消息'}</Button>
      </View>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 整组只停一次：进组落在当前项；再按到「更多」，再按离开 |
| ← → | 在可见的项之间移动并直接切过去，到头回绕 |
| Home / End | 到第一项 / 最后一个可见项并切过去 |
| Ctrl+Shift+← / → | 启用 onReorder 后，向左或右移动聚焦的文档一位，包括移到溢出项所在的位置。首页固定。 |
| Space / Return | 在「更多」上：打开菜单，↑↓ 选、回车切过去 |
| ↑ ↓ / ← → | 图标页签沿排列方向切换面板，到头回绕。Home / End 直接选首尾，整组占一个 Tab 停点。 |
| Space / Return | 在可收起的图标页签上按当前项，收起面板；焦点留在栏中。 |

## 无障碍

- 整组是一组页签（nsh/base Tabs，tablist），当前项读作 selected；accessibilityLabel 写这组切的是什么（「客户资料分区」）。
- 「更多」读作按钮，带展开态；菜单里是被收起的项。
- TabPanel 给当前内容页 tabpanel 角色与名称。切走的页及其子控件退出布局和读屏树；需要卸载时由调用方移除对应的 TabPanel。
- 当前项靠颜色与指示条两种指示，字重不变，切换时别的项不挪动。
- 图标页签的读屏名和提示均取 label。标准尺寸显示 shortLabel，紧凑尺寸只显示图标。面板收起时没有选中项。
- badge.label 写明提示的是什么，读屏跟在页签名后面念（「工单，3 条未读」），图标页签的悬停提示里也有。「更多」念出收起来的哪几项有提示。

## 该用 / 不该用

**该用**

- 一个区域只有一排下划线页签，二级视图放进内容区首行（pill 页签、Segmented xs 或下拉）
- 项名两到四个字
- 在滚动区里吸顶时给根节点一个与面同色的底

**不该用**

- 两排下划线页签叠在一起
- 横向滚动放不下的项
- 当值选择用（用 Segmented）

## API

### Tabs

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `'underline' \| 'pill' \| 'rail' \| 'document'` | `'underline'` | 页签外观。underline 是通栏下划线，切一块区域的大分区；pill 是胶囊文字页签（选中淡底 + 正文色 + 500 字重、无分隔线、项高 24）， 切内容区首行的二级视图；rail 显示图标，支持收起当前面板。pill 忽略 size，手机上仍是下划线。 |
| `items` * | `readonly TabItem<T>[] \| readonly IconTabItem<T>[] \| readonly { value: T; label: string; icon?: IconName; suffix?: string; description?: string; closeLabel?: string }[]` | — | 下划线项可带计数、禁用态；rail 项需提供 icon 和 shortLabel。 |
| `value` * | `T \| null` | — | 当前项（受控）；rail 可传 null，表示所有面板均收起。 |
| `onChange` * | `((value: T) => void) \| ((value: T \| null) => void)` | — | 选中另一项时传它的值；可收起的 rail 再按当前项时传 null。 |
| `size` | `'sm' \| 'md' \| 'default'` | `variant="rail" 时 'default'；其他 variant 'sm'` | 桌面 sm 栏高 40、项高 28（默认），md 栏高 44、项高 32。页签文字均为 body，「更多」随尺寸取 small / body。pill 不看它。 rail 另有两档：default（默认）每格 52 × 46、图标 + 短名；sm 28 见方只图标，全称在悬停提示与读屏名里。 |
| `bar` | `'control' \| 'pane'` | `'control'` | underline 的栏高：control 随 size；pane 与 PaneHeader 同高 48，作一栏的栏头，和相邻栏的栏头底边连成一线（项高仍随 size）。pill 不看它。 |
| `accessibilityLabel` | `string` | — | 整组的读屏名（「客户资料分区」） |
| `testID` | `string` | — |  |
| `trailing` | `JSX.Element` | — | 栏尾的操作（这一块的刷新这类），排在「更多」之后、不参与溢出计算 |
| `class` | `string` | — | 根节点的布局逃生口（左右内边距、外边距）；underline 的底部分隔线总是撑满根节点 |
| `collapsible` | `boolean` | — | 再点当前项收起面板（Xcode 检查器、VS Code 活动栏同样）；默认 false：再点不变 |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | 默认 vertical（↑↓ 走）；horizontal 时排成一行、←→ 走。 |
| `compact` | `boolean` | — | 已弃用，改用 `size="sm"`（component-standard §1：尺寸不用布尔值表示）；两者都给时以 size 为准。 |
| `itemTestID` | `(value: T) => string` | — | 每项的 testID，给了就不用默认规则（兼容应用里已有的 testID） |
| `overflowLabel` | `string` | — | 横向 sm 图标栏给出「更多」按钮的名字后占满可用宽度。放不下才显示菜单，保留当前项。 |
| `onItemContextMenu` | `(value: T, event: ContextMenuEvent) => void` | — | 页签的右键菜单。对未选项调用时不切换当前页。 |
| `focusRef` | `(focus: () => void) => void` | — | 拿到一个「把焦点交给当前项（收起时第一项）」的函数（焦点区域的入口、F6 落点） |
| `onClose` | `(value: T) => void` | — | 只报告目标，不选中它。由调用方决定是否关闭和下一项。 |
| `onReorder` | `(values: T[]) => void` | — | 传入后可左右拖动文档。松手时报告含首页和溢出项的完整顺序，不改变选中项。 |

\* 必填

### TabPanel

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `active` * | `boolean` | — | 是否为当前页。切走时隐藏内容，保留输入、分页等局部状态。 |
| `accessibilityLabel` * | `string` | — | 对应页签的名称 |
| `testID` | `string` | — |  |
| `class` | `string` | — |  |
| `children` * | `JSX.Element` | — |  |

\* 必填

## 相关

- 分段 Segmented（segmented）
- 标题栏与底部导航（touch-navigation）
- 侧栏 Sidebar（sidebar）
- 下拉菜单 DropdownMenu（dropdown-menu）
