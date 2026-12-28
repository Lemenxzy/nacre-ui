import { Text, View, signal } from 'nsh'
import { Badge, Button, Icon, TEXT_SIZE } from 'nacre-ui'
import { tx } from '../i18n'

export function BadgeUsage() {
  const unread = signal(3)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('会话', 'Chats', '会話', '會話')}</Text>
      <Badge count={unread()} accessibilityLabel={`${unread()}${tx(' 条未读消息', ' unread messages', ' 件の未読メッセージ', ' 條未讀訊息')}`} />
      <Button size="xs" onPress={() => unread.update((n) => n + 1)}>
        {tx('来一条新消息', 'New message', '新着メッセージ', '來一條新訊息')}
      </Button>
      <Button size="xs" variant="ghost" onPress={() => unread.set(0)}>
        {tx('全部已读', 'Mark all as read', 'すべて既読', '全部已讀')}
      </Button>
    </View>
  )
}

export function BadgeCounts() {
  return (
    <View class="flex-row items-center gap-3">
      <Badge count={3} />
      <Badge count={28} />
      <Badge count={128} />
      <Badge count={0} />
    </View>
  )
}

export function BadgeTones() {
  const tones = () => [
    { tone: 'brand' as const, label: tx('未读', 'Unread', '未読', '未讀') },
    { tone: 'neutral' as const, label: tx('待处理', 'Pending', '対応待ち', '待處理') },
    { tone: 'destructive' as const, label: tx('失败', 'Failed', '失敗', '失敗') },
  ]
  return (
    <View class="gap-2">
      <Each of={tones()} key={(t) => t.tone}>
        {(t) => (
          <View class="flex-row items-center gap-3">
            <Text class={`w-14 ${TEXT_SIZE.small} text-muted-foreground`}>{t().label}</Text>
            <View class="w-9 items-start"><Badge tone={t().tone} count={12} /></View>
            <View class="w-9 items-start"><Badge variant="solid" tone={t().tone} count={12} /></View>
            <If when={t().tone === 'neutral'}><Badge variant="plain" tone="neutral" count={12} /></If>
          </View>
        )}
      </Each>
    </View>
  )
}

export function BadgeRing() {
  return (
    <View class="flex-row items-center gap-6">
      <View>
        <Icon name="chat" size={18} color="muted-foreground" />
        <View class="absolute -top-0.5 -right-0.5">
          <Badge variant="overlay" count={5} accessibilityLabel={tx('5 条未读消息', '5 unread messages', '5 件の未読メッセージ', '5 條未讀訊息')} />
        </View>
      </View>
      <View>
        <Icon name="bell" size={18} color="muted-foreground" />
        <View class="absolute -top-0.5 -right-0.5">
          <Badge variant="overlay" count={128} accessibilityLabel={tx('128 条未读通知', '128 unread notifications', '128 件の未読通知', '128 條未讀通知')} />
        </View>
      </View>
    </View>
  )
}

export function BadgeLabel() {
  return (
    <View class="w-55 max-w-full gap-2">
      <View class="flex-row items-center justify-between">
        <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('留言', 'Messages', '伝言', '留言')}</Text>
        <Badge count={3} accessibilityLabel={tx('3 条待处理留言', '3 pending messages', '3 件の未処理の伝言', '3 條待處理留言')} />
      </View>
      <View class="flex-row items-center justify-between">
        <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('客诉工单', 'Cases', '苦情チケット', '客訴工單')}</Text>
        <Badge count={12} accessibilityLabel={tx('12 条待处理客诉', '12 pending cases', '12 件の対応待ちの苦情', '12 條待處理客訴')} />
      </View>
    </View>
  )
}

export function BadgeDot() {
  return (
    <View class="w-60 max-w-full gap-2">
      <View class="flex-row items-center gap-1.5">
        <Badge variant="dot" tone="destructive" size="xs" testID="badge-dot-recording" />
        <Text class={`${TEXT_SIZE.small} text-destructive-text`}>{tx('录音中', 'Recording', '録音中', '錄音中')}</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Badge variant="dot" tone="success" size="xs" />
        <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('通话中', 'On a call', '通話中', '通話中')}</Text>
      </View>
      <View class="flex-row items-center gap-2">
        <Text class={`flex-1 ${TEXT_SIZE.small} text-foreground`}>{tx('系统维护通知', 'System maintenance notice', 'システムメンテナンスのお知らせ', '系統維護通知')}</Text>
        <Badge variant="dot" testID="badge-dot-unread" accessibilityLabel={tx('未读', 'Unread', '未読', '未讀')} />
      </View>
      <View class="flex-row items-center gap-2">
        <Text class={`flex-1 ${TEXT_SIZE.small} text-foreground`}>{tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')}</Text>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('质检提醒', 'QC reminder', '品質チェックの通知', '質檢提醒')}</Text>
        <Badge variant="dot" tone="destructive" testID="badge-dot-qc" />
      </View>
    </View>
  )
}
