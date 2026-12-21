import { Text, View, signal } from 'nsh'
import { FilterBar, FilterChip, KeywordSearch, TEXT_SIZE, TOUCH, EMPTY_VALUE } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'
import { tx } from '../i18n'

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

export function FilterBarUsage() {
  const fields: FilterField[] = [
    { key: 'customer', label: tx('客户', 'Customer', '顧客', '客戶'), type: 'text' },
    { key: 'ticketNo', label: tx('工单号', 'Ticket ID', 'チケット番号', '工單號'), type: 'text' },
    {
      key: 'state',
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
  const values = signal<FilterValues>({})
  const keywordField = signal('customer')
  return (
    <View class="gap-2">
      <View class="rounded-xl border border-border">
        <FilterBar
          fields={fields}
          values={values()}
          onChange={(next) => values.set(next)}
          keywordField={keywordField()}
          onKeywordField={(key) => keywordField.set(key)}
          onClear={() => values.set({})}
        />
      </View>
      <Text class={`${TOUCH ? 'px-4' : ''} ${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('已生效 ', 'Applied ', '適用中 ', '已生效 ')}${Object.keys(values()).length}${tx(' 个条件', ' filters', ' 件の条件', ' 個條件')}`}</Text>
    </View>
  )
}

/** 一枚独立的芯片：值与开合都由调用方管 */
function Chip(props: { field: FilterField; initial: string }) {
  const value = signal(props.initial)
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
      <Chip field={{ key: 'market', label: tx('市场', 'Market', '市場', '市場'), type: 'select', disabled: true, options: [{ value: 'hk', label: tx('港股', 'HK stocks', '香港株', '港股') }] }} initial="hk" />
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
  return (
    <View class="rounded-xl border border-border">
      <FilterBar
        fields={fields}
        values={values()}
        onChange={(next) => values.set(next)}
        keywordField={keywordField()}
        onKeywordField={(key) => keywordField.set(key)}
        memoryKey="docs-filter-overflow"
        onClear={() => values.set({})}
      />
    </View>
  )
}

export function FilterBarCollapsed() {
  const fields: FilterField[] = [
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
  const values = signal<FilterValues>({ status: 'open' })
  const keyword = signal('ticket')
  return (
    <View testID="filter-collapsed" class={TOUCH ? 'w-full' : 'rounded-xl border border-border'}>
      <FilterBar mode="collapsed" inset fields={fields} values={values()} onChange={(next) => values.set(next)} onClear={() => values.set({})}
        keywordField={keyword()} onKeywordField={(key) => keyword.set(key)} />
    </View>
  )
}
