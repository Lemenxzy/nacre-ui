import { Button, ProgressRing, TEXT_SIZE } from 'nacre-ui'
import { Text, View, signal } from 'nsh'
import { tx } from '../i18n'

export function ProgressRingUsage() {
  const value = signal(0.82)
  const percent = () => `${Math.round(value() * 100)}%`
  const resolved = tx('解决率', 'Resolved', '解決率', '解決率')
  const goal = tx('目标完成', 'Goal', '目標達成', '目標完成')
  return (
    <View class="flex-row flex-wrap items-center gap-x-8 gap-y-4">
      <View class="flex-row items-center gap-3">
        <ProgressRing testID="ring-usage" value={value()} size={64} thickness={6} accessibilityLabel={`${resolved} ${percent()}`}>
          <Text class={`${TEXT_SIZE.small} font-semibold text-foreground tabular-nums`}>{percent()}</Text>
        </ProgressRing>
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{resolved}</Text>
      </View>
      <View class="flex-row items-center gap-3">
        <ProgressRing value={0.45} tone="warning" accessibilityLabel={`${goal} 45%`} />
        <Text class={`${TEXT_SIZE.body} text-foreground tabular-nums`}>{`${goal} 45%`}</Text>
      </View>
      <Button testID="ring-shuffle" size="xs" onPress={() => value.set(Math.round(Math.random() * 100) / 100)}>
        {tx('换一个值', 'New value', '値を変更', '換一個值')}
      </Button>
    </View>
  )
}

/** 语义色各一个。环自己不写字，名称和数值都写在旁边 */
export function ProgressRingTones() {
  const rings = [
    { tone: 'brand' as const, label: tx('解决率', 'Resolved', '解決率', '解決率'), value: 0.82 },
    { tone: 'success' as const, label: tx('准时接听', 'Answered on time', '時間内応答', '準時接聽'), value: 0.96 },
    { tone: 'warning' as const, label: tx('目标完成', 'Goal', '目標達成', '目標完成'), value: 0.45 },
    { tone: 'destructive' as const, label: tx('超时', 'Overdue', '時間超過', '超時'), value: 0.12 },
    { tone: 'neutral' as const, label: tx('休息中', 'On break', '休憩中', '休息中'), value: 0.3 },
  ]
  return (
    <View class="w-110 max-w-full flex-row flex-wrap gap-x-8 gap-y-4">
      <Each of={rings} key={(r) => r.tone}>
        {(ring) => {
          const text = () => `${ring().label} ${Math.round(ring().value * 100)}%`
          return (
            <View class="w-50 flex-row items-center gap-3">
              <ProgressRing testID={`ring-${ring().tone}`} value={ring().value} tone={ring().tone} accessibilityLabel={text()} />
              <Text class={`${TEXT_SIZE.body} text-foreground tabular-nums`}>{text()}</Text>
            </View>
          )
        }}
      </Each>
    </View>
  )
}
