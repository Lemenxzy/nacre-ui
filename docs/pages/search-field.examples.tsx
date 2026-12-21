import { Text, View, signal } from 'nsh'
import { KeywordSearch, SearchField, TEXT_SIZE, TOUCH, EMPTY_VALUE } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'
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
  return (
    <View class="gap-2">
      <KeywordSearch fields={fields()} field={field()} onField={(key) => field.set(key)} values={values()} onSearch={(next) => values.set(next)} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('查询：', 'Query: ', '検索条件：', '查詢：')}${Object.keys(values()).length ? JSON.stringify(values()) : EMPTY_VALUE}`}</Text>
    </View>
  )
}

/** 无边的淡灰井：侧栏式列表栏顶的搜索（macOS 信息、邮件的侧栏搜索框没有描边） */
export function SearchFieldFilled() {
  const keyword = signal('')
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
    <View class="gap-2">
      <SearchField testID="search-arrow" value={value()} onChange={(v) => value.set(v)} onArrowDown={() => downs.update((n) => n + 1)} placeholder={tx('按 ↓ 交给列表', 'Press ↓ to move to the list', '↓ でリストへ', '按 ↓ 交給列表')} />
      <Text testID="search-arrow-count" class={`${TEXT_SIZE.small} text-muted-foreground`}>{String(downs())}</Text>
    </View>
  )
}
