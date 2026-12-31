# List

> Vertical lists for picking people, popover lists, notifications, search results and management lists: ListRow is a list row (36 / 52 for one or two lines on desktop, at least 48 / 64 on phones, or a compound row with any content, optionally with separate trailing actions), ListPreview is the standard content of a record list compound row (title and time, subject and status, excerpt, detail lines), ListActionRow is a compact row with a trailing delete, and all go in the inset container ListBox; SectionList is a long virtualized list with sticky section headers, keyboard browsing and load-more.

Status: stable, Components: ListRow, ListBox, ListPreview, SectionList, ListActionRow, ChoiceList, TouchAction, TouchGroup, TouchRow, ReorderArea, ReorderRow, ReorderHandle

## Import

```tsx
import { ListRow, ListBox, ListPreview, SectionList, ListActionRow, ChoiceList, TouchAction, TouchGroup, TouchRow, ReorderArea, ReorderRow, ReorderHandle } from 'nacre-ui'
```

## Usage

With variant="framed", ListBox draws a 1pt border with 14 corners and leaves 2 between rows; leave it out in sidebars and popovers. Give ListRow a title, and give pressable rows onPress.

```tsx
import { signal } from 'nsh'
import { ListBox, ListRow, TOUCH } from 'nacre-ui'

export function ListUsage() {
  const picked = signal('hk')
  const teams = [
    { id: 'hk', name: 'Hong Kong team' },
    { id: 'sg', name: 'Singapore team' },
    { id: 'vip', name: 'High-net-worth desk' },
  ]
  return (
    <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-60 max-w-full'}>
      {teams.map((team) => (
        <ListRow title={team.name} selected={picked() === team.id} onPress={() => picked.set(team.id)} />
      ))}
    </ListBox>
  )
}
```

## Examples

### Grouped touch rows

In a read-only row only the trailing button responds. Pass expanded when the button opens a sheet, so screen readers say whether it is open. Archiving disables both the row and its action.

```tsx
import { View, signal } from 'nsh'
import { Icon, Swap, TouchAction, TouchGroup, TouchRow, TouchSheet } from 'nacre-ui'

export function ListTouchActions() {
  const pinned = signal(false)
  const label = () => pinned() ? 'Unpin' : 'Pin'
  const archived = () => 'Archived'
  const choosing = signal(false)
  const queue = signal('hk')
  const queues = () => [{ value: 'hk', label: 'Hong Kong queue' }, { value: 'sg', label: 'Singapore queue' }]
  return <View><TouchGroup>
    <TouchRow label={label()} trailing={<TouchAction testID="demo-touch-action" accessibilityLabel={label()} onPress={() => pinned.update((v) => !v)}>
      {/* 开关类图标：开态换实心 + 品牌色，换态时弹一下（Swap toggle）；不只换颜色 */}
      <Swap value={pinned()} motion="toggle">
        <Icon name={pinned() ? 'star-filled' : 'star'} size={20} color={pinned() ? 'brand-text' : 'muted-foreground'} />
      </Swap>
    </TouchAction>} />
    <TouchRow label={queues().find((item) => item.value === queue())!.label} trailing={<TouchAction testID="demo-touch-choose" accessibilityLabel="Change queue" expanded={choosing()} onPress={() => choosing.set(true)}>
      <Icon name="more" size={20} color="muted-foreground" />
    </TouchAction>} />
    <TouchRow disabled label={archived()} trailing={<TouchAction disabled accessibilityLabel={label()} onPress={() => {}}>
      <Icon name="star" size={20} color="muted-foreground" />
    </TouchAction>} />
  </TouchGroup>
    <TouchSheet testID="demo-touch-queues" open={choosing()} title="Change queue" contentHeight={104} onClose={() => choosing.set(false)}>
      <TouchGroup><Each of={queues()} key={(item) => item.value}>
        {(item) => <TouchRow label={item().label} checked={item().value === queue()} onPress={() => { queue.set(item().value); choosing.set(false) }} />}
      </Each></TouchGroup>
    </TouchSheet>
  </View>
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

### Pick several, pick one

When several rows can be picked, put the checkbox and the avatar in leading and draw the box on every row. When only one can be picked, pass checked: the chosen row gets a check at the end, and the others pass false to keep the space. Both add selected for the fill. Status and counts go in trailing, with a fixed trailingWidth so they don’t squeeze the text; disabled rows cannot be pressed.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, CheckMark, ListBox, ListRow, TEXT_SIZE } from 'nacre-ui'

const agents = () => [
  { id: 'a', name: 'Lin Jiayi', busy: false },
  { id: 'b', name: 'Chen Zhiyuan', busy: false },
  { id: 'c', name: 'Michael Wong', busy: false },
  { id: 'd', name: 'Zhou Kexin', busy: true },
]

export function ListSelectable() {
  const AGENTS = agents()
  const picked = signal<string[]>(['a'])
  const lead = signal('b')
  const toggle = (id: string) => picked.update((list) => (list.includes(id) ? list.filter((v) => v !== id) : [...list, id]))
  const names = () => AGENTS.filter((agent) => picked().includes(agent.id)).map((agent) => agent.name)
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <ListBox variant="framed" class="w-70 max-w-full">
        {AGENTS.map((agent) => (
          <ListRow
            testID={`list-${agent.id}`}
            title={agent.name}
            leading={<View class="flex-row items-center gap-2"><CheckMark checked={picked().includes(agent.id)} /><Avatar name={agent.name} size={22} /></View>}
            selected={picked().includes(agent.id)}
            disabled={agent.busy}
            onPress={() => toggle(agent.id)}
            trailingWidth={44}
            trailing={agent.busy ? <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>Added</Text> : undefined}
          />
        ))}
      </ListBox>
      <ListBox variant="framed" class="w-70 max-w-full">
        {AGENTS.map((agent) => (
          <ListRow testID={`list-lead-${agent.id}`} title={agent.name} leading={<Avatar name={agent.name} size={22} />} selected={lead() === agent.id} checked={lead() === agent.id} onPress={() => lead.set(agent.id)} />
        ))}
      </ListBox>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Selected: ${names().join(', ') || 'None'}`}</Text>
    </View>
  )
}
```

### With a trailing action

ListActionRow: pressing the row applies it, the trailing IconButton deletes it, and neither triggers the other. Always use trash for delete, and name the row in its label (“Delete Valid chats”).

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, IconButton, joinText, ListActionRow, ListBox, TEXT_SIZE } from 'nacre-ui'

const remove = (name: string) => `Delete ${name}`

export function ListActionRows() {
  const all = [
    'Valid chats',
    'Negative reviews this week',
    joinText(['HK account opening', 'Unresolved', 'Last 30 days', 'Tier 2']),
  ]
  const views = signal(all)
  const shared = 'View shared by an admin'
  const applied = signal('')
  // 删掉一行，键盘焦点交给顶上来的那一行的删除钮；删的是最后一行就交给上一行，全删完交给「恢复」
  const removers = new Map<string, ViewRef>()
  let restore: ViewRef | undefined
  const after = (index: number) => () => (views().length ? removers.get(views()[Math.min(index, views().length - 1)] ?? '') : restore)
  // 删掉的正好是已套用的视图：套用一并清掉，不留指向已删视图的状态
  const drop = (name: string) => {
    views.update((list) => list.filter((v) => v !== name))
    if (applied() === name) applied.set('')
  }
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <ListBox variant="framed" class="w-65 max-w-full">
        <Each of={views()} key={(name) => name}>
          {(name, index) => (
            <ListActionRow
              testID={`action-row-${name()}`}
              title={name()}
              selected={applied() === name()}
              onPress={() => applied.set(name())}
              action={<IconButton icon="trash" size="xs" label={remove(name())} testID={`action-row-delete-${name()}`} viewRef={(node) => removers.set(name(), node)} returnFocus={after(index())} onPress={() => drop(name())} />}
            />
          )}
        </Each>
        <ListActionRow title={shared} disabled onPress={() => {}} action={<IconButton icon="trash" size="xs" label={remove(shared)} disabled onPress={() => {}} />} />
      </ListBox>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Applied: ${applied() || 'None'}`}</Text>
      <If when={views().length === 0}>
        <Button size="sm" testID="action-row-restore" viewRef={(node) => { restore = node }} returnFocus={() => removers.get(all[0] ?? '')} onPress={() => views.set(all)}>
          Restore
        </Button>
      </If>
    </View>
  )
}
```

### Two lines and truncation

A subtitle sits below the title; the title and subtitle each truncate to one line, and hovering the title shows it in full.

Phone: With a subtitle the row has two lines (at least 64 on phones); title and subtitle each truncate to one line.

```tsx
import { Avatar, joinText, ListBox, ListRow, TOUCH } from 'nacre-ui'

export function ListTwoLine() {
  return (
    <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-70 max-w-full'}>
      <ListRow title="Lin Jiayi" subtitle={joinText(['HK account opening', 'Tier 1'])} leading={<Avatar name="Lin Jiayi" size={22} />} onPress={() => {}} />
      <ListRow
        title="Michael Wong (support lead, Tier 2 support for HK and US account opening and funding issues)"
        subtitle={joinText(['Tier 2 support', 'Funding and transfers', 'HK and US stocks', 'Night shift'])}
        leading={<Avatar name="Michael Wong" size={22} />}
        onPress={() => {}}
      />
      <ListRow title="Chen Zhiyuan" leading={<Avatar name="Chen Zhiyuan" size={22} />} onPress={() => {}} />
    </ListBox>
  )
}
```

### Compound rows

Use content for the title and summary. Place tags in footer on auto-height rows: they sit 4 below the text, with the actions centered on their last line. Hovering or focusing a row leaves the text width unchanged; when actions float over the content, the ListPreview time steps aside. Use onContextMenu for right-clicks.

Phone: content holds anything (title, time, two-line excerpt, tags) with leading aligned to the top; trailing actions are always visible on phones and don’t trigger the row.

```tsx
import { Text, View, signal } from 'nsh'
import { IconBadge, IconButton, joinText, ListBox, ListPreview, ListRow, Tag, TEXT_SIZE, TOUCH } from 'nacre-ui'

const remove = (name: string) => `Delete ${name}`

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
      <ListBox variant="framed" class="w-85 max-w-full">
        {NOTICES.map((notice) => (
          <ListRow
            testID={`compound-${notice.id}`}
            accessibilityLabel={joinText([notice.title, notice.at, notice.tag, notice.body])}
            selected={opened() === notice.id}
            onPress={() => opened.set(notice.id)}
            onContextMenu={() => last.set(`Right-click: ${notice.title}`)}
            leading={<IconBadge icon="bell" />}
            content={<ListPreview testID={`compound-body-${notice.id}`} title={notice.title} time={notice.at} excerpt={notice.body} />}
            footer={notice.tag ? <Tag variant="soft" tone="warning" label={notice.tag} /> : undefined}
            actions={<IconButton icon="trash" size="xs" label={remove(notice.title)} testID={`compound-delete-${notice.id}`} onPress={() => last.set(`Delete: ${notice.title}`)} />}
          />
        ))}
      </ListBox>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{last() || (TOUCH ? 'Try the buttons at the end of a row' : 'Hover for actions, or right-click')}</Text>
    </View>
  )
}
```

### Preview row content

Put ListPreview in ListRow content. It lays out title and time, subject and status, an excerpt and detail lines, each lighter than the one above: a 14pt 600-weight title, a 13pt 500-weight subject, and a 12pt muted excerpt and details. The time shares the title’s baseline. The component sets size, color and line height; pages only fill in fields. Marks follow the title, and hovering the time shows the full date. keyword highlights matches in the title, subject and excerpt. A detail given as text or parts becomes one line with separator dots; it can also be your own element. Each single line is at least 20 high with 4 between lines; use it in lists whose rows size to their content.

```tsx
import { signal } from 'nsh'
import { joinText, ListBox, ListPreview, ListRow, Tag } from 'nacre-ui'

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
    <ListBox variant="framed" class="w-90 max-w-full">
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
              marks={ticket.major ? <Tag variant="level" size="md" tone="destructive" label="Major" /> : undefined}
              time={ticket.time}
              timeTooltip={ticket.full}
              subject={ticket.subject}
              status={<Tag variant="status" tone={ticket.status.tone} label={ticket.status.label} />}
              excerpt={ticket.excerpt}
              details={[ticket.details]}
              keyword={keyword}
            />
          }
        />
      ))}
    </ListBox>
  )
}
```

### Grouped long list

Give SectionList items, renderRow and section: when section changes between neighbours a 34-high header is inserted; once scrolled past it sticks to the top with a light shadow underneath; in place it draws a separator instead, and the two cross-fade. With layout="preview" rows size to their content, a separator is drawn between rows and between a header and its first row; it fades out when a row next to it is hovered, selected or the keyboard cursor (turn it on for fixed rows with dividers), with 16 between the last row of a group and the next header label and 8 between a header label and its first row; a leading avatar lines up with the header text. When a row has a footer, its actions sit at the end of the last line and never cover the time or the text. ↑↓ moves the cursor and Return opens; while a row is opened, ↑↓ opens the next one directly, and the cursor follows when opened changes from outside. After the data is refreshed, the cursor and the focus stay on the same record; give rowKey when records have no id field, or it cannot be found again. By default keys only apply while a row has focus, so several lists on a page don’t compete; give keyScope="page" when the page has one main list with its detail beside it. onLoadMore with hasMore loads more automatically near the end; lists that page with a button put Load more in footer and handle ↓ past the last row with onMovePastEnd; with a search field above the list, take ↑ past the first row with onMovePastStart and give the focus back to it. renderRow gives each row its testID and tooltip.

```tsx
import { View, signal } from 'nsh'
import { Avatar, joinText, ListPreview, LoadMore, openContextMenu, SectionList } from 'nacre-ui'
import type { SectionListHandle } from 'nacre-ui'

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
  // 先给前三天，第四天留给「加载更多」：footer 里的按钮，或 ↓ 走过最后一条时取。
  // 全部取完按钮就收走了，键盘焦点交给新取来的第一条
  const FIRST = 18
  const shown = signal(FIRST)
  let list: SectionListHandle | undefined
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
        handle={(handle) => { list = handle }}
        items={MESSAGES()}
        section={(m) => m.day}
        layout="preview"
        opened={opened()}
        onOpen={(_, index) => opened.set(index)}
        onMovePastEnd={() => {
          const next = shown()
          if (more()) opened.set(next)
        }}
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
              <LoadMore testID="sections-more" label="Load more" returnFocus={() => ({ focus: () => list?.focus(FIRST) })} onLoad={() => more()} />
            </View>
          </If>
        }
      />
    </View>
  )
}
```

### Checking rows in a grouped list

Passing checked turns on check mode: selection follows checked instead of opened, and the context menu stays closed. Toggle the row in onOpen and draw the box with CheckMark in leading.

```tsx
import { View, signal } from 'nsh'
import { CheckMark, joinText, ListPreview, SectionList } from 'nacre-ui'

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

export function ListSectionsChecked() {
  const rows = sectionMessages().slice(0, 12)
  const picked = signal<string[]>(['m0', 'm7'])
  const toggle = (id: string) => picked.set(picked().includes(id) ? picked().filter((value) => value !== id) : [...picked(), id])
  return (
    <View class="w-90 max-w-full h-80 rounded-xl border border-border overflow-hidden">
      <SectionList
        testID="sections-checked"
        items={rows}
        rowKey={(m) => m.id}
        section={(m) => m.day}
        layout="preview"
        checked={(m) => picked().includes(m.id)}
        onOpen={(m) => toggle(m.id)}
        renderRow={(m) => ({
          testID: `sections-checked-${m.id}`,
          accessibilityLabel: joinText([m.name, m.time, m.subject]),
          leading: <View class="h-5 justify-center"><CheckMark checked={picked().includes(m.id)} /></View>,
          content: <ListPreview title={m.name} time={m.time} excerpt={m.subject} excerptLines={1} />,
        })}
      />
    </View>
  )
}
```

### Selected and current

selected is a lasting selection (selection fill, read as selected); current is a passing highlight (read as the current item): by default a faint highlight fill that only marks a position; when it is the only indicator of the keyboard’s current item, as in a suggestion list, add currentTone="strong" (the menu-current brand-tinted fill, same as the menu current row, no inset ring). Such rows have no hover fill: move current to the row under the pointer in onPointerMove so only one row lights up. Don’t use onHoverChange for this: once arrow keys scroll the list, a pointer at rest reports hover too and would steal the current item. size="md" is a compact 32 row (lg is the default, named after the control sizes; the old name sm still works).

Phone: selected is a persistent selection (selection fill, announced as selected); current is a temporary highlight (a light highlight fill) for business focus only.

```tsx
import { View, signal } from 'nsh'
import { ListBox, ListRow } from 'nacre-ui'

export function ListSelectedCurrent() {
  const items = ['Hello, how can I help you?', 'One moment, let me check.', 'Thanks for waiting.']
  const current = signal(1)
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <ListBox variant="framed" class="w-75 max-w-full">
        <ListRow testID="sc-selected" title="Hong Kong team (selected)" selected checked onPress={() => {}} />
      </ListBox>
      <ListBox variant="framed" class="w-75 max-w-full">
        {items.map((text, index) => (
          // 指针和方向键移的是同一行：指针停到哪行，当前项就跟到哪行
          <ListRow testID={`sc-current-${index}`} size="md" title={text} current={current() === index} currentTone="strong" onPointerMove={() => current.set(index)} onPress={() => current.set(index)} />
        ))}
      </ListBox>
    </View>
  )
}
```

### Management list

Reorder, rename and delete go in actions, with revealActions="always" to keep them visible; a row without onPress is not a button and has no hover fill, only its actions are pressable.

```tsx
import { signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, IconButton, ListBox, ListRow, TOUCH } from 'nacre-ui'

const remove = (name: string) => `Delete ${name}`

export function ListManage() {
  const all = ['Account opening', 'Transfers', 'Trading']
  const names = signal(all)
  // 删掉一行，键盘焦点交给顶上来的那一行的删除钮；删的是最后一行就交给上一行，全删完交给「恢复」
  const removers = new Map<string, ViewRef>()
  let restore: ViewRef | undefined
  const after = (index: number) => () => (names().length ? removers.get(names()[Math.min(index, names().length - 1)] ?? '') : restore)
  const move = (index: number, offset: -1 | 1) =>
    names.update((list) => {
      const next = [...list]
      const [item] = next.splice(index, 1)
      next.splice(index + offset, 0, item as string)
      return next
    })
  return (
    <If
      when={names().length > 0}
      else={
        <Button size="sm" testID="manage-restore" viewRef={(node) => { restore = node }} returnFocus={() => removers.get(all[0] ?? '')} onPress={() => names.set(all)}>
          Restore
        </Button>
      }
    >
      <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-75 max-w-full'}>
        <Each of={names()} key={(name) => name}>
          {(name, index) => (
            <ListRow
              testID={`manage-${index()}`}
              size="md"
              title={name()}
              revealActions="always"
              actions={
                <>
                  <IconButton icon="chevron-up" size="xs" label={`Move up ${name()}`} testID={`manage-up-${index()}`} disabled={index() === 0} onPress={() => move(index(), -1)} />
                  <IconButton icon="chevron-down" size="xs" label={`Move down ${name()}`} disabled={index() === names().length - 1} onPress={() => move(index(), 1)} />
                  <IconButton icon="trash" size="xs" label={remove(name())} testID={`manage-delete-${index()}`} viewRef={(node) => removers.set(name(), node)} returnFocus={after(index())} onPress={() => names.update((list) => list.filter((v) => v !== name()))} />
                </>
              }
            />
          )}
        </Each>
      </ListBox>
    </If>
  )
}
```

### Drag to reorder

Give createRowReorder ids, label and onMove; the whole row lifts and follows the pointer while the others move aside to show where it will land: a row gives way once the bottom edge of the lifted row passes its middle on the way down, or the top edge on the way up, and releasing lands there. After release the row slides into place, then onMove reports from and to; the caller reorders and saves, and the new order must take effect within that call. From press to release, the drag is cancelled when rows are added, removed, reordered or replaced, reordering becomes unavailable, the window loses focus or Escape is pressed; changing only the text in a row does not cancel it. Releasing outside the list, judged by where it is at that moment and even by a point, changes nothing. Put ReorderHandle in ListRow’s handle: it is at the far left of the row, always visible, with the content to its right; if something else can be grabbed at that edge, move it right with createRowReorder’s handle. The area you can grab is 24 × 24. When enabled is false the handle fades, can’t be dragged, keeps the arrow cursor and its tooltip gives the reason. SectionList takes reorder directly and doesn’t rebuild rows when they move, so look up the current position by item for anything that depends on it, such as a row number, instead of using renderRow’s index; wrap other lists’ scroll container in ReorderArea and each row in ReorderRow, and connect scrollRef, onScroll and scrollValue for auto-scrolling at the edges. The handle works with a mouse only, so always provide Move up and Move down for keyboards and screen readers, ending in the same onMove, like the two buttons at the end of each row here.

Phone: Phones show no handle; reorder with commands such as Move up and Move down.

```tsx
import { View, signal } from 'nsh'
import { createRowReorder, IconButton, ListBox, ListRow, ReorderArea, ReorderHandle, ReorderRow, TOUCH } from 'nacre-ui'

export function ListReorder() {
  const queues = signal([
    { id: 'vip', name: 'High-net-worth desk' },
    { id: 'hk', name: 'HK account opening' },
    { id: 'option', name: 'Options support' },
    { id: 'all', name: 'Global queue' },
  ])
  const move = (from: number, to: number) =>
    queues.update((list) => {
      const next = [...list]
      next.splice(to, 0, ...next.splice(from, 1))
      return next
    })
  const reorder = createRowReorder({
    ids: () => queues().map((queue) => queue.id),
    enabled: () => true,
    label: () => 'Drag to reorder',
    preview: (index) => queues()[index]?.name ?? '',
    onMove: move,
  })
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-70 max-w-full rounded-xl border border-border'}`}>
      <ReorderArea testID="list-reorder" reorder={reorder}>
        <ListBox>
          <Each of={queues()} key={(queue) => queue.id}>
            {(queue, index) => (
              <ReorderRow reorder={reorder} index={index()}>
                <ListRow
                  title={queue().name}
                  handle={<ReorderHandle reorder={reorder} index={index()} testID={`list-reorder-handle-${index()}`} class="top-1.5" />}
                  // 抓手只有鼠标能用；键盘、读屏和手机用这两个按钮，落到同一个 move
                  revealActions="always"
                  actions={
                    // 手机上两个按钮各往外扩到 44，隔 20 才不叠（紧凑密度的按钮 24，各扩 10）
                    <View class={`flex-row items-center ${TOUCH ? 'gap-5' : 'gap-1'}`}>
                      <IconButton icon="chevron-up" size="xs" label={`Move up ${queue().name}`} testID={`list-reorder-up-${queue().id}`} disabled={index() === 0} onPress={() => move(index(), index() - 1)} />
                      <IconButton icon="chevron-down" size="xs" label={`Move down ${queue().name}`} testID={`list-reorder-down-${queue().id}`} disabled={index() === queues().length - 1} onPress={() => move(index(), index() + 1)} />
                    </View>
                  }
                />
              </ReorderRow>
            )}
          </Each>
        </ListBox>
      </ReorderArea>
    </View>
  )
}
```

### Disabled compound row

A disabled row shows at 40% opacity, takes no press and is not in the Tab order.

Phone: When disabled the row content drops to 40% and is not tappable.

```tsx
import { Text } from 'nsh'
import { ListBox, ListRow, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function ListDisabledCompound() {
  return (
    <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-75 max-w-full'}>
      <ListRow
        testID="compound-disabled"
        accessibilityLabel="Archived notice"
        disabled
        onPress={() => {}}
        content={<Text class={`${TEXT_SIZE.body} text-foreground`}>Archived notice</Text>}
      />
    </ListBox>
  )
}
```

### Flush rows

Use variant="flush" for edge-to-edge rows (the old flush prop still works). Each row keeps 16pt of horizontal padding on each side. Add separators if needed. Use the default inset rows to keep space between hovered and selected items.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, joinText, ListRow, TEXT_SIZE, TOUCH } from 'nacre-ui'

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
            variant="flush"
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
import { Avatar, joinText, ListBox, ListRow, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function ListFixedHeight() {
  const rows = [
    { id: 'f1', name: 'Lin Jiayi', preview: 'OK, I will add the documents', at: '14:32' },
    { id: 'f2', name: 'Michael Wong', preview: 'How long does opening an HK account take?', at: 'Yesterday' },
  ]
  const opened = signal('f1')
  const hovered = signal('')
  return (
    <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-75 max-w-full'}>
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
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Move between pressable rows (and trailing actions). A SectionList is one stop: the row under the cursor, then its trailing actions, then out of the list |
| Space / Return | Press the current row |
| Shift+F10 | Open the context menu on the focused row (onContextMenu) |
| ↑ / ↓ | SectionList: move the cursor; with an opened row, open the next one directly |
| Home / End | SectionList: move the cursor to the first / last row; with an opened row, open that one |
| Return | SectionList: open the row under the cursor |

## Accessibility

- A ListRow with onPress is a button, and selected reads as selected; a row without onPress is just text.
- Without accessibilityLabel, a ListRow reads its text; a ListActionRow reads its title by default.
- A trailing action is a separate button whose label names the action and the row (“Delete Valid chats”); if every row just says “Delete”, a listener can’t tell which one goes.
- Disabled rows are not in the Tab order and show at 40% opacity.
- The reorder handle reads its label, or the reason when reordering is unavailable, followed by the row name; it is not in the Tab order, so provide a keyboard command for reordering.
- selected reads as selected and current as the current item (aria-current); they also look different: a selection fill / a highlight fill (with currentTone="strong", the menu-current brand-tinted fill, which selected doesn’t hide).
- Actions are separately named buttons after the row in the Tab order. Include the title, time and visible summary in a custom compound row’s accessible name.
- SectionList headers are level-3 headers so screen readers can jump between groups; the opened row reads as selected and the keyboard cursor row as the current item.
- After deleting a row, move keyboard focus to the delete button of the row that takes its place, or of the previous row when it was the last. When “Load more” has nothing left and goes away, move it to the first new row. Both use returnFocus on the button.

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
| `title` | `string` | — | Title mode: a single-line title (use either this or content). |
| `subtitle` | `string` | — | Second line (group, description). By default two-line rows are 52 on desktop and at least 64 on phones; single-line rows are 36 on desktop and at least 48 on phones. |
| `content` | `JSX.Element` | — | Composite mode: any content (multiline title + summary + tags) in place of title / subtitle. The content sets its own text color and size; the row still manages fill, focus ring and pressed state. Write it directly in the prop (`content={<ListPreview … />}`): content built inside the row can read the row’s selected state (Highlight matches change color on the selected fill); an element stored in a variable first and then passed in is already built and can’t read it. |
| `footer` | `JSX.Element` | — | Bottom info of a composite row with automatic height, such as tags or shortcuts, 4 below the content above. Row actions sit beside its last line, so hover and focus never change the width available to the body above. |
| `leading` | `JSX.Element` | — | Avatar, status dot or icon. In title mode it is centered vertically in the whole row; in composite mode (content) it sits at the top, aligned with the first line. |
| `trailing` | `JSX.Element` | — | Count or status: a fixed-width lane that doesn’t push the text as content changes. It is inside the main press area. For the check of a single-choice list use `checked`. |
| `trailingWidth` | `number` | `16` | Width of the trailing lane. |
| `checked` | `boolean` | — | Single-choice lists: true on the chosen row draws a check at the end (14, in a 16 wide lane right of trailing); false on the others keeps the lane, so the text stays put when the choice changes. Add `selected` for the fill. For lists where several can be picked, put a `CheckMark` in leading instead. |
| `actions` | `JSX.Element` | — | Separate actions (edit, delete, reorder), usually IconButton. They sit at the right end of the row, outside the main press area, so pressing them does not trigger the row, and each is its own Tab stop. By default they appear on hover or when focus is inside the row (revealActions). When they appear on hover they float over the content on a backdrop that matches the row (the color comes from the container through SurfaceToneContext), so the content does not move or rewrap. When they always show (always, or on phones) the main press area makes room for them so text never runs under the buttons. Name the row in each button’s label (“Delete Active chats”). A disabled row does not fade them; disable them one by one. |
| `handle` | `JSX.Element` | — | Reorder handle at the start of the row; put a ReorderHandle here and wrap the row in ReorderRow. Like actions, it is outside the main press area, so pressing it does not trigger the row. The content sits to its right. |
| `revealActions` | `'hover' \| 'always'` | `'hover'` | When actions appear on desktop: hover shows them when hovered or when focus is inside the row, always keeps them visible. Phones always show them. |
| `size` | `'lg' \| 'md' \| 'sm'` | `'lg'` | Named after the control sizes: lg is the default, with single-line rows in title mode at 36 on desktop (growing with content, 52 for two lines) and at least 48 / 64 on phones; md is a compact fixed-height row, 32 on desktop and 44 on phones. `'sm'` is the old name of md (deprecated, use md); it still works and has the same effect. The old `'md'` (36) has been renamed to lg. |
| `height` | `number` | — | Fixed row height (for equal-height rows in virtual lists): the row no longer grows with content or adds vertical padding, and content and leading are centered vertically. When given explicitly it wins, at any size. |
| `selected` | `boolean` | — | Persistent selection (multiselect, the open item): a light fill whose color comes from selectedTone, announced as “Selected”. |
| `selectedTone` | `'neutral' \| 'accent'` | `'neutral'` | Color of the selected fill. neutral is a gray tint; accent is a light tint of the primary color, only for “which one is open” in a main list (conversations, mail), one per screen. Not for menus, multiselect or table rows. |
| `variant` | `'inset' \| 'flush'` | `'inset'` | inset is a rounded row, placed in a ListBox; flush runs edge to edge: no corner radius, 16 horizontal padding, dividers between rows drawn by the caller, row-selected as the selected fill and no accent bar on the left edge. |
| `flush` | `boolean` | — | Deprecated. Use `variant="flush"`. |
| `current` | `boolean` | — | Temporary highlight (business positioning, the current item the keyboard moved to in a suggestion list): announced as “Current item”. See currentTone for its look. |
| `currentTone` | `'subtle' \| 'strong'` | `'subtle'` | How current looks. subtle: a light highlight fill, only for business positioning; when selected is also given, it is drawn as selected. strong: a light menu-current brand fill (no inner ring, same as the current row of a menu), for when the row is the only indicator of the keyboard’s current item in a suggestion list (the row takes no focus, so there is no focus ring to rely on); selected does not override it, the title and secondary text switch to menu-current-foreground, and in composite mode (content) the caller switches text and icons to menu-current-foreground based on current. Light only one row at a time: such rows have no hover fill, so move current in onHoverChange to the row under the pointer. |
| `disabled` | `boolean` | — | Can’t be pressed: the content fades to 40% and leaves the Tab order. End-of-row actions follow their own disabled. |
| `focusable` | `boolean` | — | Set to true to join the Tab order without onPress. With onPress the row is a Tab stop by default. |
| `role` | `'button' \| 'link'` | `'button'` | Screen reader role when onPress is set: button, or link (opens an external page). |
| `onPress` | `() => void` | — | Called on pressing the row, or Space or Enter on it. Without it the row is just a line of text with no hover fill. |
| `selectOnPress` | `boolean` | — | Deprecated. |
| `onContextMenu` | `(e: ContextMenuEvent) => void` | — | Right-click / Shift+F10: open a menu at e.pagePosition. Right-clicks on actions don’t reach this. |
| `onHoverChange` | `(hovered: boolean) => void` | — | Called when the pointer enters or leaves the whole row (actions included). Use it for secondary controls in content that show only on hover; put separate end-of-row actions straight into actions. |
| `onPointerMove` | `() => void` | — | Called when the pointer really moves over the row. Scrolling or new data can bring a row under a pointer at rest; that reports onHoverChange only, not this. Suggestion lists whose current item follows the pointer use it, so once arrow keys scroll the list a pointer at rest does not steal the current item. |
| `onFocus` | `() => void` | — | Called when the main press area gets keyboard focus. |
| `onBlur` | `() => void` | — | Called when the main press area loses keyboard focus. |
| `viewRef` | `(node: ViewRef) => void` | — | Ref of the main press area (scroll into view, focus from code). |
| `tooltip` | `string` | — | Hover tooltip (for composite mode; title mode adds a tooltip for the title automatically). |
| `accessibilityLabel` | `string` | — | Accessible name. Without it the screen reader reads the text in the row. |
| `testID` | `string` | — | Test identifier for the main press area (which takes presses, screen reader and focus). The trailing lane at the end of the row is `${testID}-trailing`, the check is `${testID}-check`. |
| `class` | `string` | — | Layout classes for the outer wrapper of the row (margin, flex). They don’t change colors. |

\* required

### ListBox

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'plain' \| 'framed'` | `'plain'` | plain draws no frame, for sidebars, popovers and scroll areas; framed draws a 1 pt border with the same corner radius as a card, concentric with the rows. |
| `class` | `string` | — | Layout classes for the outer layer (width, margin). |
| `testID` | `string` | — | Test identifier for the outer layer. |
| `children` | `JSX.Element` | — | A group of ListRow or ListActionRow. |

\* required

### ListPreview

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `string` | — | Title on the first line (customer, sender, ticket title): one size larger than body text, weight 600, truncated to one line, shown in full on hover when truncated. |
| `marks` | `JSX.Element` | — | Marks after the title (major, invalid, unread): usually `Tag`, right after the title and never pushed out. |
| `time` | `string` | — | Time at the end of the first line, already formatted by the caller for the grouping (only hours and minutes when grouped by day). It fades while the row actions float in, so it doesn’t overlap the buttons. |
| `timeTooltip` | `string` | — | Tooltip of the time: the full date and time. |
| `subject` | `string` | — | Subject on the second line (category, email subject): body size, weight 500, foreground color, truncated to one line, shown in full on hover when truncated. |
| `status` | `JSX.Element` | — | Status at the end of the subject line: usually `Tag variant="dot"`. Without subject it takes its own line, aligned to the end. |
| `excerpt` | `string` | — | Excerpt (request, message body): small text with relaxed line height in the muted color, at most excerptLines lines, shown in full on hover when truncated. |
| `excerptLines` | `1 \| 2` | `2` | Maximum number of excerpt lines. |
| `details` | `readonly ListPreviewDetail[]` | — | Info lines at the bottom, one per item: a string or array of parts is drawn as one line of small text separated by dots (muted color, tabular figures, full text on hover); an element is placed on its line as is. |
| `keyword` | `string` | — | Search keyword: matches in the title, subject and excerpt are highlighted. |
| `testID` | `string` | — | Parts: `-title` `-time` `-subject` `-excerpt` `-detail-<i>` (starting at 0; the text of a text info line is `-detail-<i>-text`, with dots as in SeparatedText). |
| `class` | `string` | — | Layout escape hatch for the root (width, margin, flex). It doesn’t change colors. |

\* required

### SectionList

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly T[]` | — | All the data, in display order. When appending the next batch, keep the original objects so rows already drawn are not redrawn. |
| `rowKey` | `(item: T) => string \| number` | — | Identifies a record. After the data changes, the current row uses it to find the same record again and the focus stays on that row. Defaults to the record’s id field; records without one need it, or no row is current after a background refresh. |
| `renderRow` * | `(item: T, index: number) => SectionListRow` | — | Draws one item as one row. Called only when scrolled near it. |
| `section` | `(item: T) => string \| undefined` | — | Inserts a sticky group header wherever adjacent items differ in value (grouping by day: Today / Yesterday / Sunday, December 14). Without it there are no groups. |
| `layout` | `'fixed' \| 'preview'` | `'fixed'` | `fixed` is rows of equal height, inset 8 on each side. `preview` is preview rows that grow with their content (ListPreview), inset 12 on each side, with dividers between rows. |
| `dividers` | `boolean` | — | Dividers between rows (also one between a group header and its first row). Hidden when either neighboring row is hovered, selected or the current keyboard row. Drawn by default in preview, not in fixed. |
| `rowHeight` | `number` | `72` | Height of the row itself, with 2 of row spacing above and below. The preview layout uses it only to estimate the scroll position. |
| `active` | `Signal<number \| null>` | — | Keyboard cursor (the row moved with ↑↓). It can be shared with a table view, and the cursor follows when opened changes. When `keyScope` is focus, its faint fill is not drawn while focus is outside the list; the position is still remembered. |
| `opened` | `number \| null` | — | The row that is open (shown in the right panel): selected fill. When not empty, moving with ↑↓ also switches the open row. |
| `checked` | `(item: T, index: number) => boolean` | — | Check mode: when given, it decides selected, opened is no longer considered and the context menu does not appear. |
| `onOpen` | `(item: T, index: number, enter: boolean) => void` | — | Single click, ⏎ (enter is true), and moving rows with ↑↓ when opened is not empty. |
| `onContextMenu` | `(item: T, index: number, at: { x: number; y: number }) => void` | — | Right-click or Shift+F10. `at` is where to open the menu (window coordinates). Not fired in check mode. |
| `onLoadMore` | `() => void` | — | Called (when hasMore is true) on scrolling near the bottom, or when the keyboard cursor or the open row comes within 20 rows of the end. |
| `hasMore` | `boolean` | — | Whether there is more. When there is not, `onLoadMore` is no longer called. |
| `onMovePastStart` | `() => void` | — | ↑ pressed again on the first row: with a search field above the list, give the focus back to it here. |
| `onMovePastEnd` | `() => void` | — | ↓ pressed again on the last row: a list that does not append automatically and pages with “Load more” fetches the next page here, then switches opened to the first item of the new page. |
| `footer` | `JSX.Element` | — | Content at the end of the list that scrolls with it: “Load more”, the skeleton for loading the next page, retry after failure. |
| `hidden` | `boolean` | — | The list is collapsed and out of sight: it does not scroll to follow opened. On expanding, it scrolls to the open row. |
| `keyboard` | `boolean` | `true` | When false, ↑↓ ⏎ Home End are not handled (for example when covered by a drawer). They are also not handled while a popup menu is open or the window is not in front. |
| `keyScope` | `'focus' \| 'page'` | `'focus'` | Where ↑↓ ⏎ Home End work. `focus`: only when focus is on a row of the list, so several lists on one page do not compete for keys. `page`: anywhere on the page unless text is being edited, for a page with this one main list and its detail in the right panel (record pages, mail). |
| `selectOnPress` | `boolean` | — | Deprecated. |
| `handle` | `(handle: SectionListHandle) => void` | — | Receives a few actions: scroll to a row, give focus to a row, go back to the top. |
| `reorder` | `RowReorder` | — | Shows a handle at the start of each row for dragging it to a new position (createRowReorder). Rows are not rebuilt when they move: the index passed to renderRow is the one at build time, so look up the current position by item for anything that changes with it, such as a row number. Only for the preview layout without sections. The handle is `${testID}-handle-${index}`. |
| `testID` | `string` | — | Rows are `${testID}-row-${index}`, group headers `${testID}-section-${label}`, the currently pinned group header `${testID}-pinned-section`, the divider above a row `${testID}-divider-${index}` and the scroll area `${testID}-scroll`. |
| `class` | `string` | — | Layout classes for the scroll area. |

\* required

### ListActionRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `string` | — | Title, on one line. Truncates when it doesn’t fit, and shows in full on hover. |
| `onPress` * | `() => void` | — | Called on pressing the row, or Space or Enter on it (end-of-row action excluded). |
| `action` * | `JSX.Element` | — | Separate action at the end of the row (delete, remove): usually `IconButton size="xs"`, with the row named in its accessible name (“Delete active sessions”). It sits beside the row body, not inside the row button. |
| `size` | `'sm' \| 'lg' \| 'md'` | `'sm'` | Named after the control sizes: sm is 28 with 12 pt text (compact lists in popovers, the default); lg is 36 with 13 pt (same as a single-line ListRow). `'md'` is the old name of lg (deprecated, use lg); it still works and has the same effect. |
| `selected` | `boolean` | — | The item in use now: selected-tint fill, announced as “Selected”. |
| `disabled` | `boolean` | — | Can’t be pressed: the title fades to 40% and leaves the Tab order. The end-of-row action follows its own disabled. |
| `accessibilityLabel` | `string` | — | Accessible name. Without it the title is read. |
| `testID` | `string` | — | Test identifier for the row body (which takes presses, screen reader and focus). |
| `class` | `string` | — | Layout classes for the outer wrapper of the row. They don’t change colors. |

\* required

### ChoiceList

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` * | `readonly ChoiceListOption[]` | — | Candidates, in the order given. |
| `value` * | `readonly string[]` | — | Selected values, kept by the caller. Single selection also uses an array, with at most one value. |
| `onChange` * | `(value: string[]) => void` | — | Called when an item is pressed or a tag is removed, with the whole new set of values. |
| `mode` | `'single' \| 'multiple' \| 'tags'` | `'single'` | single: pressing a row replaces the choice with it. multiple: add or remove row by row, with a checkbox on the left. tags: each row has a checkbox, and the selected ones are listed below as removable tags. |
| `fallbackNames` | `Readonly<Record<string, string>>` | — | Names for values that are selected but not in options (an agent who has left), keyed by value. When there is none, value is shown. |
| `placeholder` * | `string` | — | Gray text in the search field that says what to search for (“Search agents”). |
| `accessibilityLabel` | `string` | — | Accessible name of the search field. When omitted it reads the label of the surrounding `Field`, and otherwise it is “Search” (the placeholder does not count as a name). |
| `emptyText` * | `string` | — | Sentence shown when there are no items or nothing matches the search. |
| `loading` | `boolean` | — | The candidates have not arrived yet: draws a few gray bars and the screen reader says busy. When there are already candidates, they are shown as usual. |
| `loadingText` | `string` | — | Deprecated. Use `loading`. |
| `disabledText` | `string` | — | Reason written at the end of a row that cannot be selected (“Already in list”), two or three words. Not shown in tags mode. |
| `heading` | `string` | — | A line of small text between the search field and the list (“All agents”). |
| `invalid` | `boolean` | — | The choice is wrong: the outer border turns red. Write how to fix it in the error of the surrounding `Field`. |
| `height` | `number` | `220` | Height of the list (pt), not counting the search field and tags. |
| `limit` | `number` | — | Maximum number of items listed; the rest are found by searching. Without it all are listed. |
| `class` | `string` | — | Layout classes (width, margin, flex). |
| `testID` | `string` | — | Test identifier, placed on the outermost layer. The search field is `${testID}-search`, rows are `${testID}-item-value`, in tags mode they are `${testID}-option-value` and `${testID}-tag-value`, and the gray bars are `${testID}-loading`. |

\* required

### TouchAction

| Prop | Type | Default | Description |
|---|---|---|---|
| `accessibilityLabel` | `string` | — | Accessible name, required. When the graphic already contains text, write the same words. |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `onPress` * | `() => void` | — | Called on tap. |
| `testID` | `string` | — | testID of the root of the press area. |
| `disabled` | `boolean` | — | Not pressable: the graphic fades to 40% and the screen reader says disabled. |
| `expanded` | `boolean` | — | Whether the panel it opens is open, announced by the screen reader. Omit it when it does not control expanding. |
| `class` | `string` | — | Layout of the outer layer (the 48 press area) in its parent, such as filling the row (`flex-1 min-w-0`). It does not change the fill or pressed state. |
| `contentClass` | `string` | `'px-1 items-center justify-center'` | Arrangement of the inner layer (the graphic wrapped by the pressed fill). When given, it replaces the default `px-1 items-center justify-center`: for a header area with an avatar and two lines of text write `self-stretch flex-row items-center gap-2 px-1`. |
| `children` * | `JSX.Element` | — | Icon, text or avatar. |

\* required

### TouchGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `PartedText` | — | Group title. For several parts pass an array (“Notes”, “3 items”), and a separator dot is drawn between parts. |
| `hint` | `string` | — | Explanation under the group, a sentence or two. |
| `variant` | `'inset' \| 'plain'` | `'inset'；在 TouchSheet 里是 'plain'，直接铺在面板材质上` | inset is a rounded block inset on both sides (iOS inset grouped). plain spans the full width, with no inset and no rounded corners. |
| `plain` | `boolean` | — | Deprecated. Use `variant="plain"`. |
| `children` | `JSX.Element` | — | A group of TouchRow. |
| `testID` | `string` | — | Test identifier for the root. The rounded block is `${testID}-body`. |
| `class` | `string` | — | Layout classes for the root (margin, width). They don’t change colors. |

\* required

### TouchRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` | `string` | — | Test identifier for the whole row (which takes presses, screen reader and focus). In multiple-choice rows the box on the left is `${testID}-box`. |
| `class` | `string` | — | Layout classes for the root. They don’t change colors. When the row draws its own divider, the root is the layer that wraps the row. |
| `label` | `string` | — | Title. Optional when content is given. |
| `description` | `string` | — | Description or parent path under the title. Long text wraps and the row grows with it. |
| `leading` | `JSX.Element` | — | Start of the row (color dot, icon). The caller sets the width. |
| `detail` | `string` | — | Detail text at the end of the row (current value, number handled), in gray. Same size as the title (the iOS Settings convention, same as the value of TouchValueRow). |
| `detailTone` | `'neutral' \| 'warning' \| 'destructive'` | `'neutral'` | Color of the detail text at the end of the row, for status only: warning is nearly full or full, destructive is failed or overdue. |
| `detailClass` | `string` | — | Deprecated. Use `detailTone`. |
| `trailing` | `JSX.Element` | — | Custom content at the end of the row (a switch). |
| `checked` | `boolean` | — | Whether the row is selected. A single-choice row shows a check mark at the end when selected; a multiple-choice row (`checkRole="checkbox"`) has a box on the left, drawn on unselected rows too. |
| `checkRole` | `'checkbox' \| 'radio'` | `'radio'` | Pick one or several: radio puts a check mark at the end, checkbox puts a box on the left. The screen reader announces the row the same way. |
| `chevron` | `boolean` | — | Leads to the next level: a right arrow. |
| `destructive` | `boolean` | — | Destructive action (sign out, delete): the title is in the destructive color and centered. |
| `disabled` | `boolean` | — | Can’t be pressed: the content fades to 40%; the card fill doesn’t fade. |
| `onPress` | `() => void` | — | Press on the whole row. Without it the row only shows information. |
| `onLongPress` | `() => void` | — | Long press (the openMenu you get when the children of LongPressMenu is a function): the row handles presses itself, so an outer layer never sees the long press and it has to be passed to the row. |
| `pressedByParent` | `boolean` | — | Presses are handled by the outer layer (MenuTrigger with `group` and `touchSeparator()`): the outer layer draws the divider, and the pressed highlight follows it and still spans the full width. |
| `content` | `JSX.Element` | — | Composite content that replaces the title and description column (record card, note, field name + value): 12 above and below, full width, with the start, end and chevron as usual. The content lays itself out, with font sizes from TEXT_SIZE. Give the accessible name through accessibilityLabel; without it the text in the content is read. |
| `accessibilityLabel` | `string` | — | Accessible name. Without it the title and description are read. |
| `separatorByParent` | `boolean` | — | The outer layer handles the divider and left indent: when the row is wrapped by something like LongPressMenu, the outer layer uses `touchSeparator()` to draw the line and take up the 16 on the left, and the row draws no line. A wrapped row is always the only child of the wrapper, so a line it drew itself would be removed by `last:pb-0`, which is why it must be left to the outer layer. Don’t pass it on rows placed directly in TouchGroup. |

\* required

### ReorderArea

| Prop | Type | Default | Description |
|---|---|---|---|
| `reorder` * | `RowReorder` | — | The object returned by createRowReorder, shared with the rows and handles inside. |
| `testID` | `string` | — | Test identifier, set on the outer wrapper. |
| `class` | `string` | — | Layout classes for the outer wrapper, such as `flex-1 min-h-0`. |
| `children` | `JSX.Element` | — | The scroll container that holds the draggable rows. |

\* required

### ReorderRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `reorder` * | `RowReorder` | — | The object returned by createRowReorder, shared with the ReorderArea around the list. |
| `index` * | `number` | — | Current position of the row, starting at 0; it must follow the row when it moves. |
| `class` | `string` | — | Layout classes for the wrapper. |
| `children` | `JSX.Element` | — | One row: a ListRow, plus any divider drawn between rows. |

\* required

### ReorderHandle

| Prop | Type | Default | Description |
|---|---|---|---|
| `reorder` * | `RowReorder` | — | The object returned by createRowReorder, shared with the ReorderArea around the list. |
| `index` * | `number` | — | Current position of the row, starting at 0; it must follow the row when it moves. |
| `class` | `string` | — | Distance from the top of the row, such as `top-2`, to line up with the first line of text. The handle is 24 tall. The horizontal position is handle in createRowReorder. |
| `testID` | `string` | — | Test identifier, set on the handle. |

\* required

## Related

- FilterBar / FilterChip (filter)
- QueryTable (table)
- Disclosure (disclosure)
- ScrollArea (scroll-area)
