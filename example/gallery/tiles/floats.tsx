import { Text, View } from 'nsh'
import { Avatar, Button, Card, Drawer, DrawerHeader, GrowMenuFooter, Icon, IconButton, ListBox, ListRow, Presence, SeparatedText, StatusIcon, TEXT_SIZE, Tag, TouchRow, TouchSheet } from 'nacre-ui'
import type { StatusTone } from 'nacre-ui'
import { TOOLTIP_CLASS, TOOLTIP_TEXT_CLASS } from '../../../src/HelpTip'
import { tipStyle } from '../../../src/surface'
import { tx } from '../../../docs/i18n'
import { agent, customers, seed } from './cast'
import { accountRow } from './lists'
import { TileMenu, TilePop } from './overlay'
import type { TileScene } from './scene'

const none = () => {}

/** 从侧栏底部的账号往上长出菜单，把状态改成小休 */
export const growMenu: TileScene = {
  steps: [1300, 1100, 900, 1900], poster: 1,
  render: (step) => {
    const open = () => step() === 1 || step() === 2
    return (
      <View class="w-64 h-52 rounded-xl border border-border bg-sidebar justify-end p-2">
        {accountRow(open, () => step() < 3)}
        <View class="absolute left-2 bottom-2">
          <TileMenu open={open()} current={step() === 2 ? 1 : 0} width={240}
            items={[
              { label: tx('在线', 'Online', 'オンライン', '在線'), presence: 'online', checked: true },
              { label: tx('小休', 'On break', '休憩中', '小休'), presence: 'break', checked: false },
              { type: 'separator' },
              { label: tx('外观', 'Appearance', '外観', '外觀'), icon: 'sun-moon', submenu: [] },
              { label: tx('退出登录', 'Sign out', 'サインアウト', '登出'), icon: 'logout', destructive: true },
            ]}
            footer={<GrowMenuFooter leading={<Avatar name={agent()} self size={24} />} title={agent()} subtitle={[tx('在线', 'Online', 'オンライン', '在線'), '02:12:40']} onPress={none} />} />
        </View>
      </View>
    )
  },
}

/** 撤回之前在按钮旁边问一句，确认后消息换成一行提示 */
export const popover: TileScene = {
  steps: [1300, 2000, 900, 1700], poster: 1, align: 'top',
  render: (step) => {
    const open = () => step() === 1 || step() === 2
    return (
      <View class="w-76">
        <Card variant="tile" size="sm">
          <View class="flex-row items-center gap-2">
            <Text class={`flex-1 ${TEXT_SIZE.body}`} classList={{ 'text-foreground': step() < 3, 'text-muted-foreground': step() === 3 }}>
              {step() === 3 ? tx('已撤回这条消息', 'You unsent this message', 'メッセージを取り消しました', '已撤回這條訊息') : tx('您的出金今天到账。', 'Your payout arrives today.', '本日中に着金します。', '您的出金今天到賬。')}
            </Text>
            <IconButton size="sm" icon="undo" pressed={open()} disabled={step() === 3} label={tx('撤回', 'Unsend', '取り消す', '撤回')} tooltip={null} />
          </View>
        </Card>
        <View class="absolute right-0 top-13">
          <TilePop open={open()} width={240}>
            <View class="p-3 gap-3">
              <View class="gap-1">
                <Text class={`${TEXT_SIZE.body} font-semibold text-popover-foreground`}>{tx('撤回这条消息？', 'Unsend this message?', 'このメッセージを取り消しますか？', '撤回這條訊息？')}</Text>
                <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('客户那边也会看不到。', 'The customer won’t see it either.', 'お客様の画面からも消えます。', '客戶那邊也會看不到。')}</Text>
              </View>
              <View class="flex-row justify-end gap-2">
                <Button size="sm" variant="ghost" disabled={step() === 2}>{tx('取消', 'Cancel', 'キャンセル', '取消')}</Button>
                <Button size="sm" variant="secondary" tone="destructive" loading={step() === 2}>{tx('撤回', 'Unsend', '取り消す', '撤回')}</Button>
              </View>
            </View>
          </TilePop>
        </View>
      </View>
    )
  },
}

/** 点一行，详情从右边滑出来；换下一条，抽屉不关 */
export const drawer: TileScene = {
  steps: [1400, 1900, 1900], poster: 1,
  render: (step) => {
    const rows = [
      [customers.grace(), tx('出金未到账', 'Payout missing', '出金が未着', '出金未到賬'), tx('银行已确认，今天到账。', 'Bank confirmed, arrives today.', '銀行確認済み、本日着金。', '銀行已確認，今天到賬。')],
      [customers.jason(), tx('保证金', 'Margin', '証拠金', '保證金'), tx('已发送计算方法。', 'Sent how it is worked out.', '計算方法を送付済み。', '已發送計算方法。')],
      [customers.suki(), tx('开户资料', 'Documents', '開設書類', '開戶資料'), ''],
      [customers.owen(), tx('登录异常', 'Sign-in issue', 'ログイン不可', '登入異常'), ''],
    ] as const
    const at = () => Math.max(0, step() - 1)
    return (
      <View class="w-78 h-52 rounded-xl border border-border bg-background overflow-hidden">
        <View class="pt-2"><ListBox>
          {rows.map(([name, topic], i) => <ListRow title={name} selected={step() > 0 && at() === i} trailingWidth={96} trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground truncate`}>{topic}</Text>} />)}
        </ListBox></View>
        <Presence when={step() > 0}>
          {(_, leave) => (
            <Drawer width={196} minWidth={160} pageMin={80} room={310} leave={leave}>
              <DrawerHeader title={rows[at()]![0]} closeLabel={tx('关闭', 'Close', '閉じる', '關閉')} onClose={none} />
              <View class="px-4 pt-1 gap-2 items-start">
                <Tag variant="soft" label={rows[at()]![1]} />
                <Text class={`${TEXT_SIZE.body} text-popover-foreground`}>{rows[at()]![2]}</Text>
              </View>
            </Drawer>
          )}
        </Presence>
      </View>
    )
  },
}

/** 手机上从底部弹出的选择面板 */
export const touchSheet: TileScene = {
  steps: [1300, 2300], poster: 1, touch: true,
  render: (step) => {
    const title = tx('转给哪个组', 'Move to a team', '引き継ぎ先のチーム', '轉給哪個組')
    const teams = [tx('出金组', 'Payouts', '出金チーム', '出金組'), tx('开户组', 'Account opening', '口座開設チーム', '開戶組'), tx('夜班组', 'Night shift', '夜間チーム', '夜班組')]
    return (
      <View class="w-80 h-56 px-4 pt-4 bg-plane">
        <View class="p-4 gap-1.5 rounded-2xl bg-card">
          <Text class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{customers.grace()}</Text>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('想改一下出金的银行卡', 'I’d like to change my bank card', '出金先のカードを変更したい', '想改一下出金的銀行卡')}</Text>
        </View>
        <TouchSheet open={step() === 1} onClose={none} title={title} contentHeight={156}>
          {teams.map((label, i) => <TouchRow label={label} checked={i === 0} checkRole="radio" onPress={none} />)}
        </TouchSheet>
      </View>
    )
  },
}

/** 事情办完在上方冒一条，出错的留着、带重试 */
export const toast: TileScene = {
  steps: [900, 1700, 2300], poster: 2, align: 'top',
  render: (step) => {
    const note = (tone: StatusTone, text: string, action?: string) => (
      <View class="px-3 py-2.5 flex-row items-start gap-2">
        <View class="h-5 justify-center"><StatusIcon tone={tone} size={16} /></View>
        <Text class={`flex-1 min-w-0 ${TEXT_SIZE.body} text-popover-foreground`}>{text}</Text>
        {action ? <View class="h-5 justify-center"><Button size="xs">{action}</Button></View> : null}
        {action ? <View class="h-5 justify-center -mr-1"><IconButton size="xs" icon="close" label={tx('关闭', 'Close', '閉じる', '關閉')} tooltip={null} /></View> : null}
      </View>
    )
    return (
      <View class="w-78 h-60 rounded-t-xl border border-border bg-background overflow-hidden">
        <View class="h-11 px-4 flex-row items-center gap-2 border-b border-border">
          <Avatar name={customers.jason()} colorSeed={seed.jason} size={22} />
          <Text class={`${TEXT_SIZE.body} font-medium text-foreground`}>{customers.jason()}</Text>
        </View>
        <View class="absolute top-14 left-0 right-0 items-center gap-2">
          <TilePop open={step() >= 1} width={284}>{note('success', tx('已转给出金组', 'Moved to Payouts', '出金チームへ引き継ぎました', '已轉給出金組'))}</TilePop>
          <TilePop open={step() === 2} width={284}>{note('destructive', tx('消息没发出去', 'Message not sent', '送信できませんでした', '訊息沒發出去'), tx('重试', 'Retry', '再試行', '重試'))}</TilePop>
        </View>
      </View>
    )
  },
}

/** 停在说明图标上，说明从下面出来 */
export const tooltip: TileScene = {
  steps: [1300, 2300], poster: 1,
  render: (step) => (
    <View class="w-70 pb-10">
      <Card variant="tile">
        <SeparatedText class={`${TEXT_SIZE.small} text-muted-foreground`} parts={[tx('今天', 'Today', '本日', '今天'), tx('776 个会话', '776 chats', '776 件', '776 個會話')]} />
        <Text class="text-heading font-semibold text-foreground tabular-nums">{tx('42 秒', '42 s', '42 秒', '42 秒')}</Text>
        <View class="flex-row items-center gap-1">
          <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{tx('首次响应', 'First reply', '初回応答', '首次回應')}</Text>
          <Icon name="info-small" size={14} color="muted-foreground" />
        </View>
      </Card>
      <View class="absolute left-4 bottom-0">
        <If when={step() === 1}>
          <View class={`${TOOLTIP_CLASS} w-60`} style={tipStyle()}>
            <Text class={TOOLTIP_TEXT_CLASS}>{tx('从客户第一条消息到坐席首次回复，不算排队。', 'From the first message to the first agent reply. Queue time excluded.', '最初のメッセージから担当者の初回返信まで。待ち時間は含みません。', '從客戶第一條訊息到坐席首次回覆，不算排隊。')}</Text>
          </View>
        </If>
      </View>
    </View>
  ),
}
