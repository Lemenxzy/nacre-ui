import { Button, ComboChart } from 'nacre-ui'
import { View, signal } from 'nsh'
import { tx } from '../i18n'

const SLOTS = Array.from({ length: 12 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)
const slotRange = (i: number) => `${SLOTS[i]}–${String(9 + i).padStart(2, '0')}:00`
const ANSWERED = [32, 48, 66, 81, 74, 58, 63, 88, 96, 79, 54, 37]
const SCORE = [82, 88, 91, 86, 79, null, 84, 93, 95, 90, 87, 81]
const WAITS = [18, 24, 41, 66, 52, 29, 22, 35, 71, 48, 26, 19]
const previous = (values: readonly (number | null)[]) => [null, ...values.slice(0, -1)]
const lastHour = () => tx('上一小时', 'the hour before', '1時間前', '上一小時')
const chatUnit = () => tx('个', 'chats', '件', '個')

export function ComboDualUsage() {
  const turn = signal(0)
  const answered = () => ANSWERED.map((v, i) => Math.round(v * (1 + 0.35 * Math.sin(turn() * (i + 1)))))
  const score = () => SCORE.map((v, i) => (v === null ? null : Math.min(100, Math.round(v + 6 * Math.sin(turn() * (i + 2))))))
  return (
    <View class="w-140 max-w-full gap-3">
      <ComboChart
        testID="combo-dual"
        class="h-72"
        labels={SLOTS}
        slotLabel={slotRange}
        compareLabel={lastHour()}
        series={[
          { key: 'answered', label: tx('接通量', 'Answered', '応答数', '接通量'), mark: 'bar', values: answered(), compare: previous(answered()) },
          { key: 'score', label: tx('满意度', 'Satisfaction', '満足度', '滿意度'), mark: 'line', axis: 'right', rise: 'good', values: score(), compare: previous(score()) },
        ]}
        left={{ unit: chatUnit() }}
        right={{ unit: '%', max: 100 }}
        references={[{ key: 'target', label: tx('目标', 'Target', '目標', '目標'), value: 85, axis: 'right', goal: 'above' }]}
        accessibilityLabel={tx('每小时接通量与满意度', 'Answered chats and satisfaction by hour', '時間別の応答数と満足度', '每小時接通量與滿意度')}
      />
      <View class="flex-row">
        <Button testID="combo-shuffle" size="xs" onPress={() => turn.set(turn() + 1)}>{tx('换一组数据', 'New data', 'データを変更', '換一組數據')}</Button>
      </View>
    </View>
  )
}

export function ComboStackedUsage() {
  const parts = [
    { key: 'web', label: tx('网页', 'Web', 'ウェブ', '網頁'), share: 0.5 },
    { key: 'phone', label: tx('电话', 'Phone', '電話', '電話'), share: 0.3 },
    { key: 'mail', label: tx('邮件', 'Email', 'メール', '郵件'), share: 0.2 },
  ]
  return (
    <View class="w-140 max-w-full">
      <ComboChart
        testID="combo-stacked"
        class="h-72"
        stacked
        labels={SLOTS}
        slotLabel={slotRange}
        series={parts.map((p) => ({ key: p.key, label: p.label, mark: 'bar' as const, values: ANSWERED.map((v) => Math.round(v * p.share)) }))}
        left={{ unit: chatUnit() }}
        references={[{ key: 'floor', label: tx('下限', 'Minimum', '下限', '下限'), value: 40, goal: 'above' }]}
        accessibilityLabel={tx('各渠道会话', 'Chats by channel', 'チャネル別の会話', '各渠道會話')}
      />
    </View>
  )
}

export function ComboReferenceUsage() {
  return (
    <View class="w-140 max-w-full">
      <ComboChart
        testID="combo-reference"
        class="h-64"
        labels={SLOTS}
        slotLabel={slotRange}
        series={[{ key: 'wait', label: tx('首次响应', 'First response', '初回応答', '首次響應'), mark: 'line', rise: 'bad', values: WAITS }]}
        left={{ unit: tx('秒', 's', '秒', '秒') }}
        references={[
          { key: 'plan', label: tx('预期', 'Goal', '目標', '預期'), value: 30, goal: 'below', tone: 'success' },
          { key: 'limit', label: tx('准入', 'Limit', '上限', '准入'), value: 60, goal: 'below', tone: 'destructive', zone: true },
        ]}
        accessibilityLabel={tx('首次响应时长', 'First response time', '初回応答時間', '首次響應時長')}
      />
    </View>
  )
}

export function ComboCurrentUsage() {
  return (
    <View class="w-140 max-w-full">
      <ComboChart
        testID="combo-current"
        class="h-80"
        labels={SLOTS}
        slotLabel={slotRange}
        series={[
          { key: 'answered', label: tx('接通量', 'Answered', '応答数', '接通量'), mark: 'bar', values: ANSWERED },
          { key: 'score', label: tx('满意度', 'Satisfaction', '満足度', '滿意度'), mark: 'line', axis: 'right', values: SCORE },
        ]}
        current={8}
        readout="dock"
        tickCount={5}
        left={{ unit: chatUnit(), max: 200 }}
        right={{ unit: '%', max: 100 }}
        references={[{ key: 'target', label: tx('目标', 'Target', '目標', '目標'), value: 85, axis: 'right', goal: 'above', tag: tx('目标 85%', 'Target 85%', '目標 85%', '目標 85%') }]}
        accessibilityLabel={tx('16 点的接通量与满意度', 'Answered chats and satisfaction at 16:00', '16時の応答数と満足度', '16 點的接通量與滿意度')}
      />
    </View>
  )
}
