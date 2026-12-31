import { View, signal } from 'nsh'
import { Button, Combobox, Field, Highlight, MENU_CURRENT_TEXT, Popover, SelectMenu, SelectTrigger, ComboboxPopover, TouchValueRow, TouchComboboxSheet, TouchGroup, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { tx } from '../i18n'

const agents = () => {
  const tier1 = tx('一线', 'Tier 1', '一次対応', '一線')
  const tier2 = tx('二线', 'Tier 2', '二次対応', '二線')
  const tier3 = tx('三线', 'Tier 3', '三次対応', '三線')
  return [
    { value: 'a', label: tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡'), group: tier1 },
    { value: 'b', label: tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源'), group: tier1 },
    { value: 'c', label: tx('周可欣', 'Zhou Kexin', 'Zhou Kexin', '周可欣'), group: tier2 },
    { value: 'd', label: 'Michael Wong', group: tier2 },
    { value: 'e', label: tx('离职坐席', 'Former agent', '退職したオペレーター', '離職坐席'), group: tier2, disabled: true },
    { value: 'f', label: tx('王雨桐', 'Wang Yutong', 'Wang Yutong', '王雨桐'), group: tier3 },
    { value: 'g', label: tx('黄子轩', 'Huang Zixuan', 'Huang Zixuan', '黄子轩'), group: tier3 },
    { value: 'h', label: 'Christina Lau', group: tier3 },
    { value: 'i', label: tx('欧阳晓晴（香港机构客户服务部，高净值专属通道）', 'Ouyang Xiaoqing (HK Institutional Client Services, High-net-worth priority line)', 'Ouyang Xiaoqing（香港法人顧客サービス部、富裕層専用窓口）', '欧阳晓晴（香港機構客戶服務部，高淨值專屬通道）'), group: tier3 },
    { value: 'j', label: tx('刘思远', 'Liu Siyuan', 'Liu Siyuan', '刘思远'), group: tier3 },
    { value: 'k', label: tx('郑嘉豪', 'Zheng Jiahao', 'Zheng Jiahao', '郑嘉豪'), group: tier3 },
  ]
}

export function ComboboxUsage() {
  const AGENTS = agents()
  const agent = signal('a')
  return (
    <SelectMenu
      testID="demo-combo"
      accessibilityLabel={tx('坐席', 'Agent', 'オペレーター', '坐席')}
      options={AGENTS}
      value={agent()}
      onChange={(value) => agent.set(value)}
      searchable
      trigger={<SelectTrigger class="w-48" value={AGENTS.find((a) => a.value === agent())?.label} accessibilityLabel={tx('坐席', 'Agent', 'オペレーター', '坐席')} />}
    />
  )
}

const channels = () => [
  { value: 'app', label: tx('Acme App', 'Acme App', 'Acme アプリ', 'Acme App'), keywords: ['acme', 'app'] },
  { value: 'web', label: tx('网页在线客服', 'Web live chat', 'Web チャットサポート', '網頁線上客服'), keywords: ['web', 'h5'] },
  { value: 'wechat', label: tx('微信公众号', 'WeChat Official Account', 'WeChat 公式アカウント', '微信公眾號'), keywords: ['wechat', 'weixin'] },
  { value: 'whatsapp', label: 'WhatsApp', keywords: ['wa'] },
  { value: 'email', label: tx('邮件', 'Email', 'メール', '郵件'), keywords: ['email', 'mail'] },
  { value: 'phone', label: tx('电话回拨', 'Phone callback', '電話折り返し', '電話回撥'), keywords: ['phone', 'call'] },
  { value: 'line', label: 'LINE', keywords: ['line'] },
  { value: 'telegram', label: 'Telegram', keywords: ['tg'] },
  { value: 'pc', label: tx('桌面端', 'Desktop', 'デスクトップ版', '桌面端'), keywords: ['pc', 'desktop'] },
  { value: 'pro', label: tx('专业版', 'Pro', 'プロ版', '專業版'), keywords: ['pro'] },
  { value: 'api', label: tx('开放平台', 'Open Platform', 'オープンプラットフォーム', '開放平台'), keywords: ['openapi', 'api'] },
]

export function ComboboxKeywords() {
  const CHANNELS = channels()
  const channel = signal('app')
  const title = () => tx('渠道', 'Channel', 'チャネル', '渠道')
  // 按别名搜（输入 weixin 找到微信公众号）是 Combobox 的能力；SelectMenu 用 base Select，只按标题过滤
  return (
    <ComboboxPopover
      testID="example-combobox-channel"
      title={title()}
      accessibilityLabel={title()}
      options={CHANNELS}
      value={[channel()]}
      onChange={(values) => {
        if (values[0]) channel.set(values[0])
      }}
      trigger={<SelectTrigger class="w-48" value={CHANNELS.find((c) => c.value === channel())?.label} accessibilityLabel={title()} />}
    />
  )
}

const pageSize = (n: string) => `${n} ${tx('条/页', '/ page', '件/ページ', '條/頁')}`
const pageSizes = () => ['10', '20', '30', '40', '50', '60', '70', '80', '90', '100', '200'].map((n) => ({ value: n, label: pageSize(n) }))

export function ComboboxNoSearch() {
  const size = signal('20')
  return (
    <SelectMenu
      testID="example-combobox-page-size"
      accessibilityLabel={tx('每页条数', 'Items per page', '1 ページの件数', '每頁條數')}
      options={pageSizes()}
      value={size()}
      onChange={(value) => size.set(value)}
      searchable={false}
      trigger={<SelectTrigger class="w-32" value={pageSize(size())} accessibilityLabel={tx('每页条数', 'Items per page', '1 ページの件数', '每頁條數')} />}
    />
  )
}

export function ComboboxDisabled() {
  const agent = tx('接待坐席', 'Assigned agent', '担当オペレーター', '接待坐席')
  const channel = tx('渠道', 'Channel', 'チャネル', '渠道')
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-48'} label={agent} description={tx('会话已结束，不能改坐席', 'This chat has ended, so the agent can’t be changed', '会話が終了したため変更できません', '會話已結束，不能改坐席')}>
        <SelectMenu
          block
          testID="example-combobox-disabled"
          accessibilityLabel={agent}
          options={agents()}
          value="b"
          onChange={() => {}}
          disabled
          trigger={<SelectTrigger block value={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源')} disabled accessibilityLabel={agent} />}
        />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-48'} label={channel} description={tx('进线时已经确定，不能改', 'Set when the chat arrived and can’t be changed', '受付時に決まるため変更できません', '進線時已經確定，不能改')}>
        <ComboboxPopover
          block
          testID="example-combobox-popover-disabled"
          title={channel}
          accessibilityLabel={channel}
          options={channels()}
          value={['wechat']}
          onChange={() => {}}
          disabled
          trigger={<SelectTrigger block value={tx('微信公众号', 'WeChat Official Account', 'WeChat 公式アカウント', '微信公眾號')} disabled accessibilityLabel={channel} />}
        />
      </Field>
    </View>
  )
}

export function ComboboxLoading() {
  const title = () => tx('转给谁', 'Transfer to', '転送先', '轉給誰')
  const value = signal<string[]>([])
  const loaded = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <ComboboxPopover
        testID="example-combobox-loading"
        title={title()}
        accessibilityLabel={title()}
        options={loaded() ? agents() : []}
        loading={!loaded()}
        value={value()}
        onChange={(values) => value.set(values)}
        trigger={<SelectTrigger class="w-48" placeholder={tx('选坐席', 'Choose an agent', 'オペレーターを選択', '選坐席')} value={agents().find((a) => a.value === value()[0])?.label} accessibilityLabel={title()} />}
      />
      <Button testID="example-combobox-loaded" variant="ghost" onPress={() => loaded.set(!loaded())}>
        {loaded() ? tx('重新加载', 'Load again', '読み込み直す', '重新載入') : tx('名单到了', 'Finish loading', '読み込み完了', '名單到了')}
      </Button>
    </View>
  )
}

type Client = { id: string; name: string }

const directory = (): Client[] => [
  { id: '10000001', name: tx('陈思远', 'Chen Siyuan', 'Chen Siyuan', '陳思遠') },
  { id: '10000002', name: tx('陈嘉怡', 'Chen Jiayi', 'Chen Jiayi', '陳嘉怡') },
  { id: '10000003', name: 'Michael Wong' },
]

export function ComboboxAsync() {
  const clients = directory()
  const picked = signal('')
  const open = signal(false)
  const query = signal('')
  const loading = signal(false)
  const failed = signal(false)
  const results = signal<Client[]>([])
  const recent = signal<Client[]>([clients[2]])
  let timer: ReturnType<typeof setTimeout> | undefined
  const run = () => {
    if (timer) clearTimeout(timer)
    const q = query().trim()
    failed.set(false)
    loading.set(q !== '')
    if (!q) return
    timer = setTimeout(() => {
      loading.set(false)
      if (q === '500') return failed.set(true)
      results.set(clients.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.id.includes(q)))
    }, 300)
  }
  const browsing = () => query().trim() === ''
  const shown = () => (browsing() ? recent() : loading() || failed() ? [] : results())
  const status = () =>
    failed()
      ? { text: tx('搜索失败，按 ⏎ 重试', 'Search failed. Press ⏎ to retry', '検索に失敗しました。⏎ で再試行', '搜索失敗，按 ⏎ 重試'), action: run, testID: 'demo-combo-async-retry' }
      : loading()
        ? { text: tx('正在搜索…', 'Searching…', '検索中…', '正在搜索…') }
        : shown().length === 0
          ? { text: tx('没有找到客户', 'No customers found', '顧客が見つかりません', '沒有找到客戶') }
          : undefined
  const name = () => clients.find((c) => c.id === picked())?.name
  return (
    <Popover
      surface="menu"
      flush
      open={open()}
      onOpenChange={(next) => open.set(next)}
      trigger={({ open, ref }) => (
        <SelectTrigger
          class="w-48"
          testID="demo-combo-async-trigger"
          accessibilityLabel={tx('客户', 'Customer', '顧客', '客戶')}
          placeholder={tx('搜索客户', 'Search customers', '顧客を検索', '搜索客戶')}
          value={name()}
          expanded={open()}
          viewRef={ref}
        />
      )}
    >
      <Combobox
        testID="demo-combo-async"
        accessibilityLabel={tx('客户', 'Customer', '顧客', '客戶')}
        searchPlaceholder={tx('姓名或客户号', 'Name or client ID', '氏名または顧客番号', '姓名或客戶號')}
        minWidth={280}
        options={shown().map((c) => ({ value: c.id, label: c.name, group: browsing() ? tx('最近', 'Recent', '最近', '最近') : undefined }))}
        value={picked() ? [picked()] : []}
        onSearch={(q) => {
          query.set(q)
          run()
        }}
        loading={loading()}
        status={status()}
        renderOption={(option) => (
          <View class="flex-1 min-w-0 flex-row items-center gap-2">
            <Highlight class={`shrink ${TEXT_SIZE.body} text-popover-foreground ${MENU_CURRENT_TEXT}`} text={option.label} keyword={query()} />
            <Highlight class={`shrink-0 ${TEXT_SIZE.small} tabular-nums text-muted-foreground ${MENU_CURRENT_TEXT}`} text={option.value} keyword={query()} />
          </View>
        )}
        onChange={(values) => {
          const client = clients.find((c) => c.id === values[0])
          if (!client) return false
          picked.set(client.id)
          recent.set([client, ...recent().filter((c) => c.id !== client.id)].slice(0, 8))
        }}
        onDone={() => open.set(false)}
      />
    </Popover>
  )
}

export function ComboboxTouchTrigger() {
  const value = signal<string[]>([])
  const title = () => tx('渠道', 'Channel', 'チャネル', '渠道')
  return <ComboboxPopover testID="demo-responsive-channel" title={title()} options={channels()} value={value()} onChange={(v) => value.set(v)}
    trigger={<SelectTrigger class="w-60" accessibilityLabel={title()} placeholder={title()} value={channels().find((c) => c.value === value()[0])?.label} />} />
}

export function ComboboxTouchLoading() {
  const open = signal(false)
  const loading = signal(false)
  const agent = signal<string[]>([])
  const title = () => tx('转给谁', 'Transfer to', '転送先', '轉給誰')
  let timer: ReturnType<typeof setTimeout> | undefined
  // 每次打开都重新取名单：坐席在不在线随时会变
  const show = () => {
    open.set(true)
    loading.set(true)
    clearTimeout(timer)
    timer = setTimeout(() => loading.set(false), 1200)
  }
  return <View>
    <TouchGroup hint={agent().length ? undefined : tx('选好坐席才能转接', 'Choose an agent to transfer the chat', 'オペレーターを選ぶと転送できます', '選好坐席才能轉接')}>
      <TouchValueRow testID="demo-touch-agent" invalid={!agent().length} label={title()} value={agents().find((a) => a.value === agent()[0])?.label}
        placeholder={tx('请选择', 'Select', '選択', '請選擇')} onPress={show} />
    </TouchGroup>
    <TouchComboboxSheet testID="demo-touch-agents" open={open()} title={title()} searchable options={loading() ? [] : agents()} loading={loading()}
      value={agent()} onChange={(value) => agent.set(value)} onDone={() => open.set(false)} />
  </View>
}

export function ComboboxTouchForm() {
  const open = signal(false)
  const value = signal<string[]>([])
  const title = () => tx('渠道', 'Channels', 'チャネル', '渠道')
  return <View>
    <TouchValueRow label={title()} value={channels().filter((c) => value().includes(c.value)).map((c) => c.label).join(', ')} onPress={() => open.set(true)} />
    <TouchComboboxSheet testID="demo-touch-channels" title={title()} open={open()} options={channels()} multiple value={value()}
      onChange={(v) => value.set(v)} onDone={() => open.set(false)} />
  </View>
}

const chatLabels = () => [
  { value: 'new', tone: 'info', label: tx('新客户', 'New customer', '新規顧客', '新客戶') },
  { value: 'follow', tone: 'warning', label: tx('待回访', 'Follow up', '要フォロー', '待回訪') },
  { value: 'done', tone: 'success', label: tx('已完成', 'Complete', '完了', '已完成') },
] as const

function ChatLabelIcon(props: { value: string }) {
  const tag = () => chatLabels().find((item) => item.value === props.value)
  return <If when={tag()}>{(t) => <View class="w-2 h-2 rounded-full" classList={{ 'bg-info': t().tone === 'info', 'bg-warning': t().tone === 'warning', 'bg-success': t().tone === 'success' }} />}</If>
}

export function ComboboxTouchLabels() {
  const open = signal(false)
  const selected = signal<string[]>([])
  const title = () => tx('会话标签', 'Chat labels', '会話ラベル', '會話標籤')
  return <View>
    <TouchGroup>
      <TouchValueRow testID="demo-touch-tags" label={title()} value={chatLabels().filter((item) => selected().includes(item.value)).map((item) => item.label).join(tx('、', ', ', '、', '、'))}
        placeholder={tx('请选择', 'Select', '選択', '請選擇')} onPress={() => open.set(true)} />
      <TouchValueRow disabled label={tx('归档标签', 'Archived labels', 'アーカイブラベル', '歸檔標籤')} value={tx('只读', 'Read only', '読み取り専用', '唯讀')} />
    </TouchGroup>
    <TouchComboboxSheet testID="demo-touch-options" open={open()} title={title()} options={chatLabels()} leading={(value) => <ChatLabelIcon value={value} />} searchable multiple
      value={selected()} onChange={(value) => selected.set(value)} onDone={() => open.set(false)} />
  </View>
}
