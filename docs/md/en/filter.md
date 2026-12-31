# FilterBar / FilterChip

> Use FilterBar with variant="collapsed" to add filters to a records page, or use a standalone FilterChip on a list or card. KeywordSearch submits a search for the chosen field. Single, multi-select and tree choices apply on click; numeric ranges commit on Apply.

Status: stable, Components: FilterBar, FilterChip, KeywordSearch, MultiEditor, TreeEditor, RangeEditor, DateRangeEditor, TextEditor, SkinnedCalendar

## Import

```tsx
import { FilterBar, FilterChip, KeywordSearch, MultiEditor, TreeEditor, RangeEditor, DateRangeEditor, TextEditor, SkinnedCalendar } from 'nacre-ui'
```

## Filter a records page

Place variant="collapsed" with inset above the results. The tool row holds the keyword box, Filter and view controls (controls, such as sort). Active filters sit on a second row as capsules joined by “and”; press one to edit it in place or × to remove it. Filter and “+ Add” open the same picker for reviewing active filters and editing fields (ADR 0036). Pass onClear to show “Clear Filter” next to “+ Add”. Both actions wrap together. Set keywordField and onKeywordField to search text fields from the keyword box on Return. Omit inset inside a card or drawer.

```tsx
import { View, computed, signal } from 'nsh'
import { Button, EmptyState, FilterBar, QueryTable, TouchGroup, TouchRow, TOUCH, joinText } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'

const issueTypes = () => [
  { value: 'open', label: 'Account opening' },
  { value: 'deposit', label: 'Deposit' },
  { value: 'withdraw', label: 'Withdrawal' },
  { value: 'trade', label: 'Trading' },
  { value: 'security', label: 'Account security' },
]

const fits = (type: FilterField['type'], want: string, have: string) => {
  if (type === 'text' || type === 'int') return have.toLowerCase().includes(want.trim().toLowerCase())
  if (type === 'multi') return want.split(',').some((value) => have.split(',').includes(value))
  if (type === 'select') return have === want
  const [from = '', to = ''] = want.split(',')
  if (type === 'intRange') return (!from || Number(have) >= Number(from)) && (!to || Number(have) <= Number(to))
  return (!from || have >= from) && (!to || have <= to)
}

function FilteredRows(props: { testID: string; fields: FilterField[]; values: FilterValues; rows: Record<string, string>[]; widths: Record<string, number>; onClear: () => void }) {
  const shown = Object.keys(props.widths).map((key) => props.fields.find((field) => field.key === key)!)
  const found = computed(() => props.rows
    .filter((row) => props.fields.every(({ key, type }) => !props.values[key] || fits(type, props.values[key]!, row[key] ?? '')))
    .map((row): Record<string, string> & { id: string } => ({ id: row[shown[0]!.key]!, ...Object.fromEntries(shown.map(({ key, options }) => [key, options?.find((option) => option.value === row[key])?.label ?? row[key]!])) })))
  const text = (row: Record<string, string>, at: number) => row[shown[at]!.key]!
  return (
    <If when={TOUCH} else={
      <QueryTable testID={props.testID} sizing="content" keyboard={false} rows={found()} onClearFilters={Object.values(props.values).some(Boolean) ? props.onClear : undefined}
        columns={shown.map(({ key, label }) => ({ key, title: label, width: props.widths[key]! }))} />
    }>
      <If when={found().length > 0} else={
        <EmptyState size="sm" title="No matching records"
          action={<Button size="sm" onPress={props.onClear}>Clear filters</Button>} />
      }>
        <TouchGroup testID={props.testID} variant="plain">
          <Each of={found()} key={(row) => row.id}>{(row) => <TouchRow label={row().id} description={joinText([text(row(), 2), text(row(), 3)])} detail={text(row(), shown.length - 1)} />}</Each>
        </TouchGroup>
      </If>
    </If>
  )
}

const ticketFields = (): FilterField[] => [
  { key: 'ticket', label: 'Ticket ID', type: 'text' },
  { key: 'account', label: 'Account ID', type: 'int' },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { value: 'open', label: 'In progress' },
      { value: 'closed', label: 'Closed' },
    ],
  },
  { key: 'issue', label: 'Issue type', type: 'multi', options: issueTypes() },
  { key: 'createdOn', label: 'Created on', type: 'dateRange' },
]

const TICKETS = [
  { ticket: 'T1042', account: '80012231', status: 'open', issue: 'deposit', createdOn: '2026-12-28' },
  { ticket: 'T1041', account: '80010457', status: 'open', issue: 'withdraw', createdOn: '2026-12-27' },
  { ticket: 'T1039', account: '80012231', status: 'closed', issue: 'open', createdOn: '2026-12-24' },
  { ticket: 'T1036', account: '80023908', status: 'open', issue: 'trade', createdOn: '2026-12-22' },
  { ticket: 'T1035', account: '80010457', status: 'closed', issue: 'deposit', createdOn: '2026-12-19' },
  { ticket: 'T1031', account: '80031176', status: 'closed', issue: 'security', createdOn: '2026-12-15' },
]

const TICKET_WIDTHS = { ticket: 88, account: 104, status: 96, issue: 120, createdOn: 112 }

export function FilterBarCollapsed() {
  const fields = ticketFields()
  const values = signal<FilterValues>({ status: 'open' })
  const keyword = signal('ticket')
  return (
    <View testID="filter-collapsed" class={TOUCH ? 'w-full gap-3' : 'rounded-xl border border-border overflow-hidden'}>
      <FilterBar variant="collapsed" inset fields={fields} values={values()} onChange={(next) => values.set(next)} onClear={() => values.set({})}
        keywordField={keyword()} onKeywordField={(key) => keyword.set(key)} />
      <FilteredRows testID="filter-collapsed-rows" fields={fields} values={values()} rows={TICKETS} widths={TICKET_WIDTHS} onClear={() => values.set({})} />
    </View>
  )
}
```

## Examples

### Inline fields

The default inline variant puts text and integer fields into KeywordSearch and shows other fields as individual chips. On phones, refresh, clear and export stay on the right of the first row. When an option chip is too wide, it shows the field name and selection count, such as “Issue type 2”. Tap to see all options. Both ends of a date range stay visible. More keeps its own tap area clear of the actions. fields describes the fields and values maps field keys to string values.

```tsx
import { View, computed, signal } from 'nsh'
import { Button, EmptyState, FilterBar, QueryTable, TouchGroup, TouchRow, TOUCH, joinText } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'

const issueTypes = () => [
  { value: 'open', label: 'Account opening' },
  { value: 'deposit', label: 'Deposit' },
  { value: 'withdraw', label: 'Withdrawal' },
  { value: 'trade', label: 'Trading' },
  { value: 'security', label: 'Account security' },
]

const fits = (type: FilterField['type'], want: string, have: string) => {
  if (type === 'text' || type === 'int') return have.toLowerCase().includes(want.trim().toLowerCase())
  if (type === 'multi') return want.split(',').some((value) => have.split(',').includes(value))
  if (type === 'select') return have === want
  const [from = '', to = ''] = want.split(',')
  if (type === 'intRange') return (!from || Number(have) >= Number(from)) && (!to || Number(have) <= Number(to))
  return (!from || have >= from) && (!to || have <= to)
}

function FilteredRows(props: { testID: string; fields: FilterField[]; values: FilterValues; rows: Record<string, string>[]; widths: Record<string, number>; onClear: () => void }) {
  const shown = Object.keys(props.widths).map((key) => props.fields.find((field) => field.key === key)!)
  const found = computed(() => props.rows
    .filter((row) => props.fields.every(({ key, type }) => !props.values[key] || fits(type, props.values[key]!, row[key] ?? '')))
    .map((row): Record<string, string> & { id: string } => ({ id: row[shown[0]!.key]!, ...Object.fromEntries(shown.map(({ key, options }) => [key, options?.find((option) => option.value === row[key])?.label ?? row[key]!])) })))
  const text = (row: Record<string, string>, at: number) => row[shown[at]!.key]!
  return (
    <If when={TOUCH} else={
      <QueryTable testID={props.testID} sizing="content" keyboard={false} rows={found()} onClearFilters={Object.values(props.values).some(Boolean) ? props.onClear : undefined}
        columns={shown.map(({ key, label }) => ({ key, title: label, width: props.widths[key]! }))} />
    }>
      <If when={found().length > 0} else={
        <EmptyState size="sm" title="No matching records"
          action={<Button size="sm" onPress={props.onClear}>Clear filters</Button>} />
      }>
        <TouchGroup testID={props.testID} variant="plain">
          <Each of={found()} key={(row) => row.id}>{(row) => <TouchRow label={row().id} description={joinText([text(row(), 2), text(row(), 3)])} detail={text(row(), shown.length - 1)} />}</Each>
        </TouchGroup>
      </If>
    </If>
  )
}

const ticketFields = (): FilterField[] => [
  { key: 'ticket', label: 'Ticket ID', type: 'text' },
  { key: 'account', label: 'Account ID', type: 'int' },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { value: 'open', label: 'In progress' },
      { value: 'closed', label: 'Closed' },
    ],
  },
  { key: 'issue', label: 'Issue type', type: 'multi', options: issueTypes() },
  { key: 'createdOn', label: 'Created on', type: 'dateRange' },
]

const TICKETS = [
  { ticket: 'T1042', account: '80012231', status: 'open', issue: 'deposit', createdOn: '2026-12-28' },
  { ticket: 'T1041', account: '80010457', status: 'open', issue: 'withdraw', createdOn: '2026-12-27' },
  { ticket: 'T1039', account: '80012231', status: 'closed', issue: 'open', createdOn: '2026-12-24' },
  { ticket: 'T1036', account: '80023908', status: 'open', issue: 'trade', createdOn: '2026-12-22' },
  { ticket: 'T1035', account: '80010457', status: 'closed', issue: 'deposit', createdOn: '2026-12-19' },
  { ticket: 'T1031', account: '80031176', status: 'closed', issue: 'security', createdOn: '2026-12-15' },
]

const TICKET_WIDTHS = { ticket: 88, account: 104, status: 96, issue: 120, createdOn: 112 }

export function FilterBarUsage() {
  const fields = ticketFields()
  const values = signal<FilterValues>({})
  const keyword = signal('ticket')
  return (
    <View testID="filter-inline" class={TOUCH ? 'w-full gap-3' : 'rounded-xl border border-border overflow-hidden'}>
      <FilterBar inset fields={fields} values={values()} onChange={(next) => values.set(next)} onClear={() => values.set({})}
        keywordField={keyword()} onKeywordField={(key) => keyword.set(key)} />
      <FilteredRows testID="filter-inline-rows" fields={fields} values={values()} rows={TICKETS} widths={TICKET_WIDTHS} onClear={() => values.set({})} />
    </View>
  )
}
```

### Chips and editors

With a value, a chip reads “Label: value”: long values are truncated with the full text on hover, and multi / tree read “first item +N”. Multi and tree apply on each click and keep the editor open, ranges take effect after “Apply”; dates offer presets or a range picked on the calendar. A text field with chip: true uses TextEditor and commits on Return. DateRangeEditor uses SkinnedCalendar for the localized calendar.

Phone: On phones chips are 32 pills with a 44 tap area; long values truncate (open the editor to see them in full). Multi, tree and range editors apply only after “Apply”.

```tsx
import { View, signal } from 'nsh'
import { FilterChip } from 'nacre-ui'
import type { FilterField } from 'nacre-ui'

const issueTypes = () => [
  { value: 'open', label: 'Account opening' },
  { value: 'deposit', label: 'Deposit' },
  { value: 'withdraw', label: 'Withdrawal' },
  { value: 'trade', label: 'Trading' },
  { value: 'security', label: 'Account security' },
]

const teams = () => [
  { value: 'cs', label: 'Customer Service Center' },
  { value: 'cs-hk', label: 'Hong Kong team', parent: 'cs' },
  { value: 'cs-sg', label: 'Singapore team', parent: 'cs' },
  { value: 'compliance', label: 'Compliance' },
  { value: 'aml', label: 'AML team', parent: 'compliance' },
]

function Chip(props: { field: FilterField; initial: string; disabledReason?: string; size?: 'xs' | 'sm' }) {
  const value = signal(props.initial)
  const open = signal(false)
  return (
    <FilterChip
      size={props.size}
      field={props.field}
      value={value()}
      disabledReason={props.disabledReason}
      open={open()}
      onOpenChange={(next) => open.set(next)}
      onChange={(next) => value.set(next ?? '')}
      onRemove={() => value.set('')}
    />
  )
}

export function FilterChipEditors() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Chip
        field={{ key: 'customerName', label: 'Customer name', type: 'text', chip: true }}
        initial="Acme Securities (Hong Kong) Limited Institutional Client Services High-Net-Worth Dedicated Line"
      />
      <Chip field={{ key: 'issueType', label: 'Issue type', type: 'multi', options: issueTypes() }} initial="deposit,withdraw,trade" />
      <Chip field={{ key: 'ownerTeam', label: 'Team', type: 'tree', options: teams() }} initial="cs-hk" />
      <Chip field={{ key: 'waitMinutes', label: 'Queue time', type: 'intRange' }} initial="5," />
      <Chip field={{ key: 'createdRange', label: 'Created on', type: 'dateRange' }} initial="2026-11-01,2026-11-20" />
    </View>
  )
}
```

### States

An empty chip has only an outline; with a value it gets a fill, and a clear button appears on the right on hover or focus. required chips have no clear button; disabled chips can be neither opened nor cleared, and disabledReason explains why.

Phone: Empty chips are outlined; with a value they fill and always show a clear button; required chips have no clear; disabled chips can’t be opened or cleared.

```tsx
import { View, signal } from 'nsh'
import { FilterChip } from 'nacre-ui'
import type { FilterField } from 'nacre-ui'

function Chip(props: { field: FilterField; initial: string; disabledReason?: string; size?: 'xs' | 'sm' }) {
  const value = signal(props.initial)
  const open = signal(false)
  return (
    <FilterChip
      size={props.size}
      field={props.field}
      value={value()}
      disabledReason={props.disabledReason}
      open={open()}
      onOpenChange={(next) => open.set(next)}
      onChange={(next) => value.set(next ?? '')}
      onRemove={() => value.set('')}
    />
  )
}

export function FilterChipStates() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Chip
        field={{ key: 'channelType', label: 'Channel', type: 'select', options: [{ value: 'app', label: 'App' }, { value: 'web', label: 'Web' }] }}
        initial=""
      />
      <Chip field={{ key: 'period', label: 'Period', type: 'dateRange', required: true }} initial="2026-11-01,2026-11-24" />
      <Chip field={{ key: 'market', label: 'Market', type: 'select', disabled: true, options: [{ value: 'hk', label: 'HK stocks' }] }} initial="hk"
        disabledReason="This account trades HK stocks only" />
    </View>
  )
}
```

### Use FilterChip on its own

size="xs" is 20 high with caption text, for a row of small text inside a panel or card (the record filters in the right panel); filter bars keep the default sm. clearOnReselect clears a single choice when its selected option is picked again. A disabled chip takes disabledReason, shown on hover to explain why it can’t be used. The value model is unchanged: multi is still a comma-joined string, and converting to and from arrays stays with the caller.

Phone: On phones xs is a 28 pill with 12 pt text; clearOnReselect and the value model work as on desktop.

```tsx
import { View, signal } from 'nsh'
import { FilterChip } from 'nacre-ui'

export function FilterChipCompact() {
  const channel = signal('app')
  const channelOpen = signal(false)
  const status = signal('')
  const statusOpen = signal(false)
  const statuses = () => [
    { value: 'resolved', label: 'Resolved', tone: 'success' as const },
    { value: 'unresolved', label: 'Unresolved', tone: 'destructive' as const },
  ]
  return (
    <View class="flex-row flex-wrap items-center gap-1">
      <FilterChip
        testID="filter-compact-channel"
        size="xs"
        clearOnReselect
        field={{ key: 'compactChannel', label: 'Channel', type: 'select', options: [{ value: 'app', label: 'App' }, { value: 'web', label: 'Web' }] }}
        value={channel()}
        open={channelOpen()}
        onOpenChange={(next) => channelOpen.set(next)}
        onChange={(next) => channel.set(next ?? '')}
        onRemove={() => channel.set('')}
      />
      <FilterChip
        testID="filter-compact-status"
        size="xs"
        field={{ key: 'compactStatus', label: 'Status', type: 'multi', options: statuses() }}
        value={status()}
        open={statusOpen()}
        onOpenChange={(next) => statusOpen.set(next)}
        onChange={(next) => status.set(next ?? '')}
        onRemove={() => status.set('')}
      />
      <FilterChip
        testID="filter-compact-locked"
        size="xs"
        field={{ key: 'compactLocked', label: 'End reason', type: 'multi', disabled: true, options: statuses() }}
        disabledReason="Only AI chats have an end reason"
        value=""
        open={false}
        onOpenChange={() => {}}
        onChange={() => {}}
        onRemove={() => {}}
      />
    </View>
  )
}
```

### Editors

The editors behind a chip, which can also go into your own popover. Values use the same strings as FilterBar’s values. Checkable editors apply on each click. Text and ranges apply when submitted; when Min is greater than max, the editor says so and can’t be applied. Dates open on the month of the start date, and withTime adds times; an end before the start on the same day is handled the same way. Outside a popover, pass autoFocus={false} so the editor doesn’t take keyboard focus. Multi-select is a Combobox, which always takes focus when it appears, so here it shows on press.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, DateRangeEditor, MultiEditor, RangeEditor, TEXT_SIZE, TextEditor, TreeEditor } from 'nacre-ui'

const issueTypes = () => [
  { value: 'open', label: 'Account opening' },
  { value: 'deposit', label: 'Deposit' },
  { value: 'withdraw', label: 'Withdrawal' },
  { value: 'trade', label: 'Trading' },
  { value: 'security', label: 'Account security' },
]

const teams = () => [
  { value: 'cs', label: 'Customer Service Center' },
  { value: 'cs-hk', label: 'Hong Kong team', parent: 'cs' },
  { value: 'cs-sg', label: 'Singapore team', parent: 'cs' },
  { value: 'compliance', label: 'Compliance' },
  { value: 'aml', label: 'AML team', parent: 'compliance' },
]

function Panel(props: { title: string; inset?: boolean; children: JSX.Element }) {
  return (
    <View class="max-w-full gap-2">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{props.title}</Text>
      <View class="self-start max-w-full rounded-lg border border-border bg-popover" classList={{ 'p-3': props.inset === true }}>{props.children}</View>
    </View>
  )
}

export function FilterEditors() {
  const issue = signal('deposit,trade')
  const team = signal('cs-hk')
  const wait = signal('5,30')
  const applied = signal('')
  const name = signal('')
  const created = signal('2026-11-03,2026-11-20')
  const opened = signal('2026-11-03 09:00,2026-11-04 18:00')
  /** 多选编辑器一挂上就拿键盘焦点，点了再放出来，页面打开时不跳 */
  const multi = signal(false)
  const keep = (set: (value: string) => void) => (value: string | undefined) => set(value ?? '')
  const idle = () => {}
  const longTeams = () => [
    { value: 'intl', label: 'International and Institutional Client Joint Service Center' },
    { value: 'intl-hk', label: 'Hong Kong high-net-worth line (night shift)', parent: 'intl' },
  ]
  return (
    <View class="gap-6">
      <View class="flex-row flex-wrap items-start gap-6">
        <Panel title="Tree">
          <TreeEditor testID="editor-tree" autoFocus={false} field={{ key: 'editor-tree', label: 'Team', type: 'tree', options: teams() }} value={team()} onChange={keep(team.set)} onDone={idle} />
        </Panel>
        <Panel title="Tree, long names">
          <TreeEditor testID="editor-tree-long" autoFocus={false} field={{ key: 'editor-tree-long', label: 'Shift', type: 'tree', options: longTeams() }} value="" onChange={idle} onDone={idle} />
        </Panel>
        <If
          when={multi()}
          else={<Button testID="editor-multi-show" size="sm" variant="outline" onPress={() => multi.set(true)}>Show the multi-select editor</Button>}
        >
          <Panel title="Multi-select, no options">
            <MultiEditor testID="editor-multi-empty" field={{ key: 'editor-multi-empty', label: 'Tags', type: 'multi', options: [] }} value="" onChange={idle} onDone={idle} />
          </Panel>
          <Panel title="Multi-select">
            <MultiEditor testID="editor-multi" field={{ key: 'editor-multi', label: 'Issue type', type: 'multi', options: issueTypes() }} value={issue()} onChange={keep(issue.set)} onDone={idle} />
          </Panel>
        </If>
      </View>
      <View class="flex-row flex-wrap items-start gap-6">
        <Panel inset title="Text">
          <TextEditor testID="editor-text" autoFocus={false} field={{ key: 'editor-text', label: 'Customer name', type: 'text' }} value={name()} onChange={keep(name.set)} onDone={idle} />
        </Panel>
        <Panel inset title="Number range">
          <RangeEditor testID="editor-range" autoFocus={false} field={{ key: 'editor-range', label: 'Queue time', type: 'intRange' }} value={wait()} onChange={keep(wait.set)} onDone={() => applied.set(wait())} />
        </Panel>
        <Panel inset title="Number range, reversed">
          <RangeEditor testID="editor-range-reversed" autoFocus={false} field={{ key: 'editor-range-reversed', label: 'Call length', type: 'intRange' }} value="30,10" onChange={idle} onDone={idle} />
        </Panel>
      </View>
      <View class="flex-row flex-wrap items-start gap-6">
        <Panel inset title="Date range">
          <DateRangeEditor
            testID="editor-date"
            value={created()}
            presets={[
              { id: 'nov', label: 'November', value: '2026-11-01,2026-11-30' },
              { id: 'first', label: 'Nov 3 to 20', value: '2026-11-03,2026-11-20' },
            ]}
            onApply={keep(created.set)}
          />
        </Panel>
        <Panel inset title="With time">
          <DateRangeEditor testID="editor-datetime" withTime value={opened()} presets={[]} onApply={keep(opened.set)}
            footnote={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Up to 90 days at a time</Text>} />
        </Panel>
        <Panel inset title="With time, end before start">
          <DateRangeEditor testID="editor-datetime-reversed" withTime value="2026-11-12 18:00,2026-11-12 09:00" presets={[]} onApply={idle} />
        </Panel>
      </View>
    </View>
  )
}
```

### Calendar

Use SkinnedCalendar when you need only the calendar, without presets or Apply. It picks one day, or a range with range. Today has an outline, selected days are solid, days in between have a soft fill, and days from the neighboring months are lighter. Days after maxDate can’t be picked. Pressing the month or year in the title switches to a table of months or years of the same size. Date rows slide in from the right for the next month and from the left for the previous month. The heading, arrows and weekday labels stay put.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { SkinnedCalendar, TEXT_SIZE } from 'nacre-ui'

function Panel(props: { title: string; inset?: boolean; children: JSX.Element }) {
  return (
    <View class="max-w-full gap-2">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{props.title}</Text>
      <View class="self-start max-w-full rounded-lg border border-border bg-popover" classList={{ 'p-3': props.inset === true }}>{props.children}</View>
    </View>
  )
}

export function SkinnedCalendarUsage() {
  const day = signal<string | null>('2026-11-12')
  const range = signal<[string, string] | null>(['2026-11-09', '2026-11-18'])
  return (
    <View class="flex-row flex-wrap items-start gap-6">
      <Panel inset title="One day, nothing after the 20th">
        <SkinnedCalendar testID="calendar-day" value={day()} defaultMonth="2026-11-01" maxDate="2026-11-20" onChange={(next) => day.set(typeof next === 'string' ? next : null)} />
      </Panel>
      <Panel inset title="A range">
        <SkinnedCalendar testID="calendar-range" range value={range()} defaultMonth="2026-11-01" onChange={(next) => range.set(Array.isArray(next) ? [next[0]!, next[1]!] : null)} />
      </Panel>
    </View>
  )
}
```

### KeywordSearch

Merges several text fields into one search box, with a switch on the left for which one to search; it queries on Return and on clear, and int fields accept digits only. FilterBar has it built in; use it directly only on its own.

Phone: Several text fields share one search box, with a switcher on the left; it searches when you tap the keyboard’s search key or clear it, and int fields accept digits only.

```tsx
import { Text, View, signal } from 'nsh'
import { KeywordSearch, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'

export function KeywordSearchUsage() {
  const fields: FilterField[] = [
    { key: 'nickname', label: 'Nickname', type: 'text' },
    { key: 'accountNo', label: 'Account ID', type: 'int' },
  ]
  const values = signal<FilterValues>({})
  const field = signal('nickname')
  return (
    <View class="gap-2">
      <KeywordSearch fields={fields} field={field()} onField={(key) => field.set(key)} values={values()} onSearch={(next) => values.set(next)} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Query: ${Object.entries(values()).map(([key, value]) => `${key}=${value}`).join(', ') || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### When chips don’t fit

Chips stay on one row by default, and the ones that don’t fit go into “More N”, which expands on click and collapses on a second click; chips with a value always stay in the visible row, and pinned ones are kept first. memoryKey remembers the expanded state per page for the current run.

```tsx
import { View, computed, signal } from 'nsh'
import { Button, EmptyState, FilterBar, QueryTable, TouchGroup, TouchRow, TOUCH, joinText } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'

const fits = (type: FilterField['type'], want: string, have: string) => {
  if (type === 'text' || type === 'int') return have.toLowerCase().includes(want.trim().toLowerCase())
  if (type === 'multi') return want.split(',').some((value) => have.split(',').includes(value))
  if (type === 'select') return have === want
  const [from = '', to = ''] = want.split(',')
  if (type === 'intRange') return (!from || Number(have) >= Number(from)) && (!to || Number(have) <= Number(to))
  return (!from || have >= from) && (!to || have <= to)
}

function FilteredRows(props: { testID: string; fields: FilterField[]; values: FilterValues; rows: Record<string, string>[]; widths: Record<string, number>; onClear: () => void }) {
  const shown = Object.keys(props.widths).map((key) => props.fields.find((field) => field.key === key)!)
  const found = computed(() => props.rows
    .filter((row) => props.fields.every(({ key, type }) => !props.values[key] || fits(type, props.values[key]!, row[key] ?? '')))
    .map((row): Record<string, string> & { id: string } => ({ id: row[shown[0]!.key]!, ...Object.fromEntries(shown.map(({ key, options }) => [key, options?.find((option) => option.value === row[key])?.label ?? row[key]!])) })))
  const text = (row: Record<string, string>, at: number) => row[shown[at]!.key]!
  return (
    <If when={TOUCH} else={
      <QueryTable testID={props.testID} sizing="content" keyboard={false} rows={found()} onClearFilters={Object.values(props.values).some(Boolean) ? props.onClear : undefined}
        columns={shown.map(({ key, label }) => ({ key, title: label, width: props.widths[key]! }))} />
    }>
      <If when={found().length > 0} else={
        <EmptyState size="sm" title="No matching records"
          action={<Button size="sm" onPress={props.onClear}>Clear filters</Button>} />
      }>
        <TouchGroup testID={props.testID} variant="plain">
          <Each of={found()} key={(row) => row.id}>{(row) => <TouchRow label={row().id} description={joinText([text(row(), 2), text(row(), 3)])} detail={text(row(), shown.length - 1)} />}</Each>
        </TouchGroup>
      </If>
    </If>
  )
}

export function FilterBarOverflow() {
  const option = (value: string, label = value) => ({ value, label })
  const fields: FilterField[] = [
    { key: 'sessionId', label: 'Chat ID', type: 'text' },
    {
      key: 'agentName',
      label: 'Agent',
      type: 'select',
      options: [option('林嘉怡', 'Lin Jiayi'), option('陈智源', 'Chen Zhiyuan')],
      pinned: true,
    },
    { key: 'source', label: 'Source', type: 'select', options: [option('App'), option('网页', 'Web'), option('WhatsApp')] },
    {
      key: 'priority',
      label: 'Priority',
      type: 'select',
      options: [option('高', 'High'), option('中', 'Medium'), option('低', 'Low')],
    },
    {
      key: 'region',
      label: 'Region',
      type: 'select',
      options: [option('香港', 'Hong Kong'), option('新加坡', 'Singapore'), option('美国', 'United States')],
    },
    { key: 'language', label: 'Language', type: 'select', options: [option('中文', 'Chinese'), option('English')] },
    {
      key: 'satisfaction',
      label: 'Satisfaction',
      type: 'select',
      options: [option('满意', 'Satisfied'), option('一般', 'Neutral'), option('不满意', 'Dissatisfied')],
    },
    {
      key: 'tagName',
      label: 'Tags',
      type: 'multi',
      options: [option('开户', 'Account opening'), option('入金', 'Deposit'), option('投诉', 'Complaint')],
    },
    { key: 'duration', label: 'Duration (min)', type: 'intRange', required: true },
    { key: 'closedAt', label: 'Closed at', type: 'dateTimeRange' },
  ]
  const values = signal<FilterValues>({})
  const keywordField = signal('sessionId')
  const chats = [
    { sessionId: 'C2042', agentName: '林嘉怡', source: 'App', priority: '高', region: '香港', language: '中文', satisfaction: '满意', tagName: '入金', duration: '12', closedAt: '2026-12-28 10:32' },
    { sessionId: 'C2040', agentName: '陈智源', source: '网页', priority: '中', region: '新加坡', language: 'English', satisfaction: '一般', tagName: '开户', duration: '8', closedAt: '2026-12-28 09:15' },
    { sessionId: 'C2037', agentName: '林嘉怡', source: 'WhatsApp', priority: '低', region: '香港', language: '中文', satisfaction: '满意', tagName: '开户', duration: '21', closedAt: '2026-12-27 18:04' },
    { sessionId: 'C2035', agentName: '陈智源', source: 'App', priority: '高', region: '美国', language: 'English', satisfaction: '不满意', tagName: '投诉', duration: '34', closedAt: '2026-12-27 14:50' },
  ]
  return (
    <View testID="filter-overflow" class={TOUCH ? 'w-full gap-3' : 'rounded-xl border border-border overflow-hidden'}>
      <FilterBar
        inset
        fields={fields}
        values={values()}
        onChange={(next) => values.set(next)}
        keywordField={keywordField()}
        onKeywordField={(key) => keywordField.set(key)}
        memoryKey="docs-filter-overflow"
        onClear={() => values.set({})}
      />
      <FilteredRows testID="filter-overflow-rows" fields={fields} values={values()} rows={chats} onClear={() => values.set({})}
        widths={{ sessionId: 100, agentName: 116, source: 96, priority: 88, satisfaction: 108, closedAt: 140 }} />
    </View>
  )
}
```

### Many filters and narrow containers

The same filters in both variants, at full width and at 360. Required filters have no × and disabled ones can’t be changed. When space runs out, filters wrap and the keyword box gives up width first. With loading, Refresh spins in place.

```tsx
import { View, signal } from 'nsh'
import { FilterBar, IconButton } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'

const issueTypes = () => [
  { value: 'open', label: 'Account opening' },
  { value: 'deposit', label: 'Deposit' },
  { value: 'withdraw', label: 'Withdrawal' },
  { value: 'trade', label: 'Trading' },
  { value: 'security', label: 'Account security' },
]

export function FilterBarStates() {
  const fields = (): FilterField[] => [
    { key: 'ticket', label: 'Ticket ID', type: 'text' },
    { key: 'account', label: 'Account ID', type: 'int' },
    { key: 'issue', label: 'Issue type', type: 'multi', options: issueTypes() },
    { key: 'wait', label: 'Queue time', type: 'intRange' },
    { key: 'createdOn', label: 'Created on', type: 'dateRange', required: true },
    { key: 'market', label: 'Market', type: 'select', disabled: true, options: [{ value: 'hk', label: 'HK stocks' }] },
  ]
  const initial = { issue: 'deposit,trade', wait: '5,30', createdOn: '2026-11-01,2026-11-20', market: 'hk' }
  const bar = (variant: 'inline' | 'collapsed', full: boolean) => {
    const values = signal<FilterValues>(initial)
    const keyword = signal('ticket')
    const loading = signal(false)
    return (
      <View testID={`filter-states-${variant}${full ? '' : '-narrow'}`} class={full ? 'rounded-xl border border-border' : 'w-90 max-w-full rounded-xl border border-border'}>
        <FilterBar variant={variant} inset fields={fields()} values={values()} onChange={values.set} keywordField={keyword()} onKeywordField={keyword.set}
          loading={loading()} onRefresh={() => { loading.set(true); setTimeout(() => loading.set(false), 1500) }} onClear={() => values.set({ createdOn: initial.createdOn, market: initial.market })}
          trailing={full ? <IconButton icon="download" label="Export" /> : undefined} />
      </View>
    )
  }
  return (
    <View class="gap-6">
      {bar('collapsed', true)}
      {bar('inline', true)}
      <View class="flex-row flex-wrap items-start gap-6">
        {bar('collapsed', false)}
        {bar('inline', false)}
      </View>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Move between the search box, chips, “More” and Refresh / Clear |
| Tab / Shift+Tab | In the Filter panel: focus starts in the search box; going back reaches the × of each active condition, the condition itself, then “Clear filters”, and in the second step “Back”. Moving past either end closes the panel |
| Return | In the search box, text editor or range editor: submit |
| Backspace / Delete | Clear the focused chip’s value (except required and disabled chips) |
| ↑ ↓ / Home / End | Change the current row in the tree editor. When opened with the pointer no row is highlighted; the first press highlights the first row |
| ← → | Collapse or expand the current row in the tree editor; when already collapsed go to the parent, when already expanded go to the first child. With text in the search box, these move the caret |
| Space / Return | Check the current row in the tree editor; use Return while focus is in the search box |
| ← → ↑ ↓ / Page Up / Page Down | In the calendar, move by a day, a week or a month; Return or Space picks the day |
| Esc | Close the editor and return focus to the chip |

## Accessibility

- A chip’s screen reader name is “Label: value” (“Issue type: Deposit +2”); an empty chip reads only its label.
- The clear button reads “Clear”; the field switch on the left of the keyword search reads as a button named after the current field.
- While an editor is open, the table’s global ↑↓ ⏎ go to the editor.
- The tree editor is a single Tab stop and announces each row’s name and checked state as you move. Number and time inputs include the field name (“Queue time Min”, “Start Time”).
- A chip reads as a button and reports expanded; a disabled chip reads as disabled, with disabledReason as its hover tip.
- Clearing a condition from the keyboard keeps the focus: on the chip when the chip stays; on the next condition, or the previous one, when it goes away or folds into “More”; and when none are left, on “Filter”, or on “More” in inline mode.

## Do / Don’t

**Do**

- Update results when the field editor commits its value
- Truncate long values and show the full text on hover
- In inline mode, pin common fields to prioritize them in the first row
- Offer “Clear filters” in the table when there are no results

**Don’t**

- Build filters as a form with a Search button
- Make required filters clearable
- Put two filter bars on one page

## API

### FilterBar

| Prop | Type | Default | Description |
|---|---|---|---|
| `fields` * | `FilterField[]` | — | Definitions for keyword fields and filter conditions. |
| `values` * | `FilterValues` | — | Applied conditions as a map of field keys to string values. |
| `onChange` * | `(values: FilterValues) => void` | — | Receives the full set of committed conditions. |
| `variant` | `'inline' \| 'collapsed'` | — | inline (default) shows the fields as chips, with overflow under More. collapsed uses a field picker and shows only applied conditions. Set it when creating the bar. |
| `mode` | `'inline' \| 'collapsed'` | — | Deprecated. Use variant. When both are given, variant wins. |
| `sidebar` | `{ searchField: string; placeholder: string; summaryField?: string }` | — | When the collapsed variant is used in a list sidebar, field search, filter and controls share one row, and applied conditions are managed in the filter popover. |
| `inset` | `boolean` | — | Add page padding to a collapsed toolbar. Omit inside a card or drawer that provides its own padding. |
| `keywordField` | `string` | — | Key of the selected keyword field. With variant="collapsed", supply onKeywordField to show keyword search. |
| `onKeywordField` | `(key: string) => void` | — | Receives the key when the user switches keyword fields. |
| `keywordRef` | `(node: InputRef) => void` | — | Provides the keyword input, for example to focus it with a shortcut. |
| `memoryKey` | `string` | — | Remembers whether More is expanded with the inline variant for the current run. |
| `onRefresh` | `() => void` | — | Refresh the results using the current conditions. |
| `loading` | `boolean` | — | Results are being fetched: Refresh spins in place and ignores presses. |
| `refreshing` | `boolean` | — | Deprecated. Use loading. When both are given, loading wins. |
| `onClear` | `() => void` | — | Reset filters to the values chosen by the caller. |
| `leading` | `JSX.Element` | — | Content before the keyword box and filters. |
| `controls` | `JSX.Element` | — | Collapsed variant: view controls (sort, columns) right after the Filter button, as text buttons that show the current state. |
| `tools` | `JSX.Element` | — | Actions between refresh and reset, such as saved filters. |
| `trailing` | `JSX.Element` | — | Actions at the end of the toolbar, such as column settings and export. |

\* required

### FilterChip

| Prop | Type | Default | Description |
|---|---|---|---|
| `field` * | `FilterField` | — | Which field to filter and how to choose: the type decides the editor, and options supplies the choices. |
| `value` * | `string` | — | Field value (same as values of FilterBar): multiple choice and tree values are joined with commas; ranges and dates are `start,end`. |
| `open` * | `boolean` | — | Whether the editor popover is open, managed by the caller: only one in a row of chips is open at a time. |
| `onOpenChange` * | `(open: boolean) => void` | — | Called when the chip is pressed, on a click outside, or on Esc. |
| `onChange` * | `(value: string \| undefined) => void` | — | Called when the value changes in the editor. Gives undefined when cleared to no value. |
| `onRemove` * | `() => void` | — | Called on pressing ×, or Backspace / Delete while the chip has focus. |
| `size` | `'xs' \| 'sm'` | `'sm'` | sm is 28 (the default, filter bars); xs is 20 (set in a line of small text in a panel or card, such as record filters in the right column), with padding and corner radius from the xs structure tokens. |
| `clearOnReselect` | `boolean` | — | In single choice (select), pressing the selected item again clears it (onChange(undefined)). By default pressing again leaves it as is. |
| `disabledReason` | `string` | — | Reason shown when hovering a disabled chip (field.disabled), such as “Clear the conversation status first”. |
| `testID` | `string` | — | Test identifier for the chip. Defaults to `filter-chip-${field.key}`. When given, the editor is `${testID}-options`. |
| `viewRef` | `(node: ViewRef) => void` | — | Ref to the chip itself, for giving it the keyboard focus, for example after the chip next to it goes away. |

\* required

### KeywordSearch

| Prop | Type | Default | Description |
|---|---|---|---|
| `fields` * | `FilterField[]` | — | Text fields (text / int). |
| `field` * | `string` | — | Key of the selected field. When empty the first one is used. The caller persists it. |
| `onField` * | `(key: string) => void` | — | Called when the searched field changes. Focus then returns to the input. |
| `values` * | `FilterValues` | — | Applied conditions, same as values of FilterBar. The value of the selected field is shown in the box. |
| `onSearch` * | `(values: FilterValues) => void` | — | Called on Enter and on clear, with the whole new values: among text fields only the selected one is kept. |
| `inputRef` | `(node: InputRef) => void` | — | Receives the input (used to put focus in it with ⌘F). |
| `compact` | `{ searchField: string; placeholder: string }` | — | In a sidebar, folds the field picker into the end of the search box. The given field shows a short placeholder; the other fields announce their names. |

\* required

### MultiEditor

| Prop | Type | Default | Description |
|---|---|---|---|
| `field` * | `FilterField` | — | Which field to filter: name, options and limit all come from it. |
| `value` * | `string` | — | Field value, written the same way as values of FilterBar. |
| `onChange` * | `(value: string \| undefined) => void` | — | Called when a value takes effect: on each check for multiple and tree selection, on submit for text and range. Passes undefined when there is no value. |
| `onDone` * | `() => void` | — | A selection, submit or cancel is done; close the popover. |
| `anchorWidth` | `number` | — | Outer width of the trigger. Only single and multiple selection use it to set their width. Not needed outside a chip. |
| `width` | `number` | — | Width fixed by the popover (narrowed when it does not fit on the right, dropdownFit). Single / multiple selection size to it; without it (outside a chip), they take the larger of anchorWidth and what keeps options fully readable. Tree selection uses 280 without it. |
| `testID` | `string` | — | testID of the editor root. Defaults to `filter-editor-${field.key}`. Apply and Clear in multiple selection append `-apply` / `-clear` to it. |
| `autoFocus` | `boolean` | — | Put keyboard focus inside on mount. Defaults to true. Pass false when placed directly on the page (not in a popover). MultiEditor uses Combobox and always takes focus. |

\* required

### TreeEditor

| Prop | Type | Default | Description |
|---|---|---|---|
| `field` * | `FilterField` | — | Which field to filter: name, options and limit all come from it. |
| `value` * | `string` | — | Field value, written the same way as values of FilterBar. |
| `onChange` * | `(value: string \| undefined) => void` | — | Called when a value takes effect: on each check for multiple and tree selection, on submit for text and range. Passes undefined when there is no value. |
| `onDone` * | `() => void` | — | A selection, submit or cancel is done; close the popover. |
| `anchorWidth` | `number` | — | Outer width of the trigger. Only single and multiple selection use it to set their width. Not needed outside a chip. |
| `width` | `number` | — | Width fixed by the popover (narrowed when it does not fit on the right, dropdownFit). Single / multiple selection size to it; without it (outside a chip), they take the larger of anchorWidth and what keeps options fully readable. Tree selection uses 280 without it. |
| `testID` | `string` | — | testID of the editor root. Defaults to `filter-editor-${field.key}`. Apply and Clear in multiple selection append `-apply` / `-clear` to it. |
| `autoFocus` | `boolean` | — | Put keyboard focus inside on mount. Defaults to true. Pass false when placed directly on the page (not in a popover). MultiEditor uses Combobox and always takes focus. |

\* required

### RangeEditor

| Prop | Type | Default | Description |
|---|---|---|---|
| `field` * | `FilterField` | — | Which field to filter: name, options and limit all come from it. |
| `value` * | `string` | — | Field value, written the same way as values of FilterBar. |
| `onChange` * | `(value: string \| undefined) => void` | — | Called when a value takes effect: on each check for multiple and tree selection, on submit for text and range. Passes undefined when there is no value. |
| `onDone` * | `() => void` | — | A selection, submit or cancel is done; close the popover. |
| `anchorWidth` | `number` | — | Outer width of the trigger. Only single and multiple selection use it to set their width. Not needed outside a chip. |
| `width` | `number` | — | Width fixed by the popover (narrowed when it does not fit on the right, dropdownFit). Single / multiple selection size to it; without it (outside a chip), they take the larger of anchorWidth and what keeps options fully readable. Tree selection uses 280 without it. |
| `testID` | `string` | — | testID of the editor root. Defaults to `filter-editor-${field.key}`. Apply and Clear in multiple selection append `-apply` / `-clear` to it. |
| `autoFocus` | `boolean` | — | Put keyboard focus inside on mount. Defaults to true. Pass false when placed directly on the page (not in a popover). MultiEditor uses Combobox and always takes focus. |

\* required

### DateRangeEditor

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` * | `string` | — | Test identifier for the root. The two ends are `${testID}-start` and `${testID}-end`, with `-time` added for the time boxes; the buttons are `${testID}-clear` and `${testID}-apply`; preset ranges are `${testID}-${id}`. |
| `value` * | `string` | — | `start,end`: dates as `YYYY-MM-DD`, or `YYYY-MM-DD HH:mm` with time. An empty string when nothing is selected. The calendar first shows the month of the start date. |
| `withTime` | `boolean` | — | Give each end its own time. |
| `granularity` | `'minute' \| 'hour'` | — | Granularity when times are included: `hour` takes whole hours only (`HH:00`), and the end defaults to 23:00. |
| `maxDate` | `string` | — | Latest selectable date, `YYYY-MM-DD`. Later days are dimmed. |
| `isValid` | `(draft: string) => boolean` | — | Apply is dimmed when the draft (same format as `value`) is invalid. An end before the start needs no check here: the component blocks it and says why. |
| `presets` * | `readonly DatePreset[]` | — | Preset ranges that apply in one press. The row is not shown when the array is empty. |
| `onApply` * | `(value: string \| undefined) => void` | — | Called when Apply or a preset range is pressed. Clear passes undefined. |
| `footnote` | `JSX.Element` | — | A line of explanation between the calendar and the bottom buttons (“Search up to 90 days”). |
| `clearable` | `boolean` | `true` | Whether Clear is offered. Pass false for a condition that must have a value. |

\* required

### TextEditor

| Prop | Type | Default | Description |
|---|---|---|---|
| `field` * | `FilterField` | — | Which field to filter: name, options and limit all come from it. |
| `value` * | `string` | — | Field value, written the same way as values of FilterBar. |
| `onChange` * | `(value: string \| undefined) => void` | — | Called when a value takes effect: on each check for multiple and tree selection, on submit for text and range. Passes undefined when there is no value. |
| `onDone` * | `() => void` | — | A selection, submit or cancel is done; close the popover. |
| `anchorWidth` | `number` | — | Outer width of the trigger. Only single and multiple selection use it to set their width. Not needed outside a chip. |
| `width` | `number` | — | Width fixed by the popover (narrowed when it does not fit on the right, dropdownFit). Single / multiple selection size to it; without it (outside a chip), they take the larger of anchorWidth and what keeps options fully readable. Tree selection uses 280 without it. |
| `testID` | `string` | — | testID of the editor root. Defaults to `filter-editor-${field.key}`. Apply and Clear in multiple selection append `-apply` / `-clear` to it. |
| `autoFocus` | `boolean` | — | Put keyboard focus inside on mount. Defaults to true. Pass false when placed directly on the page (not in a popover). MultiEditor uses Combobox and always takes focus. |

\* required

### SkinnedCalendar

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` | `string` | — | Test identifier for the calendar root. The month and year in the title are `${testID}-month` and `${testID}-year`, and each cell of the tables they open adds `-11` or `-2026`. Find a day by its accessibility label: `label:2026-11-20`. |
| `range` | `boolean` | — | Select a date range. Selects a single day when omitted. |
| `value` * | `CalendarValue` | — | Selected date as `YYYY-MM-DD`, or `[start, end]` with `range`. null when nothing is selected. |
| `defaultMonth` | `string` | — | Which month to show first when `value` is empty: any day in that month as `YYYY-MM-DD`. Defaults to today’s month. Read only once, on open. |
| `numberOfMonths` | `number` | `1` | How many months to show side by side. Defaults to 1. Side by side, each title sits over its own month. |
| `maxDate` | `string` | — | Latest selectable date, `YYYY-MM-DD`. Later days are dimmed and cannot be pressed. |
| `paint` | `(date: string) => DayPaint` | — | Paint the range yourself (DateRangeEditor): when given, the Calendar selection styles are not used. |
| `onHoverDate` | `(date: string \| null) => void` | — | Called when the pointer rests on a day. Passes null when it leaves or rests on a day that cannot be selected. |
| `onChange` * | `(value: CalendarValue) => void` | — | Called with the new value once a selection is made. With `range`, only after both ends are selected. |

\* required

## Related

- QueryTable (table)
- List (list)
- SearchField (search-field)
- ChoiceChip (choice-chip)
