import { Button, BarList, ChartFrame, ChartLegend, ColumnChart, ComboChart, DonutChart, LineChart, ProgressRing, Segmented, Sparkline, TEXT_SIZE, SeparatedText } from 'nacre-ui'
import type { BarListItem, ChartState, ColumnDatum } from 'nacre-ui'
import { Text, View, signal } from 'nsh'
import { tx } from '../i18n'

const HOURS = [6, 14, 22, 9, 18, 27, 20, 12, 0, 0]

const hourly = (counts: readonly number[], now: number): ColumnDatum[] =>
  counts.map((value, i) => ({ key: String(9 + i), label: `${String(9 + i).padStart(2, '0')}:00`, value, current: i === now }))

export function ColumnChartUsage() {
  const data = signal(hourly(HOURS, 7))
  const active = signal<number | null>(null)
  const unit = () => tx('个会话', ' chats', '件', '個會話')
  const peak = () => data().reduce((best, d) => (d.value > best.value ? d : best), data()[0])
  // 读数行占固定高度：指向某一格时换成那一格，不指向时说最忙的一格
  const readout = () => {
    const i = active()
    const d = i === null ? peak() : data()[i]
    return i === null ? [[tx('最忙', 'Busiest', '最多', '最忙'), d.label].join(' '), `${d.value}${unit()}`] : [d.label, `${d.value}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-3">
      <SeparatedText testID="column-readout" class={`h-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <ColumnChart
        testID="column-usage"
        class="h-40"
        data={data()}
        accessibilityLabel={tx('会话趋势', 'Chat trend', '会話の推移', '會話趨勢')}
        describe={(d) => `${d.label} ${d.value}${unit()}`}
        onActiveChange={(i) => active.set(i)}
      />
      <View class="flex-row gap-2">
        <Button testID="column-shuffle" size="xs" onPress={() => data.set(hourly(HOURS.map((v) => (v === 0 ? 0 : Math.round(v * (0.4 + Math.random() * 1.2)))), 7))}>
          {tx('换一组数据', 'New data', 'データを変更', '換一組數據')}
        </Button>
      </View>
    </View>
  )
}

export function ColumnChartDaily() {
  const days = Array.from({ length: 30 }, (_, i) => ({
    key: `d${i}`,
    label: `11-${String(i + 1).padStart(2, '0')}`,
    value: Math.round(60 + 40 * Math.sin(i / 3) + (i % 7 === 5 || i % 7 === 6 ? -50 : 0)),
  }))
  return (
    <View class="w-110 max-w-full">
      <ColumnChart
        testID="column-daily"
        class="h-32"
        data={days}
        emphasis="all"
        accessibilityLabel={tx('近 30 天', 'Last 30 days', '過去 30 日', '近 30 天')}
        describe={(d) => `${d.label} ${d.value}`}
      />
    </View>
  )
}

const LEVELS = (): BarListItem[] => [
  { key: '5', label: tx('非常满意', 'Very satisfied', 'とても満足', '非常滿意'), ratio: 0.615, value: '61.5%', trailing: '8', tone: 'brand', testID: 'bar-5' },
  { key: '4', label: tx('满意', 'Satisfied', '満足', '滿意'), ratio: 0.308, value: '30.8%', trailing: '4', testID: 'bar-4' },
  { key: '3', label: tx('一般', 'Neutral', '普通', '一般'), ratio: 0, value: '0%', trailing: '0', testID: 'bar-3' },
  { key: '2', label: tx('不满意', 'Dissatisfied', '不満', '不滿意'), ratio: 0.077, value: '7.7%', trailing: '1', tone: 'warning', testID: 'bar-2' },
  { key: '1', label: tx('非常不满意', 'Very dissatisfied', 'とても不満', '非常不滿意'), ratio: 0, value: '0%', trailing: '0', tone: 'destructive', testID: 'bar-1' },
]

export function BarListUsage() {
  return (
    <View class="w-100 max-w-full">
      <BarList testID="bar-usage" items={LEVELS()} />
    </View>
  )
}

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)
const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]
const LAST_WEEK = [6, 8, 13, 19, 21, 20, 24, 22, 17, 12, 9, 6, 4]

export function LineChartUsage() {
  const active = signal<number | null>(null)
  const unit = () => tx('个会话', ' chats', '件', '個會話')
  const readout = () => {
    const i = active()
    return i === null ? [[tx('今日', 'Today', '今日', '今日'), `${CHATS.reduce((a, b) => a + b, 0)}${unit()}`].join(' ')] : [HOUR_LABELS[i], `${CHATS[i]}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-3">
      <SeparatedText testID="line-readout" class={`h-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <LineChart
        testID="line-usage"
        class="h-44"
        labels={HOUR_LABELS}
        series={[{ key: 'today', label: tx('今日', 'Today', '今日', '今日'), values: CHATS }]}
        area
        current={6}
        accessibilityLabel={tx('今日会话量', 'Chats today', '今日の会話数', '今日會話量')}
        describe={(i) => `${HOUR_LABELS[i]} ${CHATS[i]}${unit()}`}
        onActiveChange={(i) => active.set(i)}
      />
    </View>
  )
}

export function LineChartCompare() {
  const today = tx('今日', 'Today', '今日', '今日')
  const lastWeek = tx('上周同日', 'Same day last week', '先週の同じ曜日', '上週同日')
  return (
    <View class="w-110 max-w-full">
      <LineChart
        testID="line-compare"
        class="h-48"
        labels={HOUR_LABELS}
        series={[
          { key: 'today', label: today, values: [...CHATS.slice(0, 9), null, null, null, null] },
          { key: 'last', label: lastWeek, values: LAST_WEEK, tone: 'neutral' },
        ]}
        accessibilityLabel={tx('会话量对比', 'Chats compared', '会話数の比較', '會話量對比')}
        describe={(i) => `${HOUR_LABELS[i]} ${today} ${CHATS[i]}${tx('，', ', ', '、', '，')}${lastWeek} ${LAST_WEEK[i]}`}
      />
    </View>
  )
}

export function SparklineUsage() {
  const days = Array.from({ length: 7 }, (_, i) => `12-${String(i + 10).padStart(2, '0')}`)
  const rows = [
    { key: 'chats', label: tx('会话量', 'Chats', '会話数', '會話量'), value: '26', values: [12, 15, 14, 18, 22, 21, 26], tone: undefined, unit: '' },
    { key: 'wait', label: tx('平均等待', 'Avg wait', '平均待ち時間', '平均等待'), value: '42s', values: [30, 32, 35, 33, 38, 41, 42], tone: 'warning' as const, unit: 's' },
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

export function DonutUsage() {
  const channels = [
    { key: 'app', label: 'App', value: 62, tone: 'brand' as const },
    { key: 'web', label: tx('网页', 'Web', 'ウェブ', '網頁'), value: 23, tone: 'brand-soft' as const },
    { key: 'wa', label: 'WhatsApp', value: 15, tone: 'neutral' as const },
  ]
  const total = channels.reduce((a, c) => a + c.value, 0)
  return (
    <View class="flex-row items-center gap-8">
      <DonutChart testID="donut-usage" segments={channels} accessibilityLabel={tx('渠道分布', 'By channel', 'チャネル別', '渠道分佈')}>
        <Text class="text-metric font-semibold text-foreground tabular-nums">{total}</Text>
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{tx('会话', 'chats', '会話', '會話')}</Text>
      </DonutChart>
      <View class="w-56">
        <ChartLegend
          testID="donut-legend"
          items={channels.map((c) => ({ key: c.key, label: c.label, tone: c.tone, value: `${Math.round((c.value / total) * 100)}%`, trailing: String(c.value), testID: `donut-legend-${c.key}` }))}
        />
      </View>
    </View>
  )
}

export function ProgressRingUsage() {
  const value = signal(0.82)
  return (
    <View class="flex-row items-center gap-6">
      <ProgressRing testID="ring-usage" value={value()} size={64} thickness={6} accessibilityLabel={[tx('解决率', 'Resolved', '解決率', '解決率'), `${Math.round(value() * 100)}%`].join(' ')}>
        <Text class={`${TEXT_SIZE.small} font-semibold text-foreground tabular-nums`}>{Math.round(value() * 100)}%</Text>
      </ProgressRing>
      <ProgressRing value={0.45} tone="warning" accessibilityLabel={tx('目标完成 45%', 'Goal 45%', '目標達成 45%', '目標完成 45%')} />
      <Button testID="ring-shuffle" size="xs" onPress={() => value.set(Math.round(Math.random() * 100) / 100)}>
        {tx('换一个值', 'New value', '値を変更', '換一個值')}
      </Button>
    </View>
  )
}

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

export function BarTargetUsage() {
  const teams = [
    { key: 'a', label: tx('一组', 'Team 1', '1組', '一組'), score: 94 },
    { key: 'b', label: tx('二组', 'Team 2', '2組', '二組'), score: 88 },
    { key: 'c', label: tx('三组', 'Team 3', '3組', '三組'), score: 81 },
    { key: 'd', label: tx('四组', 'Team 4', '4組', '四組'), score: 72 },
  ]
  return (
    <View class="w-110 max-w-full">
      <BarList testID="bar-target" items={teams.map((t) => ({ key: t.key, label: t.label, ratio: t.score / 100, value: `${t.score}%` }))} target={{ label: tx('目标', 'Target', '目標', '目標'), ratio: 0.85, value: '85%' }} />
    </View>
  )
}

export function ChartFrameUsage() {
  const state = signal<ChartState>('loading')
  return (
    <View class="w-110 max-w-full gap-3">
      <Segmented<ChartState>
        testID="frame-state"
        value={state()}
        onChange={(value) => state.set(value)}
        options={[
          { value: 'loading', label: tx('加载', 'Loading', '読み込み', '載入') },
          { value: 'empty', label: tx('没数据', 'No data', 'データなし', '沒數據') },
          { value: 'error', label: tx('出错', 'Error', 'エラー', '出錯') },
          { value: 'pending', label: tx('未就绪', 'Not ready', '準備中', '未就緒') },
          { value: 'ready', label: tx('图', 'Chart', 'グラフ', '圖') },
        ]}
      />
      <ChartFrame testID="frame-usage" class="h-44" state={state()} onRetry={() => state.set('ready')} description={state() === 'pending' ? tx('每天 09:00 更新前一天的数据', 'The previous day is ready at 09:00', '前日分は 09:00 に更新されます', '每天 09:00 更新前一天的數據') : undefined}>
        <LineChart labels={HOUR_LABELS} series={[{ key: 'today', label: tx('今日', 'Today', '今日', '今日'), values: CHATS }]} area accessibilityLabel={tx('今日会话量', 'Chats today', '今日の会話数', '今日會話量')} describe={(i) => `${HOUR_LABELS[i]} ${CHATS[i]}`} />
      </ChartFrame>
    </View>
  )
}
