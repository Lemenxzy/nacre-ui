# List

> Vertical lists for picking people, popover lists, notifications, search results and management lists: ListRow is a list row (36 / 52 for one or two lines on desktop, at least 48 / 64 on phones, or a compound row with any content, optionally with separate trailing actions), ListPreview is the standard content of a record list compound row (title and time, subject and status, excerpt, detail lines), ListActionRow is a compact row with a trailing delete, and all go in the inset container ListBox; SectionList is a long virtualized list with sticky section headers, keyboard browsing and load-more.

Status: stable, Components: ListRow, ListBox, ListPreview, SectionList, ListActionRow, ChoiceList, TouchAction, TouchGroup, TouchRow

## Import

```tsx
import { ListRow, ListBox, ListPreview, SectionList, ListActionRow, ChoiceList, TouchAction, TouchGroup, TouchRow } from 'nacre-ui'
```

## Usage

ListBox insets 6 with 2 between rows; give ListRow a title, and give pressable rows onPress.

```tsx
import { View, signal } from 'nsh'
import { ListBox, ListRow, TOUCH } from 'nacre-ui'

export function ListUsage() {
  const picked = signal('hk')
  const teams = [
    { id: 'hk', name: 'Hong Kong team' },
    { id: 'sg', name: 'Singapore team' },
    { id: 'vip', name: 'High-net-worth desk' },
  ]
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-60 max-w-full rounded-xl border border-border'}`}>
      <ListBox>
        {teams.map((team) => (
          <ListRow title={team.name} selected={picked() === team.id} onPress={() => picked.set(team.id)} />
        ))}
      </ListBox>
    </View>
  )
}
```

## Examples

### Grouped touch rows

The trailing star toggles the pinned state in a read-only row. Archiving disables both the row and its action.

```tsx
import { signal } from 'nsh'
import { Icon, Swap, TouchAction, TouchGroup, TouchRow } from 'nacre-ui'

export function ListTouchActions() {
  const pinned = signal(false)
  const label = () => pinned() ? 'Unpin' : 'Pin'
  const archived = () => 'Archived'
  return <TouchGroup>
    <TouchRow label={label()} trailing={<TouchAction testID="demo-touch-action" label={label()} onPress={() => pinned.update((v) => !v)}>
      {/* 开关类图标：开态换实心 + 品牌色，换态时弹一下（Swap toggle）；不只换颜色 */}
      <Swap value={pinned()} motion="toggle">
        <Icon name={pinned() ? 'star-filled' : 'star'} size={22} color={pinned() ? 'brand-text' : 'muted-foreground'} />
      </Swap>
    </TouchAction>} />
    <TouchRow disabled label={archived()} trailing={<TouchAction disabled label={label()} onPress={() => {}}>
      <Icon name="star" size={22} color="muted-foreground" />
    </TouchAction>} />
  </TouchGroup>
}
```

### Compound touch rows

TouchRow content replaces the title and description column with your own layout: record cards, notes, label + value fields. It gets 12 above and below; the trailing chevron and press highlight stay. Give the screen reader name with accessibilityLabel, or it reads the text inside. When a wrapper such as LongPressMenu draws the separator with touchSeparator() and owns the left inset, pass separatorByParent; rows placed directly in a TouchGroup do not.

```tsx
import { Text, View, signal } from 'nsh'
import { TEXT_SIZE, TouchGroup, TouchRow } from 'nacre-ui'

export function ListTouchContent() {
  const opened = signal('')
  return <TouchGroup>
    <TouchRow
      testID="demo-touch-content"
      chevron
      onPress={() => opened.set('note')}
      content={
        <View testID="demo-touch-content-body" class="gap-1.5">
          <View class="flex-row items-center gap-2">
            <Text class={`flex-1 ${TEXT_SIZE.body} font-semibold text-foreground`}>Resolved</Text>
            <Text class={`${TEXT_SIZE.small} text-text-tertiary tabular-nums`}>11-26 14:02</Text>
          </View>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>HK account / Documents</Text>
          <Text class={`${TEXT_SIZE.body} text-foreground`}>Proof of address received, pending review.</Text>
        </View>
      }
    />
    <TouchRow
      testID="demo-touch-field"
      content={
        <View class="flex-row items-start gap-3">
          <Text class={`w-22 shrink-0 ${TEXT_SIZE.body} text-muted-foreground`}>Phone</Text>
          <Text class={`flex-1 min-w-0 ${TEXT_SIZE.body} text-foreground tabular-nums`}>+852 9123 4567</Text>
        </View>
      }
    />
    <If when={opened()}>
      <Text testID="demo-touch-opened" class={`px-4 py-2 ${TEXT_SIZE.small} text-muted-foreground`}>Opened</Text>
    </If>
  </TouchGroup>
}
```

### Searchable inline choices

Search filters the candidates while the form retains its selection. Use single or multiple for immediate selection, or tags to show removable selections below the checkboxes. Disabled options cannot be toggled or removed directly. Each remove button announces its option name.

```tsx
import { View, signal } from 'nsh'
import { ChoiceList } from 'nacre-ui'

export function InlineChoices() {
  const selected = signal<string[]>([])
  const options = [
    { value: 'hk', label: 'Hong Kong' },
    { value: 'sg', label: 'Singapore' },
  ]
  return (
    <View class="w-60">
      <ChoiceList mode="tags" height={88} testID="demo-choices"
        options={options} value={selected()} onChange={(next) => selected.set(next)}
        placeholder="Search regions"
        emptyText="No matching regions" />
    </View>
  )
}
```

### Multiple selection and disabled

Mark selection with selected (a fill plus a trailing check); the avatar goes in leading and the end of the row in trailing, with a fixed trailingWidth so it doesn’t squeeze the text; disabled rows cannot be pressed.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, Icon, ListBox, ListRow, TEXT_SIZE } from 'nacre-ui'

const agents = () => [
  { id: 'a', name: 'Lin Jiayi', busy: false },
  { id: 'b', name: 'Chen Zhiyuan', busy: false },
  { id: 'c', name: 'Michael Wong', busy: false },
  { id: 'd', name: 'Zhou Kexin', busy: true },
]

export function ListSelectable() {
  const AGENTS = agents()
  const picked = signal<string[]>(['a'])
  const toggle = (id: string) => picked.update((list) => (list.includes(id) ? list.filter((v) => v !== id) : [...list, id]))
  const names = () => AGENTS.filter((agent) => picked().includes(agent.id)).map((agent) => agent.name)
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <View class="w-70 max-w-full rounded-xl border border-border">
        <ListBox>
          {AGENTS.map((agent) => (
            <ListRow
              testID={`list-${agent.id}`}
              title={agent.name}
              leading={<Avatar name={agent.name} size={22} />}
              selected={picked().includes(agent.id)}
              disabled={agent.busy}
              onPress={() => toggle(agent.id)}
              trailingWidth={agent.busy ? 44 : 16}
              trailing={agent.busy ? <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>Added</Text> : picked().includes(agent.id) ? <Icon name="check" size={14} color="selection-indicator" /> : undefined}
            />
          ))}
        </ListBox>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Selected: ${names().join(', ') || 'None'}`}</Text>
    </View>
  )
}
```

### With a trailing action

ListActionRow: pressing the row applies it, the trailing IconButton deletes it, and neither triggers the other.

```tsx
import { Text, View, signal } from 'nsh'
import { IconButton, ListActionRow, ListBox, TEXT_SIZE, joinText } from 'nacre-ui'

export function ListActionRows() {
  const views = signal([
    'Valid chats',
    'Negative reviews this week',
    joinText(['HK account opening', 'Unresolved', 'Last 30 days', 'Tier 2']),
  ])
  const applied = signal('')
  // 删掉的正好是已套用的视图：套用一并清掉，不留指向已删视图的状态
  const remove = (name: string) => {
    views.update((list) => list.filter((v) => v !== name))
    if (applied() === name) applied.set('')
  }
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <View class="w-65 max-w-full rounded-xl border border-border">
        <ListBox>
          <Each of={views()} key={(name) => name}>
            {(name) => (
              <ListActionRow
                testID={`action-row-${name()}`}
                title={name()}
                selected={applied() === name()}
                onPress={() => applied.set(name())}
                action={<IconButton icon="close" size="xs" label="Delete" testID={`action-row-delete-${name()}`} onPress={() => remove(name())} />}
              />
            )}
          </Each>
          <ListActionRow title="View shared by an admin" disabled onPress={() => {}} action={<IconButton icon="close" size="xs" label="Delete" disabled onPress={() => {}} />} />
        </ListBox>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Applied: ${applied() || 'None'}`}</Text>
    </View>
  )
}
```

### Two lines and truncation

A subtitle sits below the title; the title and subtitle each truncate to one line, and hovering the title shows it in full.

Phone: With a subtitle the row has two lines (at least 64 on phones); title and subtitle each truncate to one line.

```tsx
import { View } from 'nsh'
import { Avatar, ListBox, ListRow, TOUCH, joinText } from 'nacre-ui'

export function ListTwoLine() {
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-70 max-w-full rounded-xl border border-border'}`}>
      <ListBox>
        <ListRow title="Lin Jiayi" subtitle={joinText(['HK account opening', 'Tier 1'])} leading={<Avatar name="Lin Jiayi" size={22} />} onPress={() => {}} />
        <ListRow
          title="Michael Wong (support lead, Tier 2 support for HK and US account opening and funding issues)"
          subtitle={joinText(['Tier 2 support', 'Funding and transfers', 'HK and US stocks', 'Night shift'])}
          leading={<Avatar name="Michael Wong" size={22} />}
          onPress={() => {}}
        />
        <ListRow title="Chen Zhiyuan" leading={<Avatar name="Chen Zhiyuan" size={22} />} onPress={() => {}} />
      </ListBox>
    </View>
  )
}
```

### Compound rows

Use content for the title and summary. Place tags in footer on auto-height rows to keep actions below the summary. Hovering or focusing a row leaves the text width unchanged. Use onContextMenu for right-clicks.

Phone: content holds anything (title, time, two-line excerpt, tags) with leading aligned to the top; trailing actions are always visible on phones and don’t trigger the row.

```tsx
import { Text, View, signal } from 'nsh'
import { Icon, IconButton, ListBox, ListPreview, ListRow, Tag, TEXT_SIZE, TOUCH, joinText } from 'nacre-ui'

const notices = () => [
  {
    id: 'n1',
    title: 'HK account opening process updated',
    body: 'From 1 December, HK account opening needs a tax residency declaration; remind customers to upload it in chats.',
    at: '14:32',
    tag: 'Important',
  },
  {
    id: 'n2',
    title: 'System maintenance tonight at 22:00',
    body: 'Chats go to messages during maintenance, which takes about 30 minutes.',
    at: 'Yesterday',
  },
]

export function ListCompound() {
  const NOTICES = notices()
  const opened = signal('n1')
  const last = signal('')
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <View class="w-85 max-w-full rounded-xl border border-border">
        <ListBox>
          {NOTICES.map((notice) => (
            <ListRow
              testID={`compound-${notice.id}`}
              accessibilityLabel={joinText([notice.title, notice.at, notice.tag, notice.body])}
              selected={opened() === notice.id}
              onPress={() => opened.set(notice.id)}
              onContextMenu={() => last.set(`Right-click: ${notice.title}`)}
              leading={
                <View class="w-8 h-8 rounded-lg items-center justify-center bg-muted">
                  <Icon name="bell" size={16} color="muted-foreground" />
                </View>
              }
              content={<ListPreview testID={`compound-body-${notice.id}`} title={notice.title} time={notice.at} excerpt={notice.body} />}
              footer={notice.tag ? <Tag variant="soft" tone="warning" label={notice.tag} /> : undefined}
              actions={<IconButton icon="trash" size="xs" label="Delete" testID={`compound-delete-${notice.id}`} onPress={() => last.set(`Delete: ${notice.title}`)} />}
            />
          ))}
        </ListBox>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{last() || (TOUCH ? 'Try the buttons at the end of a row' : 'Hover for actions, or right-click')}</Text>
    </View>
  )
}
```

### Preview row content

Put ListPreview in ListRow content. It lays out title and time, subject and status, an excerpt and detail lines, each lighter than the one above: a 14pt 600-weight title, a 13pt 500-weight subject, and a 12pt muted excerpt and details. The component sets size, color and line height; pages only fill in fields. Marks follow the title, and hovering the time shows the full date. keyword highlights matches in the title, subject and excerpt. A detail given as text or parts becomes one line with separator dots; it can also be your own element. Each single line is at least 20 high with 4 between lines; use it in lists whose rows size to their content.

```tsx
import { View, signal } from 'nsh'
import { ListBox, ListPreview, ListRow, Tag, joinText } from 'nacre-ui'

const tickets = () => [
  {
    id: 't1',
    customer: 'Jiayi Lin',
    major: true,
    time: '15:41',
    full: '2026-12-17 15:41:08',
    subject: 'Deposits / Withdrawal issue / Wire transfer',
    status: { label: 'In progress', tone: 'warning' as const },
    excerpt: 'The withdrawal has not arrived after three days and the bank has no record of it. The customer wants a firm arrival time today or will escalate to the regulator.',
    details: ['T1224', 'Zhiyuan Chen'],
  },
  {
    id: 't2',
    customer: 'Kexin Zhou',
    major: false,
    time: '12:19',
    full: '2026-12-17 12:19:44',
    subject: 'Account closure',
    status: { label: 'Unassigned', tone: 'destructive' as const },
    excerpt: 'Asks to close the account after the withdrawal.',
    details: ['T1225'],
  },
]

export function ListPreviewInbox() {
  const TICKETS = tickets()
  const opened = signal('t1')
  const keyword = 'withdrawal'
  return (
    <View class="w-90 max-w-full rounded-xl border border-border">
      <ListBox>
        {TICKETS.map((ticket) => (
          <ListRow
            testID={`preview-${ticket.id}`}
            accessibilityLabel={joinText([ticket.customer, ticket.major ? 'Major' : '', ticket.time, ticket.subject, ticket.status.label, ticket.excerpt])}
            selected={opened() === ticket.id}
            onPress={() => opened.set(ticket.id)}
            content={
              <ListPreview
                testID={`preview-body-${ticket.id}`}
                title={ticket.customer}
                marks={ticket.major ? <Tag size="md" tone="destructive" label="Major" /> : undefined}
                time={ticket.time}
                timeTooltip={ticket.full}
                subject={ticket.subject}
                status={<Tag variant="dot" tone={ticket.status.tone} label={ticket.status.label} />}
                excerpt={ticket.excerpt}
                details={[ticket.details]}
                keyword={keyword}
              />
            }
          />
        ))}
      </ListBox>
    </View>
  )
}
```

### Grouped long list

Give SectionList items, renderRow and section: when section changes between neighbours a 40-high header is inserted; once scrolled past it sticks to the top with a light shadow underneath, and draws none in place. With layout="preview" rows size to their content, a separator is drawn between rows and between a header and its first row; it fades out when a row next to it is hovered, selected or the keyboard cursor, and under a stuck header (turn it on for fixed rows with dividers), and each group ends with 12 extra so a header sits closer to its own group; a leading avatar lines up with the header text. ↑↓ moves the cursor and Return opens; while a row is opened, ↑↓ opens the next one directly, and the cursor follows when opened changes from outside. By default keys only apply while a row has focus, so several lists on a page don’t compete; give keyScope="page" when the page has one main list with its detail beside it. onLoadMore with hasMore loads more automatically near the end; lists that page with a button put Load more in footer and handle ↓ past the last row with onMovePastEnd. renderRow gives each row its testID and tooltip.

```tsx
import { View, signal } from 'nsh'
import { Avatar, ListPreview, LoadMore, SectionList, joinText, openContextMenu } from 'nacre-ui'

const sectionMessages = () => {
  const days = ['Today', 'Yesterday', 'Fri, Dec 18', 'Thu, Dec 17']
  const names = ['Jiayi Lin', 'Zhiyuan Chen', 'Kexin Zhou']
  const subjects = ['Withdrawal not arrived after three days', 'Wants US options trading', 'Change the linked phone number']
  return days.flatMap((day, d) =>
    Array.from({ length: 6 }, (_, i) => ({
      id: `m${d * 6 + i}`,
      day,
      name: names[(d + i) % 3],
      time: `${String(17 - i).padStart(2, '0')}:${String((i * 13) % 60).padStart(2, '0')}`,
      subject: subjects[i % 3],
    })),
  )
}

export function ListSections() {
  const ALL = sectionMessages()
  // 先给前三天，第四天留给「加载更多」：footer 里的按钮，或 ↓ 走过最后一条时取
  const shown = signal(18)
  const MESSAGES = () => ALL.slice(0, shown())
  const opened = signal<number | null>(0)
  const more = () => {
    if (shown() >= ALL.length) return false
    shown.set(ALL.length)
    return true
  }
  return (
    <View class="w-90 max-w-full h-100 rounded-xl border border-border overflow-hidden">
      <SectionList
        testID="sections"
        items={MESSAGES()}
        section={(m) => m.day}
        layout="preview"
        opened={opened()}
        onOpen={(_, index) => opened.set(index)}
        onMovePastEnd={() => {
          const next = shown()
          if (more()) opened.set(next)
        }}
        selectOnPress
        onContextMenu={(m, _, at) => void openContextMenu([{ label: 'Mark as unread', icon: 'mail', onSelect: () => {} }], at)}
        renderRow={(m) => ({
          testID: `sections-${m.id}`,
          tooltip: m.time,
          accessibilityLabel: joinText([m.name, m.time, m.subject]),
          leading: <Avatar testID={`sections-avatar-${m.id}`} name={m.name} size={32} />,
          content: <ListPreview testID={`sections-body-${m.id}`} title={m.name} time={m.time} excerpt={m.subject} excerptLines={1} />,
        })}
        footer={
          <If when={shown() < ALL.length}>
            <View class="py-2 items-center">
              <LoadMore testID="sections-more" label="Load more" onLoad={() => more()} />
            </View>
          </If>
        }
      />
    </View>
  )
}
```

### Selected and current

selected is a lasting selection (selection fill, read as selected); current is a passing highlight (read as the current item): by default a faint highlight fill that only marks a position; when it is the only indicator of the keyboard’s current item, as in a suggestion list, add currentTone="strong" (the menu-current brand-tinted fill, same as the menu current row, no inset ring). size="md" is a compact 32 row (lg is the default, named after the control sizes; the old name sm still works).

Phone: selected is a persistent selection (selection fill, announced as selected); current is a temporary highlight (a light highlight fill) for business focus only.

```tsx
import { View, signal } from 'nsh'
import { Icon, ListBox, ListRow } from 'nacre-ui'

export function ListSelectedCurrent() {
  const items = ['Hello, how can I help you?', 'One moment, let me check.', 'Thanks for waiting.']
  const current = signal(1)
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <View class="w-75 max-w-full rounded-xl border border-border">
        <ListBox>
          <ListRow testID="sc-selected" title="Hong Kong team (selected)" selected onPress={() => {}} trailing={<Icon name="check" size={14} color="selection-indicator" />} />
        </ListBox>
      </View>
      <View class="w-75 max-w-full rounded-xl border border-border">
        <ListBox>
          {items.map((text, index) => (
            <ListRow testID={`sc-current-${index}`} size="md" title={text} current={current() === index} currentTone="strong" onPress={() => current.set(index)} />
          ))}
        </ListBox>
      </View>
    </View>
  )
}
```

### Management list

Reorder, rename and delete go in actions, with revealActions="always" to keep them visible; a row without onPress is not a button, only its actions are pressable.

```tsx
import { View, signal } from 'nsh'
import { IconButton, ListBox, ListRow, TOUCH } from 'nacre-ui'

export function ListManage() {
  const names = signal(['Account opening', 'Transfers', 'Trading'])
  const move = (index: number, offset: -1 | 1) =>
    names.update((list) => {
      const next = [...list]
      const [item] = next.splice(index, 1)
      next.splice(index + offset, 0, item as string)
      return next
    })
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-75 max-w-full rounded-xl border border-border'}`}>
      <ListBox>
        <Each of={names()} key={(name) => name}>
          {(name, index) => (
            <ListRow
              testID={`manage-${index()}`}
              size="md"
              title={name()}
              revealActions="always"
              actions={
                <>
                  <IconButton icon="chevron-up" size="xs" label="Move up" testID={`manage-up-${index()}`} disabled={index() === 0} onPress={() => move(index(), -1)} />
                  <IconButton icon="chevron-down" size="xs" label="Move down" disabled={index() === names().length - 1} onPress={() => move(index(), 1)} />
                  <IconButton icon="trash" size="xs" label="Delete" onPress={() => names.update((list) => list.filter((v) => v !== name()))} />
                </>
              }
            />
          )}
        </Each>
      </ListBox>
    </View>
  )
}
```

### Disabled compound row

A disabled row shows at 40% opacity, takes no press and is not in the Tab order.

Phone: When disabled the row content drops to 40% and is not tappable.

```tsx
import { Text, View } from 'nsh'
import { ListBox, ListRow, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function ListDisabledCompound() {
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-75 max-w-full rounded-xl border border-border'}`}>
      <ListBox>
        <ListRow
          testID="compound-disabled"
          accessibilityLabel="Archived notice"
          disabled
          onPress={() => {}}
          content={<Text class={`${TEXT_SIZE.body} text-foreground`}>Archived notice</Text>}
        />
      </ListBox>
    </View>
  )
}
```

### Flush rows

Use flush for edge-to-edge rows. Each row keeps 16pt of horizontal padding on each side and uses row-selected for its selected background. Add separators if needed. Use the default inset rows to keep space between hovered and selected items.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, ListRow, TEXT_SIZE, TOUCH, joinText } from 'nacre-ui'

export function ListFlush() {
  const rows = [
    { id: 'p1', name: 'Lin Jiayi', preview: 'OK, I will add the documents', at: '14:32' },
    { id: 'p2', name: 'Michael Wong', preview: 'How long does opening an HK account take?', at: 'Yesterday' },
    { id: 'p3', name: 'Zhou Kexin', preview: 'Got it, thanks', at: 'Mon' },
  ]
  const opened = signal('p1')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-xl border border-border overflow-hidden'}`}>
      {rows.map((row, i) => (
        <View>
          <ListRow
            flush
            testID={`flush-${row.id}`}
            accessibilityLabel={joinText([row.name, row.at, row.preview])}
            height={64}
            selected={opened() === row.id}
            onPress={() => opened.set(row.id)}
            leading={<Avatar name={row.name} size={40} />}
            content={
              <View class="gap-0.5">
                <View class="h-5 flex-row items-center gap-1.5">
                  <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} font-semibold text-foreground`}>{row.name}</Text>
                  <Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{row.at}</Text>
                </View>
                <Text class={`truncate ${TEXT_SIZE.small} text-muted-foreground`}>{row.preview}</Text>
              </View>
            }
          />
          {i < rows.length - 1 ? <View class="h-px bg-border" /> : null}
        </View>
      ))}
    </View>
  )
}
```

### Fixed height

Give height when a virtual list needs rows of equal height: the row no longer grows with its content, and the avatar and content center vertically; onHoverChange reports the pointer entering and leaving, for hints in content that only show on hover.

Phone: Give a height for equal-height rows in a virtual list: rows no longer grow with content, and avatar and content center vertically.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, ListBox, ListRow, TEXT_SIZE, TOUCH, joinText } from 'nacre-ui'

export function ListFixedHeight() {
  const rows = [
    { id: 'f1', name: 'Lin Jiayi', preview: 'OK, I will add the documents', at: '14:32' },
    { id: 'f2', name: 'Michael Wong', preview: 'How long does opening an HK account take?', at: 'Yesterday' },
  ]
  const opened = signal('f1')
  const hovered = signal('')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-75 max-w-full rounded-xl border border-border'}`}>
      <ListBox>
        {rows.map((row) => (
          <ListRow
            testID={`fixed-${row.id}`}
            accessibilityLabel={joinText([row.name, row.at, row.preview])}
            height={64}
            selected={opened() === row.id}
            onPress={() => opened.set(row.id)}
            onHoverChange={(on) => hovered.set(on ? row.id : hovered() === row.id ? '' : hovered())}
            leading={<Avatar name={row.name} size={40} />}
            content={
              <View class="gap-0.5">
                <View class="h-5 flex-row items-center gap-1.5">
                  <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{row.name}</Text>
                  <Text testID={`fixed-hint-${row.id}`} class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground`} classList={{ 'opacity-0': hovered() !== row.id }}>
                    Hover
                  </Text>
                  <Text class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{row.at}</Text>
                </View>
                <Text class={`truncate ${TEXT_SIZE.small} text-muted-foreground`}>{row.preview}</Text>
              </View>
            }
          />
        ))}
      </ListBox>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Move between pressable rows (and trailing actions) |
| Space / Return | Press the current row |
| Shift+F10 | Open the context menu on the focused row (onContextMenu) |
| ↑ / ↓ | SectionList: move the cursor; with an opened row, open the next one directly |
| Return | SectionList: open the row under the cursor |

## Accessibility

- A ListRow with onPress is a button, and selected reads as selected; a row without onPress is just text.
- Without accessibilityLabel, a ListRow reads its text; a ListActionRow reads its title by default.
- A ListActionRow’s trailing action is a separate button and needs its own label (“Delete”).
- Disabled rows are not in the Tab order and show at 40% opacity.
- selected reads as selected and current as the current item (aria-current); they also look different: a selection fill / a highlight fill (with currentTone="strong", the menu-current brand-tinted fill, which selected doesn’t hide).
- Actions are separately named buttons after the row in the Tab order. Include the title, time and visible summary in a custom compound row’s accessible name.
- SectionList headers are level-3 headers so screen readers can jump between groups; the opened row reads as selected and the keyboard cursor row as the current item.

## Do / Don’t

**Do**

- Use ListBox for inset rows and leave space around each cell in virtual lists
- Use SectionList for long day-grouped record lists instead of building headers, sticking and keys in the page
- Lay out record list compound rows with ListPreview instead of writing the title line and time by hand
- Truncate long titles and show them in full on hover
- Use a fixed trailingWidth for trailing status
- Put edit and delete in actions, not in content

**Don’t**

- Put several primary buttons in a row
- Change the height on hover
- Inset rows yourself with p-1 / mx-1
- Put buttons in content (a button inside a button)
- Pass fill classes to the row: selected / current / disabled decide its look

## API

### ListRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | — | 标题模式：单行标题（与 content 二选一） |
| `subtitle` | `string` | — | 第二行（分组、说明）。默认双行桌面 52、手机至少 64，单行桌面 36、手机至少 48 |
| `content` | `JSX.Element` | — | 复合模式：任意内容（多行标题 + 摘要 + 标签），替代 title / subtitle；字色字号由内容自己定，底色、焦点环、按下态仍由行管。 直接写在属性里（`content={<ListPreview … />}`）：内容在行里建，读得到行的选中态（Highlight 的命中段在选中底上换色）； 先存进变量再传进来的元素已经建好，读不到 |
| `footer` | `JSX.Element` | — | 自适应高度的复合行底部信息，例如快捷键。行尾操作与它并排，悬停和聚焦都不会改变上方正文的可用宽度。 |
| `leading` | `JSX.Element` | — | 头像、状态点、图标。标题模式按整行垂直居中；复合模式（content）贴顶，和首行对齐 |
| `trailing` | `JSX.Element` | — | 勾选、计数、状态：固定宽的 lane，不随内容挤动文字；在主点击区之内 |
| `trailingWidth` | `number` | `16` | trailing 那条 lane 的宽 |
| `actions` | `JSX.Element` | — | Separate actions (edit, delete, reorder), usually IconButton. They sit at the right end of the row, outside the main press area, so pressing them does not trigger the row, and each is its own Tab stop. By default they appear on hover or when focus is inside the row (revealActions). When they appear on hover they float over the content on a backdrop that matches the row (the color comes from the container through SurfaceToneContext), so the content does not move or rewrap. When they always show (always, or on phones) the main press area makes room for them so text never runs under the buttons. |
| `revealActions` | `'hover' \| 'always'` | — | 桌面端操作何时显现：hover（默认，悬停或行内有焦点时）/ always（常显）；手机常显 |
| `size` | `'lg' \| 'md' \| 'sm'` | `'lg'` | 按控件档位命名（component-standard §2）：lg 默认，标题模式桌面单行 36（随内容撑高，双行 52），手机至少 48 / 64； md 紧凑行定高，桌面 32、手机 44。 `'sm'` 是 md 的旧名（已弃用，改用 md），仍可用、效果相同；旧的 `'md'`（36）已改名 lg |
| `height` | `number` | — | 固定行高（用于虚拟列表的等高行）：不再按内容撑高、不加上下内边距，内容与 leading 垂直居中；显式给了就以它为准，任何 size 都一样 |
| `selected` | `boolean` | — | 持久选中（多选、当前打开的项）：中性 selected-tint 底（ADR 0028：选中不带品牌色，颜色只给状态），读屏念「已选中」 |
| `flush` | `boolean` | — | 需要整行贴边时使用。无圆角，不内缩，行间分隔由调用方画。 选中是比 selected-tint 浅一档的中性底（row-selected），不加左缘竖条（ADR 0035） |
| `current` | `boolean` | — | 临时高亮（业务定位、键盘在建议列表里移到的当前项）：读屏念「当前项」；样子看 currentTone |
| `currentTone` | `'subtle' \| 'strong'` | — | current 的样子。subtle（默认）：highlight 淡底，只做业务定位，和 selected 同时给时按 selected 画。 strong：menu-current 淡品牌底（不加内环，同菜单当前行），行是建议列表里唯一的键盘当前项指示时用（行不拿焦点、没有焦点环可依靠）； 不被 selected 盖住，标题与副文案换 menu-current-foreground，复合模式（content）里的文字与图标由调用方按 current 换成 menu-current-foreground |
| `disabled` | `boolean` | — |  |
| `focusable` | `boolean` | — | 没有 onPress 也要进 Tab 序列时给 true；给了 onPress 默认就是停靠点 |
| `role` | `'button' \| 'link'` | `'button'` | button（默认，有 onPress 时）/ link（打开外部页面） |
| `onPress` | `() => void` | — |  |
| `selectOnPress` | `boolean` | — | 按下就选中的主从列表（左列表右详情）：不画按下底。按下底叠在悬停底上比选中底深一档，松手又回落到选中底，切换时闪一下灰； 这类行按下立刻变选中，选中底本身就是反馈 |
| `onContextMenu` | `(e: ContextMenuEvent) => void` | — | 右键 / Shift+F10：在 e.pagePosition 弹菜单；落在 actions 上的右键不会到这里 |
| `onHoverChange` | `(hovered: boolean) => void` | — | 悬停进出整行（含 actions）：content 里只在悬停时显现的次要控件用它；行尾独立操作直接放 actions |
| `onFocus` | `() => void` | — | 主点击区拿到 / 失去键盘焦点 |
| `onBlur` | `() => void` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — | 主点击区的 ref（滚到可见、程序聚焦） |
| `tooltip` | `string` | — | 悬停提示（复合模式用；标题模式自动给标题提示） |
| `accessibilityLabel` | `string` | — | 读屏名；不给时读屏念行内文字 |
| `testID` | `string` | — | 给主点击区（按下、读屏、焦点都在它上面） |

\* required

### ListBox

| Prop | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | — |  |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* required

### ListPreview

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `string` | — | 首行标题（客户、发件人、工单标题）：大一号正文 600，单行截断，截断时悬停看全文 |
| `marks` | `JSX.Element` | — | 标题后的标记（重大、无效、未读）：一般是 `Tag`，紧跟标题、不被挤掉 |
| `time` | `string` | — | 首行行尾的时间，调用方按分组格式化好（已按天分组时只写时分） |
| `timeTooltip` | `string` | — | 时间的悬停提示：完整日期时间 |
| `subject` | `string` | — | 第二行主题（分类、邮件主题）：正文字号 500、前景色，单行截断，截断时悬停看全文 |
| `status` | `JSX.Element` | — | 主题行行尾的状态：一般是 `Tag variant="dot"`；没有 subject 时自成一行，靠右 |
| `excerpt` | `string` | — | 摘要（诉求、留言正文）：小号宽松行高、说明色，最多 excerptLines 行，截断时悬停看全文 |
| `excerptLines` | `1 \| 2` | `2` | 摘要最多几行 |
| `details` | `readonly ListPreviewDetail[]` | — | 末尾的信息行，一项一行：文字或分段数组画成圆点分隔的一行小字（说明色、等宽数字，悬停看全文）；元素原样放进一行 |
| `keyword` | `string` | — | 搜索关键词：标题、主题、摘要里命中的部分加亮 |
| `testID` | `string` | — | 子部件：`-title` `-time` `-subject` `-excerpt` `-detail-<i>`（从 0 起；文字信息行的文字是 `-detail-<i>-text`，圆点同 SeparatedText） |
| `class` | `string` | — | 根节点的布局逃生口（宽、外边距、flex），不改颜色 |

\* required

### SectionList

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly T[]` | — |  |
| `renderRow` * | `(item: T, index: number) => SectionListRow` | — |  |
| `section` | `(item: T) => string \| undefined` | — | 相邻两项值不同就插一个吸顶组头（按天分组：今天 / 昨天 / 12 月 14 日 周日）；不给就不分组 |
| `layout` | `'fixed' \| 'preview'` | — | fixed：等高行，左右内缩 8；preview：按内容撑高的预览行（ListPreview），左右内缩 12、画行间分隔线 |
| `dividers` | `boolean` | — | 行间分隔线（组头与首行之间也有一条）；上下任一行悬停、选中或是键盘当前行时隐去。preview 默认画，fixed 默认不画 |
| `rowHeight` | `number` | — | 行本体高，默认 72；上下各留 2 的行间隔。preview 布局只用它估算滚动位置 |
| `active` | `Signal<number \| null>` | — | 键盘光标（↑↓ 移动的那一行），可与表格视图共用一份；opened 变了光标也跟过去 |
| `opened` | `number \| null` | — | 正打开（右栏正显示）的那一行：selected 底；非空时 ↑↓ 换行也换打开的那条 |
| `checked` | `(item: T, index: number) => boolean` | — | 勾选模式：给了就用它决定 selected，不再看 opened，右键菜单也不出 |
| `onOpen` | `(item: T, index: number, enter: boolean) => void` | — | 单击、⏎（enter 为 true），以及 opened 非空时 ↑↓ 换行 |
| `onContextMenu` | `(item: T, index: number, at: { x: number; y: number }) => void` | — |  |
| `onLoadMore` | `() => void` | — | 滚到底附近，或键盘光标、打开的行走到离末尾 20 行以内时（hasMore 为 true）调用 |
| `hasMore` | `boolean` | — |  |
| `onMovePastEnd` | `() => void` | — | ↓ 已在最后一行还往下按：不自动追加、靠「加载更多」翻页的列表在这里取下一页，回来后把 opened 换到新页第一条 |
| `footer` | `JSX.Element` | — | 列表末尾跟着滚动的内容：「加载更多」、加载下一页的骨架、失败重试 |
| `hidden` | `boolean` | — | 列表收起看不见：不跟着 opened 滚动；展开时滚到打开的那条 |
| `keyboard` | `boolean` | — | false 时不接 ↑↓ ⏎（例如被抽屉盖住）；弹出菜单、窗口不在前台时也不接 |
| `keyScope` | `'focus' \| 'page'` | — | ↑↓ ⏎ 在哪儿生效。focus（默认）：焦点在列表的行上才接，同页放几个列表互不抢键； page：整页只要不在编辑文字就接，给一页只有这一个主列表、右栏是它的详情的场景（记录页、邮件） |
| `selectOnPress` | `boolean` | — | 点行即选中、旁边打开详情：不画按下底（ListRow selectOnPress） |
| `handle` | `(handle: SectionListHandle) => void` | — |  |
| `testID` | `string` | — | 行 `${testID}-row-${index}`、组头 `${testID}-section-${label}`、正吸顶的组头 `${testID}-pinned-section`、行上方的分隔线 `${testID}-divider-${index}`、滚动区 `${testID}-scroll` |
| `class` | `string` | — |  |

\* required

### ListActionRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `string` | — |  |
| `onPress` * | `() => void` | — |  |
| `action` * | `JSX.Element` | — | 行尾的独立操作（删除、移除）：一般是 `IconButton size="xs"`；和行本体并排，不套在行按钮里 |
| `size` | `'sm' \| 'lg' \| 'md'` | `'sm'` | 按控件档位命名（component-standard §2）：sm 28、12pt（浮层里的紧凑列表，默认）；lg 36、13pt（同 ListRow 单行）。 `'md'` 是 lg 的旧名（已弃用，改用 lg），仍可用、效果相同 |
| `selected` | `boolean` | — |  |
| `disabled` | `boolean` | — |  |
| `accessibilityLabel` | `string` | — | 读屏名；不给时读标题 |
| `testID` | `string` | — |  |
| `class` | `string` | — | 根节点的布局类 |

\* required

### ChoiceList

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` * | `readonly ChoiceListOption[]` | — |  |
| `value` * | `readonly string[]` | — |  |
| `onChange` * | `(value: string[]) => void` | — |  |
| `mode` | `'single' \| 'multiple' \| 'tags'` | — | single 单选、multiple 多选、tags 多选并显示已选标签。默认 single。 |
| `fallbackNames` | `Readonly<Record<string, string>>` | — |  |
| `placeholder` * | `string` | — |  |
| `emptyText` * | `string` | — |  |
| `loadingText` | `string` | — |  |
| `disabledText` | `string` | — |  |
| `heading` | `string` | — |  |
| `invalid` | `boolean` | — |  |
| `height` | `number` | `220` |  |
| `limit` | `number` | — |  |
| `testID` | `string` | — |  |

\* required

### TouchAction

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — |  |
| `onPress` * | `() => void` | — |  |
| `testID` | `string` | — |  |
| `disabled` | `boolean` | — |  |
| `expanded` | `boolean` | — |  |
| `class` | `string` | — | 外层（48 点击区）在父级里的布局，如撑满所在行（`flex-1 min-w-0`）；不改底色与按下态 |
| `contentClass` | `string` | `'px-1 items-center justify-center'` | 内层（按下底包住的图形）的排法，给了就替换默认的 `px-1 items-center justify-center`：头像加两行字的标题区写 `self-stretch flex-row items-center gap-2 px-1` |
| `children` * | `JSX.Element` | — |  |

\* required

### TouchGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` | `string` | — |  |
| `title` | `PartedText` | — |  |
| `hint` | `string` | — |  |
| `plain` | `boolean` | — |  |
| `children` | `JSX.Element` | — |  |

\* required

### TouchRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` | `string` | — |  |
| `label` | `string` | — | 标题；给了 content 时可省 |
| `description` | `string` | — | 标题下面的说明或所属路径。长文字换行，整行随内容增高。 |
| `leading` | `JSX.Element` | — | 行首（色点、图标），宽度由调用方给 |
| `detail` | `string` | — | 行尾的说明文字（当前值、接待量），灰字；与标题同字号（iOS 设置页惯例，同 TouchValueRow 的值） |
| `detailClass` | `string` | `'text-muted-foreground'` | 行尾值的文字颜色类 |
| `trailing` | `JSX.Element` | — | 行尾自定义内容（开关） |
| `checked` | `boolean` | — | 选中项右侧打勾；默认单选，复选行传 checkRole="checkbox" |
| `checkRole` | `'checkbox' \| 'radio'` | `'radio'` | 勾选行的读屏角色 |
| `chevron` | `boolean` | — | 进入下一级：右侧箭头 |
| `destructive` | `boolean` | — |  |
| `disabled` | `boolean` | — |  |
| `onPress` | `() => void` | — |  |
| `onLongPress` | `() => void` | — | 长按（LongPressMenu 的 children 写成函数时拿到的 openMenu）：行自己接点按，外层收不到长按，要交给行 |
| `pressedByParent` | `boolean` | — | 点按由外层接（MenuTrigger 加 `group` 和 `touchSeparator()`）：分隔线由外层画，按下高亮跟外层走，仍铺满整宽 |
| `content` | `JSX.Element` | — | 复合内容，替换标题与说明那一列（记录卡、小记、字段名 + 值）：上下各 12，宽度占满，行首、行尾、箭头照常。 内容自己排版，字号走 TEXT_SIZE；读屏名用 accessibilityLabel 给，不给就念内容里的文字。 |
| `accessibilityLabel` | `string` | — |  |
| `separatorByParent` | `boolean` | — | 分隔线与左缩进由外层负责：行被 LongPressMenu 这类包裹层包着时，外层带 `touchSeparator()` 画线并吃掉左 16，行不再画线。 行被包住后永远是包裹层的唯一子元素，自己画的线会被 `last:pb-0` 吃掉，所以必须交给外层。直接放在 TouchGroup 里的行不要传。 |

\* required

## Related

- FilterBar / FilterChip (filter)
- QueryTable (table)
- Disclosure (disclosure)
- ScrollArea (scroll-area)
