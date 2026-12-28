import { Scroll, Text, View, safeArea, signal, windowSize } from 'nsh'
import type { SheetDetent } from 'nsh/base'
import { Button, Field, SelectTrigger, TEXT_SIZE, TextField, TouchGroup, TouchPageSheet, TouchRow, TouchSearchField, TouchSheet, TouchSheetFrame, TouchTrigger } from 'nacre-ui'
import type { TouchSheetPage } from 'nacre-ui'
import { tx } from '../i18n'

export function TouchSheetSearch() {
  const open = signal(false)
  const query = signal('')
  const value = signal('')
  const title = () => tx('语言', 'Language', '言語', '語言')
  const languages = ['English', '日本語', '简体中文']
  const matched = () => languages.filter((name) => name.toLowerCase().includes(query().trim().toLowerCase()))
  const pick = (name: string) => { value.set(name); open.set(false) }
  return <View class="flex-row">
    <TouchTrigger testID="demo-touch-sheet-trigger" accessibilityLabel={value() ? `${title()}${tx('：', ': ', '：', '：')}${value()}` : title()} expanded={open()} onPress={() => { query.set(''); open.set(true) }}>
      <SelectTrigger accessibilityLabel={title()} placeholder={title()} value={value()} expanded={open()} />
    </TouchTrigger>
    <TouchSheet testID="demo-touch-sheet" open={open()} title={title()} contentHeight={156} onClose={() => open.set(false)}
      left={{ label: tx('取消', 'Cancel', 'キャンセル', '取消'), onPress: () => open.set(false) }}
      right={value() ? { label: tx('清空', 'Clear', 'クリア', '清空'), testID: 'demo-touch-sheet-clear', onPress: () => pick('') } : undefined}
      top={<TouchSearchField testID="demo-touch-sheet-search" accessibilityLabel={tx('搜索语言', 'Search languages', '言語を検索', '搜尋語言')} placeholder={tx('搜索语言', 'Search languages', '言語を検索', '搜尋語言')} value={query()} onChange={(v) => query.set(v)} />}>
      <If when={matched().length > 0} else={<Text class={`px-4 py-8 text-center ${TEXT_SIZE.body} text-muted-foreground`}>{tx('没有找到', 'Nothing found', '見つかりません', '沒有找到')}</Text>}>
        <TouchGroup><Each of={matched()} key={(name) => name}>
          {(name) => <TouchRow label={name()} checked={name() === value()} onPress={() => pick(name())} />}
        </Each></TouchGroup>
      </If>
    </TouchSheet>
  </View>
}

const labels = () => [
  { value: 'vip', label: tx('VIP 客户', 'VIP', 'VIP のお客様', 'VIP 客戶') },
  { value: 'new', label: tx('新客户', 'New customer', '新規のお客様', '新客戶') },
  { value: 'follow', label: tx('待回访', 'Follow up', '要フォロー', '待回訪') },
  { value: 'complaint', label: tx('有投诉倾向', 'May complain', '苦情の可能性', '有投訴傾向') },
  { value: 'deposit', label: tx('入金未到账', 'Deposit not credited', '入金未反映', '入金未到賬') },
  { value: 'withdraw', label: tx('出金咨询', 'Withdrawal question', '出金の問い合わせ', '出金諮詢') },
  { value: 'kyc', label: tx('开户资料待补', 'Documents missing', '口座開設書類の不足', '開戶資料待補') },
  { value: 'password', label: tx('忘记密码', 'Forgot password', 'パスワード忘れ', '忘記密碼') },
  { value: 'fee', label: tx('费用疑问', 'Fee question', '手数料の質問', '費用疑問') },
  { value: 'corporate', label: tx('公司行动', 'Corporate action', 'コーポレートアクション', '公司行動') },
  { value: 'transfer', label: tx('转仓', 'Account transfer', '移管', '轉倉') },
  { value: 'tax', label: tx('税务文件', 'Tax documents', '税務書類', '稅務文件') },
  { value: 'app', label: tx('App 闪退', 'App crash', 'アプリの強制終了', 'App 閃退') },
  { value: 'other', label: tx('其他', 'Other', 'その他', '其他') },
]

export function TouchSheetConfirm() {
  const open = signal(false)
  const saved = signal<string[]>(['vip', 'deposit'])
  const draft = signal<string[]>([])
  const title = () => tx('会话标签', 'Chat labels', '会話ラベル', '會話標籤')
  const toggle = (value: string) => draft.set(draft().includes(value) ? draft().filter((v) => v !== value) : [...draft(), value])
  return <View class="flex-row">
    <Button testID="demo-touch-confirm-open" onPress={() => { draft.set(saved()); open.set(true) }}>{`${title()} ${saved().length}`}</Button>
    <TouchSheet testID="demo-touch-confirm" open={open()} title={title()} contentHeight={labels().length * 52} onClose={() => open.set(false)}
      left={{ label: tx('取消', 'Cancel', 'キャンセル', '取消'), onPress: () => open.set(false) }}
      footer={{ label: tx('清空', 'Clear', 'クリア', '清空'), testID: 'demo-touch-confirm-clear', disabled: !draft().length, onPress: () => draft.set([]) }}
      right={{ label: tx('确定', 'Done', '決定', '確定'), testID: 'demo-touch-confirm-done', primary: true, onPress: () => { saved.set(draft()); open.set(false) } }}>
      <TouchGroup><Each of={labels()} key={(item) => item.value}>
        {(item) => <TouchRow testID={`demo-touch-confirm-${item().value}`} label={item().label} checkRole="checkbox" checked={draft().includes(item().value)} onPress={() => toggle(item().value)} />}
      </Each></TouchGroup>
    </TouchSheet>
  </View>
}

export function TouchPageSheetForm() {
  const open = signal(false)
  const note = signal('')
  const saved = signal('')
  return <View class="flex-row">
    <Button onPress={() => { note.set(saved()); open.set(true) }}>{tx('写备注', 'Add note', 'メモを書く', '寫備註')}</Button>
    <TouchPageSheet testID="demo-touch-page-sheet" open={open()} onOpenChange={(next) => open.set(next)} title={tx('备注', 'Note', 'メモ', '備註')}
      left={{ label: tx('取消', 'Cancel', 'キャンセル', '取消'), onPress: () => open.set(false) }}
      right={{ label: tx('完成', 'Done', '完了', '完成'), primary: true, disabled: note().trim() === '', onPress: () => { saved.set(note()); open.set(false) } }}>
      <View class="pt-2 px-4">
        <TextField multiline size="lg" height={96} autoFocus accessibilityLabel={tx('备注', 'Note', 'メモ', '備註')} value={note()} onChange={(v) => note.set(v)} />
      </View>
    </TouchPageSheet>
  </View>
}

const records = () => [
  { id: 'deposit', title: tx('入金两天没到账', 'Deposit missing for two days', '入金が 2 日反映されない', '入金兩天沒到賬'), time: '12-03 14:20', summary: tx('客户从招商银行转了 50,000 港元，网银显示成功。已经登记，等财务核对。', 'The customer wired HKD 50,000 and the bank shows it as sent. Logged and waiting for Finance to check.', 'お客様が 50,000 香港ドルを送金し、銀行では完了と表示。登録済みで、経理の確認待ち。', '客戶從招商銀行轉了 50,000 港元，網銀顯示成功。已經登記，等財務核對。') },
  { id: 'password', title: tx('登录密码忘了', 'Forgot the login password', 'ログインパスワードを忘れた', '登入密碼忘了'), time: '11-28 09:41', summary: tx('核对过身份，已经发重置链接。客户当场改好，能正常登录。', 'Identity checked and a reset link sent. The customer changed it during the chat and can sign in.', '本人確認のうえ再設定リンクを送付。その場で変更し、ログインできることを確認。', '核對過身份，已經發重設連結。客戶當場改好，能正常登入。') },
  { id: 'transfer', title: tx('想把股票转进来', 'Wants to transfer shares in', '株式を移管したい', '想把股票轉進來'), time: '11-15 18:05', summary: tx('说明了转仓要的表格和时间，客户回去准备资料。', 'Explained the forms and how long a transfer takes. The customer will prepare the documents.', '移管に必要な書類と日数を説明。お客様が書類を準備する。', '說明了轉倉要的表格和時間，客戶回去準備資料。') },
]

export function TouchPageSheetPages() {
  const open = signal(false)
  const detent = signal<SheetDetent>('medium')
  const pages = signal<TouchSheetPage[]>([])
  const push = (id: string) => {
    const record = records().find((item) => item.id === id)!
    pages.set([{
      key: id,
      title: tx('来访详情', 'Contact details', '問い合わせの詳細', '來訪詳情'),
      testID: `demo-touch-pages-${id}`,
      render: () => (
        <View class="px-4 pt-2 gap-2">
          <Text class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{record.title}</Text>
          <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>{record.time}</Text>
          <Text class={`${TEXT_SIZE.body} text-foreground`}>{record.summary}</Text>
        </View>
      ),
    }])
  }
  return <View class="flex-row">
    <Button testID="demo-touch-pages-open" onPress={() => { pages.set([]); detent.set('medium'); open.set(true) }}>{tx('来访记录', 'Contact history', '問い合わせ履歴', '來訪記錄')}</Button>
    <TouchPageSheet testID="demo-touch-pages" open={open()} onOpenChange={(next) => open.set(next)} title={tx('来访记录', 'Contact history', '問い合わせ履歴', '來訪記錄')}
      detents={['medium', 'large']} detent={detent()} onDetentChange={(next) => detent.set(next)}
      left={{ label: tx('关闭', 'Close', '閉じる', '關閉'), testID: 'demo-touch-pages-close', onPress: () => open.set(false) }}
      pages={pages()} onPop={() => pages.set(pages().slice(0, -1))} back={{ label: tx('返回', 'Back', '戻る', '返回'), testID: 'demo-touch-pages-back' }}>
      <Scroll class="flex-1">
        <TouchGroup><Each of={records()} key={(record) => record.id}>
          {(record) => <TouchRow testID={`demo-touch-pages-row-${record().id}`} label={record().title} description={record().time} chevron onPress={() => push(record().id)} />}
        </Each></TouchGroup>
      </Scroll>
    </TouchPageSheet>
  </View>
}

export function TouchTriggerStates() {
  const title = () => tx('语言', 'Language', '言語', '語言')
  const chosen = tx('简体中文', 'English', '日本語', '繁體中文')
  const name = () => `${title()}${tx('：', ': ', '：', '：')}${chosen}`
  return <View class="gap-4">
    <Field label={title()}>
      <View class="flex-row">
        <TouchTrigger accessibilityLabel={name()} onPress={() => {}}><SelectTrigger accessibilityLabel={title()} value={chosen} /></TouchTrigger>
      </View>
    </Field>
    <Field label={title()} description={tx('跟随系统设置，不能单独改', 'Follows the system setting', 'システム設定に従います', '跟隨系統設定，不能單獨改')}>
      <View class="flex-row">
        <TouchTrigger testID="demo-touch-trigger-disabled" disabled accessibilityLabel={name()} onPress={() => {}}><SelectTrigger accessibilityLabel={title()} value={chosen} /></TouchTrigger>
      </View>
    </Field>
    <Field label={title()} description={tx('block：撑满一行，用在表单里', 'block fills the row, for forms', 'block：行いっぱいに広げ、フォームで使う', 'block：撐滿一行，用在表單裡')}>
      <View class="flex-row">
        <TouchTrigger block accessibilityLabel={name()} onPress={() => {}}><SelectTrigger block accessibilityLabel={title()} value={chosen} /></TouchTrigger>
      </View>
    </Field>
  </View>
}

/** 自己记住打的字，换成别的底、别的高 */
function Search(props: { size?: 'sm' | 'md'; surface?: 'secondary' | 'card' | 'glass'; testID?: string; text?: string; loading?: boolean; invalid?: boolean; readOnly?: boolean; disabled?: boolean }) {
  const text = signal(props.text ?? '')
  const name = () => tx('搜索客户', 'Search customers', '顧客を検索', '搜尋客戶')
  return <TouchSearchField testID={props.testID} size={props.size} surface={props.surface} loading={props.loading} invalid={props.invalid} readOnly={props.readOnly} disabled={props.disabled}
    accessibilityLabel={name()} placeholder={name()} value={text()} onChange={(next) => text.set(next)} />
}

export function TouchSearchFieldSurfaces() {
  return <View class="rounded-xl overflow-hidden">
    <View class="p-4 gap-3 bg-card"><Search /><Search size="md" /></View>
    <View class="p-4 gap-3 bg-grouped"><Search surface="card" /><Search surface="card" size="md" /></View>
    <View class="p-4 gap-3 bg-grouped"><Search surface="glass" /><Search surface="glass" size="md" /></View>
  </View>
}

export function TouchSearchFieldStates() {
  const customer = tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')
  return <View class="gap-4">
    <Field label={tx('正在搜', 'Searching', '検索中', '正在搜尋')}><Search testID="demo-touch-search-loading" text={customer} loading /></Field>
    <Field label={tx('出错', 'Error', 'エラー', '出錯')} error={tx('至少输入 2 个字', 'Enter at least 2 characters', '2 文字以上で入力してください', '至少輸入 2 個字')}><Search testID="demo-touch-search-invalid" text={tx('林', 'L', '林', '林')} invalid /></Field>
    <Field label={tx('禁用', 'Disabled', '無効', '停用')} description={tx('先选择日期范围', 'Choose a date range first', '先に期間を選択してください', '先選擇日期範圍')}><Search testID="demo-touch-search-disabled" text={customer} disabled /></Field>
    <Field label={tx('只读', 'Read-only', '読み取り専用', '唯讀')}><Search testID="demo-touch-search-readonly" text={customer} readOnly /></Field>
    <Field label={tx('只读，没填', 'Read-only, empty', '読み取り専用・未入力', '唯讀，沒填')}><Search testID="demo-touch-search-readonly-empty" readOnly /></Field>
  </View>
}

export function TouchSheetDetents() {
  const HALF: SheetDetent = { fraction: 0.5 }
  const HEAD = 52
  const GRABBER = 20
  const open = signal(false)
  const detent = signal<SheetDetent>(HALF)
  const title = () => tx('会话标签', 'Chat labels', '会話ラベル', '會話標籤')
  // 面板按最高的一档排版，停在半屏时下半截在屏幕外：滚动区的高跟着档位走，最后一行才滚得出来
  const room = () => (windowSize().height - safeArea().top) * (detent() === 'large' ? 1 : 0.5) - HEAD - GRABBER
  return <View class="flex-row">
    <Button testID="demo-touch-frame-open" expanded={open()} onPress={() => { detent.set(HALF); open.set(true) }}>{title()}</Button>
    <TouchSheetFrame title={title()} open={open()} onOpenChange={open.set} detents={[HALF, 'large']} detent={detent()} onDetentChange={detent.set} grabber>
      <View testID="demo-touch-frame">
        <View class="px-4 items-center justify-center" style={{ height: HEAD }}>
          <Text role="header" class="text-m-title font-semibold text-foreground">{title()}</Text>
        </View>
        <Scroll testID="demo-touch-frame-body" style={{ height: room() }}>
          <View style={{ paddingBottom: safeArea().bottom }}>
            <TouchGroup><Each of={labels()} key={(item) => item.value}>{(item) => <TouchRow label={item().label} />}</Each></TouchGroup>
          </View>
        </Scroll>
      </View>
    </TouchSheetFrame>
  </View>
}
