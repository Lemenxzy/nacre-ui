# QueryTable

> QueryTable displays results on desktop records pages. FilterBar edits the conditions, the caller updates the rows, total and page, and QueryTable renders the results, row actions and pager. Tables in customer profile cards can size to content.

Status: stable, Components: QueryTable, Pager, ColumnSettingsButton, RowActionsCell, SelectionBar, SortMenu

## Import

```tsx
import { QueryTable, Pager, ColumnSettingsButton, RowActionsCell, SelectionBar, SortMenu } from 'nacre-ui'
```

## Usage

Minimal usage: column definitions plus row data. Numeric columns are right-aligned and tabular.

```tsx
import { View } from 'nsh'
import { QueryTable } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number; duration: string }

const minutesText = (minutes: number) => `${minutes} min`

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
    duration: minutesText((i * 7) % 60),
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'duration', title: 'Duration', width: 96, numeric: true },
]

export function TableUsage() {
  return (
    <View class="rounded-xl border border-border overflow-hidden">
      <QueryTable sizing="content" borderTop={false} columns={columns()} rows={rows().slice(0, 5)} testID="doc-table-usage" />
    </View>
  )
}
```

## Examples

### Sorting, selection, column settings and page size

Press the Customer or Duration header to sort ascending, descending, then not at all. Check a few rows and the footer’s left side turns into batch actions. Sorting or changing the page size returns to page 1.

```tsx
import { Text, View, computed, signal } from 'nsh'
import { ColumnSettingsButton, QueryTable, TEXT_SIZE } from 'nacre-ui'
import type { ColumnSettings, QueryColumn, QuerySort } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number; duration: string }

const minutesText = (minutes: number) => `${minutes} min`

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
    duration: minutesText((i * 7) % 60),
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'duration', title: 'Duration', width: 96, numeric: true },
]

export function TableComplete() {
  const all = columns().map((column) => ({ ...column, sortable: column.key === 'customer' || column.key === 'duration' }))
  const settings = signal<ColumnSettings>({})
  const sort = signal<QuerySort | null>(null)
  const page = signal(1)
  const pageSize = signal(5)
  const last = signal('')
  const assign = 'Assign'
  const sorted = computed(() => {
    const by = sort()
    if (!by) return rows()
    const step = by.direction === 'ascending' ? 1 : -1
    return rows().sort((a, b) => step * (by.key === 'duration' ? a.minutes - b.minutes : a.customer.localeCompare(b.customer, undefined, { numeric: true })))
  })
  return (
    <View class="gap-2">
      <View class="rounded-xl border border-border overflow-hidden">
        <QueryTable
          sizing="content"
          borderTop={false}
          columns={all.filter((column) => !settings()[column.key]?.hide)}
          rows={sorted().slice((page() - 1) * pageSize(), page() * pageSize())}
          sort={sort()}
          onSortChange={(next) => {
            sort.set(next)
            page.set(1)
          }}
          selection={{ actions: (selected) => [{ key: 'assign', label: assign, run: () => last.set(`${assign} ${selected.map((row) => row.id).join(', ')}`) }] }}
          headerAccessory={() => <ColumnSettingsButton variant="icon" columns={all} locked={['id']} value={settings()} onChange={settings.set} onReset={() => settings.set({})} />}
          pager={{
            page: page(),
            pageSize: pageSize(),
            pageSizes: [5, 10],
            total: rows().length,
            onPage: page.set,
            onPageSize: (size) => {
              pageSize.set(size)
              page.set(1)
            },
          }}
          testID="doc-table-complete"
        />
      </View>
      <If when={last()}>{(result) => <Text accessibilityLiveRegion="polite" class={`${TEXT_SIZE.small} text-muted-foreground`}>{result()}</Text>}</If>
    </View>
  )
}
```

### Row and batch actions

Set rowActions for per-row commands. inlineActions controls how many are visible, with the rest in More; when only one would be left over, all are shown inline (a menu with one item saves no space). When rows have different numbers of actions, set actionsOverflow="strict" to collapse even one extra action and keep every row the same. Pass selection to enable checkboxes. Batch actions receive only the checked records. Mark actions such as Delete destructive: buttons in the row and in the selection bar have red text on a light red fill that gains a red border on hover, and items in menus have red text. While an action runs, its button spins in place without changing width and won’t run twice. Accessible names include the row: the lead column’s text by default, or rowLabel.

```tsx
import { Text, View, signal } from 'nsh'
import { QueryTable, TEXT_SIZE } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number; duration: string }

const minutesText = (minutes: number) => `${minutes} min`

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
    duration: minutesText((i * 7) % 60),
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'duration', title: 'Duration', width: 96, numeric: true },
]

export function TableRowActions() {
  const last = signal('')
  const data = rows().slice(0, 5)
  const assign = 'Assign'
  const remove = 'Delete'
  return (
    <View class="gap-2">
      <View class="rounded-xl border border-border overflow-hidden">
        <QueryTable
          sizing="content"
          borderTop={false}
          columns={columns()}
          rows={data}
          rowActions={(row) => [
            { key: 'detail', label: 'Details', run: () => last.set(`Details ${row.id}`) },
            { key: 'assign', label: assign, run: () => last.set(`${assign} ${row.id}`) },
          ]}
          inlineActions={1}
          selection={{
            actions: (selected) => {
              const ids = selected.map((row) => row.id).join(', ')
              return [
                { key: 'assign', label: assign, run: () => last.set(`${assign} ${ids}`) },
                { key: 'delete', label: remove, destructive: true, run: () => last.set(`${remove} ${ids}`) },
              ]
            },
          }}
          testID="doc-table-actions"
        />
      </View>
      <If when={last()}>{(result) => <Text accessibilityLiveRegion="polite" class={`${TEXT_SIZE.small} text-muted-foreground`}>{result()}</Text>}</If>
    </View>
  )
}
```

### Say why an action is disabled

Give a disabled action a disabledReason. Inline buttons and selection bar buttons show it on hover; actions under More show it under their name, and so does a context menu built with actionMenu. Screen readers hear it everywhere, and it is hidden while the action is available. Tab skips disabled buttons, so keep an action under More when keyboard users need its reason.

```tsx
import { View } from 'nsh'
import { QueryTable } from 'nacre-ui'
import type { QueryColumn, RowAction } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number; duration: string }

const minutesText = (minutes: number) => `${minutes} min`

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
    duration: minutesText((i * 7) % 60),
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'duration', title: 'Duration', width: 96, numeric: true },
]

export function TableRowReason() {
  const reason = 'Someone else is working on this ticket'
  const actions = (row: Ticket, index: number): RowAction[] => {
    const busy = index % 2 === 0
    return [
      { key: 'assign', label: 'Assign', disabled: busy, disabledReason: reason, run: () => {} },
      { key: 'close', label: 'Close', disabled: busy, disabledReason: reason, run: () => {} },
      { key: 'export', label: 'Export', run: () => {} },
    ]
  }
  return (
    <View class="rounded-xl border border-border overflow-hidden">
      <QueryTable sizing="content" columns={columns()} rows={rows().slice(0, 3)} rowActions={actions} inlineActions={1} testID="doc-table-reason" />
    </View>
  )
}
```

### Confirming a row action

Give an action a confirm and it asks before calling run. variant inside confirm defaults to popover: the question opens under the button, or under More for an action in that menu, in the same place when opened from the keyboard. Use dialog for actions with a large or permanent effect. It then waits for run: the button spins and nothing dismisses it, success closes it, and an error keeps it open with the reason from errorText. The confirm button is named after the action and is red when the action is destructive; the state of checkbox arrives as run’s argument. For a context menu use actionMenu(actions, row, at), which asks at the pointer. Batch actions take confirm too. Here the first attempt fails and the second succeeds.

```tsx
import { View, signal, token } from 'nsh'
import { QueryTable, actionMenu, openContextMenu } from 'nacre-ui'
import type { QueryColumn, RowAction } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number; duration: string }

const minutesText = (minutes: number) => `${minutes} min`

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
    duration: minutesText((i * 7) % 60),
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'duration', title: 'Duration', width: 96, numeric: true },
]

export function TableRowConfirm() {
  const data = signal(rows().slice(0, 5))
  let attempts = 0
  // 演示用的接口：第一次失败，重试成功
  const request = () => new Promise<void>((resolve, reject) => {
    attempts += 1
    const failed = attempts % 2 === 1
    setTimeout(() => failed ? reject(new Error('Someone else is working on this ticket')) : resolve(), 900)
  })
  const errorText = (error: unknown) => (error as Error).message
  const actions = (row: Ticket): RowAction[] => [
    { key: 'close', label: 'Close', confirm: { title: 'Close this ticket?', errorText }, run: request },
    {
      key: 'delete',
      label: 'Delete',
      destructive: true,
      confirm: {
        variant: 'dialog',
        title: 'Delete this ticket?',
        description: 'Its history and attachments are deleted too. This can’t be undone.',
        errorText,
      },
      run: async () => {
        await request()
        data.set(data().filter((other) => other.id !== row.id))
      },
    },
  ]
  return (
    <View class="rounded-xl border border-border overflow-hidden" style={{ height: 6 * Number(token('control-h-lg')) + 6 }}>
      <QueryTable columns={columns()} rows={data()} rowActions={actions} testID="doc-table-confirm" onRowContextMenu={(row, _index, at) => void openContextMenu(actionMenu(actions(row), row, at), at)} />
    </View>
  )
}
```

### Filtering, paging and empty results

Go to page 2, open Filter and pick Status. Closed resets the page to 1. Withdrawn returns no rows. Supply onClearFilters when clearing a condition can restore results. Clear filters brings back all 23 tickets. Cells with their own render read the row’s data and follow a page change.

```tsx
import { View, computed, signal } from 'nsh'
import { FilterBar, QueryTable, TEXT_SIZE, SeparatedText } from 'nacre-ui'
import type { FilterField, FilterValues, QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number; duration: string }

const minutesText = (minutes: number) => `${minutes} min`

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
    duration: minutesText((i * 7) % 60),
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'duration', title: 'Duration', width: 96, numeric: true },
]

export function TablePaged() {
  const page = signal(1)
  const pageSize = 10
  const data = rows()
  const fields: FilterField[] = [{
    key: 'status', type: 'select', label: 'Status',
    options: [
      { value: 'open', label: 'In progress' },
      { value: 'closed', label: 'Closed' },
      { value: 'withdrawn', label: 'Withdrawn' },
    ],
  }]
  const values = signal<FilterValues>({})
  const filtered = computed(() => data.filter((row) => !values().status || row.statusKey === values().status))
  const setFilters = (next: FilterValues) => {
    values.set(next)
    page.set(1)
  }
  return (
    <View class="h-105 rounded-xl border border-border overflow-hidden">
      <FilterBar variant="collapsed" inset fields={fields} values={values()} onChange={setFilters} />
      <QueryTable
        columns={[
          ...columns(),
          // 这一列的键不是行上的字段：格子内容全靠 render 读本行，翻页后要跟着换
          { key: 'summary', title: 'Summary', width: 200, render: (row) => <SeparatedText class={`${TEXT_SIZE.body} text-text-secondary`} parts={[row.id, row.status]} /> },
        ]}
        rows={filtered().slice((page() - 1) * pageSize, page() * pageSize)}
        pager={{ page: page(), pageSize, total: filtered().length, onPage: (next) => page.set(next) }}
        onClearFilters={values().status ? () => setFilters({}) : undefined}
        testID="doc-table-paged"
      />
    </View>
  )
}
```

### Load more and the footer

With loadMore the table appends rows as you reach the end; do not combine it with pager. The footer is a single 28-high line: “8 / 23” while rows remain, “23 total” once everything is loaded, “200+” when the total is unknown. The full wording and the update time are in the tooltip of the count. The left side stays empty unless the data is updating, the update failed (updateFailed) or the data is more than 5 minutes old; checking rows puts the selection bar there at the same height. Name selection actions by the verb alone (“Delete”), without “batch”.

```tsx
import { View, signal, token } from 'nsh'
import { QueryTable } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number; duration: string }

const minutesText = (minutes: number) => `${minutes} min`

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
    duration: minutesText((i * 7) % 60),
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'duration', title: 'Duration', width: 96, numeric: true },
]

export function TableLoadMore() {
  const loaded = signal(8)
  const loading = signal(false)
  const append = () => {
    loading.set(true)
    setTimeout(() => {
      loaded.set(23)
      loading.set(false)
    }, 600)
  }
  return (
    <View class="rounded-xl border border-border overflow-hidden" style={{ height: 6 * Number(token('control-h-lg')) + 6 }}>
      <QueryTable
        testID="doc-table-load-more"
        borderTop={false}
        columns={columns()}
        rows={rows().slice(0, loaded())}
        selection={{ actions: () => [{ key: 'assign', label: 'Assign', run: () => {} }] }}
        loadMore={{ hasMore: loaded() < 23, loading: loading(), threshold: 1, total: 23, updatedAt: Date.now(), onLoadMore: append }}
      />
    </View>
  )
}
```

### Column settings and tables in cards

Put an icon-only ColumnSettingsButton (variant="icon") over the right end of the header row with headerAccessory: it takes no column width and stays put while the table scrolls sideways. The last header makes room for it, and so do its numbers when that column is numeric. The filter bar gains no button when the table appears. Toggle columns and row density in settings. The ID column stays visible. Use sizing="content" for a card that scrolls with its container and keyboard={false} to leave page-level arrow keys to the surrounding view. The caller owns column settings and density.

```tsx
import { View, signal } from 'nsh'
import { ColumnSettingsButton, QueryTable } from 'nacre-ui'
import type { ColumnSettings, QueryColumn, TableDensityValue } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number; duration: string }

const minutesText = (minutes: number) => `${minutes} min`

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
    duration: minutesText((i * 7) % 60),
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'duration', title: 'Duration', width: 96, numeric: true },
]

export function TableColumnSettings() {
  const all = columns()
  const settings = signal<ColumnSettings>({})
  const density = signal<TableDensityValue>('compact')
  return (
    <View class="rounded-xl border border-border overflow-hidden">
      <QueryTable testID="doc-table-card" sizing="content" borderTop={false} keyboard={false}
        density={density()} columns={all.filter((column) => !settings()[column.key]?.hide)} rows={rows().slice(0, 3)}
        headerAccessory={() => (
          <ColumnSettingsButton variant="icon" columns={all} locked={['id']} value={settings()} onChange={settings.set}
            onReset={() => settings.set({})} density={density()} onDensityChange={density.set} />
        )} />
    </View>
  )
}
```

### Totals row

footer gives the content of a last row by column key: it comes after the last data row, lines up with the columns and scrolls sideways with them; it cannot be selected and does not change on hover.

```tsx
import { View } from 'nsh'
import { QueryTable } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number; duration: string }

const minutesText = (minutes: number) => `${minutes} min`

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
    duration: minutesText((i * 7) % 60),
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'duration', title: 'Duration', width: 96, numeric: true },
]

export function TableFooter() {
  const data = rows().slice(1, 5)
  const total = data.reduce((sum, row) => sum + row.minutes, 0)
  return (
    <View class="rounded-xl border border-border overflow-hidden">
      <QueryTable
        sizing="content"
        borderTop={false}
        density="compact"
        columns={columns()}
        rows={data}
        footer={(key) => (key === 'id' ? 'Total' : key === 'duration' ? minutesText(total) : undefined)}
        testID="doc-table-footer"
      />
    </View>
  )
}
```

### Expanded row

expanded names the row and renderExpanded gives the content below it (details, a status trail); the content spans the table’s width and does not scroll sideways with the columns. Only with sizing="content"; wire opening to a row action or a row press (onOpen).

```tsx
import { Text, View, signal } from 'nsh'
import { QueryTable, TEXT_SIZE, SeparatedText } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number; duration: string }

const minutesText = (minutes: number) => `${minutes} min`

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
    duration: minutesText((i * 7) % 60),
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'duration', title: 'Duration', width: 96, numeric: true },
]

export function TableExpanded() {
  const expanded = signal<number | null>(null)
  const toggle = (index: number) => expanded.set(expanded() === index ? null : index)
  return (
    <View class="rounded-xl border border-border overflow-hidden">
      <QueryTable
        sizing="content"
        borderTop={false}
        density="compact"
        columns={columns()}
        rows={rows().slice(0, 4)}
        opened={expanded()}
        onOpen={(_row, index) => toggle(index)}
        rowActions={(_row, index) => [{ key: 'detail', label: expanded() === index ? 'Hide' : 'Details', run: () => toggle(index) }]}
        expanded={expanded()}
        renderExpanded={(row) => (
          <View testID="doc-table-expanded-body" class="px-(--space-panel) py-3 gap-1">
            <SeparatedText class={`${TEXT_SIZE.small} font-medium text-foreground`} parts={[row.id, row.customer]} />
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>09:12 created → 09:20 assigned → 09:47 first reply</Text>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Handling time ${row.duration}`}</Text>
          </View>
        )}
        testID="doc-table-expanded"
      />
    </View>
  )
}
```

### Pager

The full Pager has page size, range, total and paging. Only changed digits roll when you turn the page. Without a total it only says which page this is and hasNext tells whether there is another. Use variant="minimal" in narrow places; the full bar folds into it below 600. The left side is normally empty; the three bars each show a case where it is not: data more than 5 minutes old, updating, and a failed update.

```tsx
import { View, signal } from 'nsh'
import { Pager } from 'nacre-ui'

export function PagerVariants() {
  const page = signal(1)
  const size = signal(20)
  const resize = (next: number) => {
    size.set(next)
    page.set(1)
  }
  return (
    <View class="gap-6">
      <Pager testID="doc-pager" page={page()} pageSize={size()} pageSizes={[20, 50]} total={123} onPage={page.set} onPageSize={resize} updatedAt={new Date(2026, 11, 25, 9, 30, 12).getTime()} />
      <Pager testID="doc-pager-unknown" page={page()} pageSize={size()} hasNext={page() < 9} onPage={page.set} updating />
      <View style={{ width: 320 }}>
        <Pager testID="doc-pager-minimal" variant="minimal" page={page()} pageSize={size()} total={123} onPage={page.set} updateFailed />
      </View>
    </View>
  )
}
```

### Sort menu

Use the default “Sort: field” in toolbars and variant="icon" in narrow places such as sidebars. Once a field is chosen, a direction button appears on the right and flips on press. As in the table header, the double chevron swaps in place for a single chevron showing the current direction.

```tsx
import { View, signal } from 'nsh'
import { SortMenu } from 'nacre-ui'
import type { QueryColumn, QuerySort } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number; duration: string }

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'duration', title: 'Duration', width: 96, numeric: true },
]

export function SortMenuVariants() {
  const fields = () => columns().filter((column) => column.key !== 'status').map((column) => ({ key: column.key, title: column.title }))
  const first = signal<QuerySort | null>(null)
  const second = signal<QuerySort | null>({ key: 'duration', direction: 'descending' })
  return (
    <View class="flex-row flex-wrap items-center gap-6">
      <SortMenu testID="doc-sort" columns={fields()} sort={first()} onChange={first.set} />
      <SortMenu testID="doc-sort-sorted" columns={fields()} sort={second()} onChange={second.set} />
      <SortMenu testID="doc-sort-icon" variant="icon" columns={fields()} sort={first()} onChange={first.set} />
      <SortMenu testID="doc-sort-icon-sorted" variant="icon" columns={fields()} sort={second()} onChange={second.set} />
    </View>
  )
}
```

### Fit to content

An autoFit column is as wide as its widest text; a column with its own render names the text to measure with fitText, and fitPadding adds the width of an avatar or icon, and fitSize names the text size when the cell text is not the size of the table text. When the columns are narrower than the table, the last one still takes the width left over.

```tsx
import { Text, View } from 'nsh'
import { Avatar, QueryTable, TEXT_SIZE } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number; duration: string }

const minutesText = (minutes: number) => `${minutes} min`

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
    duration: minutesText((i * 7) % 60),
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'duration', title: 'Duration', width: 96, numeric: true },
]

const HOLDINGS = [
  { code: '700.HK', name: 'Tencent Holdings', quantity: '1,200', exchange: 'HKEX' },
  { code: 'BRK.B', name: 'Berkshire Hathaway Inc. Class B', quantity: '35', exchange: 'NYSE' },
  { code: 'AAPL.US', name: 'Apple', quantity: '410', exchange: 'NASDAQ' },
]

export function TableAutoFit() {
  return (
    <View class="rounded-xl border border-border overflow-hidden">
      <QueryTable
        sizing="content"
        borderTop={false}
        columns={[
          {
            key: 'symbol',
            title: 'Symbol',
            autoFit: true,
            fitText: (row) => row.name,
            // 头像 28 + 与文字的间距 8
            fitPadding: 36,
            lines: 2,
            render: (row) => (
              <View class="flex-row items-center gap-2 min-w-0">
                <Avatar name={row.code} size={28} />
                <View class="min-w-0">
                  <Text class={`${TEXT_SIZE.body} font-medium text-foreground`}>{row.code}</Text>
                  <Text testID={`doc-table-fit-name-${row.code}`} class={`${TEXT_SIZE.small} text-muted-foreground truncate`}>{row.name}</Text>
                </View>
              </View>
            ),
          },
          { key: 'quantity', title: 'Quantity', width: 120, numeric: true },
          { key: 'exchange', title: 'Exchange', autoFit: true },
        ]}
        rows={HOLDINGS}
        rowActions={() => [{ key: 'detail', label: 'Details', run: () => {} }]}
        testID="doc-table-fit"
      />
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab / Shift+Tab | Move forward or backward through header controls, the table body and row controls. Tabbing into the body makes the first row current (or returns to the row you left); focusing a row’s checkbox or action makes that row current. |
| ↑ ↓ | Move the current row. Its fill is one step darker while focus is in the table and lighter once focus leaves; no outlines or focus frame. |
| Home / End / Page Up / Page Down | Go to the first or last row, or move one screen up or down |
| Return | Open the current row (onOpen) |
| Escape | With focus in the body, clear the current row; press again to give up focus |
| ⌘C | Copy the current row, with tabs between columns |
| Space | Toggle the focused checkbox or activate a sort or paging button |

## Accessibility

- The table name includes the number of records on this page and the number of data columns.
- Sort buttons announce their column and sort direction and retain focus after activation.
- Pagination identifies the current page. The row menu button is named “More actions”.
- Clearing the selection from the keyboard closes the batch bar and puts focus back on the table.
- Expanding or collapsing a row keeps focus on the button you pressed, even when the rows below move.

## Do / Don’t

**Do**

- Mark numeric columns numeric (right-aligned, tabular)
- Keep the “Actions” column always visible
- Offer “Clear filters” on empty results

**Don’t**

- Flash the whole table white while loading (show loading; keep the header still)
- Put long text in cells (lines is at most 3)

## API

### QueryTable

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` * | `QueryColumn<Row>[]` | — | Column definitions, from left to right. |
| `rows` * | `Row[]` | — | Rows of this page. Passing a new array clears the checked rows; only appending does not. |
| `rowKey` | `(row: Row) => string \| number` | — | Identifies a record. When a background refresh replaces the row objects, the table uses it to recognize the same record: the current row stays on it, a running action can’t be started again and an open confirmation carries on. Defaults to the row’s id field; without one, rows are compared by object and no row is current after a refresh. If one table switches between different kinds of records, include the kind so their ids can’t collide. Records are only recognized while the table stays mounted: data loaded again after an unmount counts as new. |
| `state` | `QueryTableState` | — | Current row, checked rows and scroll position (createTableState()). Keep it outside the table so it survives switching away and back. Without it the table keeps its own. |
| `loading` | `boolean` | — | Loading. With no rows it shows a skeleton; with rows the old results stay as they are and the notice goes in the footer, or along the bottom of the header if there is no footer. Clicks, checking and sorting are ignored meanwhile. |
| `replacing` | `boolean` | — | This load is for a different result set (segment, filter, page or sort changed), so the old rows are no longer worth seeing: the row area is covered with a skeleton as soon as loading starts, which fades out after the new rows are in. Without it (or when refetching the same page) the old results stay, visible and scrollable. |
| `density` | `'default' \| 'compact' \| 'dense'` | — | default: header 36 / row 44; compact: 32 / 32. `'dense'` is the old name of compact (deprecated, use compact); it still works and has the same effect. |
| `arrowKeys` | `'focus' \| 'page'` | — | When ↑↓ selecting rows and ⏎ opening work: `focus` (default) only while focus is in the table, so arrow keys of other controls on the page are left alone; `page` gives them to the table for the whole page (record pages: the table is the body of the page, so ↑↓ work on arrival). Once phase two of the page-wide keyboard model adds regions, `page` will change to “the region containing the table has focus”. |
| `verticalScrollbar` | `boolean` | — | Vertical scrollbar, shown by default. Turn it off while the containing pane animates its width, so it doesn’t sweep across with the right edge of the table. |
| `sort` | `QuerySort \| null` | — | The column the table is sorted by now. null means unsorted. |
| `onSortChange` | `(sort: QuerySort \| null) => void` | — | Called when a sortable header is pressed: unsorted → ascending → descending → unsorted (null). The caller fetches the data and updates sort. |
| `onColumnMove` | `(order: string[]) => void` | — | Called when dragging a header changes the column order, with the new order of all column keys. Without it the order is not saved. |
| `onColumnResize` | `(key: string, width: number) => void` | — | Enables resizing by dragging the right edge of a column. Called at each step of the drag and when a double-click fits the content. Releasing the pointer adds no extra call. The caller stores the width and passes it back through columns[].width (controlled). |
| `onOpen` | `(row: Row, index: number) => void` | — | Click or Enter opens a row (⌘ / ⇧ click for multiselect only changes the selection; with openOnPress=false a click only selects, and double-click or Enter opens). While the detail is open side by side, changing rows changes the detail. |
| `openOnPress` | `boolean` | — | When false, a click only selects without opening; double-click or Enter opens. Defaults to true. |
| `opened` | `number \| null` | — | The row whose detail is open: it keeps a light fill, separate from the keyboard’s current row and from checked rows. While it is not null, moving with ↑↓ also changes the detail. |
| `rowActions` | `(row: Row, index: number) => RowAction[]` | — | The actions column, pinned at the far right. |
| `rowLabel` | `(row: Row, index: number) => string` | — | What the screen reader calls a row (“T001”, “Jamie Lin”): every row action includes it, so you can tell which row’s “Details” it is. Without it, the text shown in the first data column is used; if that column is custom drawn and has no `fitText`, the row number is used. |
| `inlineActions` | `number` | — | How many actions to show directly; the rest go under “…”. See actionsOverflow for what happens when there is only one extra. Defaults to 3. |
| `actionsOverflow` | `ActionsOverflow` | `'absorb'` | What happens when only one action is left over. absorb also shows it inline; strict moves it into More. Use strict when rows have different numbers of actions and every row should show the same number. |
| `expanded` | `number \| null` | `-1` | The row expanded inline (controlled) and the content below it: the content fills the visible width of the table, doesn’t scroll horizontally with the columns, and its height is rounded up to a multiple of the row height, with the extra split between top and bottom. Only works with `sizing="content"` (no vertical scrolling inside the table). The caller wires opening and closing to a row action or onOpen. |
| `renderExpanded` | `(row: Row, index: number) => JSX.Element` | — | Content below the expanded row. See expanded. |
| `footer` | `(key: string) => JSX.Element \| string \| undefined` | — | Totals row at the foot of the table: placed after the last data row, with content by column key (strings are aligned like the column in weight 500; columns you skip stay empty). It aligns with the body columns and scrolls horizontally with the table; it can’t be selected, is excluded from checking and row actions, and does not change color on hover. Not drawn when there is no data. |
| `selection` | `{ actions: (rows: Row[]) => RowAction[]; canSelect?: (row: Row) => boolean }` | — | When given, there is a checkbox column and a bulk action bar at the bottom. |
| `onRowContextMenu` | `(row: Row, index: number, at: MenuPoint) => void` | — | Right-click on a row: the row becomes the current row first, then this is called. The caller opens the menu with openContextMenu. |
| `onHeaderContextMenu` | `(key: string, at: MenuPoint) => void` | — | Right-click on a data column header (reported whether or not it is sortable; the checkbox and actions columns are not reported). |
| `headerAccessory` | `() => JSX.Element` | — | Accessory at the far end of the header row, one icon button wide (the column settings button, `ColumnSettingsButton variant="icon"`): it overlays the end of the header, takes no column width and stays put during horizontal scrolling. The last column’s header makes room for it; if that column is numeric, the numbers make room too and stay aligned with the header. |
| `pager` | `PagerProps` | — | Pagination footer, with the same props as Pager. Without it there is no pagination. |
| `loadMore` | `LoadMoreProps` | — | Append on scroll (not used with pager): onLoadMore is called when scrolling within threshold rows of the last row, or when the keyboard’s current row or the open row gets there; the footer reads “200 / 450”, then “450 total” once everything is loaded. Appending does not enter the loading state; new rows are added at the end, and checked rows and the current row are kept. |
| `resetKey` | `string \| number` | — | When it changes, the table returns to the first row and clears the current row (a different result set after filtering or sorting). Without it the table follows pager.page. |
| `empty` | `JSX.Element` | — | Replaces the whole empty state. Rarely needed; emptyTitle / emptyDescription are usually enough. |
| `emptyTitle` | `string` | — | Empty state title when there was no data to begin with (“No orders”). Defaults to “No data”. |
| `emptyDescription` | `string` | — | One-line description under the title when there was no data to begin with. |
| `onClearFilters` | `() => void` | — | Pass it when filters are applied: an empty result then shows “No results for these filters”, a description and a “Clear filters” button, distinct from having no data at all. |
| `sizing` | `'fill' \| 'content'` | — | fill (default): fills the parent and scrolls vertically inside the table when there are many rows (query pages). content: the height follows the content (header + rows, a compact empty state when empty, plus the pager), for cards and drawers where the outer container scrolls; on horizontal overflow it also leaves room for the scrollbar height at the bottom, so the overlay scrollbar doesn’t cover the last row. |
| `borderTop` | `boolean` | — | 1 pt divider at the top, on by default (below a filter bar). Turn it off inside a card that has its own border. |
| `keyboard` | `boolean` | — | Whether to take global ↑↓⏎ (on by default). Turn it off when the page is kept alive but hidden, or the table is embedded in another panel, so it doesn’t steal keys from the foreground. |
| `focusRef` | `(focus: () => boolean) => void` | — | Receives a function that gives keyboard focus to the table (entry of a focus region, F6 target): with no current row it lands on the first one. When the table has no rows (loading, empty, failed) it returns false and leaves focus alone, so the caller can skip the region. |
| `testID` | `string` | `'record'` | testID prefix. Defaults to record. |

\* required

### Pager

| Prop | Type | Default | Description |
|---|---|---|---|
| `updatedAt` | `number \| null` | — | Time of the last successful load in milliseconds. It is normally in the tooltip of the count and appears on the left side of the footer only after 5 minutes. |
| `updating` | `boolean` | — | A new query is in progress: the left side of the footer reads “Updating…”. |
| `updateFailed` | `boolean` | — | The last refresh failed and the table still shows the old data: the left side of the footer reads “Update failed”. |
| `page` * | `number` | — | Current page number, counted from 1. |
| `pageSize` * | `number` | — | Number of items per page. |
| `pageSizes` | `readonly number[]` | — | Page sizes the user can switch between. The page size dropdown appears only when there are at least two and onPageSize is given. |
| `total` | `number` | `0` | Total number of items. Omit it when unknown and use hasNext to tell whether there is a next page. |
| `hasNext` | `boolean` | — | Whether there is a next page. Give it when the total is unknown. |
| `onPage` * | `(page: number) => void` | — | Called when Previous or Next is pressed, with the page to go to. |
| `onPageSize` | `(size: number) => void` | — | Called when the page size changes. The caller decides whether to go back to the first page. |
| `variant` | `'default' \| 'minimal'` | `'default'` | default is the full form: page size, range and total, then Previous, “N / M” and Next. It collapses to minimal automatically below 600 wide. minimal keeps only Previous, the page number and Next at any width, for narrow places such as a right panel. |
| `compact` | `boolean` | — | Deprecated. Use `variant="minimal"`. |
| `leading` | `JSX.Element` | — | Left side of the bar (the selection bar after items are checked). Without it the left side shows the update status and stays empty while the data is fresh. |
| `testID` | `string` | `'record'` | Defaults to `record`. The bar is `${testID}-pager`, Previous and Next are `${testID}-prev` and `${testID}-next`, and the page size is `${testID}-page-size`. |

\* required

### ColumnSettingsButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` * | `readonly ColumnInfo[]` | — | All columns, in the default order of the table. The column names are the text in the list. |
| `value` * | `ColumnSettings` | — | Whether each column is hidden and where it sits, kept by the caller. |
| `locked` | `readonly string[]` | — | Keys of columns that can’t be hidden: shown with a lock in the list and can’t be unchecked. |
| `onChange` * | `(next: ColumnSettings) => void` | — | Called when a checkbox changes, with the whole new settings. Takes effect immediately. |
| `onReset` * | `() => void` | — | Called when “Reset” is pressed. The caller decides what to restore. |
| `variant` | `'default' \| 'icon'` | `'default'` | default is an icon plus the word “Columns”, for a toolbar; icon is the icon only, for the end of the header (headerAccessory of QueryTable), with “Columns” as tooltip and accessible name. |
| `iconOnly` | `boolean` | — | Deprecated. Use `variant="icon"`. |
| `density` | `TableDensity \| Signal<TableDensity>` | — | The current row height. When given, a “Row height” switch (Standard, Compact) appears above the footer, and the caller decides where to store it. Passing a Signal is the old form and still works. |
| `onDensityChange` | `(next: TableDensityValue) => void` | — | Called when the row height is switched, with only default or compact. |
| `onDensity` | `(next: TableDensityValue) => void` | — | Deprecated. Use `onDensityChange`. |
| `open` | `boolean \| Signal<boolean>` | — | Whether the popover is open; pass it when the caller keeps this, so another place (the header context menu) can open the same popover, still anchored to this button. Without it the component manages it. Passing a Signal is the old form and still works. |
| `onOpenChange` | `(open: boolean) => void` | — | Called when the popover opens or closes. |

\* required

### RowActionsCell

| Prop | Type | Default | Description |
|---|---|---|---|
| `actions` * | `RowAction[]` | — | Actions available on this row, in order. |
| `inline` | `number` | — | How many to show directly, 3 by default. The rest go into “…”. |
| `overflow` | `ActionsOverflow` | `'absorb'` | What happens when only one action is left over. absorb also shows it inline; strict moves it into More, so every row shows the same number. |
| `row` | `unknown` | — | The row these actions belong to. Running state is kept per row, so a reused cell does not show the previous row as busy. Outside QueryTable, when a background refresh replaces the row objects, pass a string that is unique in the app, such as members:42, so the same record is still recognized. Without it the state belongs to this cell. |
| `owner` | `object` | — | Give every cell of a table the same object, so an open confirmation moves to the new button when its cell is rebuilt. Without it a confirmation belongs to one cell and closes when that cell goes away. |
| `paused` | `() => boolean` | — | Return true to ignore presses, for example while the list is loading and its rows are about to change. A confirmation already open is not affected. |
| `onAsk` | `() => void` | — | Called just before a confirmation opens. A table makes this row the current one, so it is clear which row is being asked about. |
| `moreSlot` | `boolean` | — | Keeps the place of the "more" button when this row has none. Pass true when other rows in the same column have one, so the left edges of the buttons still line up. |
| `rowLabel` | `string` | — | Name of this row (“T001”): it is put before each action’s accessible name, so it is clear which row’s “Details” it is. |
| `onFocusChange` | `(focused: boolean) => void` | — | Called when keyboard focus enters (true) or leaves (false) this cell. QueryTable uses it to move the current row along. |
| `onFocusIn` | `() => void` | — | Deprecated. Use `onFocusChange`. |
| `home` | `() => { focus(): void } \| null \| undefined` | — | Takes keyboard focus when this cell is removed while it has focus and the same row gets no new button: the table. |
| `testID` * | `string` | — | Each button’s identifier is `${testID}-` followed by the action’s key; “…” is `${testID}-more`. |

\* required

### SelectionBar

| Prop | Type | Default | Description |
|---|---|---|---|
| `actions` * | `RowAction[]` | — | Actions applied to all selected rows together. |
| `count` * | `number` | — | How many rows are selected. |
| `onClear` * | `() => void` | — | Called when “Cancel” is pressed, to clear the selection. |
| `rows` | `readonly unknown[]` | — | The selected records, the same kind of value as `row` on RowActionsCell. While one of them is already running an action with the same key, the button spins and pressing it does nothing. Without it the state belongs to this bar and is lost when the bar goes away. |
| `testID` | `string` | `'record-batch'` | Defaults to `record-batch`. Each button is `${testID}-` followed by the action’s key, and Cancel is `${testID}-clear`. |
| `home` | `() => Focusable \| null \| undefined` | — | Takes keyboard focus if it is still inside when the bar closes: the table. |

\* required

### SortMenu

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` * | `readonly SortMenuColumn[]` | — | Columns that can be sorted (the sortable ones in QueryColumn), in header order. |
| `sort` * | `QuerySort \| null` | — | Current sort; null is the default order of the API. It is the same state as sorting by pressing the header. |
| `variant` | `'default' \| 'icon'` | `'default'` | default spells out the current field as “Sort: field”, for a toolbar; icon is the icon only, for narrow places like a sidebar, with the current field in the hover tooltip and accessible name. The icons match the table header: up and down arrows when unsorted, a single arrow for the current direction when sorted. |
| `compact` | `boolean` | — | Deprecated. Use `variant="icon"`. |
| `onChange` * | `(sort: QuerySort \| null) => void` | — | Called when the field or direction changes. Choosing “Default” gives null. A newly chosen column starts in descending order. |
| `testID` | `string` | `'table-sort'` | Defaults to `table-sort`. The trigger is `${testID}-trigger` and the direction button is `${testID}-direction`. |

\* required

## Related

- FilterBar / FilterChip (filter)
- List (list)
- EmptyState (empty-state)
