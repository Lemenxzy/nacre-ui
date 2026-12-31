import { Button, ColumnChart, TEXT_SIZE, TOUCH, SeparatedText, joinText } from 'nacre-ui'
import type { ColumnDatum } from 'nacre-ui'
import { Text, View, signal } from 'nsh'
import { tx } from '../i18n'

const HOURS = [6, 14, 22, 9, 18, 27, 20, 12, 0, 0]

const hourly = (counts: readonly number[], now: number): ColumnDatum[] =>
  counts.map((value, i) => ({ key: String(9 + i), label: `${String(9 + i).padStart(2, '0')}:00`, value, current: i === now }))

export function ColumnChartUsage() {
  const data = signal(hourly(HOURS, 7))
  const active = signal<number | null>(null)
  const unit = () => tx(' 个会话', ' chats', ' 件', ' 個會話')
  const peak = () => data().reduce((best, d) => (d.value > best.value ? d : best), data()[0])
  // 读数行占固定高度：指向某一格时换成那一格，不指向时说最忙的一格
  const readout = () => {
    const i = active()
    const d = i === null ? peak() : data()[i]
    return i === null ? [[tx('最忙', 'Busiest', '最多', '最忙'), d.label].join(' '), `${d.value}${unit()}`] : [d.label, `${d.value}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-3">
      <View class="gap-3" classList={{ 'flex-col-reverse': TOUCH }}>
        <SeparatedText testID="column-readout" class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
        <ColumnChart
          testID="column-usage"
          class="h-40"
          data={data()}
          accessibilityLabel={tx('会话趋势', 'Chat trend', '会話の推移', '會話趨勢')}
          describe={(d) => `${d.label} ${d.value}${unit()}`}
          onActiveChange={(i) => active.set(i)}
        />
      </View>
      <View class="flex-row gap-2">
        <Button testID="column-shuffle" size="xs" onPress={() => data.set(hourly(HOURS.map((v) => (v === 0 ? 0 : Math.round(v * (0.4 + Math.random() * 1.2)))), 7))}>
          {tx('换一组数据', 'New data', 'データを変更', '換一組數據')}
        </Button>
      </View>
    </View>
  )
}

const CALLS = [5, 9, 12, 8, 14, 11, 7, 10, 6, 4]

/** 今天的电话回访：14:00 以前是打过的，之后是约好、还没打的 */
export function ColumnChartEmphasis() {
  const data = hourly(CALLS, 5)
  const unit = () => tx(' 通', ' calls', ' 件', ' 通')
  const read = (i: number) => {
    const state = i > 5 ? tx('已约', 'Booked', '予約済み', '已約') : tx('已打', 'Done', '架電済み', '已打')
    return [data[i].label, `${state} ${data[i].value}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-6">
      <Each of={['elapsed', 'current'] as const}>
        {(emphasis) => {
          const active = signal<number | null>(null)
          return (
            <View class="gap-3" classList={{ 'flex-col-reverse': TOUCH }}>
              <View class="shrink-0 flex-row items-center justify-between gap-4">
                <Text class={`${TEXT_SIZE.small} font-semibold text-foreground`}>{emphasis()}</Text>
                <SeparatedText testID={`column-${emphasis()}-readout`} class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={read(active() ?? 5)} />
              </View>
              <ColumnChart
                testID={`column-${emphasis()}`}
                class="h-28"
                data={data}
                emphasis={emphasis()}
                accessibilityLabel={tx('今天的电话回访', 'Follow-up calls today', '今日のフォローコール', '今天的電話回訪')}
                describe={(d) => joinText(read(data.indexOf(d)))}
                onActiveChange={(i) => active.set(i)}
              />
            </View>
          )
        }}
      </Each>
    </View>
  )
}

export function ColumnChartDaily() {
  const active = signal<number | null>(null)
  const days = Array.from({ length: 30 }, (_, i) => ({
    key: `d${i}`,
    label: `11-${String(i + 1).padStart(2, '0')}`,
    value: Math.round(20 + 14 * Math.sin(i / 3) + (i % 5) * 3),
  }))
  const unit = () => tx(' 个会话', ' chats', ' 件', ' 個會話')
  const total = days.reduce((sum, d) => sum + d.value, 0)
  const readout = () => {
    const i = active()
    return i === null ? [tx('近 30 天', 'Last 30 days', '過去 30 日', '近 30 天'), `${total}${unit()}`] : [days[i].label, `${days[i].value}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-3" classList={{ 'flex-col-reverse': TOUCH }}>
      <SeparatedText testID="column-daily-readout" class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <ColumnChart
        testID="column-daily"
        class="h-32"
        data={days}
        emphasis="all"
        accessibilityLabel={tx('近 30 天', 'Last 30 days', '過去 30 日', '近 30 天')}
        describe={(d) => `${d.label} ${d.value}${unit()}`}
        onActiveChange={(i) => active.set(i)}
      />
    </View>
  )
}
