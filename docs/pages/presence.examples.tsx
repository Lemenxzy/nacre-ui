import { Text, View } from 'nsh'
import { Avatar, Pill, PresenceDot, TEXT_SIZE } from 'nacre-ui'
import { tx } from '../i18n'

export function PresenceUsage() {
  return (
    <View class="flex-row items-center gap-2">
      <PresenceDot kind="online" label={tx('在线', 'Online', 'オンライン', '在線')} />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')}</Text>
      <Pill label={tx('港股开户', 'HK account opening', '香港株口座開設', '港股開戶')} />
    </View>
  )
}

export function PresenceDots() {
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="online" label={tx('在线', 'Online', 'オンライン', '在線')} />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('在线', 'Online', 'オンライン', '在線')}</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="break" label={tx('小休', 'Break', '休憩中', '小休')} />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('小休', 'Break', '休憩中', '小休')}</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="offline" label={tx('离线', 'Offline', 'オフライン', '離線')} />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('离线', 'Offline', 'オフライン', '離線')}</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="neutral" label={tx('未知', 'Unknown', '不明', '未知')} />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('未知', 'Unknown', '不明', '未知')}</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="error" label={tx('暂停派单', 'Dispatch paused', '割り当て停止中', '暫停派單')} />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('暂停派单', 'Dispatch paused', '割り当て停止中', '暫停派單')}</Text>
      </View>
    </View>
  )
}

export function PresencePills() {
  return (
    <View class="gap-2">
      <View class="flex-row flex-wrap items-center gap-2">
        <Pill kind="online" label={tx('在线', 'Online', 'オンライン', '在線')} />
        <Pill kind="break" label={tx('小休', 'Break', '休憩中', '小休')} />
        <Pill kind="offline" label={tx('离线', 'Offline', 'オフライン', '離線')} />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Pill label={tx('香港团队', 'Hong Kong team', '香港チーム', '香港團隊')} />
        <Pill label={tx('美股交易', 'US stock trading', '米国株取引', '美股交易')} />
        <Pill label={tx('高净值专线', 'High-net-worth desk', '富裕層専用窓口', '高淨值專線')} />
      </View>
    </View>
  )
}

export function PresenceOnAvatar() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} size={36} badge={<PresenceDot ring kind="online" label={tx('在线', 'Online', 'オンライン', '在線')} />} />
      <Avatar name={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陳智源')} size={36} badge={<PresenceDot ring kind="break" label={tx('小休', 'Break', '休憩中', '小休')} />} />
      <Avatar name={tx('王思敏', 'Wang Simin', 'Wang Simin', '王思敏')} size={36} badge={<PresenceDot ring kind="offline" label={tx('离线', 'Offline', 'オフライン', '離線')} />} />
    </View>
  )
}

export function PresenceInverse() {
  return (
    <View class="flex-row items-center gap-2">
      <View class="h-7 px-2 rounded-lg bg-primary flex-row items-center gap-1.5">
        <Pill testID="presence-pill-inverse" surface="inverse" label={tx('优先', 'Priority', '優先', '優先')} />
        <Text class={`${TEXT_SIZE.small} font-medium text-primary-foreground`}>{tx('待处理', 'Pending', '対応待ち', '待處理')}</Text>
      </View>
      <View class="h-7 px-2 rounded-lg border border-border flex-row items-center gap-1.5">
        <Pill testID="presence-pill-default" label={tx('优先', 'Priority', '優先', '優先')} />
      </View>
    </View>
  )
}
