import { Text, View, computed, signal, token } from 'nsh'
import type { JSX } from 'nsh'
import { Avatar, Button, ColumnSettingsButton, EmptyState, FilterBar, Pager, QueryTable, SortMenu, TEXT_SIZE, actionMenu, createTableState, openContextMenu, SeparatedText } from 'nacre-ui'
import type { ColumnSettings, FilterField, FilterValues, QueryColumn, QuerySort, RowAction, TableDensityValue } from 'nacre-ui'
import { tx } from '../i18n'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number; duration: string }

/** 单位跟着值写，表头只写「时长」：全角右括号占半个字，写在表头里会让表头和数字右缘对不齐 */
const minutesText = (minutes: number) => `${minutes} ${tx('分', 'min', '分', '分')}`

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `${tx('客户', 'Customer', '顧客', '客戶')} ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? tx('已完结', 'Closed', '完了', '已完結') : tx('处理中', 'In progress', '対応中', '處理中'),
    minutes: (i * 7) % 60,
    duration: minutesText((i * 7) % 60),
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: tx('工单号', 'Ticket no.', 'チケット番号', '工單號'), width: 96 },
  { key: 'customer', title: tx('客户', 'Customer', '顧客', '客戶'), width: 140 },
  { key: 'status', title: tx('状态', 'Status', 'ステータス', '狀態'), width: 96 },
  { key: 'duration', title: tx('时长', 'Duration', '時間', '時長'), width: 96, numeric: true },
]

export function TableUsage() {
  return (
    <View class="rounded-xl border border-border overflow-hidden">
      <QueryTable sizing="content" borderTop={false} columns={columns()} rows={rows().slice(0, 5)} testID="doc-table-usage" />
    </View>
  )
}

export function TableRowActions() {
  const last = signal('')
  const data = rows().slice(0, 5)
  const assign = tx('分配', 'Assign', '割り当て', '分配')
  const remove = tx('删除', 'Delete', '削除', '刪除')
  return (
    <View class="gap-2">
      <View class="rounded-xl border border-border overflow-hidden">
        <QueryTable
          sizing="content"
          borderTop={false}
          columns={columns()}
          rows={data}
          rowActions={(row) => [
            { key: 'detail', label: tx('详情', 'Details', '詳細', '詳情'), run: () => last.set(`${tx('详情', 'Details', '詳細', '詳情')} ${row.id}`) },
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

export function TableRowReason() {
  const reason = tx('这张工单正在被别人处理', 'Someone else is working on this ticket', 'ほかの人が対応中です', '這張工單正在被別人處理')
  const actions = (row: Ticket, index: number): RowAction[] => {
    const busy = index % 2 === 0
    return [
      { key: 'assign', label: tx('分配', 'Assign', '割り当て', '分配'), disabled: busy, disabledReason: reason, run: () => {} },
      { key: 'close', label: tx('完结', 'Close', '完了', '完結'), disabled: busy, disabledReason: reason, run: () => {} },
      { key: 'export', label: tx('导出', 'Export', 'エクスポート', '匯出'), run: () => {} },
    ]
  }
  return (
    <View class="rounded-xl border border-border overflow-hidden" style={{ height: 4 * Number(token('control-h-lg')) + 6 }}>
      <QueryTable columns={columns()} rows={rows().slice(0, 3)} rowActions={actions} inlineActions={1} testID="doc-table-reason" />
    </View>
  )
}

export function TableRowConfirm() {
  const data = signal(rows().slice(0, 5))
  let attempts = 0
  // 演示用的接口：第一次失败，重试成功
  const request = () => new Promise<void>((resolve, reject) => {
    attempts += 1
    const failed = attempts % 2 === 1
    setTimeout(() => failed ? reject(new Error(tx('工单正在被别人处理', 'Someone else is working on this ticket', 'ほかの人が対応中です', '工單正在被別人處理'))) : resolve(), 900)
  })
  const errorText = (error: unknown) => (error as Error).message
  const actions = (row: Ticket): RowAction[] => [
    { key: 'close', label: tx('完结', 'Close', '完了', '完結'), confirm: { title: tx('完结这张工单？', 'Close this ticket?', 'このチケットを完了しますか？', '完結這張工單？'), errorText }, run: request },
    {
      key: 'delete',
      label: tx('删除', 'Delete', '削除', '刪除'),
      destructive: true,
      confirm: {
        variant: 'dialog',
        title: tx('删除这张工单？', 'Delete this ticket?', 'このチケットを削除しますか？', '刪除這張工單？'),
        description: tx('处理记录和附件会一起删除，不能恢复。', 'Its history and attachments are deleted too. This can’t be undone.', '対応履歴と添付ファイルも削除され、元に戻せません。', '處理記錄和附件會一起刪除，不能恢復。'),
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

export function TablePaged() {
  const page = signal(1)
  const pageSize = 10
  const data = rows()
  const fields: FilterField[] = [{
    key: 'status', type: 'select', label: tx('状态', 'Status', 'ステータス', '狀態'),
    options: [
      { value: 'open', label: tx('处理中', 'In progress', '対応中', '處理中') },
      { value: 'closed', label: tx('已完结', 'Closed', '完了', '已完結') },
      { value: 'withdrawn', label: tx('已撤回', 'Withdrawn', '取り下げ', '已撤回') },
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
          { key: 'summary', title: tx('摘要', 'Summary', '概要', '摘要'), width: 200, render: (row) => <SeparatedText class={`${TEXT_SIZE.body} text-text-secondary`} parts={[row.id, row.status]} /> },
        ]}
        rows={filtered().slice((page() - 1) * pageSize, page() * pageSize)}
        pager={{ page: page(), pageSize, total: filtered().length, onPage: (next) => page.set(next) }}
        onClearFilters={values().status ? () => setFilters({}) : undefined}
        testID="doc-table-paged"
      />
    </View>
  )
}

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
        selection={{ actions: () => [{ key: 'assign', label: tx('分配', 'Assign', '割り当て', '分配'), run: () => {} }] }}
        loadMore={{ hasMore: loaded() < 23, loading: loading(), threshold: 1, total: 23, updatedAt: Date.now(), onLoadMore: append }}
      />
    </View>
  )
}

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
        footer={(key) => (key === 'id' ? tx('合计', 'Total', '合計', '合計') : key === 'duration' ? minutesText(total) : undefined)}
        testID="doc-table-footer"
      />
    </View>
  )
}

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
        rowActions={(_row, index) => [{ key: 'detail', label: expanded() === index ? tx('收起', 'Hide', '閉じる', '收起') : tx('明细', 'Details', '明細', '明細'), run: () => toggle(index) }]}
        expanded={expanded()}
        renderExpanded={(row) => (
          <View testID="doc-table-expanded-body" class="px-(--space-panel) py-3 gap-1">
            <SeparatedText class={`${TEXT_SIZE.small} font-medium text-foreground`} parts={[row.id, row.customer]} />
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('09:12 创建 → 09:20 分配 → 09:47 首次回复', '09:12 created → 09:20 assigned → 09:47 first reply', '09:12 作成 → 09:20 割り当て → 09:47 初回返信', '09:12 建立 → 09:20 分配 → 09:47 首次回覆')}</Text>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('处理时长', 'Handling time', '対応時間', '處理時長')} ${row.duration}`}</Text>
          </View>
        )}
        testID="doc-table-expanded"
      />
    </View>
  )
}

const HOLDINGS = [
  { code: '700.HK', name: tx('腾讯控股', 'Tencent Holdings', 'テンセント', '騰訊控股'), quantity: '1,200', exchange: 'HKEX' },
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
            title: tx('标的', 'Symbol', '銘柄', '標的'),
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
          { key: 'quantity', title: tx('持仓数量', 'Quantity', '保有数量', '持倉數量'), width: 120, numeric: true },
          { key: 'exchange', title: tx('交易所', 'Exchange', '取引所', '交易所'), autoFit: true },
        ]}
        rows={HOLDINGS}
        rowActions={() => [{ key: 'detail', label: tx('明细', 'Details', '明細', '明細'), run: () => {} }]}
        testID="doc-table-fit"
      />
    </View>
  )
}

export function TableComplete() {
  const all = columns().map((column) => ({ ...column, sortable: column.key === 'customer' || column.key === 'duration' }))
  const settings = signal<ColumnSettings>({})
  const sort = signal<QuerySort | null>(null)
  const page = signal(1)
  const pageSize = signal(5)
  const last = signal('')
  const assign = tx('分配', 'Assign', '割り当て', '分配')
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

/** 一块小样：上面写是哪种情况，下面一张带框的表 */
function Sample(props: { label: string; children: JSX.Element }) {
  return (
    <View class="gap-2" style={{ width: 340 }}>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{props.label}</Text>
      <View class="rounded-xl border border-border overflow-hidden">{props.children}</View>
    </View>
  )
}

export function TableStates() {
  const few = () => columns().filter((column) => column.key !== 'status')
  const names = [
    tx('平常', 'Rest', '通常', '平常'),
    tx('打开着的', 'Opened', '開いている行', '打開著的'),
    tx('当前行，焦点不在表格', 'Current, focus elsewhere', '現在の行（フォーカスは表の外）', '目前行，焦點不在表格'),
    tx('勾选了', 'Checked', 'チェック済み', '勾選了'),
    tx('不能勾选', 'Not selectable', 'チェック不可', '不能勾選'),
  ]
  // 换成新数组会清掉勾选，先存好再交给表格
  const states = names.map((name) => ({ name }))
  const state = createTableState()
  state.active.set(2)
  state.selected.set([3])
  const pager = { page: 1, pageSize: 3, total: 23, onPage: () => {} }
  return (
    <View class="flex-row flex-wrap gap-6">
      <Sample label={tx('行的几种状态', 'Row states', '行の状態', '行的幾種狀態')}>
        <QueryTable sizing="content" borderTop={false} state={state} opened={1} onOpen={() => {}}
          columns={[{ key: 'name', title: tx('状态', 'State', '状態', '狀態') }]}
          rows={states}
          selection={{ actions: () => [], canSelect: (row) => row.name !== names[4] }}
          testID="doc-table-state-rows" />
      </Sample>
      <Sample label={tx('首次加载', 'First load', '初回の読み込み', '首次載入')}>
        <View style={{ height: 300 }}>
          <QueryTable borderTop={false} loading columns={few()} rows={[]} testID="doc-table-state-first" />
        </View>
      </Sample>
      <Sample label={tx('重查，有底栏', 'Refetching, with a footer', '再取得中（フッターあり）', '重新查詢，有底欄')}>
        <QueryTable sizing="content" borderTop={false} loading columns={few()} rows={rows().slice(0, 3)} pager={pager} testID="doc-table-state-refetch" />
      </Sample>
      <Sample label={tx('重查，没有底栏', 'Refetching, no footer', '再取得中（フッターなし）', '重新查詢，沒有底欄')}>
        <QueryTable sizing="content" borderTop={false} loading columns={few()} rows={rows().slice(0, 3)} testID="doc-table-state-refetch-line" />
      </Sample>
      <Sample label={tx('没有数据', 'No data', 'データなし', '沒有資料')}>
        <QueryTable sizing="content" borderTop={false} columns={few()} rows={[]} emptyTitle={tx('没有工单', 'No tickets', 'チケットはありません', '沒有工單')} testID="doc-table-state-empty" />
      </Sample>
      <Sample label={tx('没取到', 'Failed to load', '取得に失敗', '載入失敗')}>
        <View style={{ height: 240 }}>
          <QueryTable borderTop={false} columns={few()} rows={[]}
            empty={
              <EmptyState size="sm" art="error" icon="warning" title={tx('加载失败', 'Couldn’t load', '読み込めませんでした', '載入失敗')}
                action={<Button size="xs" variant="secondary">{tx('重试', 'Retry', '再試行', '重試')}</Button>} />
            }
            testID="doc-table-state-failed" />
        </View>
      </Sample>
    </View>
  )
}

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
