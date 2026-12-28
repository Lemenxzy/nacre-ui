import { Text, View } from 'nsh'
import { Avatar, Badge, Card, Icon, IconBadge, IconButton, ListBox, ListRow, QueryTable, SeparatedText, TEXT_SIZE, Tabs, Tag } from 'nacre-ui'
import type { IconName, QueryColumn } from 'nacre-ui'
import { tx } from '../../../docs/i18n'
import { customers, seed } from './cast'
import type { TileScene } from './scene'

/** 客户资料页：工单页签亮起提示点，切过去看到新工单，点灭掉，再看通话 */
export const tabs: TileScene = {
  steps: [1500, 1500, 2100, 1700], poster: 1,
  render: (step) => {
    const page = () => step() < 2 ? 'chats' : step() === 2 ? 'tickets' : 'calls'
    const row = (icon: IconName, title: string, subtitle: string) => (
      <ListRow leading={<IconBadge icon={icon} />} title={title} subtitle={subtitle} />
    )
    const pages = {
      chats: () => <>
        {row('chat', tx('出金多久到账？', 'How long do withdrawals take?', '出金にかかる日数は？', '出金多久到賬？'), tx('今天 10:42，已回复', 'Today 10:42, answered', '本日 10:42、返信済み', '今天 10:42，已回覆'))}
        {row('chat', tx('修改登录手机号', 'Change my login number', 'ログイン番号の変更', '修改登入手機號'), tx('昨天 16:20，已解决', 'Yesterday 16:20, solved', '昨日 16:20、解決済み', '昨天 16:20，已解決'))}
      </>,
      tickets: () => <>
        {row('clipboard-list', tx('补交住址证明', 'Proof of address needed', '住所証明の追加提出', '補交住址證明'), tx('刚刚新建，等待审核', 'Just opened, in review', 'たった今作成、審査待ち', '剛剛新建，等待審核'))}
        {row('clipboard-list', tx('提高单日出金上限', 'Raise the daily limit', '1 日の出金上限を引き上げ', '提高單日出金上限'), tx('12 月 24 日，已完结', '24 Dec, closed', '12 月 24 日、完了', '12 月 24 日，已完結'))}
      </>,
      calls: () => <>
        {row('phone-incoming', tx('核实汇款信息', 'Remittance details checked', '送金情報の確認', '核實匯款資料'), tx('昨天 15:08，4 分 12 秒', 'Yesterday 15:08, 4 min 12 s', '昨日 15:08、4 分 12 秒', '昨天 15:08，4 分 12 秒'))}
        {row('phone-missed', tx('未接来电', 'Missed call', '不在着信', '未接來電'), tx('12 月 22 日 09:31', '22 Dec 09:31', '12 月 22 日 09:31', '12 月 22 日 09:31'))}
      </>,
    }
    return (
      <Card variant="tile" flush class="w-76">
        <Tabs value={page()} onChange={() => {}} accessibilityLabel="tabs" items={[
          { value: 'chats', label: tx('会话', 'Chats', 'チャット', '會話') },
          { value: 'tickets', label: tx('工单', 'Tickets', 'チケット', '工單'), badge: step() === 1 ? { label: tx('有新工单', 'New ticket', '新着あり', '有新工單') } : undefined },
          { value: 'calls', label: tx('通话', 'Calls', '通話', '通話') },
        ]} />
        <ListBox>
          <If when={page() === 'chats'}>{pages.chats()}</If>
          <If when={page() === 'tickets'}>{pages.tickets()}</If>
          <If when={page() === 'calls'}>{pages.calls()}</If>
        </ListBox>
      </Card>
    )
  },
}

/** 各队列的排队数一条条涨上去，涨过 99 写成 99+，处理掉的归零消失 */
export const badge: TileScene = {
  steps: [1300, 1100, 1100, 1100, 1900], poster: 4, align: 'top',
  render: (step) => {
    const queues: { icon: IconName; label: string; counts: number[]; tone?: 'neutral' | 'destructive' }[] = [
      { icon: 'user-check', label: tx('开户审核', 'Account opening', '口座開設の審査', '開戶審核'), counts: [3, 4, 4, 5, 5] },
      { icon: 'arrow-right-left', label: tx('出入金', 'Deposits and withdrawals', '入出金', '出入金'), counts: [96, 97, 99, 99, 104], tone: 'destructive' },
      { icon: 'lock', label: tx('账户安全', 'Account security', 'アカウントの安全', '賬戶安全'), counts: [1, 1, 1, 0, 0] },
      { icon: 'chat', label: tx('一般咨询', 'General questions', '一般のお問い合わせ', '一般查詢'), counts: [12, 12, 13, 13, 14], tone: 'neutral' },
      { icon: 'star', label: tx('客户评价', 'Customer ratings', 'お客様の評価', '客戶評價'), counts: [0, 0, 2, 2, 2], tone: 'neutral' },
    ]
    return (
      <Card variant="tile" flush class="w-76">
        <View class="px-4 pt-3.5 pb-1"><Text class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{tx('待处理队列', 'Waiting queues', '対応待ちの列', '待處理隊列')}</Text></View>
        <ListBox>
          {queues.map((queue) => (
            <ListRow title={queue.label} leading={<Icon name={queue.icon} size={16} color="muted-foreground" />}
              trailingWidth={36} trailing={<Badge count={queue.counts[step()]!} tone={queue.tone} />} />
          ))}
        </ListBox>
      </Card>
    )
  },
}

/** 卡片只负责把一块内容框在一起，没有动作 */
export const card: TileScene = {
  steps: [0], poster: 0,
  render: () => {
    const fact = (label: string, value: string) => (
      <View class="flex-1 gap-0.5">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{label}</Text>
        <Text class={`${TEXT_SIZE.title} font-semibold text-foreground tabular-nums`}>{value}</Text>
      </View>
    )
    return (
      <View class="w-76 gap-2.5">
        <Card variant="tile" size="sm"
          header={<View class="flex-row items-center gap-2.5">
            <Avatar name={customers.suki()} colorSeed={seed.suki} size={36} />
            <View class="flex-1 min-w-0">
              <Text class={`${TEXT_SIZE.title} font-semibold text-foreground truncate`}>{customers.suki()}</Text>
              <SeparatedText class={`${TEXT_SIZE.small} text-muted-foreground`} parts={[tx('香港', 'Hong Kong', '香港', '香港'), tx('2023 年开户', 'since 2023', '2023 年から', '2023 年開戶')]} />
            </View>
          </View>}
          actions={<IconButton icon="more" label={tx('更多', 'More', 'その他', '更多')} />}>
          <View class="flex-row pt-1.5">
            {fact(tx('会话', 'Chats', 'チャット', '會話'), '18')}
            {fact(tx('工单', 'Tickets', 'チケット', '工單'), '3')}
            {fact(tx('满意度', 'Rating', '満足度', '滿意度'), '96%')}
          </View>
        </Card>
        <Card variant="muted" size="sm">
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('上次联系：出金改用新银行卡，已办妥。', 'Last contact: withdrawals moved to a new bank card.', '前回：出金先を新しいカードに変更済み。', '上次聯絡：出金改用新銀行卡，已辦妥。')}</Text>
        </Card>
      </View>
    )
  },
}

type Row = { id: string; customer: string; topic: string; wait: number }
/** 按等待时长排序：先看等得最久的，再倒过来，最后回到进线顺序 */
export const table: TileScene = {
  steps: [1700, 2000, 2000], poster: 1, align: 'top',
  render: (step) => {
    const rows: Row[] = [
      { id: '1', customer: customers.grace(), topic: tx('出金', 'Withdrawal', '出金', '出金'), wait: 6 },
      { id: '2', customer: customers.jason(), topic: tx('保证金', 'Margin', '証拠金', '保證金'), wait: 21 },
      { id: '3', customer: customers.suki(), topic: tx('开户', 'Opening', '口座開設', '開戶'), wait: 3 },
      { id: '4', customer: customers.owen(), topic: tx('登录', 'Sign-in', 'ログイン', '登入'), wait: 14 },
    ]
    const columns: QueryColumn<Row>[] = [
      { key: 'customer', title: tx('客户', 'Customer', 'お客様', '客戶'), width: 112 },
      { key: 'topic', title: tx('类型', 'Topic', '種類', '類型'), width: 100 },
      { key: 'wait', title: tx('等待', 'Waiting', '待ち時間', '等待'), width: 98, numeric: true, sortable: true, render: (row) => <Text class={`${TEXT_SIZE.body} tabular-nums ${row.wait > 20 ? 'text-destructive-text' : 'text-text-secondary'}`}>{tx(`${row.wait} 分`, `${row.wait} min`, `${row.wait} 分`, `${row.wait} 分`)}</Text> },
    ]
    const order = () => step() === 0 ? rows : [...rows].sort((a, b) => step() === 1 ? b.wait - a.wait : a.wait - b.wait)
    return (
      <View class="w-78 rounded-xl border border-border bg-card overflow-hidden">
        <QueryTable sizing="content" borderTop={false} keyboard={false} columns={columns} rows={order()}
          sort={step() === 0 ? null : { key: 'wait', direction: step() === 1 ? 'descending' : 'ascending' }} onSortChange={() => {}} />
      </View>
    )
  },
}
