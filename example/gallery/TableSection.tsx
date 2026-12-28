import { Text, View, computed, signal } from 'nsh'
import { ColumnSettingsButton, FilterBar, FilterChip, QueryTable, SortMenu, Switch, createTableState, orderColumns, weightsFromOrder, joinText, EMPTY_VALUE } from 'nacre-ui'
import type { ColumnSettings, FilterField, FilterValues, QueryColumn, QuerySort, TableDensityValue } from 'nacre-ui'
import { StateEcho, filtersText } from './StateEcho'
import { Section } from './Section'

type Ticket = { id: string; customer: string; status: string; minutes: number }

// 第 2 行客户名 40+ 字：第 6 维（截断 + 悬停看全文）的样本
const LONG_CUSTOMER = 'Acme 证券（香港）有限公司机构客户服务部大中华区高净值客户专属服务通道二级子账户（演示）'
const ALL: Ticket[] = Array.from({ length: 45 }, (_, i) => ({
  id: `T${String(i + 1).padStart(3, '0')}`,
  customer: i === 1 ? LONG_CUSTOMER : `客户${i + 1}`,
  status: i % 3 === 0 ? '已完结' : '处理中',
  minutes: (i * 7) % 60,
}))

const TOPICS = [
  { value: 'open', label: '开户' },
  { value: 'deposit', label: '入金' },
  { value: 'withdraw', label: '出金' },
  { value: 'trade', label: '交易' },
  { value: 'security', label: '账户安全' },
  { value: 'other', label: '其他' },
]
const TEAMS = [
  { value: 'cs', label: '客服中心' },
  { value: 'cs-hk', label: '香港团队', parent: 'cs' },
  { value: 'cs-sg', label: '新加坡团队', parent: 'cs' },
  { value: 'cs-vip', label: '高净值专线', parent: 'cs' },
  { value: 'compliance', label: '合规部' },
  { value: 'aml', label: '反洗钱组', parent: 'compliance' },
  { value: 'kyc', label: '客户尽调组', parent: 'compliance' },
]

const FIELDS: FilterField[] = [
  { key: 'keyword', label: '客户', type: 'text' },
  { key: 'id', label: '工单号', type: 'text' },
  { key: 'status', label: '状态', type: 'select', options: [{ value: '处理中', label: '处理中' }, { value: '已完结', label: '已完结' }, { value: '已撤回', label: '已撤回' }] },
  { key: 'minutes', label: '时长', type: 'intRange', required: true },
  { key: 'channel', label: '渠道', type: 'select', options: [{ value: 'App', label: 'App' }, { value: '网页', label: '网页' }] },
  { key: 'priority', label: '优先级', type: 'select', options: [{ value: '高', label: '高' }, { value: '低', label: '低' }] },
  { key: 'agent', label: '坐席', type: 'select', options: [{ value: '林嘉怡', label: '林嘉怡' }, { value: '陈智源', label: '陈智源' }] },
  { key: 'tag', label: '标签', type: 'select', options: [{ value: '开户', label: '开户' }, { value: '入金', label: '入金' }] },
  { key: 'region', label: '地区', type: 'select', options: [{ value: '香港', label: '香港' }, { value: '新加坡', label: '新加坡' }] },
  { key: 'lang', label: '语言', type: 'select', options: [{ value: '中文', label: '中文' }, { value: 'English', label: 'English' }] },
  { key: 'source', label: '来源', type: 'select', options: [{ value: '自然', label: '自然' }, { value: '广告', label: '广告' }] },
  { key: 'score', label: '满意度', type: 'select', options: [{ value: '满意', label: '满意' }, { value: '不满意', label: '不满意' }] },
  { key: 'topic', label: '问题类型', type: 'multi', options: TOPICS },
  { key: 'team', label: '所属团队', type: 'tree', options: TEAMS },
  { key: 'created', label: '创建日期', type: 'dateRange' },
  { key: 'closedAt', label: '完结时间', type: 'dateTimeRange' },
]

/** 有值芯片的样本（独立于上面的 FilterBar，不进它的 values）：超长文本值截断 + 悬停看全文、多选「首项 +N」、树形、日期区间 */
const SAMPLE_FIELDS: FilterField[] = [
  { key: 'sample-customer', label: '客户名', type: 'text', chip: true },
  { key: 'sample-topic', label: '问题类型', type: 'multi', options: TOPICS },
  { key: 'sample-team', label: '所属团队', type: 'tree', options: TEAMS },
  { key: 'sample-created', label: '创建日期', type: 'dateRange' },
]
const SAMPLE_VALUES: FilterValues = {
  'sample-customer': LONG_CUSTOMER,
  'sample-topic': 'deposit,withdraw,trade',
  'sample-team': 'cs-hk',
  'sample-created': '2026-11-01,2026-11-20',
}

function SampleChip(props: { field: FilterField }) {
  const value = signal(SAMPLE_VALUES[props.field.key] ?? '')
  const open = signal(false)
  return (
    <FilterChip
      field={props.field}
      value={value()}
      open={open()}
      onOpenChange={(next) => open.set(next)}
      onChange={(next) => value.set(next ?? '')}
      onRemove={() => value.set('')}
    />
  )
}

export function TableSection() {
  const values = signal<FilterValues>({})
  const keyword = signal('')
  const page = signal(1)
  const pageSize = signal(10)
  const sort = signal<QuerySort | null>(null)
  const opened = signal('')
  const state = createTableState()
  const settings = signal<ColumnSettings>({})
  const density = signal<TableDensityValue>('compact')
  // 「加载中」：清空行，过 SKELETON_DELAY 才出首屏骨架（接口很快返回时不闪）
  const loading = signal(false)

  // 「状态：已撤回」没有数据，筛出零条演示「当前筛选无结果」
  const filtered = computed(() =>
    ALL.filter(
      (t) =>
        (!values().status || t.status === values().status) &&
        (!values().keyword || t.customer.includes(values().keyword)) &&
        (!values().id || t.id.includes(values().id)),
    ),
  )
  const filtering = () => Object.values(values()).some((v) => !!v)
  const clearFilters = () => {
    values.set({})
    page.set(1)
  }
  const ordered = computed(() => {
    const order = sort()
    if (order?.key !== 'customer') return filtered()
    const direction = order.direction === 'ascending' ? 1 : -1
    return [...filtered()].sort((a, b) => direction * a.customer.localeCompare(b.customer))
  })
  const rows = computed(() => loading() ? [] : ordered().slice((page() - 1) * pageSize(), page() * pageSize()))
  const allColumns: QueryColumn<Ticket>[] = [
    { key: 'id', title: '工单号', width: 96, fixed: true, locked: true },
    // 不给 render：走默认单元格（随密度换字号、超长截断 + 悬停看全文）
    { key: 'customer', title: '客户', width: 140, sortable: true },
    { key: 'status', title: '状态', width: 96 },
    { key: 'minutes', title: '时长', width: 80, numeric: true, render: (row) => <Text class="text-small tabular-nums text-foreground">{`${row.minutes}m`}</Text> },
  ]
  const columns = computed(() => orderColumns(allColumns, settings()).filter((c) => c.locked || !settings()[c.key]?.hide))
  return (
    <Section title="表格 QueryTable 与筛选 FilterBar" testID="gallery-table">
      <View class="h-[420px] rounded-xl border border-border overflow-hidden">
        <FilterBar
          fields={FIELDS}
          values={values()}
          onChange={(next) => {
            values.set(next)
            page.set(1)
          }}
          keywordField={keyword()}
          onKeywordField={(key) => keyword.set(key)}
          onRefresh={() => {}}
          onClear={clearFilters}
          trailing={
            <View class="flex-row items-center gap-2">
              <Text class="text-small text-muted-foreground">加载中</Text>
              <Switch testID="gallery-table-loading" accessibilityLabel="加载中" checked={loading()} onChange={(next) => loading.set(next)} />
            </View>
          }
        />
        <QueryTable<Ticket>
          columns={columns()}
          rows={rows()}
          state={state}
          loading={loading()}
          density={density()}
          sort={sort()}
          onSortChange={(next) => {
            sort.set(next)
            page.set(1)
            state.active.set(null)
            state.selected.set([])
          }}
          onColumnMove={(order) => settings.set(weightsFromOrder(order, settings()))}
          headerAccessory={() => (
            <ColumnSettingsButton
              variant="icon"
              columns={allColumns.map((c) => ({ key: c.key, title: c.title }))}
              value={settings()}
              locked={['id']}
              onChange={(next) => settings.set(next)}
              onReset={() => settings.set({})}
              density={density()}
              onDensityChange={(next) => density.set(next)}
            />
          )}
          onOpen={(row) => opened.set(row.id)}
          opened={rows().findIndex((row) => row.id === opened())}
          rowActions={(row) => [
            { key: 'detail', label: '详情', run: () => opened.set(row.id) },
            { key: 'assign', label: '分配', run: () => {} },
            { key: 'close', label: '完结', run: () => {} },
          ]}
          inlineActions={1}
          selection={{ actions: (picked) => [{ key: 'assign', label: `分配 ${picked.length}`, run: () => {} }], canSelect: (row) => row.status !== '已完结' }}
          pager={{ page: page(), pageSize: pageSize(), pageSizes: [10, 20], total: filtered().length, onPage: (next) => page.set(next), onPageSize: (size) => pageSize.set(size) }}
          onClearFilters={filtering() ? clearFilters : undefined}
          testID="demo"
        />
      </View>
      {/* 工具行的「排序：字段」（收起档的 controls 位）：与点表头排序同一份 sort（ADR 0036） */}
      <View class="flex-row items-center">
        <SortMenu
          testID="demo-table-sort"
          columns={allColumns.filter((c) => c.sortable).map((c) => ({ key: c.key, title: c.title }))}
          sort={sort()}
          onChange={(next) => {
            sort.set(next)
            page.set(1)
          }}
        />
      </View>
      <View testID="gallery-table-chip-samples" class="flex-row flex-wrap items-center gap-2">
        <Each of={SAMPLE_FIELDS} key={(f) => f.key}>
          {(field) => <SampleChip field={field()} />}
        </Each>
      </View>
      <StateEcho testID="gallery-table-state" value={joinText([`filters=${filtersText(values())}`, `opened=${opened() || EMPTY_VALUE}`])} />
    </Section>
  )
}
