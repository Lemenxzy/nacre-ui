import { Text, View, signal } from 'nsh'
import { Field, KeywordSearch, SearchField, TEXT_SIZE, TOUCH, EMPTY_VALUE } from 'nacre-ui'
import type { FilterField, FilterValues, SearchFieldProps } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

const sessions = () => [
  tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡'),
  tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陳智源'),
  tx('周可欣', 'Zhou Kexin', 'Zhou Kexin', '周可欣'),
  'Michael Wong',
]

export function SearchFieldUsage() {
  const SESSIONS = sessions()
  const keyword = signal('')
  const matched = () => SESSIONS.filter((name) => name.toLowerCase().includes(keyword().trim().toLowerCase()))
  return (
    <View class={TOUCH ? 'w-full gap-2' : 'w-60 max-w-full gap-2'}>
      <SearchField testID="search-field-usage" value={keyword()} onChange={(value) => keyword.set(value)} placeholder={tx('搜索会话', 'Search chats', '会話を検索', '搜尋會話')} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{matched().join(tx('、', ', ', '、', '、')) || tx('没有匹配的会话', 'No matching chats', '一致する会話はありません', '沒有符合的會話')}</Text>
    </View>
  )
}

export function SearchFieldCommit() {
  const keyword = signal('')
  const committed = signal('')
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <SearchField
        class={TOUCH ? 'w-full' : 'w-55 max-w-full'}
        value={keyword()}
        onChange={(value) => keyword.set(value)}
        onCommit={(value) => committed.set(value)}
        placeholder={TOUCH ? tx('ID 或手机号', 'ID or phone', 'ID または電話', 'ID 或手機號') : tx('客户 ID 或手机号', 'Customer ID or phone number', '顧客 ID または電話番号', '客戶 ID 或手機號')}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('已提交：', 'Submitted: ', '送信済み：', '已提交：')}${committed() || EMPTY_VALUE}`}</Text>
    </View>
  )
}

export function SearchFieldSizes() {
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <SearchField class={TOUCH ? 'w-full' : 'w-55 max-w-full'} size={size} value="" onChange={() => {}} placeholder={tx('搜索', 'Search', '検索', '搜尋')} accessibilityLabel={`${tx('搜索', 'Search', '検索', '搜尋')} ${size}`} />
      ))}
    </View>
  )
}

const fields = (): FilterField[] => [
  { key: 'customer', label: tx('客户 ID', 'Customer ID', '顧客 ID', '客戶 ID'), type: 'text' },
  { key: 'phone', label: tx('手机号', 'Phone number', '電話番号', '手機號'), type: 'int' },
]

export function SearchFieldKeyword() {
  const field = signal('customer')
  const values = signal<FilterValues>({})
  const colon = tx('：', ': ', '：', '：')
  const query = () => fields().filter(({ key }) => values()[key]).map(({ key, label }) => `${label}${colon}${values()[key]}`).join('')
  return (
    <View class="gap-2">
      <KeywordSearch fields={fields()} field={field()} onField={(key) => field.set(key)} values={values()} onSearch={(next) => values.set(next)} />
      <Text testID="search-keyword-query" class={`${TEXT_SIZE.small} text-muted-foreground`}>{query() || tx('还没搜，输入后按回车', 'Nothing searched yet. Type and press Return', 'まだ検索していません。入力して Return を押してください', '還沒搜，輸入後按 Return')}</Text>
    </View>
  )
}

/** 提交过、还在等、不能改的几种样子 */
export function SearchFieldStates() {
  const short = signal(tx('林', 'L', '林', '林'))
  const width = TOUCH ? 'w-full' : 'w-55 max-w-full'
  const tooShort = () => short().trim().length === 1
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field class={width} label={tx('客户姓名', 'Customer name', '顧客名', '客戶姓名')} error={tooShort() ? tx('至少输入 2 个字', 'Enter at least 2 characters', '2 文字以上で入力してください', '至少輸入 2 個字') : null}>
        <SearchField testID="search-states-invalid" invalid={tooShort()} value={short()} onChange={(value) => short.set(value)} />
      </Field>
      <Field class={width} label={tx('共享的搜索', 'Shared search', '共有された検索', '共享的搜尋')} description={tx('由主管保存，不能改', 'Saved by your lead, not editable', '管理者が保存した検索です', '由主管儲存，不能改')}>
        <SearchField testID="search-states-readonly" readOnly value={tx('入金未到账', 'Deposit not credited', '入金未反映', '入金未到賬')} onChange={() => {}} />
      </Field>
      <Field class={width} label={tx('通话记录', 'Call records', '通話記録', '通話記錄')} description={tx('先选择日期范围', 'Choose a date range first', '先に期間を選択してください', '先選擇日期範圍')}>
        <SearchField testID="search-states-disabled" disabled value={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} onChange={() => {}} />
      </Field>
    </View>
  )
}

/** 状态表里的一格，自己记住打的字 */
function StateCell(props: { size: SearchFieldProps['size']; variant: 'outline' | 'filled'; text?: string; label: string; invalid?: boolean; readOnly?: boolean; disabled?: boolean }) {
  const value = signal(props.text ?? '')
  return <SearchField size={props.size} variant={props.variant} invalid={props.invalid} readOnly={props.readOnly} disabled={props.disabled} accessibilityLabel={props.label} value={value()} onChange={(next) => value.set(next)} />
}

export function SearchFieldTable() {
  const text = tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')
  const states = [
    { label: tx('占位', 'Placeholder', 'プレースホルダー', '佔位') },
    { label: tx('有字', 'Filled in', '入力済み', '有字'), text },
    { label: tx('出错', 'Error', 'エラー', '出錯'), text, invalid: true },
    { label: tx('禁用', 'Disabled', '無効', '停用'), text, disabled: true },
  ]
  const locked = [
    { label: tx('只读', 'Read-only', '読み取り専用', '唯讀'), text, readOnly: true },
    { label: tx('只读，没填', 'Read-only, empty', '読み取り専用・未入力', '唯讀，沒填'), readOnly: true },
  ]
  // 只读两种外观长得一样，只摆一次
  const rows = (['outline', 'filled'] as const).flatMap((variant) => (variant === 'outline' ? [...states, ...locked] : states).map((state) => ({ ...state, variant, label: `${variant} ${state.label}` })))
  return (
    <StateGrid labelWidth={148} cellWidth={148} columns={['xs', 'sm', 'md', 'lg']}
      rows={rows.map((row) => ({
        label: row.label,
        cells: (['xs', 'sm', 'md', 'lg'] as const).map((size) => () => <StateCell {...row} size={size} label={`${row.label} ${size}`} />),
      }))} />
  )
}

/** 无边的淡灰井：侧栏式列表栏顶的搜索（macOS 信息、邮件的侧栏搜索框没有描边） */
export function SearchFieldFilled() {
  const keyword = signal(tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡'))
  return (
    <View class={TOUCH ? 'w-full' : 'w-72 max-w-full'}>
      <SearchField variant="filled" value={keyword()} onChange={(value) => keyword.set(value)} />
    </View>
  )
}

export function SearchFieldArrow() {
  const value = signal('')
  const downs = signal(0)
  return (
    <View class={TOUCH ? 'w-full gap-2' : 'w-60 max-w-full gap-2'}>
      <SearchField testID="search-arrow" value={value()} onChange={(v) => value.set(v)} onArrowDown={() => downs.update((n) => n + 1)} placeholder={tx('按 ↓ 交给列表', 'Press ↓ to move to the list', '↓ でリストへ', '按 ↓ 交給列表')} />
      <Text testID="search-arrow-count" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{tx('↓ 交出去 {n} 次', '↓ handed over {n} times', '↓ を {n} 回渡しました', '↓ 交出去 {n} 次').replace('{n}', String(downs()))}</Text>
    </View>
  )
}
