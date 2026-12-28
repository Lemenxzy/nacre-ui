# Card

> The one way to put content in a rounded box: tile floats on the gray plane, outline sits on a white background, and muted is a light gray inset block. A card you can press is the same component with onPress. The SectionHeader section title works both inside and outside cards.

Status: stable, Components: Card, SectionHeader

## Import

```tsx
import { Card, SectionHeader } from 'nacre-ui'
```

## Usage

Defaults to outline, md: a group on a white background, with SectionHeader for the title and trailing action.

```tsx
import { Text } from 'nsh'
import { Button, Card, SectionHeader, TEXT_SIZE } from 'nacre-ui'

export function CardUsage() {
  return (
    <Card testID="card-outline-md">
      <SectionHeader title="Service Notes" action={<Button size="sm" variant="outline">New</Button>} />
      <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>Customer asked about their HK stock account opening; reminded them to add proof of address. Follow-up call set for tomorrow.</Text>
    </Card>
  )
}
```

## Examples

### Compact status cards

The xs outline has smaller corners and 8 × 4 padding. Use a tinted fill, a secondary surface with a status border, or inverse with primary foreground content.

Phone: On phones xs keeps 8 × 4 padding, and outline cards use the same 24 radius as grouped cards (iOS 26).

```tsx
import { Text, View } from 'nsh'
import { Card, TEXT_SIZE } from 'nacre-ui'

export function CardSurfaces() {
  return (
    <View class="flex-row flex-wrap gap-2">
      <Card size="xs" testID="card-xs"><Text class={`${TEXT_SIZE.small} text-foreground`}>Idle</Text></Card>
      <Card size="xs" tone="success" testID="card-success"><Text class={`${TEXT_SIZE.small} text-success-text`}>Ringing</Text></Card>
      <Card size="xs" tone="success" surface="secondary"><Text class={`${TEXT_SIZE.small} text-foreground`}>Connected</Text></Card>
      <Card size="xs" surface="inverse" testID="card-inverse"><Text class={`${TEXT_SIZE.small} text-primary-foreground`}>Emphasized surface</Text></Card>
    </View>
  )
}
```

### Tile card

Small cards on dashboards and settings pages: placed on bg-plane, with no border and a shadow; it only works on the gray background.

Phone: On phones the page itself is the plane, so tiles sit directly on it with the same 16 side margin as other content.

```tsx
import { Text, View } from 'nsh'
import { Button, Card, SectionHeader, TEXT_SIZE, TOUCH, SeparatedText } from 'nacre-ui'

export function CardTile() {
  return (
    <View class="flex-row flex-wrap" classList={{ 'gap-3 px-4': TOUCH, 'gap-[21px] p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <View class="grow basis-[240px]">
        <Card variant="tile" testID="card-tile-md">
          <SectionHeader title="Notifications" hint="How you’re alerted to new messages" action={<Button size="sm" variant="ghost">Edit</Button>} />
          <SeparatedText parts={['Sound', 'Dock badge', 'System notifications']} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-[240px]">
        <Card variant="tile" size="sm" testID="card-tile-sm">
          <SectionHeader title="Queued" extra={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>3</Text>} />
          <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>Longest wait 2 min 14 s</Text>
        </Card>
      </View>
    </View>
  )
}
```

### Sizes and muted

md has 21 padding, sm has 13 (right panel, narrow columns); muted is an explanatory block on a light gray fill, with no border or shadow.

Phone: On phones md has 16 padding and sm 12; muted is a light gray note block with no border or shadow.

```tsx
import { Text, View } from 'nsh'
import { Card, SectionHeader, TEXT_SIZE, TOUCH, SeparatedText } from 'nacre-ui'

export function CardSizes() {
  return (
    <View class="flex-row flex-wrap gap-[21px]">
      <View class="grow basis-[240px]">
        <Card>
          <SectionHeader title="Customer info" hint={TOUCH ? 'md: 16 padding' : 'md: 21 padding'} />
          <SeparatedText parts={['Lin Jiayi', 'HK stock account', 'Opened']} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-[240px]">
        <Card size="sm" testID="card-outline-sm">
          <SectionHeader title="Recent tickets" hint={TOUCH ? 'sm: 12 padding' : 'sm: right panel, record details'} />
          <SeparatedText parts={['T023', 'Withdrawal not received', 'In progress']} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-[240px]">
        <Card variant="muted" size="sm" testID="card-muted">
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>No customer visits in the last 30 days.</Text>
        </Card>
      </View>
    </View>
  )
}
```

### Flush

Use flush when the content brings its own row padding (disclosure rows, list rows), keeping only the frame; with corner actions, set actionsInset to the same number as the content’s padding; classList carries a business highlight, viewRef gets the node for reveal, and onLayout lays content out by card width.

```tsx
import { Text, View, signal } from 'nsh'
import { Card, DisclosureRow, Icon, TEXT_SIZE, SeparatedText } from 'nacre-ui'

export function CardFlush() {
  const open = signal(false)
  return (
    <Card size="sm" flush testID="card-flush" classList={{ 'bg-selected-tint': open() }}>
      <DisclosureRow testID="card-flush-row" expanded={open()} onPress={() => open.set(!open())}>
        <View class="flex-row items-center gap-1.5">
          <Icon name={open() ? 'chevron-down' : 'chevron-right'} size={12} color="muted-foreground" />
          <SeparatedText parts={['11-17 12:02', 'Inbound', 'Answered']} class={`flex-1 ${TEXT_SIZE.small} text-foreground`} />
        </View>
      </DisclosureRow>
      <If when={open()}>
        {/* 展开的内容与标题文字左对齐（行内边距 10 + 箭头 12 + 间距 6 = 28），与标题行隔 4，底边距同行的上内边距 10：上下对称 */}
        <Text class={`pl-7 pr-2.5 pt-1 pb-2.5 ${TEXT_SIZE.small} text-muted-foreground`}>Call 3 min 12 s; asked when a withdrawal arrives.</Text>
      </If>
    </Card>
  )
}
```

### Section title

SectionHeader’s hint, extra (a count), icon and action; settings sections outside cards use it too, so font size and weight aren’t written ad hoc. Sections inside a card (recording, transcript, history) use size="caption".

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Card, Icon, SectionHeader, Switch, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function CardSectionHeader() {
  const sound = signal(true)
  // 挂载后换尺寸（同一实例）：说明行跟着留下、读屏层级跟着变
  const small = signal(false)
  return (
    <View class="gap-4">
      <SectionHeader title="Personal settings" hint={TOUCH ? 'Section title outside a card: 16 semibold title + 14 hint' : 'Section title outside a card: 13 semibold title + 12 hint'} />
      <Card size="sm">
        <SectionHeader icon={<Icon name="bell" size={14} color="muted-foreground" />} title="New message sound" action={<Switch accessibilityLabel="New message sound" checked={sound()} onChange={(v) => sound.set(v)} />} />
        <SectionHeader title="Quick Reply" extra={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>12</Text>} action={<Button size="sm" variant="ghost">Manage</Button>} />
      </Card>
      <Card size="sm">
        <View class="gap-1.5">
          <SectionHeader size="caption" testID="section-caption" title="Recording" />
          <Text class={`${TEXT_SIZE.small} text-foreground`}>{TOUCH ? 'Sections inside a card use caption: 12 medium muted, the same type as right panel group headers' : 'Sections inside a card use caption: 11 medium muted, the same type as right panel group headers'}</Text>
        </View>
        <View class="gap-1.5">
          <SectionHeader size="caption" icon={<Icon name="sparkles" size={13} color="muted-foreground" />} title="Customer profile" />
          <Text class={`${TEXT_SIZE.small} text-foreground`}>{TOUCH ? 'Icons are passed as 13 and shown at 15 on phones, muted' : 'Icons are 13, muted'}</Text>
        </View>
        <View class="gap-1.5 items-start">
          <SectionHeader size={small() ? 'caption' : undefined} testID="section-switch" title="Shift reminders" hint="Alerts you 10 minutes before a shift change" />
          <Button testID="section-switch-size" size="sm" variant="secondary" onPress={() => small.update((v) => !v)}>Toggle size</Button>
        </View>
      </Card>
    </View>
  )
}
```

### Pressable card

With onPress the whole card is one button: it tints on hover and press, takes a Tab stop, and runs on Return and Space. Put a More button or a switch in actions: pressing it does not press the card, and screen readers list it on its own. Put the first line in header so it leaves room for them. Buttons and switches can also sit in the content: pressing them, even while they are disabled or loading, never opens the card. onContextMenu opens the same menu. Give cards in a grid the same height, with contentClass="justify-between" to hold the last line at the bottom. The “New” card is variant="dashed".

Phone: With onPress the whole card is one button that runs on tap. Put a More button or a switch in actions: pressing it does not press the card. Put the first line in header so it leaves room for them. Pressing a disabled or loading button in the content does not open the card either. The “New” card is variant="dashed".

```tsx
import { Text, View, signal } from 'nsh'
import { Card, DropdownMenu, Icon, IconButton, Switch, TEXT_SIZE, TOUCH, joinText, openContextMenu } from 'nacre-ui'
import type { MenuEntry } from 'nacre-ui'

export function CardPressable() {
  const last = signal('')
  const summary = signal(true)
  const space = 'After-sales'
  const articles = '12 articles'
  const ability = 'Auto summary'
  const create = 'New knowledge base'
  // 右上角的「更多」和右键是同一份菜单
  const entries = (): MenuEntry[] => [
    { label: 'Rename…', icon: 'pencil', onSelect: () => last.set('Rename') },
    { label: 'Copy link', icon: 'copy', onSelect: () => last.set('Copy link') },
  ]
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <View class="flex-row flex-wrap gap-3">
        <View class="grow basis-[200px]">
          <Card
            testID="card-press"
            variant="tile"
            size="sm"
            height={104}
            contentClass="justify-between"
            accessibilityLabel={joinText([space, articles])}
            onPress={() => last.set(space)}
            onContextMenu={TOUCH ? undefined : (e) => void openContextMenu(entries(), e.pagePosition)}
            header={<Text class={`truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{space}</Text>}
            actions={<DropdownMenu align="end" items={entries} trigger={(open) => <IconButton testID="card-press-more" icon="more" size="sm" label="More" pressed={open()} />} />}
          >
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{articles}</Text>
          </Card>
        </View>
        <View class="grow basis-[200px]">
          <Card
            testID="card-press-switch"
            variant="tile"
            size="sm"
            height={104}
            contentClass="justify-between"
            accessibilityLabel={joinText([ability, summary() ? 'On' : 'Off'])}
            onPress={() => last.set(ability)}
            header={<Text class={`truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{ability}</Text>}
            actions={<Switch accessibilityLabel={ability} checked={summary()} onChange={(value) => summary.set(value)} />}
          >
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Written after each call</Text>
          </Card>
        </View>
        <View class="grow basis-[200px]">
          <Card testID="card-create" variant="dashed" height={104} gap={6} contentClass="flex-row" accessibilityLabel={create} onPress={() => last.set(create)}>
            <Icon name="plus" size={16} color="muted-foreground" />
            <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{create}</Text>
          </Card>
        </View>
      </View>
      <Text testID="card-press-last" class={`${TEXT_SIZE.small} text-muted-foreground`}>{last() ? joinText(['Last pressed', last()]) : 'Press a card'}</Text>
    </View>
  )
}
```

### Selected, double-click and popover

selected marks the card that is open now. With onDoublePress a single click only moves focus, and a double click or Return opens it; use it where a stray click is costly. To open a popover from a card, put the card in Popover’s trigger, pass press to onPress and open() to expanded. borderTone only recolors the border to mark a card that needs work; write the reason inside the card.

Phone: selected marks the card that is open now. Phones have no double click, so a card with onDoublePress opens on one tap. To open a popover from a card, put the card in Popover’s trigger, pass press to onPress and open() to expanded. borderTone only recolors the border to mark a card that needs work; write the reason inside the card.

```tsx
import { Text, View, signal } from 'nsh'
import { Card, Popover, TEXT_SIZE, TOUCH, joinText } from 'nacre-ui'

export function CardPressStates() {
  const metric = signal('rate')
  const editing = signal(false)
  const open = signal(false)
  const agent = 'Lin Jiayi'
  const serving = 'Serving'
  const shift = 'Weekday shift'
  const chat = 'Chat 1024'
  const risk = 'Severe: promised returns'
  const rate = 'Answer rate'
  const rateNote = 'Answered over inbound'
  const title = (text: string) => <Text class={`truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{text}</Text>
  const note = (text: string) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{text}</Text>
  return (
    <View class="flex-row flex-wrap gap-3" classList={{ 'px-4': TOUCH, 'p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <View class="grow basis-[200px]">
        <Card testID="card-selected" variant="tile" size="sm" selected={metric() === 'rate'} accessibilityLabel={joinText([rate, rateNote])} onPress={() => metric.set(metric() === 'rate' ? '' : 'rate')}>
          {title(rate)}
          {note(rateNote)}
        </Card>
      </View>
      <View class="grow basis-[200px]">
        <Card testID="card-double" variant="tile" size="sm" accessibilityLabel={shift} onDoublePress={() => editing.set(!editing())}>
          {title(shift)}
          {note(editing() ? 'Editing' : TOUCH ? 'Tap to edit' : 'Double-click to edit')}
        </Card>
      </View>
      <View class="grow basis-[200px]">
        <Popover
          testID="card-popover"
          accessibilityLabel="Today"
          open={open()}
          onOpenChange={(value) => open.set(value)}
          trigger={({ open: shown, ref, press }) => (
            <Card testID="card-trigger" variant="tile" size="sm" accessibilityLabel={joinText([agent, serving])} onPress={press} expanded={shown()} viewRef={ref}>
              {title(agent)}
              {note(serving)}
            </Card>
          )}
        >
          <Text class={`${TEXT_SIZE.body} text-popover-foreground`}>32 chats today, 96.2% satisfied</Text>
        </Popover>
      </View>
      <View class="grow basis-[200px]">
        <Card testID="card-border" variant="tile" size="sm" borderTone="destructive" accessibilityLabel={joinText([chat, risk])} onPress={() => metric.set('chat')} selected={metric() === 'chat'}>
          {title(chat)}
          {note(risk)}
        </Card>
      </View>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Stop on a pressable card, then on the actions in its corner |
| Space / Return | Open the card (also with onDoublePress) |
| Shift+F10 | Open the card’s context menu (with onContextMenu). On the web, Windows, Linux and Android; macOS has no such key |

## Accessibility

- A card without onPress is a static container. Give it an accessibilityLabel when the group needs a name. Buttons and rows inside it own their interactions.
- A pressable card needs an accessibilityLabel that joins the name, status and key number in one phrase: screen readers treat it as one button and read only that. Use role="link" when it opens an external page.
- A card with onContextMenu but no onPress takes no Tab stop: offer the menu’s actions in actions too (a More button), so keyboard and screen reader users can reach them.
- disabled only dims the content and stops the press; actions and the context menu keep working. Pass disabled to the corner control as well when it should stop too.
- SectionHeader’s title is a screen reader heading, level 3 by default (4 for caption); pass level for a pane (2) or page (1) title.

## Do / Don’t

**Do**

- Use flush for cards holding disclosure or list rows instead of hand-writing rounded-* border
- Put tile cards on the plane
- Put outline / muted on a white background
- Use size="sm" in narrow columns and the right panel
- Use SectionHeader for every section title (the same one inside and outside cards)
- Use SectionHeader size="caption" for sections inside a card instead of hand-writing caption text
- Give the card onPress when all of it is pressable, and put corner actions in actions
- Give pressable cards in a grid the same height

**Don’t**

- Wrap a card in a View with its own onPress, hover fill and focus ring
- Put a row of buttons inside a pressable card (keep one or two in the corner and the rest under More)
- Write your own View disabled as a button inside a pressable card: pressing it opens the card once it is disabled, so use the library’s button
- Hand-write rounded-* bg-card border p-*
- Put a tile directly on a white background (the shadow doesn’t work)
- Nest cards in cards

## API

### Card

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `CardVariant` | `'outline'` | tile 用于 `plane` 上的看板小卡。触控默认圆角 18，带投影，桌面圆角 14，带细描边。 outline 用于同层分组，默认带描边，常规圆角在桌面为 14、触控为 24。 muted 用于说明和空数据框，默认圆角在桌面为 10、触控为 18。 dashed 是「新建」那张卡：虚线框、没有底色，内容居中，圆角和 tile 一样，和其他卡排在一起。 |
| `size` | `CardSize` | `'md'` | md / sm 内边距在桌面为 21 / 13，手机默认 16 / 12。手机 md 可用 m-card-inset 调整。xs 用于密集工具卡，内边距 8 × 4，outline 圆角收小。 |
| `tone` | `'neutral' \| 'success'` | `'neutral'` | outline 的描边与底色；success 标出需要关注的状态 |
| `surface` | `'default' \| 'secondary' \| 'inverse'` | `'default'` | outline 默认随语气染底，secondary 用中性底强调描边，inverse 用主色实底 |
| `accessibilityLabel` | `string` | — | 给有名称的分组（例如热线）标注读屏名，子控件保留各自的角色。可按的卡片一定要给：名称、状态和关键数字连成一句 |
| `gap` | `number` | — | 子元素之间的间距，md 默认桌面 13、触控 12，sm 8、xs 2，flush 时 0 |
| `flush` | `boolean` | — | 不加内边距：内容自带行内边距时用（折叠行 DisclosureRow、列表行、通栏分隔的行），只要外框、底色与圆角。 行要裁进圆角时再加 `class="overflow-hidden"` |
| `class` | `string` | — | 外框的类。可按的卡片里只写大小和位置（`flex-1`、`w-80`），内容怎么排写 contentClass |
| `contentClass` | `string` | — | 内容怎么排，例如 `justify-between`、`flex-row items-center`。不可按的卡片写在 class 里也一样 |
| `height` | `number` | — | 固定高：同一排、同一片的卡片一样高。不给就随内容 |
| `borderTone` | `'success' \| 'warning' \| 'destructive'` | — | 只换描边的颜色，标出要处理的那张（严重、提醒）；选中时照样画，加上、去掉时内容不挪位置。只靠颜色看不出来，卡片里还要有文字或图标 |
| `classList` | `Record<string, boolean \| null \| undefined>` | — | 随状态切换的类，例如业务高亮 `{ 'bg-selected-tint': lit() }` |
| `onPress` | `() => void` | — | 整张可按：悬停、按下有底色，Tab 能停，回车和空格执行。内容里放库的控件各管各的，按它们不会触发这里，置灰、加载中也一样； 自己写的 `View disabled` 不在此列（按下会落到卡片上），改用库的控件或放进 actions。 点卡片弹气泡：放进 `Popover` 的 trigger，把它给的 `press` 传进来 |
| `onDoublePress` | `() => void` | — | 双击才打开的卡片（单击只把焦点移过来），键盘回车照样执行；手机没有双击，点一下就执行。和 onPress 一起给时，单击走 onPress |
| `role` | `'button' \| 'link'` | `'button'` | 可按时的角色：button（默认）/ link（打开外部页面） |
| `selected` | `boolean` | — | 持久选中（当前打开的那张）：中性选中底，读屏念「已选中」 |
| `expanded` | `boolean` | — | 卡片弹出的内容开着（`Popover` 的 `open()`）：底色停在按下那一档，读屏念「已展开」 |
| `disabled` | `boolean` | — | 不能按：内容变淡，不响应按下和 Tab。actions 和右键照常，要一起停用就给 actions 里的控件也传 disabled |
| `onContextMenu` | `(e: ContextMenuEvent) => void` | — | 右键：在 `e.pagePosition` 弹菜单，落在 actions 上、卡片不能按时也一样。网页、Windows、Linux、Android 上焦点在卡片时按 Shift+F10 也会来， macOS 没有这个键；只给它、没给 onPress 的卡片 Tab 停不上去。所以菜单里的操作在 actions 里也要有入口（「更多」） |
| `actions` | `JSX.Element` | — | 右上角的独立操作（「更多」、开关）：和内容的第一行对齐，按它不触发整张卡，读屏和 Tab 里是单独一项。 第一行会被它压住，把第一行写进 header，右边会自动让出位置 |
| `actionsInset` | `number` | — | actions 离上边和右边多远。不给时等于卡片的内边距，flush 是 8；flush 时内容自己排内边距，这里给同一个数，操作才和内容对齐 |
| `header` | `JSX.Element` | — | 内容的第一行（名称、状态），右边让出 actions 的宽；没有 actions 时和写在 children 最前面一样 |
| `tooltip` | `string` | — | 悬停提示：卡片点了会发生什么，或者点不了的原因 |
| `onFocus` | `() => void` | — | 主按压区拿到 / 失去焦点 |
| `onBlur` | `() => void` | — |  |
| `onFocusIn` | `() => void` | — | 焦点进到卡片里 / 离开卡片：主按压区、内容里的控件、角上的操作都算，在它们之间移动不重复触发 |
| `onFocusOut` | `() => void` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — | 拿外框节点：滚动到可见（reveal）、量位置。可按的卡片给的是主按压区，可以让它获得焦点 |
| `onLayout` | `(event: { bounds: Bounds }) => void` | — | 外框尺寸变化：按卡宽决定内容排法（图表刻度、放不下时换下拉） |
| `testID` | `string` | — | 可按的卡片给主按压区（按下、读屏、焦点都在它上面），外框是 `${testID}-frame` |
| `children` | `JSX.Element` | — |  |

\* required

### SectionHeader

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `string` | — |  |
| `hint` | `string` | — | 标题下一行说明，12 muted |
| `icon` | `JSX.Element` | — | 标题前的图标 |
| `extra` | `JSX.Element` | — | 标题后面紧跟的小字或徽标（条数） |
| `action` | `JSX.Element` | — | 右侧操作（按钮、开关、状态），与标题行底对齐 |
| `level` | `number` | `3（caption 为 4）` | 读屏标题层级：页面 1、栏 2、区块 3、卡内小节 4 |
| `size` | `'default' \| 'caption'` | — | 尺寸：`default` 13 semibold 前景色，区块标题；`caption` 11 中粗说明色，卡片里的小节标题（录音、转写、处理记录）， 和右栏分组头（Disclosure group）同一种字，图标给 13 说明色；hint 写在标题下一行（同字阶说明色）。挂上后改 size 也会换外观与读屏层级 |
| `testID` | `string` | — |  |

\* required

## Related

- 表面与层级 (surface)
- StatCard (stat-card)
- List (list)
- Popover (popover)
- Divider (divider)
