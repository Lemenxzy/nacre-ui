import { ChartLegend, DonutChart, TEXT_SIZE } from 'nacre-ui'
import type { DonutSegment } from 'nacre-ui'
import { Text, View, signal } from 'nsh'
import { tx } from '../i18n'

export function DonutUsage() {
  const active = signal<string | null>(null)
  const channels: DonutSegment[] = [
    { key: 'app', label: 'App', value: 62, tone: 'brand' },
    { key: 'web', label: tx('网页', 'Web', 'ウェブ', '網頁'), value: 23, tone: 'brand', soft: true },
    { key: 'wa', label: 'WhatsApp', value: 15, tone: 'neutral' },
  ]
  const total = channels.reduce((a, c) => a + c.value, 0)
  // 不指着时圆心是总数，指着一段时换成那一段
  const shown = () => channels.find((c) => c.key === active()) ?? { value: total, label: tx('会话', 'chats', '会話', '會話') }
  return (
    <View class="flex-row flex-wrap items-center justify-center gap-x-8 gap-y-4">
      <DonutChart testID="donut-usage" segments={channels} accessibilityLabel={tx('渠道分布', 'By channel', 'チャネル別', '渠道分佈')} active={active()} onActiveChange={(key) => active.set(key)}>
        {/* 大数字的行高收到贴近字高，两行字才在圆心正中 */}
        <Text testID="donut-value" class="text-metric leading-6 font-semibold text-foreground tabular-nums">{shown().value}</Text>
        <Text testID="donut-label" class={`${TEXT_SIZE.caption} text-muted-foreground`}>{shown().label}</Text>
      </DonutChart>
      <View class="w-56">
        <ChartLegend
          testID="donut-legend"
          active={active()}
          onActiveChange={(key) => active.set(key)}
          items={channels.map((c) => ({ key: c.key, label: c.label, tone: c.tone, soft: c.soft, value: `${Math.round((c.value / total) * 100)}%`, trailing: String(c.value), testID: `donut-legend-${c.key}` }))}
        />
      </View>
    </View>
  )
}

const chatUnit = () => tx('个', 'chats', '件', '個')

export function DonutPickUsage() {
  const opened = signal<string | null>(null)
  const reasons = [
    { key: 'slow', label: tx('回复太慢', 'Slow reply', '返信が遅い', '回覆太慢'), value: 42 },
    { key: 'unsolved', label: tx('没解决', 'Not solved', '未解決', '沒解決'), value: 31 },
    { key: 'tone', label: tx('态度', 'Attitude', '対応態度', '態度'), value: 18 },
    { key: 'transfer', label: tx('反复转接', 'Transferred', '何度も転送', '反覆轉接'), value: 14 },
    { key: 'wrong', label: tx('答错了', 'Wrong answer', '誤った回答', '答錯了'), value: 9 },
    { key: 'other', label: tx('其他', 'Other', 'その他', '其他'), value: 6 },
  ]
  return (
    <View class="w-120 max-w-full gap-2">
      <DonutChart testID="donut-pick" class="h-64" labels="auto" segments={reasons} unit={chatUnit()} onOpen={(key) => opened.set(key)} accessibilityLabel={tx('不满意原因', 'Reasons for low ratings', '不満の理由', '不滿意原因')} />
      <Text class={`h-4 text-center ${TEXT_SIZE.small} text-muted-foreground`}>
        {opened() ? [tx('打开了', 'Opened', '開いた項目', '打開了'), reasons.find((r) => r.key === opened())!.label].join(' ') : tx('点一段打开', 'Press a segment to open it', '区分を押すと開きます', '點一段打開')}
      </Text>
    </View>
  )
}
