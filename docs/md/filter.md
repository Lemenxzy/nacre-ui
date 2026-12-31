# 筛选栏与条件 FilterBar / FilterChip

> 记录页用 FilterBar 的 collapsed 外观按需添加条件，列表、卡片也可只用一枚 FilterChip。多字段关键词由 KeywordSearch 提交；单选、多选和树形点一下就生效，数值区间点「应用」后生效。

状态：stable，组件：FilterBar、FilterChip、KeywordSearch、MultiEditor、TreeEditor、RangeEditor、DateRangeEditor、TextEditor、SkinnedCalendar

## 引入

```tsx
import { FilterBar, FilterChip, KeywordSearch, MultiEditor, TreeEditor, RangeEditor, DateRangeEditor, TextEditor, SkinnedCalendar } from 'nacre-ui'
```

## 记录页筛选

用 variant="collapsed" 和 inset 放在结果上方。工具行放关键词框、「筛选」和视图控件（controls：排序等）；生效的条件在第二行成胶囊，以「且」相连，点胶囊就地改值，点 × 移除。「筛选」和「+ 添加」打开同一个选择器，可以查看当前条件、选择字段并编辑值（ADR 0036）。传入 onClear 时，「清空筛选」紧跟「+ 添加」，空间不足时两者一起换行。文本字段由 keywordField 和 onKeywordField 接到左侧关键词框，回车提交。卡片或抽屉里可省略 inset。

```tsx
import { View, computed, signal } from 'nsh'
import { Button, EmptyState, FilterBar, QueryTable, TouchGroup, TouchRow, TOUCH, joinText } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'

const issueTypes = () => [
  { value: 'open', label: '开户' },
  { value: 'deposit', label: '入金' },
  { value: 'withdraw', label: '出金' },
  { value: 'trade', label: '交易' },
  { value: 'security', label: '账户安全' },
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
        <EmptyState size="sm" title="没有符合条件的记录"
          action={<Button size="sm" onPress={props.onClear}>清空筛选</Button>} />
      }>
        <TouchGroup testID={props.testID} variant="plain">
          <Each of={found()} key={(row) => row.id}>{(row) => <TouchRow label={row().id} description={joinText([text(row(), 2), text(row(), 3)])} detail={text(row(), shown.length - 1)} />}</Each>
        </TouchGroup>
      </If>
    </If>
  )
}

const ticketFields = (): FilterField[] => [
  { key: 'ticket', label: '工单号', type: 'text' },
  { key: 'account', label: '账户号', type: 'int' },
  {
    key: 'status',
    label: '状态',
    type: 'select',
    options: [
      { value: 'open', label: '处理中' },
      { value: 'closed', label: '已完结' },
    ],
  },
  { key: 'issue', label: '问题类型', type: 'multi', options: issueTypes() },
  { key: 'createdOn', label: '创建日期', type: 'dateRange' },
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

## 示例

### 平铺字段

默认的 inline 外观把文本和整数字段并入关键词框，其他字段各显示一枚芯片。手机上刷新、清空和导出留在首行右侧。选项芯片放不下时显示名称和选中数，例如「问题类型 2」，点开能看全部选项。日期保留起止两天。「更多」旁边也会给工具留出点按空间。fields 定义字段，values 保存字段 key 到字符串的映射。

```tsx
import { View, computed, signal } from 'nsh'
import { Button, EmptyState, FilterBar, QueryTable, TouchGroup, TouchRow, TOUCH, joinText } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'

const issueTypes = () => [
  { value: 'open', label: '开户' },
  { value: 'deposit', label: '入金' },
  { value: 'withdraw', label: '出金' },
  { value: 'trade', label: '交易' },
  { value: 'security', label: '账户安全' },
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
        <EmptyState size="sm" title="没有符合条件的记录"
          action={<Button size="sm" onPress={props.onClear}>清空筛选</Button>} />
      }>
        <TouchGroup testID={props.testID} variant="plain">
          <Each of={found()} key={(row) => row.id}>{(row) => <TouchRow label={row().id} description={joinText([text(row(), 2), text(row(), 3)])} detail={text(row(), shown.length - 1)} />}</Each>
        </TouchGroup>
      </If>
    </If>
  )
}

const ticketFields = (): FilterField[] => [
  { key: 'ticket', label: '工单号', type: 'text' },
  { key: 'account', label: '账户号', type: 'int' },
  {
    key: 'status',
    label: '状态',
    type: 'select',
    options: [
      { value: 'open', label: '处理中' },
      { value: 'closed', label: '已完结' },
    ],
  },
  { key: 'issue', label: '问题类型', type: 'multi', options: issueTypes() },
  { key: 'createdOn', label: '创建日期', type: 'dateRange' },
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

### 芯片与编辑器

有值时芯片写「标签：值」：长值截断并悬停看全文，多选 / 树形写「首项 +N」。多选、树形勾一下就生效、浮层不关，区间填完点「应用」，日期可选预设或在日历上选区间；text 字段给 chip: true 会使用 TextEditor，回车提交；DateRangeEditor 使用 SkinnedCalendar 提供本地化日历。

手机：手机上芯片是 32 高的胶囊、长值截断（点开编辑器看全文），点击区补到 44；多选、树形勾一下就生效，区间填完点「应用」。

```tsx
import { View, signal } from 'nsh'
import { FilterChip } from 'nacre-ui'
import type { FilterField } from 'nacre-ui'

const issueTypes = () => [
  { value: 'open', label: '开户' },
  { value: 'deposit', label: '入金' },
  { value: 'withdraw', label: '出金' },
  { value: 'trade', label: '交易' },
  { value: 'security', label: '账户安全' },
]

const teams = () => [
  { value: 'cs', label: '客服中心' },
  { value: 'cs-hk', label: '香港团队', parent: 'cs' },
  { value: 'cs-sg', label: '新加坡团队', parent: 'cs' },
  { value: 'compliance', label: '合规部' },
  { value: 'aml', label: '反洗钱组', parent: 'compliance' },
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
        field={{ key: 'customerName', label: '客户名', type: 'text', chip: true }}
        initial="Acme 证券（香港）有限公司机构客户服务部高净值客户专属通道"
      />
      <Chip field={{ key: 'issueType', label: '问题类型', type: 'multi', options: issueTypes() }} initial="deposit,withdraw,trade" />
      <Chip field={{ key: 'ownerTeam', label: '所属团队', type: 'tree', options: teams() }} initial="cs-hk" />
      <Chip field={{ key: 'waitMinutes', label: '排队时长', type: 'intRange' }} initial="5," />
      <Chip field={{ key: 'createdRange', label: '创建日期', type: 'dateRange' }} initial="2026-11-01,2026-11-20" />
    </View>
  )
}
```

### 状态

空值只有描边；有值换填充，悬停或聚焦时右侧出清除钮；required 的芯片没有清除；disabled 的不能打开也不能清除，给 disabledReason 说明原因。

手机：空值只有描边；有值换填充，右侧常显清除钮；required 的芯片没有清除；disabled 的不能打开也不能清除。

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
        field={{ key: 'channelType', label: '渠道', type: 'select', options: [{ value: 'app', label: 'App' }, { value: 'web', label: '网页' }] }}
        initial=""
      />
      <Chip field={{ key: 'period', label: '统计周期', type: 'dateRange', required: true }} initial="2026-11-01,2026-11-24" />
      <Chip field={{ key: 'market', label: '市场', type: 'select', disabled: true, options: [{ value: 'hk', label: '港股' }] }} initial="hk"
        disabledReason="这个账号只开通了港股" />
    </View>
  )
}
```

### 独立使用 FilterChip

size="xs" 高 20、字 caption，放在面板或卡片的一行小字里（右栏的记录筛选）；筛选栏里用默认的 sm。clearOnReselect 让单选再点已选项清空。禁用时给 disabledReason，悬停芯片说明为什么不能选。值模型不变：多选仍是逗号拼接的字符串，数组与它的转换留在调用方。

手机：手机上 xs 是 28 高的胶囊、字 12；clearOnReselect 与值模型同桌面。

```tsx
import { View, signal } from 'nsh'
import { FilterChip } from 'nacre-ui'

export function FilterChipCompact() {
  const channel = signal('app')
  const channelOpen = signal(false)
  const status = signal('')
  const statusOpen = signal(false)
  const statuses = () => [
    { value: 'resolved', label: '已解决', tone: 'success' as const },
    { value: 'unresolved', label: '未解决', tone: 'destructive' as const },
  ]
  return (
    <View class="flex-row flex-wrap items-center gap-1">
      <FilterChip
        testID="filter-compact-channel"
        size="xs"
        clearOnReselect
        field={{ key: 'compactChannel', label: '渠道', type: 'select', options: [{ value: 'app', label: 'App' }, { value: 'web', label: '网页' }] }}
        value={channel()}
        open={channelOpen()}
        onOpenChange={(next) => channelOpen.set(next)}
        onChange={(next) => channel.set(next ?? '')}
        onRemove={() => channel.set('')}
      />
      <FilterChip
        testID="filter-compact-status"
        size="xs"
        field={{ key: 'compactStatus', label: '状态', type: 'multi', options: statuses() }}
        value={status()}
        open={statusOpen()}
        onOpenChange={(next) => statusOpen.set(next)}
        onChange={(next) => status.set(next ?? '')}
        onRemove={() => status.set('')}
      />
      <FilterChip
        testID="filter-compact-locked"
        size="xs"
        field={{ key: 'compactLocked', label: '结束原因', type: 'multi', disabled: true, options: statuses() }}
        disabledReason="只有 AI 会话有结束原因"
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

### 几种编辑器

芯片点开后的编辑器，也可以单独放进自己的浮层。值的写法和 FilterBar 的 values 一样。勾选类点一下就生效；文本和区间提交后生效，最小值大于最大值时写明原因、不能应用；日期打开时翻到开始日那个月，withTime 加上时间，同一天里结束早于开始时也一样。不在浮层里时给 autoFocus={false}，不抢键盘焦点；多选用的是 Combobox，挂上就拿焦点，所以点了再放出来。

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, DateRangeEditor, MultiEditor, RangeEditor, TEXT_SIZE, TextEditor, TreeEditor } from 'nacre-ui'

const issueTypes = () => [
  { value: 'open', label: '开户' },
  { value: 'deposit', label: '入金' },
  { value: 'withdraw', label: '出金' },
  { value: 'trade', label: '交易' },
  { value: 'security', label: '账户安全' },
]

const teams = () => [
  { value: 'cs', label: '客服中心' },
  { value: 'cs-hk', label: '香港团队', parent: 'cs' },
  { value: 'cs-sg', label: '新加坡团队', parent: 'cs' },
  { value: 'compliance', label: '合规部' },
  { value: 'aml', label: '反洗钱组', parent: 'compliance' },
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
    { value: 'intl', label: '国际业务与机构客户联合服务中心' },
    { value: 'intl-hk', label: '香港高净值客户专属通道（夜间值守）', parent: 'intl' },
  ]
  return (
    <View class="gap-6">
      <View class="flex-row flex-wrap items-start gap-6">
        <Panel title="树形">
          <TreeEditor testID="editor-tree" autoFocus={false} field={{ key: 'editor-tree', label: '所属团队', type: 'tree', options: teams() }} value={team()} onChange={keep(team.set)} onDone={idle} />
        </Panel>
        <Panel title="树形，名字很长">
          <TreeEditor testID="editor-tree-long" autoFocus={false} field={{ key: 'editor-tree-long', label: '值班组', type: 'tree', options: longTeams() }} value="" onChange={idle} onDone={idle} />
        </Panel>
        <If
          when={multi()}
          else={<Button testID="editor-multi-show" size="sm" variant="outline" onPress={() => multi.set(true)}>放出多选编辑器</Button>}
        >
          <Panel title="多选，没有选项">
            <MultiEditor testID="editor-multi-empty" field={{ key: 'editor-multi-empty', label: '标签', type: 'multi', options: [] }} value="" onChange={idle} onDone={idle} />
          </Panel>
          <Panel title="多选">
            <MultiEditor testID="editor-multi" field={{ key: 'editor-multi', label: '问题类型', type: 'multi', options: issueTypes() }} value={issue()} onChange={keep(issue.set)} onDone={idle} />
          </Panel>
        </If>
      </View>
      <View class="flex-row flex-wrap items-start gap-6">
        <Panel inset title="文本">
          <TextEditor testID="editor-text" autoFocus={false} field={{ key: 'editor-text', label: '客户名', type: 'text' }} value={name()} onChange={keep(name.set)} onDone={idle} />
        </Panel>
        <Panel inset title="数值区间">
          <RangeEditor testID="editor-range" autoFocus={false} field={{ key: 'editor-range', label: '排队时长', type: 'intRange' }} value={wait()} onChange={keep(wait.set)} onDone={() => applied.set(wait())} />
        </Panel>
        <Panel inset title="数值区间，填反了">
          <RangeEditor testID="editor-range-reversed" autoFocus={false} field={{ key: 'editor-range-reversed', label: '通话时长', type: 'intRange' }} value="30,10" onChange={idle} onDone={idle} />
        </Panel>
      </View>
      <View class="flex-row flex-wrap items-start gap-6">
        <Panel inset title="日期区间">
          <DateRangeEditor
            testID="editor-date"
            value={created()}
            presets={[
              { id: 'nov', label: '11 月', value: '2026-11-01,2026-11-30' },
              { id: 'first', label: '11 月 3 日到 20 日', value: '2026-11-03,2026-11-20' },
            ]}
            onApply={keep(created.set)}
          />
        </Panel>
        <Panel inset title="带时间">
          <DateRangeEditor testID="editor-datetime" withTime value={opened()} presets={[]} onApply={keep(opened.set)}
            footnote={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>一次最多查 90 天</Text>} />
        </Panel>
        <Panel inset title="带时间，结束早于开始">
          <DateRangeEditor testID="editor-datetime-reversed" withTime value="2026-11-12 18:00,2026-11-12 09:00" presets={[]} onApply={idle} />
        </Panel>
      </View>
    </View>
  )
}
```

### 日历

只要日历、不要快捷区间和「应用」时用 SkinnedCalendar：选一天，或给 range 选一段。今天描边，选中的是实色，中间的日子铺淡底，邻月的字浅一档；maxDate 之后的不能选。点标题里的月份、年份，换成一张月份表、年份表，整块大小不变。翻到下月，日期行从右边滑入，上月从左边滑入。标题、箭头和星期行不动。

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
      <Panel inset title="选一天，20 日以后不能选">
        <SkinnedCalendar testID="calendar-day" value={day()} defaultMonth="2026-11-01" maxDate="2026-11-20" onChange={(next) => day.set(typeof next === 'string' ? next : null)} />
      </Panel>
      <Panel inset title="选一段">
        <SkinnedCalendar testID="calendar-range" range value={range()} defaultMonth="2026-11-01" onChange={(next) => range.set(Array.isArray(next) ? [next[0]!, next[1]!] : null)} />
      </Panel>
    </View>
  )
}
```

### 关键字搜索 KeywordSearch

多个文本字段合成一个搜索框，左侧切换搜哪个；回车、清空时查询，int 字段只收数字。FilterBar 已内置，单独用时才直接写它。

手机：多个文本字段合成一个搜索框，左侧切换搜哪个；键盘上点搜索或清空时查询，int 字段只收数字。

```tsx
import { Text, View, signal } from 'nsh'
import { KeywordSearch, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'

export function KeywordSearchUsage() {
  const fields: FilterField[] = [
    { key: 'nickname', label: '客户昵称', type: 'text' },
    { key: 'accountNo', label: '账户号', type: 'int' },
  ]
  const values = signal<FilterValues>({})
  const field = signal('nickname')
  return (
    <View class="gap-2">
      <KeywordSearch fields={fields} field={field()} onField={(key) => field.set(key)} values={values()} onSearch={(next) => values.set(next)} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`查询：${Object.entries(values()).map(([key, value]) => `${key}=${value}`).join('，') || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### 放不下时

芯片默认一行，放不下的收进「更多 N」，点开展开、再点收起；有值的芯片一定留在可见行，pinned 的优先留下。memoryKey 让展开态在本次运行内按页记住。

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
        <EmptyState size="sm" title="没有符合条件的记录"
          action={<Button size="sm" onPress={props.onClear}>清空筛选</Button>} />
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
    { key: 'sessionId', label: '会话 ID', type: 'text' },
    {
      key: 'agentName',
      label: '坐席',
      type: 'select',
      options: [option('林嘉怡', '林嘉怡'), option('陈智源', '陈智源')],
      pinned: true,
    },
    { key: 'source', label: '来源', type: 'select', options: [option('App'), option('网页', '网页'), option('WhatsApp')] },
    {
      key: 'priority',
      label: '优先级',
      type: 'select',
      options: [option('高', '高'), option('中', '中'), option('低', '低')],
    },
    {
      key: 'region',
      label: '地区',
      type: 'select',
      options: [option('香港', '香港'), option('新加坡', '新加坡'), option('美国', '美国')],
    },
    { key: 'language', label: '语言', type: 'select', options: [option('中文', '中文'), option('English')] },
    {
      key: 'satisfaction',
      label: '满意度',
      type: 'select',
      options: [option('满意', '满意'), option('一般', '一般'), option('不满意', '不满意')],
    },
    {
      key: 'tagName',
      label: '标签',
      type: 'multi',
      options: [option('开户', '开户'), option('入金', '入金'), option('投诉', '投诉')],
    },
    { key: 'duration', label: '时长（分）', type: 'intRange', required: true },
    { key: 'closedAt', label: '完结时间', type: 'dateTimeRange' },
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

### 条件多和窄容器

同一组条件，两种外观各放在整行宽和 360 宽里。必填的条件没有 ×，禁用的不能改；放不下时条件换行，关键词框先让出宽度。传 loading 时刷新钮原地转圈。

```tsx
import { View, signal } from 'nsh'
import { FilterBar, IconButton } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'

const issueTypes = () => [
  { value: 'open', label: '开户' },
  { value: 'deposit', label: '入金' },
  { value: 'withdraw', label: '出金' },
  { value: 'trade', label: '交易' },
  { value: 'security', label: '账户安全' },
]

export function FilterBarStates() {
  const fields = (): FilterField[] => [
    { key: 'ticket', label: '工单号', type: 'text' },
    { key: 'account', label: '账户号', type: 'int' },
    { key: 'issue', label: '问题类型', type: 'multi', options: issueTypes() },
    { key: 'wait', label: '排队时长', type: 'intRange' },
    { key: 'createdOn', label: '创建日期', type: 'dateRange', required: true },
    { key: 'market', label: '市场', type: 'select', disabled: true, options: [{ value: 'hk', label: '港股' }] },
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
          trailing={full ? <IconButton icon="download" label="导出" /> : undefined} />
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

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 在搜索框、芯片、「更多」与刷新 / 清空之间移动 |
| Tab / Shift+Tab | 在「筛选」面板里：打开时在搜索框，往回走是每条生效条件的 ×、那一条自己，再到「清空筛选」；第二步往回走到「返回」。从两头走出去就收起 |
| Return | 在搜索框、文本编辑器、区间编辑器里：提交 |
| Backspace / Delete | 清除当前聚焦芯片的值（required、disabled 除外） |
| ↑ ↓ / Home / End | 在树形编辑器里换当前行。用指针点开时没有行先亮，第一下亮出第一行 |
| ← → | 在树形编辑器里收起、展开当前行；已经收起时回到上级，已经展开时进到下级。搜索框里有字时归光标 |
| Space / Return | 在树形编辑器里勾选当前行；焦点在搜索框里时用 Return |
| ← → ↑ ↓ / Page Up / Page Down | 在日历里换到前后一天、上下一周、上下一个月，Return 或 Space 选中 |
| Esc | 收起编辑器，焦点回到芯片 |

## 无障碍

- 芯片的读屏名是「标签：值」（「问题类型：入金 +2」），空值时只读标签。
- 清除钮的读屏名是「清除」；关键字搜索左侧的字段切换读作按钮，名字是当前字段。
- 编辑器开着时，表格的全局 ↑↓ ⏎ 让给编辑器。
- 树形编辑器只占一站 Tab，方向键走到哪一行就读出它的名字和勾没勾选；数值框、时间框的读屏名带上字段名（「排队时长 最小值」「开始 时间」）。
- 芯片读作按钮，读屏带「已展开」；禁用时读 disabled，disabledReason 作为悬停提示。
- 用键盘清掉一个条件，焦点不丢：芯片还在就留在这颗芯片上；条件整个移走、或放不下被收进「更多」的，落到顶上来的那个，没有就前一个；一个都不剩回到「筛选」，平铺时回到「更多」。

## 该用 / 不该用

**该用**

- 按字段编辑器的提交时机更新结果
- 长值截断并悬停看全文
- 平铺模式下给常用字段设置 pinned，优先留在第一行
- 空结果时在表格里给「清空筛选」

**不该用**

- 把筛选做成表单 + 查询按钮
- 把必填条件做成可清除
- 一页放两个筛选栏

## API

### FilterBar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `fields` * | `FilterField[]` | — | 能筛的字段，按顺序排；text、int 并进关键词框（`chip: true` 的除外），其余各一枚芯片 |
| `values` * | `FilterValues` | — | 生效的条件：字段 key 到字符串值，多选逗号拼接，区间写 `start,end`；没有的键就是没筛 |
| `onChange` * | `(values: FilterValues) => void` | — | 任何一个条件变了就调，给出整份新的 values |
| `variant` | `'inline' \| 'collapsed'` | — | inline（默认）平铺字段，放不下的芯片收进「更多」；collapsed 用两步选择器添加条件，只显示生效的条件。 两种都可以带关键词搜索。创建时读一次 |
| `mode` | `'inline' \| 'collapsed'` | — | 已弃用，改用 `variant`；两个都给时以 variant 为准。 |
| `sidebar` | `{ searchField: string; placeholder: string; summaryField?: string }` | — | 收起档用于列表侧栏时，字段搜索、筛选和 controls 排成一行，生效条件在筛选浮层内管理。 |
| `inset` | `boolean` | — | 收起档带上页面的版面内边距（左右 --space-panel、上下 10，同 inline 档）：记录页这类整页筛选栏；卡片、抽屉里的收起档不给 |
| `keywordField` | `string` | — | 关键词框选中的字段，由调用方保存。collapsed 还需提供 onKeywordField 才显示关键词框。 |
| `onKeywordField` | `(key: string) => void` | — | 换了搜哪个字段时调 |
| `keywordRef` | `(node: InputRef) => void` | — | 拿到关键词输入框（⌘F 把焦点放进去用） |
| `memoryKey` | `string` | — | 「更多」展开态在本次运行内按它记忆（每页一个），不进 Storage |
| `onRefresh` | `() => void` | — | 给了就出刷新按钮 |
| `loading` | `boolean` | — | 正在刷新：刷新按钮转圈、按了没反应 |
| `refreshing` | `boolean` | — | 已弃用，改用 `loading`；两个都给时以 loading 为准。 |
| `onClear` | `() => void` | — | 给了就出「清空筛选」（平铺时是行尾的重置钮），回到哪组默认值由调用方定 |
| `leading` | `JSX.Element` | — | 最左边的内容（分段、标题），在关键词框前面 |
| `controls` | `JSX.Element` | — | 收起档：紧跟「筛选」按钮的视图控件（排序、列），带文字的按钮，读得出当前状态（ADR 0036） |
| `tools` | `JSX.Element` | — | 刷新与清空之间的工具位（常用筛选） |
| `trailing` | `JSX.Element` | — | 右侧：表格设置、导出等 |

\* 必填

### FilterChip

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `field` * | `FilterField` | — | 筛哪个字段、怎么选：类型定编辑器，options 给选项 |
| `value` * | `string` | — | 字段值（同 FilterBar 的 values）：多选 / 树形是逗号拼接，区间与日期是 `start,end` |
| `open` * | `boolean` | — | 编辑器浮层是否开着，由调用方管：一排芯片同时只开一个 |
| `onOpenChange` * | `(open: boolean) => void` | — | 点芯片、点外面、按 Esc 时调 |
| `onChange` * | `(value: string \| undefined) => void` | — | 编辑器里改了值就调；清空成没有值时给 undefined |
| `onRemove` * | `() => void` | — | 点 ×、焦点在芯片上按 Backspace / Delete 时调 |
| `size` | `'xs' \| 'sm'` | `'sm'` | sm 28（默认，筛选栏）/ xs 20（嵌在面板、卡片的一行小字里：右栏记录筛选），内边距与圆角读 xs 结构 token |
| `clearOnReselect` | `boolean` | — | 单选（select）再点已选项清空（onChange(undefined)）；默认再点保持不变 |
| `disabledReason` | `string` | — | 禁用（field.disabled）时悬停芯片看到的原因：「先清掉会话状态」这类 |
| `testID` | `string` | — | 芯片的 testID，默认 `filter-chip-${field.key}`；给了时编辑器是 `${testID}-options` |
| `viewRef` | `(node: ViewRef) => void` | — | 芯片本体的 ref：调用方要把键盘焦点交回它时用（旁边一枚收走后） |

\* 必填

### KeywordSearch

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `fields` * | `FilterField[]` | — | 文本类字段（text / int） |
| `field` * | `string` | — | 选中的字段 key，空时取第一个；由调用方持久化 |
| `onField` * | `(key: string) => void` | — | 换了搜哪个字段时调；焦点随后回到输入框 |
| `values` * | `FilterValues` | — | 生效的条件，同 FilterBar 的 values；选中字段的值显示在框里 |
| `onSearch` * | `(values: FilterValues) => void` | — | 回车、清空时调，给出整份新的 values：文本字段只保留选中的那一个 |
| `inputRef` | `(node: InputRef) => void` | — | 拿到输入框（⌘F 把焦点放进去用） |
| `compact` | `{ searchField: string; placeholder: string }` | — | 侧栏把字段选择收进搜索框尾部。指定字段显示短提示，其余字段读出名称。 |

\* 必填

### MultiEditor

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `field` * | `FilterField` | — | 筛哪个字段：名字、选项、上限都从它取 |
| `value` * | `string` | — | 字段值，写法同 FilterBar 的 values |
| `onChange` * | `(value: string \| undefined) => void` | — | 值生效时调：多选、树形勾一下就调，文本和区间在提交时调；没有值时给 undefined |
| `onDone` * | `() => void` | — | 选完、提交或取消，该收起浮层了 |
| `anchorWidth` | `number` | — | 触发器的外宽；只有单选、多选用它定宽，不在芯片里时不用给 |
| `width` | `number` | — | 浮层定下的宽（右边放不下时收窄过，dropdownFit）；单选 / 多选按它定宽，不给时（不在芯片里）按 anchorWidth 与选项读得全取大；树形不给时 280 |
| `testID` | `string` | — | 编辑器根节点的 testID，默认 `filter-editor-${field.key}`；多选的「应用」「清空」在它后面加 `-apply` / `-clear` |
| `autoFocus` | `boolean` | — | 挂上就把键盘焦点放进来，默认 true；直接摆在页面上（不在浮层里）时传 false。MultiEditor 用的是 Combobox，总会拿焦点 |

\* 必填

### TreeEditor

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `field` * | `FilterField` | — | 筛哪个字段：名字、选项、上限都从它取 |
| `value` * | `string` | — | 字段值，写法同 FilterBar 的 values |
| `onChange` * | `(value: string \| undefined) => void` | — | 值生效时调：多选、树形勾一下就调，文本和区间在提交时调；没有值时给 undefined |
| `onDone` * | `() => void` | — | 选完、提交或取消，该收起浮层了 |
| `anchorWidth` | `number` | — | 触发器的外宽；只有单选、多选用它定宽，不在芯片里时不用给 |
| `width` | `number` | — | 浮层定下的宽（右边放不下时收窄过，dropdownFit）；单选 / 多选按它定宽，不给时（不在芯片里）按 anchorWidth 与选项读得全取大；树形不给时 280 |
| `testID` | `string` | — | 编辑器根节点的 testID，默认 `filter-editor-${field.key}`；多选的「应用」「清空」在它后面加 `-apply` / `-clear` |
| `autoFocus` | `boolean` | — | 挂上就把键盘焦点放进来，默认 true；直接摆在页面上（不在浮层里）时传 false。MultiEditor 用的是 Combobox，总会拿焦点 |

\* 必填

### RangeEditor

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `field` * | `FilterField` | — | 筛哪个字段：名字、选项、上限都从它取 |
| `value` * | `string` | — | 字段值，写法同 FilterBar 的 values |
| `onChange` * | `(value: string \| undefined) => void` | — | 值生效时调：多选、树形勾一下就调，文本和区间在提交时调；没有值时给 undefined |
| `onDone` * | `() => void` | — | 选完、提交或取消，该收起浮层了 |
| `anchorWidth` | `number` | — | 触发器的外宽；只有单选、多选用它定宽，不在芯片里时不用给 |
| `width` | `number` | — | 浮层定下的宽（右边放不下时收窄过，dropdownFit）；单选 / 多选按它定宽，不给时（不在芯片里）按 anchorWidth 与选项读得全取大；树形不给时 280 |
| `testID` | `string` | — | 编辑器根节点的 testID，默认 `filter-editor-${field.key}`；多选的「应用」「清空」在它后面加 `-apply` / `-clear` |
| `autoFocus` | `boolean` | — | 挂上就把键盘焦点放进来，默认 true；直接摆在页面上（不在浮层里）时传 false。MultiEditor 用的是 Combobox，总会拿焦点 |

\* 必填

### DateRangeEditor

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` * | `string` | — | 根节点的测试标识；两个端点是 `${testID}-start`、`${testID}-end`，时间框再加 `-time`，按钮是 `${testID}-clear`、`${testID}-apply`，快捷区间是 `${testID}-${id}` |
| `value` * | `string` | — | `start,end`：日期 `YYYY-MM-DD`，带时间时 `YYYY-MM-DD HH:mm`；没选是空串。日历先显示开始日那个月 |
| `withTime` | `boolean` | — | 两端各带一个时间 |
| `granularity` | `'minute' \| 'hour'` | — | 带时间时的粒度：`hour` 只取整点（`HH:00`），结束默认 23:00 |
| `maxDate` | `string` | — | 最晚可选的日期 `YYYY-MM-DD`，之后的日子置灰 |
| `isValid` | `(draft: string) => boolean` | — | 草稿（同 `value` 的格式）不合法时「应用」置灰。结束早于开始不用在这里判断，组件自己拦下并写明原因 |
| `presets` * | `readonly DatePreset[]` | — | 快捷区间，点一下直接生效；空数组时不出这一行 |
| `onApply` * | `(value: string \| undefined) => void` | — | 按「应用」或点快捷区间时调；按「清空」给 undefined |
| `footnote` | `JSX.Element` | — | 日历和底部按钮之间的一句说明（「最多查 90 天」） |
| `clearable` | `boolean` | `true` | 有没有「清空」；必填的条件给 false |

\* 必填

### TextEditor

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `field` * | `FilterField` | — | 筛哪个字段：名字、选项、上限都从它取 |
| `value` * | `string` | — | 字段值，写法同 FilterBar 的 values |
| `onChange` * | `(value: string \| undefined) => void` | — | 值生效时调：多选、树形勾一下就调，文本和区间在提交时调；没有值时给 undefined |
| `onDone` * | `() => void` | — | 选完、提交或取消，该收起浮层了 |
| `anchorWidth` | `number` | — | 触发器的外宽；只有单选、多选用它定宽，不在芯片里时不用给 |
| `width` | `number` | — | 浮层定下的宽（右边放不下时收窄过，dropdownFit）；单选 / 多选按它定宽，不给时（不在芯片里）按 anchorWidth 与选项读得全取大；树形不给时 280 |
| `testID` | `string` | — | 编辑器根节点的 testID，默认 `filter-editor-${field.key}`；多选的「应用」「清空」在它后面加 `-apply` / `-clear` |
| `autoFocus` | `boolean` | — | 挂上就把键盘焦点放进来，默认 true；直接摆在页面上（不在浮层里）时传 false。MultiEditor 用的是 Combobox，总会拿焦点 |

\* 必填

### SkinnedCalendar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` | `string` | — | 日历根节点的测试标识；标题里的月份、年份是 `${testID}-month`、`${testID}-year`，点开后的每一格再加 `-11`、`-2026`。日期格按读屏名找：`label:2026-11-20` |
| `range` | `boolean` | — | 选一段日期；不给时选一天 |
| `value` * | `CalendarValue` | — | 选中的日期 `YYYY-MM-DD`，`range` 时是 `[开始, 结束]`；没选是 null |
| `defaultMonth` | `string` | — | `value` 是空时先显示哪个月，给这个月里的任意一天 `YYYY-MM-DD`；不给是今天那个月。只在打开时读一次 |
| `numberOfMonths` | `number` | `1` | 并排几个月，默认 1；并排时标题对着各自的月份 |
| `maxDate` | `string` | — | 最晚可选的日期 `YYYY-MM-DD`，之后的日子置灰、不可点 |
| `paint` | `(date: string) => DayPaint` | — | 区间自己画（DateRangeEditor）：给了就不用 Calendar 的选中样式 |
| `onHoverDate` | `(date: string \| null) => void` | — | 指针停到某一天时调，离开或停在不可选的日子上给 null |
| `onChange` * | `(value: CalendarValue) => void` | — | 选好时调，给出新的 value；`range` 时两端都选好才调 |

\* 必填

## 相关

- 查询表格 QueryTable（table）
- 列表 List（list）
- 搜索框 SearchField（search-field）
- 选择芯片 ChoiceChip（choice-chip）
