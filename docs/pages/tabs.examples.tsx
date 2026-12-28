import { Text, View, signal } from 'nsh'
import { Button, Swap, TabPanel, Tabs, TextField, TEXT_SIZE, TOUCH } from 'nacre-ui'
import type { IconTabItem, TabItem } from 'nacre-ui'
import { tx } from '../i18n'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: tx('客户资料', 'Profile', '顧客情報', '客戶資料') },
  { value: 'assets', label: tx('资产', 'Assets', '資産', '資產') },
  { value: 'trading', label: tx('交易流水', 'Trading', '取引履歴', '交易流水') },
  { value: 'access', label: tx('账户与权限', 'Accounts', '口座と権限', '賬戶與權限') },
  { value: 'marketing', label: tx('营销', 'Marketing', 'マーケティング', '營銷') },
  { value: 'service', label: tx('服务', 'Service', 'サービス', '服務') },
]

export function TabsUsage() {
  const section = signal<Section>('profile')
  return (
    <View class="rounded-lg border border-border overflow-hidden bg-card">
      <Tabs
        testID="tabs-usage"
        accessibilityLabel={tx('客户资料分区', 'Customer sections', '顧客のセクション', '客戶資料分區')}
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
        class="px-2"
      />
      <View class={TOUCH ? 'px-5 py-4' : 'p-4'}>
        <Text testID="tabs-usage-current" class={`${TEXT_SIZE.body} text-foreground`}>
          {sections().find((s) => s.value === section())?.label ?? ''}
        </Text>
      </View>
    </View>
  )
}

export function TabsOverflow() {
  const section = signal<Section>('profile')
  return (
    <View class="w-60 rounded-lg border border-border bg-card">
      <Tabs
        testID="tabs-overflow"
        size="md"
        accessibilityLabel={tx('客户资料分区', 'Customer sections', '顧客のセクション', '客戶資料分區')}
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
        class="px-2"
      />
      <View class={TOUCH ? 'px-5 py-4' : 'p-4'}>
        <Text testID="tabs-overflow-current" class={`${TEXT_SIZE.body} text-foreground`}>
          {sections().find((s) => s.value === section())?.label ?? ''}
        </Text>
      </View>
    </View>
  )
}

export function TabsPill() {
  const section = signal<Section>('profile')
  return (
    <View class="w-60 gap-3 rounded-lg border border-border bg-card p-3">
      <Tabs
        variant="pill"
        testID="tabs-pill"
        accessibilityLabel={tx('客户资料分区', 'Customer sections', '顧客のセクション', '客戶資料分區')}
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
      />
      <Text testID="tabs-pill-current" class={`${TEXT_SIZE.body} text-foreground`}>
        {sections().find((s) => s.value === section())?.label ?? ''}
      </Text>
    </View>
  )
}

function NoteDraft() {
  const draft = signal('')
  return (
    <TextField
      testID="tabs-note-draft"
      accessibilityLabel={tx('备注草稿', 'Draft note', 'メモの下書き', '備註草稿')}
      placeholder={tx('写备注', 'Write a note', 'メモを書く', '寫備註')}
      value={draft()}
      onChange={(value) => draft.set(value)}
    />
  )
}

export function TabsDocuments() {
  const current = signal('first')
  const files = signal([
    { value: 'first', label: tx('回访记录', 'Call log', '通話記録', '回訪記錄'), suffix: '#104' },
    { value: 'second', label: tx('客户反馈', 'Feedback', 'ご意見', '客戶回饋'), suffix: '#105' },
  ])
  const home = () => tx('概览', 'Overview', '概要', '概覽')
  return (
    <View class="rounded-lg overflow-hidden border border-border bg-background">
      <Tabs<string> variant="document" testID="tabs-files"
        accessibilityLabel={tx('打开的文档', 'Open documents', '開いている文書', '開啟的文件')}
        items={[
          { value: 'home', label: home(), icon: 'dashboard' },
          ...files().map((item) => ({ ...item, closeLabel: tx('关闭', 'Close', '閉じる', '關閉') + ' ' + item.label })),
        ]}
        value={current()} onChange={(value) => current.set(value)}
        onReorder={(order) => files.update((items) => [...items].sort((a, b) => order.indexOf(a.value) - order.indexOf(b.value)))}
        onClose={(id) => {
          files.update((items) => items.filter((item) => item.value !== id))
          if (current() === id) current.set(files()[0]?.value ?? 'home')
        }}
      />
      <Text class={`p-4 ${TEXT_SIZE.body} text-foreground`}>{files().find((item) => item.value === current())?.label ?? home()}</Text>
    </View>
  )
}

export function TabsWithPanels() {
  const active = signal<'profile' | 'note'>('profile')
  const items = () => [
    { value: 'profile' as const, label: tx('客户资料', 'Profile', '顧客情報', '客戶資料') },
    { value: 'note' as const, label: tx('备注', 'Notes', 'メモ', '備註') },
  ]
  return (
    <View class="rounded-lg border border-border bg-card">
      <Tabs
        testID="tabs-panels"
        accessibilityLabel={tx('客户资料分区', 'Customer sections', '顧客のセクション', '客戶資料分區')}
        items={items()}
        value={active()}
        onChange={(value) => active.set(value)}
        class="px-2"
      />
      <Each of={items()} key={(item) => item.value}>
        {(item) => (
          <TabPanel active={active() === item().value} accessibilityLabel={item().label} class="p-4">
            <If
              when={item().value === 'note'}
              else={<Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('林嘉怡', 'Casey Lin', '林 嘉怡', '林嘉怡')}</Text>}
            >
              <NoteDraft />
            </If>
          </TabPanel>
        )}
      </Each>
    </View>
  )
}

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): IconTabItem<Panel>[] => [
  { value: 'member', label: tx('客户资料', 'Customer info', '顧客情報', '客戶資料'), shortLabel: tx('资料', 'Info', '顧客', '資料'), icon: 'user' },
  { value: 'copilot', label: tx('智能回答', 'AI answers', 'AI 回答', '智能回答'), shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: tx('服务小记', 'Service notes', '対応メモ', '服務小記'), shortLabel: tx('小记', 'Notes', 'メモ', '小記'), icon: 'pencil' },
  { value: 'quickReply', label: tx('快捷语', 'Quick replies', '定型文', '快捷語'), shortLabel: tx('快捷语', 'Replies', '定型文', '快捷語'), icon: 'zap' },
]

export function TabsRail() {
  const panel = signal<Panel | null>('member')
  const current = () => panels().find((p) => p.value === panel())
  return (
    <View class="flex-row w-110 max-w-full h-60 rounded-lg border border-border overflow-hidden">
      <View class="flex-1 p-3 bg-card">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('会话区', 'Conversation', '会話エリア', '會話區')}</Text>
      </View>
      {/* 面板开合：轨道页签在收起 / 打开前自己配好布局动画，面板宽度 0 ↔ 180 顺滑过去；面板之间切换用 Swap 换内容 */}
      <If when={current()}>
        {(item) => (
          <View testID="rail-tabs-usage-panel" class="w-45 p-3 border-l border-border bg-card overflow-hidden">
            <Swap value={item().value}>
              <Text testID="rail-tabs-usage-current" class="text-body font-medium text-foreground">{item().label}</Text>
            </Swap>
          </View>
        )}
      </If>
      <View class="w-15 items-center py-2 border-l border-border bg-background">
        <Tabs
          variant="rail"
          testID="rail-tabs-usage"
          accessibilityLabel={tx('面板', 'Panels', 'パネル', '面板')}
          items={panels()}
          value={panel()}
          onChange={(value) => panel.set(value)}
          collapsible
        />
      </View>
    </View>
  )
}

export function TabsRailLayouts() {
  const panel = signal<Panel | null>('copilot')
  return (
    <View class="flex-row flex-wrap items-start gap-6">
      <Tabs
        variant="rail"
        testID="rail-tabs-fixed"
        accessibilityLabel={tx('面板（不可收起）', 'Panels (always open)', 'パネル（常に表示）', '面板（不可收起）')}
        items={panels()}
        value={panel()}
        onChange={(value) => panel.set(value)}
      />
      <View class="w-40 max-w-full">
        <Tabs
          variant="rail"
          testID="rail-tabs-row"
          orientation="horizontal"
          size="sm"
          overflowLabel={tx('更多工具', 'More tools', 'その他のツール', '更多工具')}
          accessibilityLabel={tx('面板（横排）', 'Panels (row)', 'パネル（横並び）', '面板（橫排）')}
          items={panels()}
          value={panel()}
          onChange={(value) => panel.set(value)}
        />
      </View>
    </View>
  )
}

export function TabsBadge() {
  const section = signal<Section>('profile')
  const panel = signal<Panel | null>('member')
  const waiting = signal(true)
  const unread = signal(3)
  // 有事才给 badge：确认过、读完了就不给
  const confirm = () => (waiting() ? { label: tx('等你确认', 'Waiting for you', '確認待ち', '等你確認') } : undefined)
  const messages = () => ({ label: `${unread()} ${tx('条未读', 'unread', '件の未読', '條未讀')}`, count: unread() })
  return (
    <View class="gap-4">
      <Tabs
        testID="tabs-badge"
        accessibilityLabel={tx('客户资料分区', 'Customer sections', '顧客のセクション', '客戶資料分區')}
        items={sections().map((item) => (item.value === 'assets' ? { ...item, badge: confirm() } : item.value === 'service' ? { ...item, badge: messages() } : item))}
        value={section()}
        onChange={(value) => section.set(value)}
      />
      <If when={!TOUCH}>
        <Tabs
          variant="rail"
          orientation="horizontal"
          testID="tabs-badge-rail"
          accessibilityLabel={tx('面板', 'Panels', 'パネル', '面板')}
          items={panels().map((item) => (item.value === 'copilot' ? { ...item, badge: confirm() } : item.value === 'note' ? { ...item, badge: messages() } : item))}
          value={panel()}
          onChange={(value) => panel.set(value)}
        />
      </If>
      <View class="flex-row gap-2">
        <Button testID="tabs-badge-confirm" onPress={() => waiting.set(!waiting())}>{waiting() ? tx('确认', 'Confirm', '確認する', '確認') : tx('再来一件', 'Add another', 'もう一件', '再來一件')}</Button>
        <Button testID="tabs-badge-read" onPress={() => unread.set(unread() ? 0 : 3)}>{unread() ? tx('全部已读', 'Mark all read', 'すべて既読', '全部已讀') : tx('来新消息', 'New messages', '新着メッセージ', '來新訊息')}</Button>
      </View>
    </View>
  )
}
