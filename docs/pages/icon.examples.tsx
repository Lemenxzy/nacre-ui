import { Text, View } from 'nsh'
import { ICONS, Icon, IconBadge, StatusIcon, StatusText, TEXT_SIZE, TOUCH } from 'nacre-ui'
import type { IconName, StatusTone } from 'nacre-ui'
import { tx } from '../i18n'

export function IconUsage() {
  return (
    <View class="flex-row items-center gap-1.5">
      <Icon name="bell" size={14} color="muted-foreground" />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('新消息提醒', 'New message alerts', '新着メッセージ通知', '新訊息提醒')}</Text>
    </View>
  )
}

export function IconSizes() {
  return (
    <View class="flex-row items-end gap-4">
      {[12, 14, 16, 18, 20].map((size) => (
        <View class="items-center gap-1.5">
          <Icon name="bell" size={size} color="foreground" />
          <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{String(size)}</Text>
        </View>
      ))}
    </View>
  )
}

export function IconColors() {
  return (
    <View class="gap-2">
      <View class="flex-row items-center gap-1.5">
        <Icon name="building" size={16} color="foreground" />
        <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('企业客户', 'Business customer', '法人のお客様', '企業客戶')}</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Icon name="clock" size={16} color="muted-foreground" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('10 分钟前', '10 minutes ago', '10 分前', '10 分鐘前')}</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Icon name="star-filled" size={16} color="warning" />
        <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('已收藏', 'In favorites', 'お気に入り済み', '已收藏')}</Text>
      </View>
    </View>
  )
}

export function IconStatus() {
  const rows: { tone: StatusTone; text: string }[] = [
    { tone: 'warning', text: tx('排队超过 5 分钟', 'Queued for over 5 minutes', '5 分以上待機中', '排隊超過 5 分鐘') },
    { tone: 'destructive', text: tx('呼叫失败', 'Call failed', '発信に失敗しました', '呼叫失敗') },
    { tone: 'success', text: tx('已解决', 'Resolved', '解決済み', '已解決') },
    { tone: 'neutral', text: tx('客户已离开会话', 'The customer left the chat', '顧客がチャットを退出しました', '客戶已離開會話') },
  ]
  return (
    <View class="gap-2">
      <Each of={rows}>
        {(row) => (
          <View class="flex-row items-center gap-2">
            <StatusIcon tone={row().tone} size={16} />
            <Text class={`${TEXT_SIZE.body} text-foreground`}>{row().text}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}

export function IconStatusText() {
  return (
    <View class="w-70 gap-2">
      <StatusText tone="destructive">{tx('发送失败', 'Failed to send', '送信に失敗しました', '發送失敗')}</StatusText>
      <StatusText tone="warning">{tx('附件超过 20 MB，对方可能收不到', 'Attachments are over 20 MB and may not arrive', '添付ファイルが 20 MB を超えているため、届かない場合があります', '附件超過 20 MB，對方可能收不到')}</StatusText>
      <StatusText tone="success">{tx('已连接', 'Connected', '接続済み', '已連接')}</StatusText>
      <StatusText tone="info">{tx('有新版本', 'Update available', '新しいバージョンがあります', '有新版本')}</StatusText>
      <StatusText tone="neutral" icon="clock">{tx('等待对方确认', 'Waiting for confirmation', '相手の確認待ち', '等待對方確認')}</StatusText>
    </View>
  )
}

export function IconCatalog() {
  const names = Object.keys(ICONS) as IconName[]
  return (
    <View class="gap-3">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('图标全集（', 'All icons (', 'すべてのアイコン（', '圖示全集（')}${names.length}${tx('）', ')', '）', '）')}`}</Text>
      <View class="flex-row flex-wrap gap-2">
        <Each of={names}>
          {(name) => (
            <View class={`${TOUCH ? 'w-36' : 'w-40'} h-16 items-center justify-center gap-1.5 rounded-lg bg-fill-subtle`}>
              <Icon name={name()} size={18} color="foreground" />
              <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{name()}</Text>
            </View>
          )}
        </Each>
      </View>
    </View>
  )
}

export function IconBadges() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <IconBadge testID="icon-badge-alert" tone="warning" icon="warning-filled" accessibilityLabel={tx('告警', 'Alert', 'アラート', '警報')} />
      <IconBadge testID="icon-badge-done" tone="success" icon="circle-check-filled" accessibilityLabel={tx('已完成', 'Done', '完了', '已完成')} />
      <IconBadge testID="icon-badge-failed" tone="destructive" icon="circle-alert-filled" accessibilityLabel={tx('失败', 'Failed', '失敗', '失敗')} />
      <IconBadge testID="icon-badge-target" round size="xs" icon={(state) => <Icon name="user" size={state.size} color={state.color} />} />
      <IconBadge testID="icon-badge-certificate" size="lg" icon="building" />
    </View>
  )
}
