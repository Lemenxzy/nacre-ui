import { Text, View } from 'nsh'
import { Avatar, Badge, Card, FilterChip, Icon, IconButton, ListBox, ListRow, PresenceDot, Sidebar, SidebarAccount, SidebarGroup, SidebarItem, SidebarStatusEntry, SwipeRow, TEXT_SIZE, TouchNavigationBar, TouchTabBar, SeparatedText } from 'nacre-ui'
import type { FilterField, IconName } from 'nacre-ui'
import { tx } from '../../../docs/i18n'
import { agent, customers, seed } from './cast'
import type { TileScene } from './scene'

const none = () => {}
const chats = () => [
  { id: 'grace', name: customers.grace(), text: tx('出金多久到账？', 'How long do payouts take?', '出金にかかる日数は？', '出金多久到賬？'), time: '10:42', unread: 2 },
  { id: 'jason', name: customers.jason(), text: tx('保证金比例怎么算？', 'How is margin worked out?', '証拠金率の計算方法は？', '保證金比例怎麼算？'), time: '10:37', unread: 1 },
  { id: 'suki', name: customers.suki(), text: tx('资料已经补交了', 'I’ve sent the documents', '書類を提出しました', '資料已經補交了'), time: '10:20', unread: 0 },
] as const

/** 会话列表：选到哪条，底色移过去，未读数清掉 */
export const list: TileScene = {
  steps: [1600, 1500, 1500], poster: 0,
  render: (step) => (
    <Card variant="tile" flush class="w-76">
      <ListBox>
        {chats().map((chat, i) => (
          <ListRow size="lg" title={chat.name} subtitle={chat.text} selected={step() === i} leading={<Avatar name={chat.name} colorSeed={seed[chat.id]} size={36} />}
            trailingWidth={40} trailing={<View class="items-end gap-1">
              <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{chat.time}</Text>
              <View class="h-4"><Badge count={i <= step() ? 0 : chat.unread} /></View>
            </View>} />
        ))}
      </ListBox>
    </Card>
  ),
}

/** 一个条件一个条件加上去，结果跟着变少 */
export const filter: TileScene = {
  steps: [1600, 1400, 1900], poster: 2,
  render: (step) => {
    const options = (...labels: string[]) => labels.map((label, i) => ({ value: String(i + 1), label }))
    const fields: [FilterField, () => string][] = [
      [{ key: 'state', label: tx('状态', 'Status', '状態', '狀態'), type: 'select', options: options(tx('处理中', 'Open', '対応中', '處理中'), tx('已完结', 'Closed', '完了', '已完結')) }, () => step() >= 1 ? '1' : ''],
      [{ key: 'topic', label: tx('类型', 'Topic', '種類', '類型'), type: 'select', options: options(tx('出金', 'Payout', '出金', '出金'), tx('开户', 'Opening', '口座開設', '開戶')) }, () => step() >= 2 ? '1' : ''],
      [{ key: 'level', label: tx('优先级', 'Priority', '優先度', '優先級'), type: 'select', options: options(tx('紧急', 'Urgent', '緊急', '緊急')) }, () => ''],
    ]
    const rows = [
      [tx('出金三天未到账', 'Payout missing for 3 days', '出金が 3 日間未着', '出金三天未到賬'), customers.jason()],
      [tx('出金银行卡填错', 'Wrong payout card', '出金先カードの誤り', '出金銀行卡填錯'), customers.grace()],
      [tx('补交住址证明', 'Proof of address needed', '住所証明の追加提出', '補交住址證明'), customers.suki()],
    ] as const
    const total = () => ['128', '36', '9'][step()]!
    return (
      <Card variant="tile" size="sm" class="w-78">
        <View class="flex-row items-center gap-1.5">
          {fields.map(([field, value]) => <FilterChip size="xs" field={field} value={value()} open={false} onOpenChange={none} onChange={none} onRemove={none} />)}
        </View>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{tx(`共 ${total()} 张工单`, `${total()} tickets`, `${total()} 件`, `共 ${total()} 張工單`)}</Text>
        <View class="-mx-3 -mb-2">
          <ListBox>
            <Each of={rows.filter((_, i) => step() === 2 ? i < 2 : i !== 1)} key={(row) => row[0]}>
              {(row) => <ListRow title={row()[0]} trailingWidth={84} trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground truncate`}>{row()[1]}</Text>} />}
            </Each>
          </ListBox>
        </View>
      </Card>
    )
  },
}

/** 手机上往左滑一行，露出标记和删除 */
export const swipeRow: TileScene = {
  steps: [1500, 2300], poster: 1, touch: true, drags: [[90, 290, 108], [270, 60, 108]],
  render: () => (
    <View class="w-80 h-56 bg-card overflow-hidden">
      {chats().map((chat, i) => (
        <SwipeRow rowKey={chat.id} shift={64} actions={[
          { key: 'flag', label: tx('标记', 'Flag', 'フラグ', '標記'), tone: 'brand', onPress: none },
          { key: 'delete', label: tx('删除', 'Delete', '削除', '刪除'), tone: 'destructive', onPress: none },
        ]}>
          <View class={`h-18 px-4 flex-row items-center gap-3 ${i ? 'border-t border-border' : ''}`}>
            <Avatar name={chat.name} colorSeed={seed[chat.id]} size={40} />
            <View class="flex-1 min-w-0">
              <Text class={`${TEXT_SIZE.body} font-medium text-foreground truncate`}>{chat.name}</Text>
              <Text class={`${TEXT_SIZE.small} text-muted-foreground truncate`}>{chat.text}</Text>
            </View>
          </View>
        </SwipeRow>
      ))}
    </View>
  ),
}

/** 侧栏换页：选中的底色移过去，右边内容跟着换 */
export const sidebar: TileScene = {
  steps: [1500, 1500, 1500], poster: 0,
  render: (step) => {
    const pages: [IconName, string, number][] = [['chat', tx('会话', 'Chats', 'チャット', '會話'), 3], ['clipboard-list', tx('工单', 'Tickets', 'チケット', '工單'), 0], ['dashboard', tx('看板', 'Dashboard', 'ボード', '看板'), 0], ['history', tx('会话记录', 'History', '履歴', '會話記錄'), 0]]
    return (
      <View class="w-78 h-48 flex-row rounded-xl border border-border bg-background overflow-hidden">
        <Sidebar width={176}>
          <SidebarGroup title={tx('工作台', 'Workspace', 'ワークスペース', '工作台')}>
            {pages.map(([name, label, count], i) => <SidebarItem icon={name} label={label} selected={step() === i} trailing={count ? <Badge count={count} /> : undefined} />)}
          </SidebarGroup>
        </Sidebar>
        <View class="flex-1 p-4 gap-3">
          <Text class={`${TEXT_SIZE.title} font-semibold text-foreground truncate`}>{pages[step()]![1]}</Text>
          {[80, 96, 64].map((width) => <View class="h-2 rounded-full bg-fill-subtle" style={{ width: `${(width + step() * 13) % 60 + 40}%` }} />)}
        </View>
      </View>
    )
  },
}

/** 电话的登录状态放在侧栏底部：离线、上线 */
export const sidebarStatusEntry: TileScene = {
  steps: [1700, 2100], poster: 1,
  render: (step) => {
    const title = tx('电话', 'Phone', '電話', '電話')
    const parts = () => step() ? [tx('香港热线', 'Hong Kong', '香港', '香港熱線'), tx('在线', 'Online', 'オンライン', '在線')] : [tx('离线', 'Offline', 'オフライン', '離線')]
    return (
      <View class="w-64 p-2 gap-0.5 rounded-xl border border-border bg-sidebar">
        <SidebarItem icon="chat" label={tx('会话', 'Chats', 'チャット', '會話')} selected trailing={<Badge count={3} />} />
        <SidebarItem icon="clipboard-list" label={tx('工单', 'Tickets', 'チケット', '工單')} />
        <SidebarItem icon="history" label={tx('会话记录', 'History', '履歴', '會話記錄')} />
        <View class="h-px mx-1 my-1.5 bg-border" />
        <SidebarStatusEntry label={title} icon="headset"
          trailing={() => <SeparatedText class={`truncate ${TEXT_SIZE.small} text-muted-foreground`} parts={parts()} />}
          overlay={() => <If when={step() === 1}><PresenceDot variant="overlay" size="sm" kind="online" /></If>}
          action={<IconButton size="xs" surface="chrome" icon="phone" label={tx('拨号', 'Dial', '発信', '撥號')} tooltip={null} />}
          onPress={none} menu={{ open: false, onClose: none, items: [] }} />
      </View>
    )
  },
}

/** 手机底部导航：换页时选中块滑过去，标题跟着换 */
export const touchNavigation: TileScene = {
  steps: [1700, 1700, 1700], poster: 0, touch: true,
  render: (step) => {
    const tabs = [
      { value: 'chats', label: tx('会话', 'Chats', 'チャット', '會話'), icon: 'chat' as const, count: 3 },
      { value: 'contacts', label: tx('客户', 'People', 'お客様', '客戶'), icon: 'users' as const },
      { value: 'me', label: tx('我的', 'Me', 'マイページ', '我的'), icon: 'user' as const },
    ]
    const tab = () => tabs[step()]!
    const rows = () => [chats(), chats().slice().reverse(), chats().slice(0, 1)][step()]!
    return (
      <View class="w-80 h-56 bg-plane overflow-hidden">
        <TouchNavigationBar title={tab().label} />
        <View class="mx-3 rounded-2xl bg-card overflow-hidden">
          <Each of={rows()} key={(chat) => chat.id}>
            {(chat) => (
              <View class="h-14 px-4 flex-row items-center gap-3">
                <Avatar name={chat().name} colorSeed={seed[chat().id]} size={32} />
                <View class="flex-1 min-w-0"><Text class={`${TEXT_SIZE.body} text-foreground truncate`}>{chat().name}</Text></View>
                <Icon name="chevron-right" size={14} color="muted-foreground" />
              </View>
            )}
          </Each>
        </View>
        <TouchTabBar tabs={tabs} value={tab().value} onChange={none} />
      </View>
    )
  },
}

/** 侧栏底部的账号：平时是一行，状态写在名字下面 */
export const accountRow = (open: () => boolean, online: () => boolean) => (
  <SidebarAccount open={false} onPress={none} onClose={none} items={[]} name={agent()} accessibilityLabel={agent()}
    avatar={() => <Avatar name={agent()} self size={24} badge={<PresenceDot variant="overlay" size="sm" kind={online() ? 'online' : 'break'} />} />}
    status={open() || online() ? tx('在线', 'Online', 'オンライン', '在線') : tx('小休', 'On break', '休憩中', '小休')} statusTone={online() ? 'neutral' : 'warning'} />
)
