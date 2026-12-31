import { Text, View, computed, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, DateRangeEditor, EmptyState, FilterBar, FilterChip, IconButton, KeywordSearch, MultiEditor, QueryTable, RangeEditor, SkinnedCalendar, TEXT_SIZE, TextEditor, TouchGroup, TouchRow, TOUCH, TreeEditor, EMPTY_VALUE, joinText } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'
import { tx } from '../i18n'
import { StateGrid } from '../StateGrid'

const issueTypes = () => [
  { value: 'open', label: tx('开户', 'Account opening', '口座開設', '開戶') },
  { value: 'deposit', label: tx('入金', 'Deposit', '入金', '入金') },
  { value: 'withdraw', label: tx('出金', 'Withdrawal', '出金', '出金') },
  { value: 'trade', label: tx('交易', 'Trading', '取引', '交易') },
  { value: 'security', label: tx('账户安全', 'Account security', 'アカウントの安全', '賬戶安全') },
]

const teams = () => [
  { value: 'cs', label: tx('客服中心', 'Customer Service Center', 'カスタマーサービスセンター', '客服中心') },
  { value: 'cs-hk', label: tx('香港团队', 'Hong Kong team', '香港チーム', '香港團隊'), parent: 'cs' },
  { value: 'cs-sg', label: tx('新加坡团队', 'Singapore team', 'シンガポールチーム', '新加坡團隊'), parent: 'cs' },
  { value: 'compliance', label: tx('合规部', 'Compliance', 'コンプライアンス部', '合規部') },
  { value: 'aml', label: tx('反洗钱组', 'AML team', 'マネロン対策チーム', '反洗錢組'), parent: 'compliance' },
]

/** 一条条件对一格数据：文本和整数看包含，单选看相等，多选看有没有交集，区间比大小、一头可以空着 */
const fits = (type: FilterField['type'], want: string, have: string) => {
  if (type === 'text' || type === 'int') return have.toLowerCase().includes(want.trim().toLowerCase())
  if (type === 'multi') return want.split(',').some((value) => have.split(',').includes(value))
  if (type === 'select') return have === want
  const [from = '', to = ''] = want.split(',')
  if (type === 'intRange') return (!from || Number(have) >= Number(from)) && (!to || Number(have) <= Number(to))
  return (!from || have >= from) && (!to || have <= to)
}

/** 筛选栏下面能筛的几行：桌面是表格，手机是列表。行里按字段 key 存值，显示时换成选项的名字 */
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
        <EmptyState size="sm" title={tx('没有符合条件的记录', 'No matching records', '条件に合う記録がありません', '沒有符合條件的記錄')}
          action={<Button size="sm" onPress={props.onClear}>{tx('清空筛选', 'Clear filters', '条件をクリア', '清空篩選')}</Button>} />
      }>
        <TouchGroup testID={props.testID} variant="plain">
          <Each of={found()} key={(row) => row.id}>{(row) => <TouchRow label={row().id} description={joinText([text(row(), 2), text(row(), 3)])} detail={text(row(), shown.length - 1)} />}</Each>
        </TouchGroup>
      </If>
    </If>
  )
}

const ticketFields = (): FilterField[] => [
  { key: 'ticket', label: tx('工单号', 'Ticket ID', 'チケット番号', '工單號'), type: 'text' },
  { key: 'account', label: tx('账户号', 'Account ID', '口座番号', '賬戶號'), type: 'int' },
  {
    key: 'status',
    label: tx('状态', 'Status', 'ステータス', '狀態'),
    type: 'select',
    options: [
      { value: 'open', label: tx('处理中', 'In progress', '対応中', '處理中') },
      { value: 'closed', label: tx('已完结', 'Closed', '完了', '已完結') },
    ],
  },
  { key: 'issue', label: tx('问题类型', 'Issue type', '問題の種類', '問題類型'), type: 'multi', options: issueTypes() },
  { key: 'createdOn', label: tx('创建日期', 'Created on', '作成日', '建立日期'), type: 'dateRange' },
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

/** 一枚独立的芯片：值与开合都由调用方管 */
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
        field={{ key: 'customerName', label: tx('客户名', 'Customer name', '顧客名', '客戶名'), type: 'text', chip: true }}
        initial={tx(
          'Acme 证券（香港）有限公司机构客户服务部高净值客户专属通道',
          'Acme Securities (Hong Kong) Limited Institutional Client Services High-Net-Worth Dedicated Line',
          'Acme 証券（香港）有限公司 機関投資家サービス部 富裕層専用窓口',
          'Acme 證券（香港）有限公司機構客戶服務部高淨值客戶專屬通道',
        )}
      />
      <Chip field={{ key: 'issueType', label: tx('问题类型', 'Issue type', '問題の種類', '問題類型'), type: 'multi', options: issueTypes() }} initial="deposit,withdraw,trade" />
      <Chip field={{ key: 'ownerTeam', label: tx('所属团队', 'Team', '所属チーム', '所屬團隊'), type: 'tree', options: teams() }} initial="cs-hk" />
      <Chip field={{ key: 'waitMinutes', label: tx('排队时长', 'Queue time', '待ち時間', '排隊時長'), type: 'intRange' }} initial="5," />
      <Chip field={{ key: 'createdRange', label: tx('创建日期', 'Created on', '作成日', '建立日期'), type: 'dateRange' }} initial="2026-11-01,2026-11-20" />
    </View>
  )
}

export function FilterChipStates() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Chip
        field={{ key: 'channelType', label: tx('渠道', 'Channel', 'チャネル', '渠道'), type: 'select', options: [{ value: 'app', label: 'App' }, { value: 'web', label: tx('网页', 'Web', 'Web', '網頁') }] }}
        initial=""
      />
      <Chip field={{ key: 'period', label: tx('统计周期', 'Period', '集計期間', '統計週期'), type: 'dateRange', required: true }} initial="2026-11-01,2026-11-24" />
      <Chip field={{ key: 'market', label: tx('市场', 'Market', '市場', '市場'), type: 'select', disabled: true, options: [{ value: 'hk', label: tx('港股', 'HK stocks', '香港株', '港股') }] }} initial="hk"
        disabledReason={tx('这个账号只开通了港股', 'This account trades HK stocks only', 'この口座は香港株のみ取引できます', '這個賬戶只開通了港股')} />
    </View>
  )
}

export function FilterChipTable() {
  const statuses = () => [
    { value: 'resolved', label: tx('已解决', 'Resolved', '解決済み', '已解決'), tone: 'success' as const },
    { value: 'unresolved', label: tx('未解决', 'Unresolved', '未解決', '未解決'), tone: 'destructive' as const },
  ]
  const name = () => tx('客户名', 'Client', '顧客名', '客戶名')
  const type = () => tx('类型', 'Type', '種類', '類型')
  const reason = () => tx('先选渠道', 'Pick a channel first', '先にチャネルを選択', '先選渠道')
  const row = (size: 'sm' | 'xs') => {
    // 同一页里每枚芯片的 key 都不同，读屏和测试才分得开
    const chip = (key: string, field: Partial<FilterField>, initial: string, disabledReason?: string) => () =>
      <Chip size={size} initial={initial} disabledReason={disabledReason} field={{ key: `table-${size}-${key}`, label: type(), type: 'multi', options: issueTypes(), ...field }} />
    return [
      chip('empty', {}, ''),
      chip('value', {}, 'deposit'),
      chip('many', {}, 'deposit,withdraw,trade'),
      chip('tone', { label: tx('状态', 'Status', '状態', '狀態'), options: statuses() }, 'unresolved'),
      chip('long', { label: name(), type: 'text' }, tx('Acme 证券（香港）有限公司机构客户服务部高净值客户专属通道', 'Acme Securities (Hong Kong) Limited Institutional Client Services High-Net-Worth Line', 'Acme 証券（香港）有限公司 機関投資家サービス部 富裕層専用窓口', 'Acme 證券（香港）有限公司機構客戶服務部高淨值客戶專屬通道')),
      chip('required', { required: true }, 'deposit'),
      chip('off', { disabled: true }, '', reason()),
      chip('locked', { disabled: true }, 'deposit', reason()),
    ]
  }
  return (
    <StateGrid
      testID="filter-chip-table"
      labelWidth={32}
      cellWidth={148}
      columns={[
        tx('空值', 'Empty', '値なし', '空值'), tx('一项', 'One value', '1 件', '一項'), tx('几项', 'Several', '複数', '幾項'), tx('带状态点', 'With a dot', 'ドット付き', '帶狀態點'),
        tx('很长', 'Long', '長い値', '很長'), tx('必填', 'Required', '必須', '必填'), tx('禁用，空值', 'Disabled, empty', '無効、値なし', '禁用，空值'), tx('禁用，有值', 'Disabled, set', '無効、値あり', '禁用，有值'),
      ]}
      rows={(['sm', 'xs'] as const).map((size) => ({ label: size, cells: row(size) }))}
    />
  )
}

/** 编辑器平时在浮层里，这里直接摆在一张同样大小的面上 */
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
    { value: 'intl', label: tx('国际业务与机构客户联合服务中心', 'International and Institutional Client Joint Service Center', '国際業務・機関投資家 合同サービスセンター', '國際業務與機構客戶聯合服務中心') },
    { value: 'intl-hk', label: tx('香港高净值客户专属通道（夜间值守）', 'Hong Kong high-net-worth line (night shift)', '香港 富裕層専用窓口（夜間当番）', '香港高淨值客戶專屬通道（夜間值守）'), parent: 'intl' },
  ]
  return (
    <View class="gap-6">
      <View class="flex-row flex-wrap items-start gap-6">
        <Panel title={tx('树形', 'Tree', 'ツリー', '樹形')}>
          <TreeEditor testID="editor-tree" autoFocus={false} field={{ key: 'editor-tree', label: tx('所属团队', 'Team', '所属チーム', '所屬團隊'), type: 'tree', options: teams() }} value={team()} onChange={keep(team.set)} onDone={idle} />
        </Panel>
        <Panel title={tx('树形，名字很长', 'Tree, long names', 'ツリー、長い名前', '樹形，名字很長')}>
          <TreeEditor testID="editor-tree-long" autoFocus={false} field={{ key: 'editor-tree-long', label: tx('值班组', 'Shift', '当番グループ', '值班組'), type: 'tree', options: longTeams() }} value="" onChange={idle} onDone={idle} />
        </Panel>
        <If
          when={multi()}
          else={<Button testID="editor-multi-show" size="sm" variant="outline" onPress={() => multi.set(true)}>{tx('放出多选编辑器', 'Show the multi-select editor', '複数選択エディターを表示', '放出多選編輯器')}</Button>}
        >
          <Panel title={tx('多选，没有选项', 'Multi-select, no options', '複数選択、選択肢なし', '多選，沒有選項')}>
            <MultiEditor testID="editor-multi-empty" field={{ key: 'editor-multi-empty', label: tx('标签', 'Tags', 'タグ', '標籤'), type: 'multi', options: [] }} value="" onChange={idle} onDone={idle} />
          </Panel>
          <Panel title={tx('多选', 'Multi-select', '複数選択', '多選')}>
            <MultiEditor testID="editor-multi" field={{ key: 'editor-multi', label: tx('问题类型', 'Issue type', '問題の種類', '問題類型'), type: 'multi', options: issueTypes() }} value={issue()} onChange={keep(issue.set)} onDone={idle} />
          </Panel>
        </If>
      </View>
      <View class="flex-row flex-wrap items-start gap-6">
        <Panel inset title={tx('文本', 'Text', 'テキスト', '文字')}>
          <TextEditor testID="editor-text" autoFocus={false} field={{ key: 'editor-text', label: tx('客户名', 'Customer name', '顧客名', '客戶名'), type: 'text' }} value={name()} onChange={keep(name.set)} onDone={idle} />
        </Panel>
        <Panel inset title={tx('数值区间', 'Number range', '数値範囲', '數值區間')}>
          <RangeEditor testID="editor-range" autoFocus={false} field={{ key: 'editor-range', label: tx('排队时长', 'Queue time', '待ち時間', '排隊時長'), type: 'intRange' }} value={wait()} onChange={keep(wait.set)} onDone={() => applied.set(wait())} />
        </Panel>
        <Panel inset title={tx('数值区间，填反了', 'Number range, reversed', '数値範囲、逆転', '數值區間，填反了')}>
          <RangeEditor testID="editor-range-reversed" autoFocus={false} field={{ key: 'editor-range-reversed', label: tx('通话时长', 'Call length', '通話時間', '通話時長'), type: 'intRange' }} value="30,10" onChange={idle} onDone={idle} />
        </Panel>
      </View>
      <View class="flex-row flex-wrap items-start gap-6">
        <Panel inset title={tx('日期区间', 'Date range', '期間', '日期區間')}>
          <DateRangeEditor
            testID="editor-date"
            value={created()}
            presets={[
              { id: 'nov', label: tx('11 月', 'November', '11 月', '11 月'), value: '2026-11-01,2026-11-30' },
              { id: 'first', label: tx('11 月 3 日到 20 日', 'Nov 3 to 20', '11 月 3 日〜20 日', '11 月 3 日到 20 日'), value: '2026-11-03,2026-11-20' },
            ]}
            onApply={keep(created.set)}
          />
        </Panel>
        <Panel inset title={tx('带时间', 'With time', '時刻付き', '帶時間')}>
          <DateRangeEditor testID="editor-datetime" withTime value={opened()} presets={[]} onApply={keep(opened.set)}
            footnote={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('一次最多查 90 天', 'Up to 90 days at a time', '一度に 90 日まで', '一次最多查 90 天')}</Text>} />
        </Panel>
        <Panel inset title={tx('带时间，结束早于开始', 'With time, end before start', '時刻付き、終了が開始より前', '帶時間，結束早於開始')}>
          <DateRangeEditor testID="editor-datetime-reversed" withTime value="2026-11-12 18:00,2026-11-12 09:00" presets={[]} onApply={idle} />
        </Panel>
      </View>
    </View>
  )
}

export function SkinnedCalendarUsage() {
  const day = signal<string | null>('2026-11-12')
  const range = signal<[string, string] | null>(['2026-11-09', '2026-11-18'])
  return (
    <View class="flex-row flex-wrap items-start gap-6">
      <Panel inset title={tx('选一天，20 日以后不能选', 'One day, nothing after the 20th', '1 日を選択、20 日より後は不可', '選一天，20 日以後不能選')}>
        <SkinnedCalendar testID="calendar-day" value={day()} defaultMonth="2026-11-01" maxDate="2026-11-20" onChange={(next) => day.set(typeof next === 'string' ? next : null)} />
      </Panel>
      <Panel inset title={tx('选一段', 'A range', '期間を選択', '選一段')}>
        <SkinnedCalendar testID="calendar-range" range value={range()} defaultMonth="2026-11-01" onChange={(next) => range.set(Array.isArray(next) ? [next[0]!, next[1]!] : null)} />
      </Panel>
    </View>
  )
}

export function FilterChipCompact() {
  const channel = signal('app')
  const channelOpen = signal(false)
  const status = signal('')
  const statusOpen = signal(false)
  const statuses = () => [
    { value: 'resolved', label: tx('已解决', 'Resolved', '解決済み', '已解決'), tone: 'success' as const },
    { value: 'unresolved', label: tx('未解决', 'Unresolved', '未解決', '未解決'), tone: 'destructive' as const },
  ]
  return (
    <View class="flex-row flex-wrap items-center gap-1">
      <FilterChip
        testID="filter-compact-channel"
        size="xs"
        clearOnReselect
        field={{ key: 'compactChannel', label: tx('渠道', 'Channel', 'チャネル', '渠道'), type: 'select', options: [{ value: 'app', label: 'App' }, { value: 'web', label: tx('网页', 'Web', 'Web', '網頁') }] }}
        value={channel()}
        open={channelOpen()}
        onOpenChange={(next) => channelOpen.set(next)}
        onChange={(next) => channel.set(next ?? '')}
        onRemove={() => channel.set('')}
      />
      <FilterChip
        testID="filter-compact-status"
        size="xs"
        field={{ key: 'compactStatus', label: tx('状态', 'Status', '状態', '狀態'), type: 'multi', options: statuses() }}
        value={status()}
        open={statusOpen()}
        onOpenChange={(next) => statusOpen.set(next)}
        onChange={(next) => status.set(next ?? '')}
        onRemove={() => status.set('')}
      />
      <FilterChip
        testID="filter-compact-locked"
        size="xs"
        field={{ key: 'compactLocked', label: tx('结束原因', 'End reason', '終了理由', '結束原因'), type: 'multi', disabled: true, options: statuses() }}
        disabledReason={tx('只有 AI 会话有结束原因', 'Only AI chats have an end reason', 'AI チャットのみ終了理由があります', '只有 AI 會話有結束原因')}
        value=""
        open={false}
        onOpenChange={() => {}}
        onChange={() => {}}
        onRemove={() => {}}
      />
    </View>
  )
}

export function KeywordSearchUsage() {
  const fields: FilterField[] = [
    { key: 'nickname', label: tx('客户昵称', 'Nickname', '顧客のニックネーム', '客戶暱稱'), type: 'text' },
    { key: 'accountNo', label: tx('账户号', 'Account ID', '口座番号', '賬戶號'), type: 'int' },
  ]
  const values = signal<FilterValues>({})
  const field = signal('nickname')
  return (
    <View class="gap-2">
      <KeywordSearch fields={fields} field={field()} onField={(key) => field.set(key)} values={values()} onSearch={(next) => values.set(next)} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('查询：', 'Query: ', '検索：', '查詢：')}${Object.entries(values()).map(([key, value]) => `${key}=${value}`).join(tx('，', ', ', '、', '，')) || EMPTY_VALUE}`}</Text>
    </View>
  )
}

export function FilterBarOverflow() {
  const option = (value: string, label = value) => ({ value, label })
  const fields: FilterField[] = [
    { key: 'sessionId', label: tx('会话 ID', 'Chat ID', 'チャット ID', '會話 ID'), type: 'text' },
    {
      key: 'agentName',
      label: tx('坐席', 'Agent', 'エージェント', '坐席'),
      type: 'select',
      options: [option('林嘉怡', tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')), option('陈智源', tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陳智源'))],
      pinned: true,
    },
    { key: 'source', label: tx('来源', 'Source', 'ソース', '來源'), type: 'select', options: [option('App'), option('网页', tx('网页', 'Web', 'Web', '網頁')), option('WhatsApp')] },
    {
      key: 'priority',
      label: tx('优先级', 'Priority', '優先度', '優先級'),
      type: 'select',
      options: [option('高', tx('高', 'High', '高', '高')), option('中', tx('中', 'Medium', '中', '中')), option('低', tx('低', 'Low', '低', '低'))],
    },
    {
      key: 'region',
      label: tx('地区', 'Region', '地域', '地區'),
      type: 'select',
      options: [option('香港', tx('香港', 'Hong Kong', '香港', '香港')), option('新加坡', tx('新加坡', 'Singapore', 'シンガポール', '新加坡')), option('美国', tx('美国', 'United States', 'アメリカ', '美國'))],
    },
    { key: 'language', label: tx('语言', 'Language', '言語', '語言'), type: 'select', options: [option('中文', tx('中文', 'Chinese', '中国語', '中文')), option('English')] },
    {
      key: 'satisfaction',
      label: tx('满意度', 'Satisfaction', '満足度', '滿意度'),
      type: 'select',
      options: [option('满意', tx('满意', 'Satisfied', '満足', '滿意')), option('一般', tx('一般', 'Neutral', '普通', '一般')), option('不满意', tx('不满意', 'Dissatisfied', '不満', '不滿意'))],
    },
    {
      key: 'tagName',
      label: tx('标签', 'Tags', 'タグ', '標籤'),
      type: 'multi',
      options: [option('开户', tx('开户', 'Account opening', '口座開設', '開戶')), option('入金', tx('入金', 'Deposit', '入金', '入金')), option('投诉', tx('投诉', 'Complaint', '苦情', '投訴'))],
    },
    { key: 'duration', label: tx('时长（分）', 'Duration (min)', '時間（分）', '時長（分）'), type: 'intRange', required: true },
    { key: 'closedAt', label: tx('完结时间', 'Closed at', '完了日時', '完結時間'), type: 'dateTimeRange' },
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

/** 条件多、有必填和只读的条件，同一组条件再放进 360 宽的容器里 */
export function FilterBarStates() {
  const fields = (): FilterField[] => [
    { key: 'ticket', label: tx('工单号', 'Ticket ID', 'チケット番号', '工單號'), type: 'text' },
    { key: 'account', label: tx('账户号', 'Account ID', '口座番号', '賬戶號'), type: 'int' },
    { key: 'issue', label: tx('问题类型', 'Issue type', '問題の種類', '問題類型'), type: 'multi', options: issueTypes() },
    { key: 'wait', label: tx('排队时长', 'Queue time', '待ち時間', '排隊時長'), type: 'intRange' },
    { key: 'createdOn', label: tx('创建日期', 'Created on', '作成日', '建立日期'), type: 'dateRange', required: true },
    { key: 'market', label: tx('市场', 'Market', '市場', '市場'), type: 'select', disabled: true, options: [{ value: 'hk', label: tx('港股', 'HK stocks', '香港株', '港股') }] },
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
          trailing={full ? <IconButton icon="download" label={tx('导出', 'Export', 'エクスポート', '匯出')} /> : undefined} />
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
