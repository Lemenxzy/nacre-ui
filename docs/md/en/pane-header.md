# PaneHeader

> The title row at the top of a pane or panel: 48 tall, 13 side insets, a 1pt line below; back on the left, title and secondary detail, actions and close on the right. Panes in the layout use pane (13pt), popovers and drawers use panel (16pt).

Status: experimental, Components: PaneHeader, TitleSelect, PageIntro, PaneStack

## Import

```tsx
import { PaneHeader, TitleSelect, PageIntro, PaneStack } from 'nacre-ui'
```

## Usage

A pane in the layout (the right panel, the call info pane) uses the default pane: a 13pt medium title, the same size as body text. detail holds small elements such as a count; actions holds sm buttons.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Badge, Button, PaneHeader } from 'nacre-ui'

function Frame(props: { width?: number; children?: JSX.Element }) {
  return (
    // 宽度是上限：手机画廊只有 320 宽，按钮不能被挤出屏幕
    <View class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ maxWidth: props.width ?? 380 }}>
      {props.children}
      <Text class="p-(--space-panel) text-body text-muted-foreground">Panel content</Text>
    </View>
  )
}

export function PaneHeaderUsage() {
  const n = signal(0)
  return (
    <Frame>
      <PaneHeader
        testID="demo-pane"
        title="Service notes"
        detail={<Badge count={3} />}
        actions={
          <Button testID="demo-pane-new" size="sm" variant="secondary" icon="plus" onPress={() => n.set(n() + 1)}>
            New
          </Button>
        }
      />
      <If when={n() > 0}>
        <Text testID="demo-pane-count" class="px-(--space-panel) pt-2 text-small text-muted-foreground">Created {n()}</Text>
      </If>
    </Frame>
  )
}
```

## Examples

### Title as a switch (TitleSelect)

When a pane can show a whole different data set (online messages or voicemails, one hotline or another), titleSelect turns the title itself into the switch: "Online messages ⌄" opens a single-choice menu with the current item checked, and the count still follows. It still looks like a title, with a faint fill only on hover, and the text lines up with the header inset. Filters within one data set (pending, done) use Segmented instead; with only one option use a plain title. A table view can put TitleSelect alone at the left of its filter bar. In a popover or drawer header (size="panel") the title is 16pt and the button keeps the width of its longest option, so the chevron and count stay put when a shorter one is chosen.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { IconButton, PaneHeader, formatCount } from 'nacre-ui'

function Frame(props: { width?: number; children?: JSX.Element }) {
  return (
    // 宽度是上限：手机画廊只有 320 宽，按钮不能被挤出屏幕
    <View class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ maxWidth: props.width ?? 380 }}>
      {props.children}
      <Text class="p-(--space-panel) text-body text-muted-foreground">Panel content</Text>
    </View>
  )
}

export function PaneHeaderTitleSelect() {
  const source = signal('online')
  const hotline = signal('hk')
  return (
    <View class="w-full gap-4 items-center">
    <Frame>
      <PaneHeader
        testID="demo-source"
        titleSelect={{
          testID: 'demo-source-title',
          accessibilityLabel: 'Message source',
          value: source(),
          options: [
            { value: 'online', label: 'Online messages' },
            { value: 'call', label: 'Voicemails' },
          ],
          onChange: (value) => source.set(value),
        }}
        detail={formatCount(source() === 'online' ? 1160 : 86)}
        actions={<IconButton icon="refresh" label="Refresh" />}
      />
    </Frame>
    {/* 浮层与抽屉的 panel 档：标题 16 号，按钮按最长的选项留宽，换成短的箭头和计数不挪 */}
    <Frame>
      <PaneHeader
        testID="demo-hotline"
        size="panel"
        titleSelect={{
          testID: 'demo-hotline-title',
          accessibilityLabel: 'Hotline',
          value: hotline(),
          options: [
            { value: 'hk', label: 'Hong Kong' },
            { value: 'sg', label: 'Singapore' },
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

### Popover panel

size="panel": a 16pt medium title, matching the page title in the title bar. close adds the rightmost close button and tightens the right inset to 8; back with variant: "icon" shows only the arrow. Turn divider off when tabs follow directly or the list draws its own top line.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, PaneHeader } from 'nacre-ui'

function Frame(props: { width?: number; children?: JSX.Element }) {
  return (
    // 宽度是上限：手机画廊只有 320 宽，按钮不能被挤出屏幕
    <View class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ maxWidth: props.width ?? 380 }}>
      {props.children}
      <Text class="p-(--space-panel) text-body text-muted-foreground">Panel content</Text>
    </View>
  )
}

export function PaneHeaderPanel() {
  const open = signal(true)
  const view = signal<'recent' | 'history'>('recent')
  return (
    <If
      when={open()}
      else={
        <Button testID="demo-panel-reopen" size="sm" variant="secondary" onPress={() => open.set(true)}>
          Reopen
        </Button>
      }
    >
      <Frame width={360}>
        <PaneHeader
          size="panel"
          testID="demo-panel"
          title="Downloads"
          back={view() === 'history' ? { label: 'Back', variant: 'icon', onPress: () => view.set('recent') } : undefined}
          actions={
            <If when={view() === 'recent'}>
              <Button testID="demo-panel-all" variant="ghost" size="xs" onPress={() => view.set('history')}>
                View all
              </Button>
            </If>
          }
          close={{ label: 'Close', onPress: () => open.set(false) }}
        />
      </Frame>
    </If>
  )
}
```

### Back to the previous level

In a stacked panel, Back shows the previous level’s title. When space runs out the back label truncates first, then detail, so the title and right-hand buttons stay visible; the full text is in the tooltip and screen reader name. DrawerHeader is built on PaneHeader this way.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, PaneHeader, Swap } from 'nacre-ui'

export function PaneHeaderBack() {
  const level = signal(2)
  // 前进 / 返回换层：整层（栏头 + 内容）用 Swap 按方向滑入，进下一级从右、返回从左，不瞬切（component-standard §7）
  let direction: 'forward' | 'back' = 'forward'
  const go = (to: number) => {
    direction = to > level() ? 'forward' : 'back'
    level.set(to)
  }
  return (
    <View class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ maxWidth: 420 }}>
      <Swap value={level()} motion={() => direction}>
        <PaneHeader
          size="panel"
          testID="demo-back"
          title={level() === 2 ? 'Complaint ticket' : 'Call details'}
          detail={level() === 2 ? 'CS-20261126-0042' : undefined}
          back={level() === 2 ? { label: 'Back to Call details', onPress: () => go(1) } : undefined}
          actions={
            <If when={level() === 1}>
              <Button testID="demo-back-open" size="xs" variant="ghost" onPress={() => go(2)}>
                Open ticket
              </Button>
            </If>
          }
        />
        <Text class="p-(--space-panel) text-body text-muted-foreground">
          {level() === 2 ? 'Ticket content' : 'Call content'}
        </Text>
      </Swap>
    </View>
  )
}
```

### Pushing the next level (PaneStack)

Use base for the list and value for the selected detail. The detail slides in from the right over 240ms as the list shifts left by 30%. Back reverses the motion, then unmounts the detail. The list retains its scroll position and stays out of pointer, keyboard and screen reader navigation while covered. Rapid selections show the latest detail. Wait for settled before mounting long content. Use Swap for smaller changes.

```tsx
import { Text, View, signal } from 'nsh'
import { ListRow, PaneHeader, PaneStack, TEXT_SIZE } from 'nacre-ui'

export function PaneStackUsage() {
  const items = ['Maintenance notice', 'Holiday rota']
  const open = signal<string | null>(null)
  return (
    <View class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ maxWidth: 380, height: 220 }}>
      <PaneStack
        testID="demo-stack"
        class="flex-1"
        surfaceClass="bg-background"
        value={open()}
        base={
          <View class="flex-1">
            <PaneHeader size="panel" testID="demo-stack-list" title="Notifications" />
            <View class="p-1">
              {items.map((label, i) => (
                <ListRow testID={`demo-stack-row-${i}`} onPress={() => open.set(label)} content={<Text class={`${TEXT_SIZE.body} text-foreground`}>{label}</Text>} />
              ))}
            </View>
          </View>
        }
      >
        {(label) => (
          <View testID="demo-stack-detail" class="flex-1">
            <PaneHeader size="panel" testID="demo-stack-detail" title={label()} back={{ label: 'Back', variant: 'icon', onPress: () => open.set(null) }} />
            <Text class={`p-(--space-panel) ${TEXT_SIZE.body} text-muted-foreground`}>Detail body</Text>
          </View>
        )}
      </PaneStack>
    </View>
  )
}
```

### Page intro (PageIntro)

For glance-first pages such as a dashboard: the first thing in the content is a 21pt title with a muted detail after it, aside on the right for freshness, and at most one line below (often StatStrip variant="inline"). No header bar, no divider, no card; working pages such as lists and details keep PaneHeader.

```tsx
import { Text, View } from 'nsh'
import { Button, PageIntro, StatStrip, TEXT_SIZE } from 'nacre-ui'

export function PageIntroUsage() {
  return (
    <View class="w-160 max-w-full p-6 rounded-xl bg-background">
      <PageIntro
        testID="intro-usage"
        title="Good afternoon, Lin"
        detail={['Thu, Nov 5', 'VIP', 'HK stocks']}
        aside={
          <View class="flex-row items-center gap-1.5">
            <View class="w-1.5 h-1.5 rounded-full bg-success" />
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Updates every 15s</Text>
          </View>
        }
      >
        <StatStrip
          variant="inline"
          testID="intro-usage-stats"
          items={[
            { label: 'First online', value: '09:02' },
            { label: 'Working', value: '5h 12m' },
            { label: 'On break', value: '22m' },
          ]}
          trailing={<Button size="sm" variant="primary">Reply to the longest wait</Button>}
        />
      </PageIntro>
    </View>
  )
}
```

### Custom title area

Without title, children fill the title area: the search field of the conversation list, the avatar and identity of the conversation header. Height, insets and the divider still come from the header.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { PaneHeader, SearchField } from 'nacre-ui'

function Frame(props: { width?: number; children?: JSX.Element }) {
  return (
    // 宽度是上限：手机画廊只有 320 宽，按钮不能被挤出屏幕
    <View class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ maxWidth: props.width ?? 380 }}>
      {props.children}
      <Text class="p-(--space-panel) text-body text-muted-foreground">Panel content</Text>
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

## Keyboard

| Key | Action |
|---|---|
| Tab | Tab moves through Back, leading controls, the title switch (titleSelect), actions and Close. Plain text titles are skipped. |
| Space / Enter | Space or Enter on the title switch opens its menu; ↑ ↓ move, Enter chooses, Esc closes and returns focus to the title. |
| Esc | If the pane handles Esc, pass it as close.shortcut to show it in the tooltip. The header leaves key bindings to the pane. |

## Accessibility

- The title switch is a pop-up button named "what is chosen: current value" (Message source: Online messages) and reports whether it is expanded; menu items report the selected one.
- Back and Close are buttons with screen reader names; an icon-only Back (variant: "icon") reads its label.
- The title is a screen reader heading, level 2 by default (a pane); use level for another depth: the page title bar is 1, a section 3.

## Do / Don’t

**Do**

- Put a switch between whole data sets in the title (titleSelect) rather than a separate segmented bar above the pane
- Use it at the top of every pane, popover panel and drawer so height, insets and the line stay consistent
- Use pane in the layout, panel in popovers and drawers
- Put Close in close, not in actions
- Give testID as a prefix; parts are -bar (the row), -return, -title, -detail, -close

**Don’t**

- Stack a data source switch and a filter within that data as two segmented controls
- Hand-write an h-12 px-(--space-panel) border-b title row
- Mix 13pt and 16pt titles across panes of the same level
- Put more than one primary button in actions (move the rest into a More menu)
- Use it for section titles inside a card (use SectionHeader)

## API

### PaneHeader

| Prop | Type | Default | Description |
|---|---|---|---|
| `leading` | `JSX.Element` | — | 标题区左侧的独立控件，例如栏的展开或收起按钮。返回上一层使用 back。 |
| `title` | `PartedText` | — | 标题；几段时传数组（「会话详情」「#9002」「昵称」），段间画分隔圆点。不给时由 children 占标题区（会话头的身份、列表栏的搜索框） |
| `size` | `PaneHeaderSize` | — |  |
| `detail` | `PartedText \| number \| JSX.Element` | — | 标题后的次要信息：文字、数字或分段数组 muted、等宽，空间不够先截断它；也可以放计数等小元素（同样可收缩） |
| `copy` | `PaneHeaderCopy` | — | 标题可复制：悬停在标题后露出复制图标，点标题复制 value（如编号），label 说明复制的是什么 |
| `back` | `PaneHeaderBack` | — |  |
| `actions` | `JSX.Element` | — | 右侧动作，按 sm 档放 Button / IconButton；关闭钮用 close，不放这里 |
| `close` | `{ label: string; shortcut?: string; disabled?: boolean; onPress: () => void }` | — | 最右的关闭钮，右内边收到 8。shortcut 在悬停提示里显示，按键由所属面板绑定。 |
| `divider` | `boolean` | — | 底部 1pt 分隔线，默认有；浮层里紧接着页签或内容自带上边线时关掉 |
| `level` | `number` | `2` | 读屏标题层级：页面 1、栏 2、区块 3 |
| `titleSelect` | `TitleSelectProps<string>` | — | 标题即切换：给了就用 TitleSelect 代替 title（「在线留言 ⌄」），换的是整份数据；detail 照常跟在后面。 只有一项可选时别给，用 title |
| `children` | `JSX.Element` | — | 自定义标题区，替换 title 与 detail |
| `testID` | `string` | — | 前缀：生成 `-bar`（整行）、`-return`、`-title`、`-detail`、`-close`；给了 titleSelect 时读屏标题是 `-heading` |

\* required

### TitleSelect

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `T` | — | 当前看的那一份数据 |
| `options` * | `readonly TitleSelectOption<T>[]` | — | 可切换的数据源，至少两项；只有一项时调用方改用纯文字标题。 桌面按最长的一项给标题留宽（换值时箭头和计数不挪），所以名字要短到栏头放得下：留出的宽不会再收缩，太长会把计数和右侧按钮挤出栏外 |
| `onChange` * | `(value: T) => void` | — | 选了另一项才调；选当前项只收起菜单 |
| `accessibilityLabel` * | `string` | — | 选的是什么（「留言来源」「热线」），读屏读作「留言来源：在线留言」 |
| `size` | `'pane' \| 'panel'` | `'pane'` | 标题字号：pane 13（栏头）、panel 16（浮层与抽屉的栏头） |
| `testID` | `string` | — | 触发器；标题文字是 `${testID}-label`，菜单是 `${testID}-menu`，菜单行 `${testID}-menu-item-<n>` |
| `class` | `string` | — | 布局逃生口（外边距、伸缩），不改颜色和字号 |

\* required

### PageIntro

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `string` | — | 页面大标题（「下午好，林嘉怡」） |
| `leading` | `JSX.Element` | — | 标题前的头像（看板问候前的坐席头像，28 = 标题行高），和标题行垂直居中 |
| `detail` | `PartedText` | — | 标题后淡一档的一句（日期、分组）；几段时传数组，段间画分隔圆点。放不下先截断它，标题不截。和标题按基线对齐，所以只收文字 |
| `detailTooltip` | `string` | — | detail 截断后悬停看全文（分组标签很多时） |
| `aside` | `JSX.Element` | — | 标题行右端（数据新鲜度、一个页面级动作）；标题行放不下时整块落到标题下面一行、左对齐，不和标题叠在一起 |
| `children` | `JSX.Element` | — | 标题下面的一行（当天的几个数、一句说明） |
| `testID` | `string` | — |  |

\* required

### PaneStack

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `T \| null \| undefined` | — | 推上来的那一层的值；null / undefined 是只剩底层 |
| `base` * | `JSX.Element` | — | 底层（列表）：一直挂着，推上去时只是藏起来，返回不用重建 |
| `children` * | `(value: Accessor<T>, settled: Accessor<boolean>) => JSX.Element` | — | 上层（详情），按 value 画；返回时退场动画播完才卸载。 settled 在推入播完后变 true：重的内容（长正文、Markdown）等它再挂，滑入那一帧只建骨架 |
| `surfaceClass` | `string` | `'bg-popover'` | 上层的底色，默认 bg-popover（浮层里）；放在内容区时给 bg-background |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* required

## Related

- Drawer (drawer)
- Card (card)
- Popover (popover)
