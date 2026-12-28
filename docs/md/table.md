# 查询表格 QueryTable

> 桌面记录页用 QueryTable 展示筛选结果。FilterBar 负责条件，调用方更新行、总数与页码；QueryTable 负责渲染结果、行操作与分页。客户资料卡内的表格可按内容定高。

状态：stable，组件：QueryTable、Pager、ColumnSettingsButton、RowActionsCell、SelectionBar、SortMenu

## 引入

```tsx
import { QueryTable, Pager, ColumnSettingsButton, RowActionsCell, SelectionBar, SortMenu } from 'nacre-ui'
```

## 用法

最小用法：列定义 + 行数据。数字列右对齐、等宽。

```tsx
import { View, token } from 'nsh'
import { QueryTable } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `客户 ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? '已完结' : '处理中',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: '工单号', width: 96 },
  { key: 'customer', title: '客户', width: 140 },
  { key: 'status', title: '状态', width: 96 },
  { key: 'minutes', title: '时长（分）', width: 96, numeric: true },
]

export function TableUsage() {
  return (
    <View class="rounded-xl border border-border overflow-hidden" style={{ height: 6 * Number(token('control-h-lg')) + 6 }}>
      <QueryTable columns={columns()} rows={rows().slice(0, 5)} testID="doc-table-usage" />
    </View>
  )
}
```

## 示例

### 行操作与批量操作

rowActions 定义逐行操作，inlineActions 决定直接显示几个，其余收进「更多」；只多出一个时不收，全部直接显示（只有一项的菜单不省地方）；各行操作个数不同时给 actionsOverflow="strict"，多出一个也收，行尾个数一致。selection 给可勾选的行添加勾选框，选中后批量栏的操作只收到已勾选的记录。

```tsx
import { Text, View, signal, token } from 'nsh'
import { QueryTable, TEXT_SIZE } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `客户 ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? '已完结' : '处理中',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: '工单号', width: 96 },
  { key: 'customer', title: '客户', width: 140 },
  { key: 'status', title: '状态', width: 96 },
  { key: 'minutes', title: '时长（分）', width: 96, numeric: true },
]

export function TableRowActions() {
  const last = signal('')
  const data = rows().slice(0, 5)
  const assign = '分配'
  return (
    <View class="gap-2">
      <View class="rounded-xl border border-border overflow-hidden" style={{ height: 6 * Number(token('control-h-lg')) + 6 }}>
        <QueryTable
          columns={columns()}
          rows={data}
          rowActions={(row) => [
            { key: 'detail', label: '详情', run: () => last.set(`详情 ${row.id}`) },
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

### 操作置灰时写原因

disabled 的操作给 disabledReason：直接显示的按钮和批量栏按钮悬停看到，收进「更多」的写在名称下面，右键菜单用 actionMenu 时也一样，读屏都读得到。能点的时候不显示。Tab 停不到禁用的按钮上，键盘用户要看原因时把这个操作收进「更多」。

```tsx
import { View, token } from 'nsh'
import { QueryTable } from 'nacre-ui'
import type { QueryColumn, RowAction } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `客户 ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? '已完结' : '处理中',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: '工单号', width: 96 },
  { key: 'customer', title: '客户', width: 140 },
  { key: 'status', title: '状态', width: 96 },
  { key: 'minutes', title: '时长（分）', width: 96, numeric: true },
]

export function TableRowReason() {
  const reason = '这张工单正在被别人处理'
  const actions = (row: Ticket, index: number): RowAction[] => {
    const busy = index % 2 === 0
    return [
      { key: 'assign', label: '分配', disabled: busy, disabledReason: reason, run: () => {} },
      { key: 'close', label: '完结', disabled: busy, disabledReason: reason, run: () => {} },
      { key: 'export', label: '导出', run: () => {} },
    ]
  }
  return (
    <View class="rounded-xl border border-border overflow-hidden" style={{ height: 4 * Number(token('control-h-lg')) + 6 }}>
      <QueryTable columns={columns()} rows={rows().slice(0, 3)} rowActions={actions} inlineActions={1} testID="doc-table-reason" />
    </View>
  )
}
```

### 行操作先确认

操作给 confirm 就先问一句再执行 run。weight 默认 popover：气泡贴着这个按钮，收在「更多」里的贴着「更多」钮，键盘触发也在同一个位置；影响大、不可恢复的给 dialog，用居中对话框。确认后等 run 返回：等待时转圈、关不掉，成功才收起，抛错留在原处写明原因（errorText）。确认钮默认写操作的名字，红不红跟着 destructive；checkbox 的结果经 run 的参数交回。右键菜单用 actionMenu(actions, row, at)，气泡弹在右键的地方。批量操作同样支持 confirm。这里第一次会失败，再点一次就成功。

```tsx
import { View, signal, token } from 'nsh'
import { QueryTable, actionMenu, openContextMenu } from 'nacre-ui'
import type { QueryColumn, RowAction } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `客户 ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? '已完结' : '处理中',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: '工单号', width: 96 },
  { key: 'customer', title: '客户', width: 140 },
  { key: 'status', title: '状态', width: 96 },
  { key: 'minutes', title: '时长（分）', width: 96, numeric: true },
]

export function TableRowConfirm() {
  const data = signal(rows().slice(0, 5))
  let attempts = 0
  // 演示用的接口：第一次失败，重试成功
  const request = () => new Promise<void>((resolve, reject) => {
    attempts += 1
    const failed = attempts % 2 === 1
    setTimeout(() => failed ? reject(new Error('工单正在被别人处理')) : resolve(), 900)
  })
  const errorText = (error: unknown) => (error as Error).message
  const actions = (row: Ticket): RowAction[] => [
    { key: 'close', label: '完结', confirm: { title: '完结这张工单？', errorText }, run: request },
    {
      key: 'delete',
      label: '删除',
      destructive: true,
      confirm: {
        weight: 'dialog',
        title: '删除这张工单？',
        description: '处理记录和附件会一起删除，不能恢复。',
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

### 筛选、翻页与空结果

先翻到第 2 页，再从「筛选」选状态。选「已完结」回到第 1 页，选「已撤回」会得到零条结果。只有清空条件能恢复数据时才传 onClearFilters；点「清空筛选」回到全部 23 条。自带 render 的格子按行读数据，翻页后跟着换。

```tsx
import { View, computed, signal } from 'nsh'
import { FilterBar, QueryTable, TEXT_SIZE, SeparatedText } from 'nacre-ui'
import type { FilterField, FilterValues, QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `客户 ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? '已完结' : '处理中',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: '工单号', width: 96 },
  { key: 'customer', title: '客户', width: 140 },
  { key: 'status', title: '状态', width: 96 },
  { key: 'minutes', title: '时长（分）', width: 96, numeric: true },
]

export function TablePaged() {
  const page = signal(1)
  const pageSize = 10
  const data = rows()
  const fields: FilterField[] = [{
    key: 'status', type: 'select', label: '状态',
    options: [
      { value: 'open', label: '处理中' },
      { value: 'closed', label: '已完结' },
      { value: 'withdrawn', label: '已撤回' },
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
          { key: 'summary', title: '摘要', width: 200, render: (row) => <SeparatedText class={`${TEXT_SIZE.body} text-text-secondary`} parts={[row.id, row.status]} /> },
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

### 滚动加载与底栏

给 loadMore 后滚到底自动追加，不与 pager 同用。底栏是一行 28 高的注脚：没加载完写「8 / 23」，加载完写「共 23 条」，不知道总数时写「200+」；完整说法和更新时间在计数的悬停提示里。左侧平时空着，正在更新、更新失败（updateFailed）或数据超过 5 分钟没更新时才写更新状态；勾选后换成选择栏，高度不变。选择栏的操作只写动作（「删除」），不写「批量」。

```tsx
import { View, signal, token } from 'nsh'
import { QueryTable } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `客户 ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? '已完结' : '处理中',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: '工单号', width: 96 },
  { key: 'customer', title: '客户', width: 140 },
  { key: 'status', title: '状态', width: 96 },
  { key: 'minutes', title: '时长（分）', width: 96, numeric: true },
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
        selection={{ actions: () => [{ key: 'assign', label: '分配', run: () => {} }] }}
        loadMore={{ hasMore: loaded() < 23, loading: loading(), threshold: 1, total: 23, updatedAt: Date.now(), onLoadMore: append }}
      />
    </View>
  )
}
```

### 列设置与卡片内的表格

列设置用只有图标的 ColumnSettingsButton（iconOnly），经 headerAccessory 叠在表头最右端：不占列宽、表体每一行不受影响，横向滚动时不动，左侧短渐隐盖住最后一列表头文字的末尾；筛选栏不会因为切到表格多出按钮。在列设置中切换列和行高，编号列始终保留。卡片内使用 sizing="content" 让外层统一滚动，keyboard={false} 把页面方向键留给外层。列设置和行高由调用方保存。

```tsx
import { View, signal } from 'nsh'
import { ColumnSettingsButton, QueryTable } from 'nacre-ui'
import type { ColumnSettings, QueryColumn, TableDensityValue } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `客户 ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? '已完结' : '处理中',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: '工单号', width: 96 },
  { key: 'customer', title: '客户', width: 140 },
  { key: 'status', title: '状态', width: 96 },
  { key: 'minutes', title: '时长（分）', width: 96, numeric: true },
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

### 合计行

footer 按列键给表尾一行的内容：排在最后一行数据之后，列与表体对齐、随表横向滚动；不可选、悬停不变色。

```tsx
import { View } from 'nsh'
import { QueryTable } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `客户 ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? '已完结' : '处理中',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: '工单号', width: 96 },
  { key: 'customer', title: '客户', width: 140 },
  { key: 'status', title: '状态', width: 96 },
  { key: 'minutes', title: '时长（分）', width: 96, numeric: true },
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
        footer={(key) => (key === 'id' ? '合计' : key === 'minutes' ? String(total) : undefined)}
        testID="doc-table-footer"
      />
    </View>
  )
}
```

### 行内展开

expanded 指定展开的行，renderExpanded 给它下方的内容（明细、流转记录）；内容铺满表格宽、不随列横向滚动。只在 sizing="content" 时可用，开合接在行操作或单击行（onOpen）上。

```tsx
import { Text, View, signal } from 'nsh'
import { QueryTable, TEXT_SIZE, SeparatedText } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `客户 ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? '已完结' : '处理中',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: '工单号', width: 96 },
  { key: 'customer', title: '客户', width: 140 },
  { key: 'status', title: '状态', width: 96 },
  { key: 'minutes', title: '时长（分）', width: 96, numeric: true },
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
        rowActions={(_row, index) => [{ key: 'detail', label: expanded() === index ? '收起' : '明细', run: () => toggle(index) }]}
        expanded={expanded()}
        renderExpanded={(row) => (
          <View testID="doc-table-expanded-body" class="px-(--space-panel) py-3 gap-1">
            <SeparatedText class={`${TEXT_SIZE.small} font-medium text-foreground`} parts={[row.id, row.customer]} />
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>09:12 创建 → 09:20 分配 → 09:47 首次回复</Text>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`处理时长 ${row.minutes}m`}</Text>
          </View>
        )}
        testID="doc-table-expanded"
      />
    </View>
  )
}
```

### 按内容定宽

autoFit 的列按本列最宽的文字定宽；自带 render 的列用 fitText 说明量哪段文字，fitPadding 补上头像、图标占的宽；格里的字阶和表格的不一样时用 fitSize 说明。列加起来不满表格时，剩余宽度照常补给最后一列。

```tsx
import { Text, View } from 'nsh'
import { Avatar, QueryTable, TEXT_SIZE } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `客户 ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? '已完结' : '处理中',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: '工单号', width: 96 },
  { key: 'customer', title: '客户', width: 140 },
  { key: 'status', title: '状态', width: 96 },
  { key: 'minutes', title: '时长（分）', width: 96, numeric: true },
]

const HOLDINGS = [
  { code: '700.HK', name: '腾讯控股', quantity: '1,200', exchange: 'HKEX' },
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
            title: '标的',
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
          { key: 'quantity', title: '持仓数量', width: 120, numeric: true },
          { key: 'exchange', title: '交易所', autoFit: true },
        ]}
        rows={HOLDINGS}
        rowActions={() => [{ key: 'detail', label: '明细', run: () => {} }]}
        testID="doc-table-fit"
      />
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab / Shift+Tab | 向前或向后经过表头、表格正文及行内控件。Tab 进正文时第一行成为当前行（停在过的行就回到那一行）。 |
| ↑ ↓ | 移动当前行。当前行有焦点时是淡品牌底，焦点离开后退成中性灰；不画描边或焦点框。 |
| Return | 打开当前行（onOpen） |
| Space | 切换当前聚焦的勾选框，或激活排序、分页按钮 |

## 无障碍

- 表格的读屏名包含本页记录数与数据列数。
- 排序按钮读出列名与排序方向，激活后保留焦点。
- 分页器读出当前页，行尾菜单按钮读作「更多操作」。

## 该用 / 不该用

**该用**

- 数字列 numeric（右对齐、等宽）
- 「操作」列常驻
- 空结果给「清空筛选」

**不该用**

- 加载时整表闪白（给 loading，表头不动）
- 在单元格里放大段文字（lines 最多 3 行）

## API

### QueryTable

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `columns` * | `QueryColumn<Row>[]` | — |  |
| `rows` * | `Row[]` | — |  |
| `rowKey` | `(row: Row) => string \| number` | — | 一条记录的标识：后台刷新换了新的行对象时，凭它认出还是同一条，执行中的操作不会被再点一次，开着的确认也接着用。 不给时用行的 id 字段；也没有 id 就按对象认。同一张表会换着放不同种类的记录时，标识里要带上种类，免得两种记录的 id 碰上。 只在这张表还挂着时认得出：表格卸载后重新加载的数据算新的记录 |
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
| `actionsOverflow` | `ActionsOverflow` | `'absorb'` | 只多出一个操作时怎么放：absorb 也直接显示；strict 照样收进「…」。各行操作个数不同、又要行尾一致时用 strict |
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

\* 必填

### Pager

| 属性 | 类型 | 默认 | 说明 |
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

\* 必填

### ColumnSettingsButton

| 属性 | 类型 | 默认 | 说明 |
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

\* 必填

### RowActionsCell

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `actions` * | `RowAction[]` | — |  |
| `inline` | `number` | — |  |
| `overflow` | `ActionsOverflow` | `'absorb'` | 只多出一个操作时怎么放：absorb 也直接显示；strict 照样收进「…」，各行直接显示的个数一致 |
| `row` | `unknown` | — | 这些操作属于哪一行（行数据对象）：执行中状态按它记。表格格子按位置复用，给了它翻页后不会把上一行的执行中带过来；不给时按这个格子记。 不在 QueryTable 里用、数据又会在后台刷新成新对象时，给一个整个应用里不重复的字符串（如 `members:${id}`），刷新后仍认得出是同一条 |
| `owner` | `object` | — | 同一张表的格子传同一个对象：格子重建后，开着的确认接到新按钮上。不给时确认只认这一个格子，格子没了就收起 |
| `paused` | `() => boolean` | — | 返回 true 时点了不执行、也不弹确认（列表正在加载，行马上要换）；已经弹出的确认不受影响 |
| `onAsk` | `() => void` | — | 要弹确认时先调：表格把这一行设成当前行，看得出问的是哪一行 |
| `onFocusIn` | `() => void` | — | 焦点落到这里的按钮上时调：表格据此知道焦点在行里的控件上，不把第一行设成当前行 |
| `testID` * | `string` | — |  |

\* 必填

### SelectionBar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `actions` * | `RowAction[]` | — |  |
| `count` * | `number` | — |  |
| `onClear` * | `() => void` | — |  |
| `rows` | `readonly unknown[]` | — | 勾选的是哪几条，和行操作的 `row` 是同一种值：其中有一条正在执行同一个 key 的操作时，按钮不可点。不给时只按这一条批量栏自己记，栏收起再出现就不记得了 |
| `testID` | `string` | `'record-batch'` |  |

\* 必填

### SortMenu

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `columns` * | `readonly SortMenuColumn[]` | — | 能排序的列（QueryColumn 里 sortable 的那些），按表头顺序 |
| `sort` * | `QuerySort \| null` | — | 当前排序；null 是接口的默认顺序。与表头点击排序是同一份状态 |
| `compact` | `boolean` | — | 侧栏只放排序图标，悬停和辅助功能读出当前字段。 |
| `onChange` * | `(sort: QuerySort \| null) => void` | — |  |
| `testID` | `string` | `'table-sort'` |  |

\* 必填

## 相关

- 筛选栏与条件 FilterBar / FilterChip（filter）
- 列表 List（list）
- 空态 EmptyState（empty-state）
