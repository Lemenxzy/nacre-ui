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
import { View, token } from 'nsh'
import { QueryTable } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'minutes', title: 'Duration (min)', width: 96, numeric: true },
]

export function TableUsage() {
  return (
    <View class="rounded-xl border border-border overflow-hidden" style={{ height: 6 * Number(token('control-h-lg')) + 6 }}>
      <QueryTable columns={columns()} rows={rows().slice(0, 5)} testID="doc-table-usage" />
    </View>
  )
}
```

## Examples

### Row and batch actions

Set rowActions for per-row commands. inlineActions controls how many are visible, with the rest in More; when only one would be left over, all are shown inline (a menu with one item saves no space). When rows have different numbers of actions, set actionsOverflow="strict" to collapse even one extra action and keep every row the same. Pass selection to enable checkboxes. Batch actions receive only the checked records.

```tsx
import { Text, View, signal, token } from 'nsh'
import { QueryTable, TEXT_SIZE } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'minutes', title: 'Duration (min)', width: 96, numeric: true },
]

export function TableRowActions() {
  const last = signal('')
  const data = rows().slice(0, 5)
  const assign = 'Assign'
  return (
    <View class="gap-2">
      <View class="rounded-xl border border-border overflow-hidden" style={{ height: 6 * Number(token('control-h-lg')) + 6 }}>
        <QueryTable
          columns={columns()}
          rows={data}
          rowActions={(row) => [
            { key: 'detail', label: 'Details', run: () => last.set(`Details ${row.id}`) },
            { key: 'assign', label: assign, run: () => last.set(`${assign} ${row.id}`) },
          ]}
          inlineActions={1}
          selection={{ actions: (selected) => [{ key: 'assign', label: assign, run: () => last.set(`${assign} ${selected.map((row) => row.id).join(', ')}`) }] }}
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
import { View, token } from 'nsh'
import { QueryTable } from 'nacre-ui'
import type { QueryColumn, RowAction } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'minutes', title: 'Duration (min)', width: 96, numeric: true },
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
    <View class="rounded-xl border border-border overflow-hidden" style={{ height: 4 * Number(token('control-h-lg')) + 6 }}>
      <QueryTable columns={columns()} rows={rows().slice(0, 3)} rowActions={actions} inlineActions={1} testID="doc-table-reason" />
    </View>
  )
}
```

### Confirming a row action

Give an action a confirm and it asks before calling run. weight defaults to popover: the question opens under the button, or under More for an action in that menu, in the same place when opened from the keyboard. Use dialog for actions with a large or permanent effect. It then waits for run: the button spins and nothing dismisses it, success closes it, and an error keeps it open with the reason from errorText. The confirm button is named after the action and is red when the action is destructive; the state of checkbox arrives as run’s argument. For a context menu use actionMenu(actions, row, at), which asks at the pointer. Batch actions take confirm too. Here the first attempt fails and the second succeeds.

```tsx
import { View, signal, token } from 'nsh'
import { QueryTable, actionMenu, openContextMenu } from 'nacre-ui'
import type { QueryColumn, RowAction } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'minutes', title: 'Duration (min)', width: 96, numeric: true },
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
        weight: 'dialog',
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

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'minutes', title: 'Duration (min)', width: 96, numeric: true },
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
      <FilterBar mode="collapsed" inset fields={fields} values={values()} onChange={setFilters} />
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

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'minutes', title: 'Duration (min)', width: 96, numeric: true },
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

Put an icon-only ColumnSettingsButton (iconOnly) over the right end of the header row with headerAccessory: it takes no column width and leaves the rows untouched, stays put while the table scrolls sideways, and a short fade covers the end of the last header title. The filter bar gains no button when the table appears. Toggle columns and row density in settings. The ID column stays visible. Use sizing="content" for a card that scrolls with its container and keyboard={false} to leave page-level arrow keys to the surrounding view. The caller owns column settings and density.

```tsx
import { View, signal } from 'nsh'
import { ColumnSettingsButton, QueryTable } from 'nacre-ui'
import type { ColumnSettings, QueryColumn, TableDensityValue } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'minutes', title: 'Duration (min)', width: 96, numeric: true },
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
          <ColumnSettingsButton iconOnly columns={all} locked={['id']} value={settings()} onChange={settings.set}
            onReset={() => settings.set({})} density={density} onDensity={density.set} />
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

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'minutes', title: 'Duration (min)', width: 96, numeric: true },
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
        footer={(key) => (key === 'id' ? 'Total' : key === 'minutes' ? String(total) : undefined)}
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

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'minutes', title: 'Duration (min)', width: 96, numeric: true },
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
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Handling time ${row.minutes}m`}</Text>
          </View>
        )}
        testID="doc-table-expanded"
      />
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

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `Customer ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? 'Closed' : 'In progress',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: 'Ticket no.', width: 96 },
  { key: 'customer', title: 'Customer', width: 140 },
  { key: 'status', title: 'Status', width: 96 },
  { key: 'minutes', title: 'Duration (min)', width: 96, numeric: true },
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
| Tab / Shift+Tab | Move forward or backward through header controls, the table body and row controls. Tabbing into the body makes the first row current (or returns to the row you left). |
| ↑ ↓ | Move the current row. While the table has focus the current row has a soft brand fill, turning neutral gray once focus leaves; no outlines or focus frame. |
| Return | Open the current row (onOpen) |
| Space | Toggle the focused checkbox or activate a sort or paging button |

## Accessibility

- The table name includes the number of records on this page and the number of data columns.
- Sort buttons announce their column and sort direction and retain focus after activation.
- Pagination identifies the current page. The row menu button is named “More actions”.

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
| `columns` * | `QueryColumn<Row>[]` | — |  |
| `rows` * | `Row[]` | — |  |
| `rowKey` | `(row: Row) => string \| number` | — | Identifies a record. When a background refresh replaces the row objects, the table uses it to recognize the same record, so a running action can’t be started again and an open confirmation carries on. Defaults to the row’s id field; without one, rows are compared by object. If one table switches between different kinds of records, include the kind so their ids can’t collide. Records are only recognized while the table stays mounted: data loaded again after an unmount counts as new. |
| `state` | `QueryTableState` | — |  |
| `loading` | `boolean` | — |  |
| `replacing` | `boolean` | — | 这次加载的是另一份结果（换了分段、筛选、翻页、排序），旧行不再有看的意义：加载一开始行区就盖上骨架， 新行换完再淡出。不给（或原页重查）时加载态是半透明淡化，旧结果照样看得见、滚得动 |
| `density` | `'default' \| 'compact' \| 'dense'` | — | default 表头 36 / 行 44；compact 32 / 32。`'dense'` 是 compact 的旧名（已弃用，改用 compact），仍可用、效果相同 |
| `arrowKeys` | `'focus' \| 'page'` | — | ↑↓ 选行、⏎ 打开什么时候生效：`focus`（默认）只在焦点在表格里时，不抢页面上别的控件的方向键； `page` 整页都归表格（记录页：表格是页面的主体，进页就能 ↑↓）。整页键盘模型第二期接上区域后，`page` 改为「表格所在区域有焦点」 |
| `verticalScrollbar` | `boolean` | — | 竖向滚动条，默认显示；所在分栏做宽度动画时关掉，免得它跟着表格右缘横扫过去 |
| `sort` | `QuerySort \| null` | — |  |
| `onSortChange` | `(sort: QuerySort \| null) => void` | — |  |
| `onColumnMove` | `(order: string[]) => void` | — |  |
| `onColumnResize` | `(key: string, width: number) => void` | — | 给了就能拖列右缘调宽（拖动中每步回调）；列宽由调用方存、再经 columns[].width 传回（受控） |
| `onOpen` | `(row: Row, index: number) => void` | — | 单击或回车打开一行（⌘ / ⇧ 点多选时只改选择；openOnPress=false 时单击只选中，双击或回车打开）；详情并排开着时换行即换详情 |
| `openOnPress` | `boolean` | — | 为 false 时单击只选中、不打开，双击或回车才打开；默认 true |
| `opened` | `number \| null` | — | 打开详情的那一行：整行 selection 底常亮（同 macOS 邮件里打开着的那封，与键盘当前行、勾选区分）；非空时 ↑↓ 换行也换详情 |
| `rowActions` | `(row: Row, index: number) => RowAction[]` | — | 「操作」列，固定在最右 |
| `inlineActions` | `number` | — | 直接显示几个操作，其余收进「…」；只多出一个时怎么放看 actionsOverflow。默认 3 |
| `actionsOverflow` | `ActionsOverflow` | `'absorb'` | What happens when only one action is left over. absorb also shows it inline; strict moves it into More. Use strict when rows have different numbers of actions and every row should show the same number. |
| `expanded` | `number \| null` | `-1` | 行内展开的那一行（受控）与它下方的内容：内容铺满表格可视宽、不随列横向滚动，高度按内容取整到行高的倍数。 只在 `sizing="content"` 时生效（表内不竖向滚动）；开合由调用方接在行操作或 onOpen 上 |
| `renderExpanded` | `(row: Row, index: number) => JSX.Element` | — |  |
| `footer` | `(key: string) => JSX.Element \| string \| undefined` | — | 表尾合计行：排在最后一行数据之后，按列键给内容（字符串按列的对齐排成 500 字重；不给的列留空）。 列与表体对齐、随表横向滚动；不可选、不进勾选与行操作，悬停不变色。没有数据时不画 |
| `selection` | `{ actions: (rows: Row[]) => RowAction[]; canSelect?: (row: Row) => boolean }` | — | 给了就有勾选列与底部批量条 |
| `onRowContextMenu` | `(row: Row, index: number, at: MenuPoint) => void` | — |  |
| `onHeaderContextMenu` | `(key: string, at: MenuPoint) => void` | — | 右键数据列的表头（可排序与否都报；勾选列、操作列不报） |
| `headerAccessory` | `() => JSX.Element` | — | 表头行最右端的附件（列设置钮 `ColumnSettingsButton iconOnly`）：叠在表头右端、不占列宽，横向滚动时不动； 底色同表头，左侧短渐隐盖住最后一列表头文字的末尾，渐隐那一段不接指针。表体每一行不受影响 |
| `pager` | `PagerProps` | — |  |
| `loadMore` | `LoadMoreProps` | — | 滚动追加（不与 pager 同用）：滚到离最后一行 threshold 行以内、或键盘当前行 / 打开的行走到那里时调 onLoadMore； 底栏写「200 / 450」，加载完写「共 450 条」。追加中不进加载态（不淡化），追加的行接在后面，勾选与当前行不清 |
| `resetKey` | `string \| number` | — | 换了它表格回到第一行、清掉当前行（换了筛选、排序的另一份结果）；不给时跟着 pager.page 走 |
| `empty` | `JSX.Element` | — | 整个换掉空态；一般不用，给 emptyTitle / emptyDescription 就够 |
| `emptyTitle` | `string` | — | 本来没有数据时的空态标题（「没有委托订单」），默认「暂无数据」 |
| `emptyDescription` | `string` | — | 本来没有数据时标题下的一句说明 |
| `onClearFilters` | `() => void` | — | 有筛选条件时给：空结果换成「当前筛选无结果」+ 说明 +「清空筛选」按钮，和本来没有数据分开 |
| `sizing` | `'fill' \| 'content'` | — | fill（默认）：撑满父级，行多了表内竖向滚动（查询页）。 content：高度跟内容走（表头 + 各行，空表是紧凑的空态，加分页条），嵌在卡片、抽屉里由外层滚动；横向溢出时底部再让出滚动条的高度， 覆盖式滚动条不压最后一行 |
| `borderTop` | `boolean` | — | 顶部 1pt 分隔线，默认有（接在筛选栏下面）；放在自带描边的卡片里时关掉 |
| `keyboard` | `boolean` | — | 收不收全局的 ↑↓⏎（默认收）：页面被保活隐藏、或表格嵌在别的面板里时关掉，免得抢走前台的按键 |
| `focusRef` | `(focus: () => boolean) => void` | — | 拿到一个「把键盘焦点交给表格」的函数（焦点区域的入口、F6 落点）：没有当前行时落在第一行。 表格没有行（加载中、空、失败）时它返回 false、不动焦点，调用方据此跳过这个区域 |
| `testID` | `string` | `'record'` | testID 前缀，默认 record |

\* required

### Pager

| Prop | Type | Default | Description |
|---|---|---|---|
| `updatedAt` | `number \| null` | — | 上次加载成功的时间（毫秒）：平时在计数的悬停提示里，超过 5 分钟才写在底栏左侧 |
| `updating` | `boolean` | — | 正在重查：底栏左侧「更新中…」 |
| `updateFailed` | `boolean` | — | 上一次重查失败、表里还是旧数据：底栏左侧「更新失败」 |
| `page` * | `number` | — |  |
| `pageSize` * | `number` | — |  |
| `pageSizes` | `readonly number[]` | — |  |
| `total` | `number` | `0` | 不知道总数时（模板 ignore_count）不给，用 hasNext 推页数 |
| `hasNext` | `boolean` | — |  |
| `onPage` * | `(page: number) => void` | — |  |
| `onPageSize` | `(size: number) => void` | — |  |
| `variant` | `'default' \| 'minimal'` | `'default'` | default 完整形态：每页条数、范围与总数、上一页「N / M」下一页，窄于 600 时自动折成 minimal； minimal 不论宽窄只留上一页 / 页码 / 下一页（右栏这类窄处） |
| `compact` | `boolean` | — | 已弃用，改用 `variant="minimal"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 variant 为准。 |
| `leading` | `JSX.Element` | — | 底栏左侧（勾选后的批量条）；不给时左侧是更新状态，数据新鲜时空着 |
| `testID` | `string` | `'record'` |  |

\* required

### ColumnSettingsButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` * | `readonly ColumnInfo[]` | — |  |
| `value` * | `ColumnSettings` | — |  |
| `locked` | `readonly string[]` | — |  |
| `onChange` * | `(next: ColumnSettings) => void` | — |  |
| `onReset` * | `() => void` | — |  |
| `density` | `Signal<TableDensity>` | — | 给了就在脚部上方出「行高」切换：标准（default）/ 紧凑（compact），持久化由调用方做；切换只回调 default / compact |
| `onDensity` | `(next: TableDensityValue) => void` | — | 只回调规范值 default / compact，不会给出旧名 dense |
| `iconOnly` | `boolean` | — | 只有图标：放在表头右端（QueryTable headerAccessory）时用，悬停提示与读屏名是「列」 |
| `open` | `Signal<boolean>` | — | 开合由调用方持有：别处（表头右键菜单）也能打开同一个浮层，浮层仍锚在这个按钮上 |

\* required

### RowActionsCell

| Prop | Type | Default | Description |
|---|---|---|---|
| `actions` * | `RowAction[]` | — |  |
| `inline` | `number` | — |  |
| `overflow` | `ActionsOverflow` | `'absorb'` | What happens when only one action is left over. absorb also shows it inline; strict moves it into More, so every row shows the same number. |
| `row` | `unknown` | — | The row these actions belong to. Running state is kept per row, so a reused cell does not show the previous row as busy. Outside QueryTable, when a background refresh replaces the row objects, pass a string that is unique in the app, such as members:42, so the same record is still recognized. Without it the state belongs to this cell. |
| `owner` | `object` | — | Give every cell of a table the same object, so an open confirmation moves to the new button when its cell is rebuilt. Without it a confirmation belongs to one cell and closes when that cell goes away. |
| `paused` | `() => boolean` | — | Return true to ignore presses, for example while the list is loading and its rows are about to change. A confirmation already open is not affected. |
| `onAsk` | `() => void` | — | Called just before a confirmation opens. A table makes this row the current one, so it is clear which row is being asked about. |
| `onFocusIn` | `() => void` | — | Called when focus lands on one of these buttons. A table uses it to know that a control inside a row has the focus, and does not make the first row the current one. |
| `testID` * | `string` | — |  |

\* required

### SelectionBar

| Prop | Type | Default | Description |
|---|---|---|---|
| `actions` * | `RowAction[]` | — |  |
| `count` * | `number` | — |  |
| `onClear` * | `() => void` | — |  |
| `rows` | `readonly unknown[]` | — | The selected records, the same kind of value as row on RowActionsCell. A button is disabled while one of them is already running an action with the same key. Without it the state belongs to this bar and is lost when the bar goes away. |
| `testID` | `string` | `'record-batch'` |  |

\* required

### SortMenu

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` * | `readonly SortMenuColumn[]` | — | 能排序的列（QueryColumn 里 sortable 的那些），按表头顺序 |
| `sort` * | `QuerySort \| null` | — | 当前排序；null 是接口的默认顺序。与表头点击排序是同一份状态 |
| `compact` | `boolean` | — | 侧栏只放排序图标，悬停和辅助功能读出当前字段。 |
| `onChange` * | `(sort: QuerySort \| null) => void` | — |  |
| `testID` | `string` | `'table-sort'` |  |

\* required

## Related

- FilterBar / FilterChip (filter)
- List (list)
- EmptyState (empty-state)
