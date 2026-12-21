import { Text, View } from 'nsh'
import { ICONS, Icon, IconBadge, textTooltip, TEXT_SIZE } from 'nacre-ui'
import type { IconName } from 'nacre-ui'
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
        <Icon name="warning" size={16} color="warning" />
        <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('排队超过 5 分钟', 'Queued for over 5 minutes', '5 分以上待機中', '排隊超過 5 分鐘')}</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Icon name="circle-x" size={16} color="destructive-text" />
        <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('发送失败', 'Failed to send', '送信に失敗しました', '發送失敗')}</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Icon name="check" size={16} color="success-text" />
        <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('已解决', 'Resolved', '解決済み', '已解決')}</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Icon name="info" size={16} color="muted-foreground" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('客户已离开会话', 'The customer left the chat', '顧客がチャットを退出しました', '客戶已離開會話')}</Text>
      </View>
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
            <View class="w-26 h-16 items-center justify-center gap-1.5 rounded-lg bg-plane" tooltip={textTooltip(name())}>
              <Icon name={name()} size={18} color="foreground" />
              <Text class={`max-w-24 truncate ${TEXT_SIZE.caption} text-muted-foreground`}>{name()}</Text>
            </View>
          )}
        </Each>
      </View>
    </View>
  )
}

export function IconBadges() {
  return (
    <View class="flex-row items-center gap-2">
      <IconBadge testID="icon-badge-alert" tone="warning" icon="warning" label={tx('告警', 'Alert', 'アラート', '警報')} />
      <IconBadge testID="icon-badge-target" round size="xs" icon={(state) => <Icon name="user" size={state.size} color={state.color} />} />
      <IconBadge testID="icon-badge-certificate" size="lg" icon="building" />
    </View>
  )
}
