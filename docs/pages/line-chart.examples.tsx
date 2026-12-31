import { LineChart, TEXT_SIZE, TOUCH, SeparatedText, joinText } from 'nacre-ui'
import { View, signal } from 'nsh'
import { tx } from '../i18n'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)
const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]
/** 13:00 那一格没采到：线在两边停住 */
const LAST_WEEK = [6, 8, 13, 19, 21, null, 24, 22, 17, 12, 9, 6, 4]

/** 到现在为止的数，后面还没到的是 null */
const until = (values: readonly number[], now: number) => values.map((v, i) => (i > now ? null : v))
const notYet = () => tx('还没有数据', 'no data yet', 'まだデータなし', '還沒有數據')

export function LineChartUsage() {
  const active = signal<number | null>(null)
  const now = 6
  const today = until(CHATS, now)
  const unit = () => tx(' 个会话', ' chats', ' 件', ' 個會話')
  const read = (i: number) => [HOUR_LABELS[i], today[i] === null ? notYet() : `${today[i]}${unit()}`]
  const readout = () => {
    const i = active()
    return i === null ? [`${tx('今日', 'Today', '今日', '今日')} ${today.reduce<number>((a, b) => a + (b ?? 0), 0)}${unit()}`] : read(i)
  }
  return (
    <View class="w-110 max-w-full gap-3" classList={{ 'flex-col-reverse': TOUCH }}>
      <SeparatedText testID="line-readout" class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <LineChart
        testID="line-usage"
        class="h-44"
        labels={HOUR_LABELS}
        series={[{ key: 'today', label: tx('今日', 'Today', '今日', '今日'), values: today }]}
        area
        current={now}
        accessibilityLabel={tx('今日会话量', 'Chats today', '今日の会話数', '今日會話量')}
        describe={(i) => read(i).join(' ')}
        onActiveChange={(i) => active.set(i)}
      />
    </View>
  )
}

export function LineChartCompare() {
  const active = signal<number | null>(null)
  const now = 8
  const today = { label: tx('今日', 'Today', '今日', '今日'), values: until(CHATS, now) }
  const lastWeek = { label: tx('上周同日', 'Same day last week', '先週の同じ曜日', '上週同日'), values: LAST_WEEK }
  const say = (line: { label: string; values: readonly (number | null)[] }, i: number) =>
    `${line.label} ${line.values[i] ?? (i > now ? notYet() : tx('没有数据', 'no data', 'データなし', '沒有數據'))}`
  // 读数行和读屏说同一份数据，和画出来的一致
  const read = (i: number) => [say(today, i), say(lastWeek, i)]
  return (
    <View class="w-110 max-w-full gap-3" classList={{ 'flex-col-reverse': TOUCH }}>
      <SeparatedText testID="line-compare-readout" class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={[HOUR_LABELS[active() ?? now], ...read(active() ?? now)]} />
      <LineChart
        testID="line-compare"
        class="h-48"
        labels={HOUR_LABELS}
        series={[
          { key: 'today', label: today.label, values: today.values },
          { key: 'last', label: lastWeek.label, values: lastWeek.values, tone: 'neutral' },
        ]}
        accessibilityLabel={tx('会话量对比', 'Chats compared', '会話数の比較', '會話量對比')}
        describe={(i) => `${HOUR_LABELS[i]} ${joinText(read(i))}`}
        onActiveChange={(i) => active.set(i)}
      />
    </View>
  )
}
