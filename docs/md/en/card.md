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

xs has 12 × 8 padding for small cards with a line or two of text, and the same 14 radius as every other card. Use a tinted fill, a secondary surface with a status border, or inverse with primary foreground content.

Phone: On phones xs has 8 × 4 padding and a 10 radius; other outline cards use the same 24 radius as grouped cards (iOS 26).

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
    <View class="flex-row flex-wrap" classList={{ 'gap-3 px-4': TOUCH, 'gap-(--space-section) p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <View class="grow basis-60">
        <Card variant="tile" testID="card-tile-md">
          <SectionHeader title="Notifications" hint="How you’re alerted to new messages" action={<Button size="sm" variant="secondary">Edit</Button>} />
          <SeparatedText parts={['Sound', 'Dock badge', 'System notifications']} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-60">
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

md has 21 padding, sm has 16 (right panel, narrow columns); muted is an explanatory block on a light gray fill, with no border or shadow.

Phone: On phones md has 16 padding and sm 12; muted is a light gray note block with no border or shadow.

```tsx
import { Text, View } from 'nsh'
import { Card, SectionHeader, TEXT_SIZE, TOUCH, SeparatedText } from 'nacre-ui'

export function CardSizes() {
  return (
    <View class="flex-row flex-wrap gap-(--space-section)">
      <View class="grow basis-60">
        <Card>
          <SectionHeader title="Customer info" hint={TOUCH ? 'md: 16 padding' : 'md: 21 padding'} />
          <SeparatedText parts={['Lin Jiayi', 'HK stock account', 'Opened']} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-60">
        <Card size="sm" testID="card-outline-sm">
          <SectionHeader title="Recent tickets" hint={TOUCH ? 'sm: 12 padding' : 'sm: right panel, record details'} />
          <SeparatedText parts={['T023', 'Withdrawal not received', 'In progress']} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-60">
        <Card variant="muted" size="sm" testID="card-muted">
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>No customer visits in the last 30 days.</Text>
        </Card>
      </View>
    </View>
  )
}
```

### Flush

Use flush when the content brings its own row padding (disclosure rows, list rows), keeping only the frame; with corner actions, set actionsInset to the same number as the content’s padding. Mark the current item (the one playing, the one you jumped to) with selected, which lays a faint fill over the whole card. When the row inside cannot be used, disable the row. viewRef gets the node for reveal, and onLayout lays content out by card width.

```tsx
import { Text, View, signal } from 'nsh'
import { Card, Chevron, DisclosureRow, TEXT_SIZE, SeparatedText } from 'nacre-ui'

function CallCard(props: { testID?: string; time: string; initial?: boolean; playing?: boolean; expired?: boolean }) {
  const open = signal(props.initial === true)
  return (
    <Card size="sm" flush testID={props.testID} selected={props.playing}>
      {/* 行贴着卡边，圆角跟卡的内圆角：14 减去 1 的边 */}
      <DisclosureRow testID={props.testID ? `${props.testID}-row` : undefined} class="rounded-[13px]" expanded={open()} disabled={props.expired} onPress={() => open.set(!open())}>
        <View class="flex-row items-center gap-1.5">
          <Chevron expanded={open()} />
          <SeparatedText parts={[props.time, 'Inbound', props.expired ? 'Recording expired' : props.playing ? 'Playing' : 'Answered']} class={`flex-1 ${TEXT_SIZE.small} text-foreground`} />
        </View>
      </DisclosureRow>
      <If when={open()}>
        {/* 展开的内容与标题文字左对齐（行内边距 10 + 箭头 12 + 间距 6 = 28），与标题行隔 4，底边距同行的上内边距 8：上下对称 */}
        <Text class={`pl-7 pr-2.5 pt-1 pb-2 ${TEXT_SIZE.small} text-muted-foreground`}>Call 3 min 12 s; asked when a withdrawal arrives.</Text>
      </If>
    </Card>
  )
}

export function CardFlush() {
  return <CallCard testID="card-flush" time="11-17 12:02" />
}
```

### Section title

SectionHeader’s hint, extra (a count), icon and action; settings sections outside cards use it too, so font size and weight aren’t written ad hoc. Sections inside a card (recording, transcript, history) use variant="caption". With a hint, the action still lines up with the title.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Card, Icon, SectionHeader, Switch, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function CardSectionHeader() {
  const sound = signal(true)
  // 挂载后换 variant（同一实例）：说明行跟着留下、读屏层级跟着变
  const small = signal(false)
  return (
    <View class="gap-4">
      <SectionHeader title="Personal settings" hint={TOUCH ? 'Section title outside a card: 16 semibold title + 14 hint' : 'Section title outside a card: 13 semibold title + 12 hint'} />
      <Card size="sm">
        <SectionHeader icon={<Icon name="bell" size={14} color="muted-foreground" />} title="New message sound" action={<Switch accessibilityLabel="New message sound" checked={sound()} onChange={(v) => sound.set(v)} />} />
        <SectionHeader title="Quick Reply" extra={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>12</Text>} action={<Button size="sm" variant="secondary">Manage</Button>} />
      </Card>
      {/* 小节之间 16，标题离自己的内容 6：一眼看得出谁跟谁 */}
      <Card size="sm" gap={16}>
        <View class="gap-1.5">
          <SectionHeader variant="caption" testID="section-caption" title="Recording" />
          <Text class={`${TEXT_SIZE.small} text-foreground`}>Sections inside a card use caption: 12 medium muted, the same type as right panel group headers</Text>
        </View>
        <View class="gap-1.5">
          <SectionHeader variant="caption" icon={<Icon name="sparkles" size={12} color="muted-foreground" />} title="Customer profile" />
          <Text class={`${TEXT_SIZE.small} text-foreground`}>{TOUCH ? 'Icons are passed as 12 and shown at 14 on phones, muted' : 'Icons are 12, muted'}</Text>
        </View>
        <View class="gap-1.5 items-start">
          <SectionHeader variant={small() ? 'caption' : 'default'} testID="section-switch" title="Shift reminders" hint="Alerts you 10 minutes before a shift change" />
          <Button testID="section-switch-size" size="sm" variant="secondary" onPress={() => small.update((v) => !v)}>Toggle variant</Button>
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
- disabled only dims the content and stops the press, so write the reason in the card; actions and the context menu keep working. Pass disabled to the corner control as well when it should stop too.
- SectionHeader’s title is a screen reader heading, level 3 by default (4 for caption); pass level for a pane (2) or page (1) title.

## Do / Don’t

**Do**

- Use flush for cards holding disclosure or list rows instead of hand-writing rounded-* border
- Put tile cards on the plane
- Put outline / muted on a white background
- Use size="sm" in narrow columns and the right panel
- Use SectionHeader for every section title (the same one inside and outside cards)
- Use SectionHeader variant="caption" for sections inside a card instead of hand-writing caption text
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
| `variant` | `CardVariant` | `'outline'` | `tile`: a small dashboard card on `plane`, with a fine border on desktop and a shadow on phones. `outline`: a same-level group on a white surface, with a border. `muted`: a box for explanations and empty data, light gray fill with no border. `dashed`: the “New” card in a grid, a dashed border with no fill and centered content. Corner radius is 14 for all on desktop; on phones tile, muted and dashed use 18 and outline uses 24. |
| `size` | `CardSize` | `'md'` | Padding. Desktop: `md` 21, `sm` 16, `xs` 12 × 8. Phones: 16, 12 and 8 × 4; phone md can be adjusted with m-card-inset. Use `xs` for compact status cards with a line or two of text. |
| `tone` | `'neutral' \| 'success'` | `'neutral'` | Border and fill color of outline cards. success marks a state that needs attention. |
| `surface` | `'default' \| 'secondary' \| 'inverse'` | `'default'` | outline tints the fill to match the tone by default, secondary uses a neutral fill to emphasize the border, and inverse uses a solid primary fill. |
| `selected` | `boolean` | `false` | The current item (the card that is open, the recording being played, the record just jumped to): adds a light fill over the whole card and leaves the border and content unchanged. Screen readers say “selected” on a pressable card. |
| `accessibilityLabel` | `string` | — | Accessible name for a named group (such as a hotline). Child controls keep their own roles. A pressable card always needs one: join the name, status and key number in one phrase. |
| `gap` | `number` | — | Space between children. md defaults to 13 on desktop and 12 on touch, sm to 8, xs to 2, and 0 when flush. |
| `flush` | `boolean` | `false` | No padding, for content that brings its own row padding (DisclosureRow, list rows, rows with full-width dividers): only the frame, fill and corner radius remain. Add `class="overflow-hidden"` when rows must be clipped to the corners. |
| `class` | `string` | — | Layout classes for the frame (width, margin, flex). They don’t change colors. On a pressable card, use contentClass to arrange the content. |
| `contentClass` | `string` | — | How the content is arranged, such as `justify-between` or `flex-row items-center`. On a card that cannot be pressed, writing it in class does the same. |
| `height` | `number` | — | Fixed height, so cards in a row or a grid are equally tall. Without it, the card is as tall as its content. |
| `borderTone` | `'success' \| 'warning' \| 'destructive'` | — | Recolors only the border to mark a card that needs work (severe, warning). It stays when the card is hovered or selected, and adding or removing it does not move the content. Color alone is not enough: also put text or an icon in the card. |
| `classList` | `Record<string, boolean \| null \| undefined>` | — | Layout classes that toggle with state. Use `selected` to mark the current item instead of changing the background here. |
| `onPress` | `() => void` | — | Makes the whole card pressable: hover and press fills, a Tab stop, and Return and Space. Library controls in the content keep their own press and never trigger it, even while disabled or loading. Your own `View disabled` is not covered (the press falls through to the card): use a library control or put it in actions. To open a popover from the card, put the card in the trigger of `Popover` and pass the `press` it gives you. |
| `onDoublePress` | `() => void` | — | A card that opens on a double click; a single click only moves focus to it, and Return still opens it. Phones have no double click, so one tap opens it. When given together with onPress, a single click runs onPress. |
| `role` | `'button' \| 'link'` | `'button'` | Role of a pressable card: button (default) or link (opens an external page). |
| `expanded` | `boolean` | `false` | The content the card pops up is open (`open()` of `Popover`): the fill stays at the pressed level and screen readers say “expanded”. |
| `disabled` | `boolean` | `false` | Can’t be pressed: the content fades to 40% and does not respond to press or Tab. Write the reason in the card. actions and the context menu keep working; to stop them too, pass disabled to the controls in actions. |
| `onContextMenu` | `(e: ContextMenuEvent) => void` | — | Right click: open a menu at `e.pagePosition`. It also fires on actions and while the card is disabled. On the web, Windows, Linux and Android, Shift+F10 fires it too while the card has focus; macOS has no such key. A card with only this and no onPress takes no Tab stop, so offer the menu’s actions in actions as well (More). |
| `actions` | `JSX.Element` | — | Separate actions in the top-right corner (More, a switch), lined up with the first line. Pressing them does not trigger the card, and each is its own item for screen readers and Tab. They sit over the first line, so put that line in header, which leaves room for them. |
| `actionsInset` | `number` | — | Distance from the top and right edges to actions. Defaults to the padding of the card, 8 when flush. On a flush card the content sets its own padding: pass the same number here so the actions line up with it. |
| `header` | `JSX.Element` | — | First line of the content (name, status), with room on the right for actions. Without actions it is the same as putting it first in children. |
| `tooltip` | `string` | — | Hover tooltip: what pressing does, or why it can’t be pressed. Phones have no hover, so also write the reason in the card. |
| `onFocus` | `() => void` | — | Called when the main press area gets focus. |
| `onBlur` | `() => void` | — | Called when the main press area loses focus. |
| `onFocusIn` | `() => void` | — | Called when focus enters the card: the main press area, controls in the content and actions all count, and moving between them does not call it again. |
| `onFocusOut` | `() => void` | — | Called when focus leaves the whole card. |
| `viewRef` | `(node: ViewRef) => void` | — | Receives the node of the frame, to scroll it into view (reveal) or measure its position. On a pressable card it is the main press area, which can take focus. |
| `onLayout` | `(event: { bounds: Bounds }) => void` | — | Called when the frame size changes, so you can lay out content by card width (chart ticks, switching to a dropdown when items don’t fit). |
| `testID` | `string` | — | Test identifier for the root. On a pressable card it is the main press area (which takes presses, screen reader and focus), and the frame is `${testID}-frame`. |
| `children` | `JSX.Element` | — | Content of the card, stacked vertically. |

\* required

### SectionHeader

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `string` | — | Title, one line, truncated when it does not fit, with the full text on hover. |
| `hint` | `string` | — | A line of explanation under the title, 12 muted. |
| `icon` | `JSX.Element` | — | Icon before the title, in muted-foreground. Use 14 for `default` and 12 for `caption`. |
| `extra` | `JSX.Element` | — | Small text or a badge right after the title (a count). |
| `action` | `JSX.Element` | — | Action on the right (button, switch, status), center-aligned with the title line. |
| `level` | `number` | `3（caption 为 4）` | Screen reader heading level: page 1, column 2, section 3, subsection in a card 4. |
| `variant` | `'default' \| 'caption'` | `'default'` | `default`: section title, 13 semibold in the foreground color. `caption`: heading of a subsection in a card (recording, transcript, handling history), 12 medium in the description color, the same type as the right column group header (Disclosure group), with the description on the line below the title. Changing it after mounting changes both the look and the screen reader heading level. |
| `size` | `'default' \| 'caption'` | — | Deprecated. Use `variant`. |
| `class` | `string` | — | Layout classes for the root (margin, width). |
| `testID` | `string` | — | Test identifier for the root. |

\* required

## Related

- Surfaces and elevation (surface)
- StatCard (stat-card)
- List (list)
- Popover (popover)
- Divider (divider)
