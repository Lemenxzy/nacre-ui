import { Sparkline, TEXT_SIZE } from 'nacre-ui'
import type { ChartSeries } from 'nacre-ui'
import { Text, View } from 'nsh'
import { tx } from '../i18n'

export function SparklineUsage() {
  const days = Array.from({ length: 7 }, (_, i) => `12-${String(i + 10).padStart(2, '0')}`)
  const rows = [
    { key: 'chats', label: tx('会话量', 'Chats', '会話数', '會話量'), value: '26', values: [12, 15, 14, 18, 22, 21, 26], tone: undefined, unit: '' },
    { key: 'wait', label: tx('平均等待', 'Avg wait', '平均待ち時間', '平均等待'), value: '42s', values: [30, 32, 35, 33, 38, 41, 42], tone: 'warning' as const, unit: 's' },
    { key: 'lost', label: tx('放弃率', 'Abandoned', '放棄率', '放棄率'), value: '12%', values: [4, 5, 5, 7, 8, 10, 12], tone: 'destructive' as const, unit: '%' },
    { key: 'csat', label: tx('满意度', 'Satisfaction', '満足度', '滿意度'), value: '96%', values: [94, 95, 95, 96, 95, 96, 96], tone: 'neutral' as const, unit: '%' },
  ]
  return (
    <View class="w-90 max-w-full gap-3">
      <Each of={rows} key={(r) => r.key}>
        {(row) => (
          <View class="flex-row items-center gap-4">
            <Text class={`flex-1 ${TEXT_SIZE.body} text-muted-foreground`}>{row().label}</Text>
            <Sparkline testID={`spark-${row().key}`} values={row().values} labels={days} formatValue={(v) => `${v}${row().unit}`} tone={row().tone} accessibilityLabel={`${row().label} ${row().value}`} />
            <Text class={`w-12 text-right ${TEXT_SIZE.body} font-semibold text-foreground tabular-nums`}>{row().value}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}

const CHANNELS = (): { key: string; label: string; values: number[]; series: ChartSeries }[] => [
  { key: 'app', label: 'App', values: [30, 34, 33, 41, 46, 52, 58], series: 1 },
  { key: 'web', label: tx('网页', 'Web', 'ウェブ', '網頁'), values: [22, 21, 25, 24, 28, 26, 29], series: 2 },
  { key: 'wa', label: 'WhatsApp', values: [9, 12, 11, 15, 14, 18, 17], series: 3 },
  { key: 'mail', label: tx('邮件', 'Email', 'メール', '郵件'), values: [14, 12, 13, 10, 9, 9, 8], series: 4 },
  { key: 'phone', label: tx('电话', 'Phone', '電話', '電話'), values: [6, 8, 5, 7, 9, 6, 7], series: 5 },
]

/** 几个渠道并排：每一行一种系列色，和同一页的环形图、折线图对得上 */
export function SparklineSeries() {
  return (
    <View class="w-90 max-w-full gap-3">
      <Each of={CHANNELS()} key={(c) => c.key}>
        {(channel) => {
          const latest = () => channel().values[channel().values.length - 1]
          return (
            <View class="flex-row items-center gap-4">
              <Text class={`flex-1 ${TEXT_SIZE.body} text-muted-foreground`}>{channel().label}</Text>
              <Sparkline testID={`spark-series-${channel().key}`} values={channel().values} series={channel().series} accessibilityLabel={`${channel().label} ${latest()}`} />
              <Text class={`w-12 text-right ${TEXT_SIZE.body} font-semibold text-foreground tabular-nums`}>{latest()}</Text>
            </View>
          )
        }}
      </Each>
    </View>
  )
}
