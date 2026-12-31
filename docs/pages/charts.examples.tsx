import { Plot, Sankey } from 'nsh/base/plot'
import { Button, BarList, ChartLegend, ColumnChart, ComboChart, DonutChart, LineChart, ProgressRing, Sparkline, TEXT_SIZE, TOUCH, chartClass, chartPalette, createSeriesColors } from 'nacre-ui'
import type { ChartSeries, ChartTone, ColumnDatum } from 'nacre-ui'
import type { JSX } from 'nsh'
import { Text, View, signal } from 'nsh'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

const HOURS = Array.from({ length: 9 }, (_, i) => `${String(9 + i).padStart(2, '0')}:00`)
const CHATS = [32, 48, 66, 81, 74, 58, 63, 88, 96]
const SCORE = [88, 91, 90, 86, 79, 84, 88, 93, 91]

/** 手机上读数排在图下面，两行读数要多留一截 */
const WIDE_HEIGHT = TOUCH ? 'h-80' : 'h-60'

function Kind(props: { name: string; use: string; wide?: boolean; children: JSX.Element }) {
  return (
    <View class={`${props.wide ? 'w-full' : 'flex-1 min-w-66'} gap-3 p-4 rounded-xl border border-border`}>
      <View class="gap-1">
        <Text class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{props.name}</Text>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{props.use}</Text>
      </View>
      <View class={`${props.wide ? WIDE_HEIGHT : 'h-32'} justify-center`}>{props.children}</View>
    </View>
  )
}

export function ChartsKinds() {
  const chats = tx('会话量', 'Chat volume', '会話数', '會話量')
  const score = tx('满意度', 'Satisfaction', '満足度', '滿意度')
  return (
    <View testID="charts-kinds" class="w-full flex-row flex-wrap gap-4">
      <Kind name="ColumnChart" use={tx('一个量，每格比大小', 'One amount, compared slot by slot', '1つの量を区切りごとに比べる', '一個量，每格比大小')}>
        <ColumnChart class="h-32" data={HOURS.map((label, i) => ({ key: label, label, value: CHATS[i], current: i === 7 }))} accessibilityLabel={chats} describe={(d) => `${d.label} ${d.value}`} />
      </Kind>
      <Kind name="LineChart" use={tx('一个量，看走势', 'One amount, its trend', '1つの量の推移を見る', '一個量，看走勢')}>
        <LineChart class="h-32" area labels={HOURS} series={[{ key: 'chats', label: chats, values: CHATS }]} accessibilityLabel={chats} describe={(i) => `${HOURS[i]} ${CHATS[i]}`} />
      </Kind>
      <Kind wide name="ComboChart" use={tx('两种单位，逐格对照', 'Two units, compared slot by slot', '2つの単位を並べて比べる', '兩種單位，逐格對照')}>
        <ComboChart
          class={WIDE_HEIGHT}
          labels={HOURS}
          series={[
            { key: 'chats', label: chats, mark: 'bar', values: CHATS },
            { key: 'score', label: score, mark: 'line', axis: 'right', values: SCORE },
          ]}
          left={{ unit: tx('个', 'chats', '件', '個') }}
          right={{ unit: '%', max: 100 }}
          accessibilityLabel={[chats, score].join(' ')}
        />
      </Kind>
      <Kind name="DonutChart" use={tx('几类各占多少', 'Shares across a few categories', '分類ごとの割合', '幾類各佔多少')}>
        <View class="items-center">
          <DonutChart size={112} segments={[{ key: 'app', label: 'App', value: 62 }, { key: 'web', label: tx('网页', 'Web', 'ウェブ', '網頁'), value: 23 }, { key: 'phone', label: tx('电话', 'Phone', '電話', '電話'), value: 15 }]} accessibilityLabel={tx('渠道分布', 'By channel', 'チャネル別', '渠道分佈')} />
        </View>
      </Kind>
      <Kind name="BarList" use={tx('排名，或者名称很长', 'A ranking, or long names', '順位、または長い名前', '排名，或者名稱很長')}>
        <BarList
          items={[
            { key: 'a', label: tx('一组', 'Team 1', '1組', '一組'), ratio: 0.94, value: '94%', tone: 'brand' },
            { key: 'b', label: tx('二组', 'Team 2', '2組', '二組'), ratio: 0.88, value: '88%' },
            { key: 'c', label: tx('三组', 'Team 3', '3組', '三組'), ratio: 0.81, value: '81%' },
          ]}
        />
      </Kind>
      <Kind name="Sparkline" use={tx('数字旁边的一小段走势', 'A small trend beside a number', '数字のそばの小さな推移', '數字旁邊的一小段走勢')}>
        <View class="flex-row items-center justify-center gap-4">
          <Text class="text-metric font-semibold text-foreground tabular-nums">96</Text>
          <Sparkline values={CHATS} accessibilityLabel={`${chats} 96`} />
        </View>
      </Kind>
      <Kind name="ProgressRing" use={tx('一个比例', 'One ratio', '1つの割合', '一個比例')}>
        <View class="items-center">
          <ProgressRing value={0.82} size={88} thickness={8} accessibilityLabel={[tx('解决率', 'Resolved', '解決率', '解決率'), '82%'].join(' ')}>
            <Text class={`${TEXT_SIZE.body} font-semibold text-foreground tabular-nums`}>82%</Text>
          </ProgressRing>
        </View>
      </Kind>
    </View>
  )
}

export function ChartsSharedColors() {
  const channels = () => [
    { key: 'app', label: 'App', share: 0.46 },
    { key: 'web', label: tx('网页', 'Web', 'ウェブ', '網頁'), share: 0.27 },
    { key: 'phone', label: tx('电话', 'Phone', '電話', '電話'), share: 0.17 },
    { key: 'mail', label: tx('邮件', 'Email', 'メール', '郵件'), share: 0.1 },
  ]
  const web = signal(true)
  const shown = () => channels().filter((c) => web() || c.key !== 'web')
  const color = createSeriesColors(channels)
  const count = (share: number) => CHATS.reduce((sum, v) => sum + Math.round(v * share), 0)
  return (
    <View class="w-full gap-4">
      <View class="flex-row flex-wrap items-center gap-8">
        <View class="flex-1 min-w-80">
          <ComboChart
            testID="charts-shared-bars"
            class="h-56"
            stacked
            legend={false}
            labels={HOURS}
            series={shown().map((c) => ({ key: c.key, label: c.label, mark: 'bar' as const, color: color(c.key), values: CHATS.map((v) => Math.round(v * c.share)) }))}
            accessibilityLabel={tx('各渠道会话', 'Chats by channel', 'チャネル別の会話', '各渠道會話')}
          />
        </View>
        <DonutChart testID="charts-shared-ring" segments={shown().map((c) => ({ key: c.key, label: c.label, value: count(c.share), color: color(c.key) }))} accessibilityLabel={tx('渠道占比', 'Share by channel', 'チャネルの割合', '渠道佔比')} />
        <View class="w-40">
          <ChartLegend items={shown().map((c) => ({ key: c.key, label: c.label, color: color(c.key), value: String(count(c.share)) }))} />
        </View>
      </View>
      <View class="flex-row">
        <Button testID="charts-shared-toggle" size="xs" onPress={() => web.set(!web())}>
          {web() ? tx('去掉网页', 'Remove Web', 'ウェブを外す', '去掉網頁') : tx('加回网页', 'Add Web back', 'ウェブを戻す', '加回網頁')}
        </Button>
      </View>
    </View>
  )
}

export function ChartsPalette() {
  return (
    <View testID="charts-palette" class="w-90 max-w-full flex-row flex-wrap gap-2">
      <Each of={chartPalette()}>
        {(color, i) => (
          <View class="w-9 items-center gap-1">
            <View class="w-9 h-6 rounded-sm" style={{ backgroundColor: color() }} />
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{i() + 1}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}

/** 库里没有的图直接用 NSH 的绘图部件画，颜色从 chartClass 取 */
export function ChartClassUsage() {
  const nodes: { label: string; tone?: ChartTone; series?: ChartSeries }[] = [
    { label: tx('进来的会话', 'All chats', 'すべての会話', '進來的會話'), tone: 'brand' },
    { label: tx('AI 解决', 'Solved by AI', 'AI が解決', 'AI 解決'), tone: 'success' },
    { label: tx('转人工', 'Handed to an agent', '有人対応', '轉人工'), series: 2 },
    { label: tx('客户离开', 'Customer left', '離脱', '客戶離開'), tone: 'neutral' },
    { label: tx('已解决', 'Resolved', '解決済み', '已解決'), tone: 'success' },
    { label: tx('超时未回', 'Timed out', '時間切れ', '逾時未回'), tone: 'warning' },
  ]
  const links = [
    { source: 0, target: 1, value: 620 },
    { source: 0, target: 2, value: 290 },
    { source: 0, target: 3, value: 90 },
    { source: 2, target: 4, value: 240 },
    { source: 2, target: 5, value: 50 },
  ]
  return (
    // 首列、末列的标签画在图外两侧，中间一列的画在节点上面，都留出位置
    <View class="w-110 max-w-full pl-24 pr-20 pt-5">
      <Plot testID="chart-class" data={nodes} class="w-full" style={{ height: 200 }} accessibilityLabel={tx('会话去向', 'Where chats go', '会話の行き先', '會話去向')}>
        <Sankey<(typeof nodes)[number]>
          links={links}
          nodeAlign="left"
          nodeWidth={12}
          nodePadding={24}
          nodeClass={(node) => chartClass(node)}
          linkClass={(link) => chartClass(nodes[link.target], 'link')}
          nodeLabel={(node) => node.label}
          nodeLabelClass={`px-2 ${TEXT_SIZE.caption} text-muted-foreground`}
        />
      </Plot>
    </View>
  )
}

const notYet = () => tx('还没有数据', 'no data yet', 'まだデータなし', '還沒有數據')

/** 三种数据量各摆一次。没有数据时照样把各格、各类给全，底轨和网格留着，页面不塌 */
export function ChartStates() {
  const chats = tx('会话量', 'Chats', '会話数', '會話量')
  const none = tx('还没有会话', 'No chats yet', 'まだ会話がありません', '還沒有會話')
  const note = (text: string) => <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{text}</Text>
  const columns = (data: ColumnDatum[], text: string) => () => (
    <View class="w-full gap-2 py-2">
      {note(text)}
      <ColumnChart class="h-20" data={data} emphasis="all" accessibilityLabel={chats} describe={(d) => `${d.label} ${d.value}`} />
    </View>
  )
  const lines = (labels: string[], values: (number | null)[], text: string) => () => (
    <View class="w-full gap-2 py-2">
      {note(text)}
      <LineChart class="h-24" labels={labels} series={[{ key: 'v', label: chats, values }]} accessibilityLabel={chats} describe={(i) => `${labels[i]} ${values[i] ?? notYet()}`} />
    </View>
  )
  const bars = (counts: number[]) => () => {
    const sum = counts.reduce((a, b) => a + b, 0)
    return (
      <View class="w-full py-2">
        <BarList
          labelWidth={64}
          items={counts.map((count, i) => ({ key: String(i), label: CATEGORIES()[i], ratio: sum > 0 ? count / sum : 0, value: `${sum > 0 ? Math.round((count / sum) * 100) : 0}%`, tone: i === 0 ? 'brand' : 'neutral' }))}
        />
      </View>
    )
  }
  const donut = (counts: number[]) => () => {
    const sum = counts.reduce((a, b) => a + b, 0)
    const parts = counts.map((value, i) => ({ key: String(i), label: CATEGORIES()[i], value, ...(i < 5 ? { series: (i + 1) as ChartSeries } : { tone: 'neutral' as const }) }))
    return (
      <View class="w-full flex-row items-center gap-4 py-2">
        <DonutChart size={64} thickness={8} segments={parts} accessibilityLabel={tx('问题分类', 'By topic', '問い合わせ分類', '問題分類')}>
          <Text class={`${TEXT_SIZE.small} font-semibold text-foreground tabular-nums`}>{sum}</Text>
        </DonutChart>
        <ChartLegend class="flex-1" items={parts.map(({ value, ...part }) => ({ ...part, value: String(value) }))} />
      </View>
    )
  }
  const spark = (values: (number | null)[], text: string) => () => (
    <View class="flex-row items-center gap-4">
      <Sparkline values={values} accessibilityLabel={`${chats} ${text}`} />
      <Text class={`${TEXT_SIZE.body} font-semibold text-foreground tabular-nums`}>{text}</Text>
    </View>
  )
  const ring = (value: number, text: string) => () => (
    <View class="flex-row items-center gap-3">
      <ProgressRing value={value} accessibilityLabel={`${tx('解决率', 'Resolved', '解決率', '解決率')} ${text}`} />
      <Text class={`${TEXT_SIZE.body} text-foreground tabular-nums`}>{text}</Text>
    </View>
  )
  const days = Array.from({ length: 30 }, (_, i) => `11-${String(i + 1).padStart(2, '0')}`)
  const wave = days.map((_, i) => Math.round(24 + 16 * Math.sin(i / 3) + (i % 4) * 3))
  return (
    <StateGrid
      testID="chart-states"
      labelWidth={64}
      cellWidth={200}
      columns={[tx('没有数据', 'No data', 'データなし', '沒有數據'), tx('只有一条', 'Just one', '1 件だけ', '只有一條'), tx('很多条', 'Many', '多数', '很多條')]}
      rows={[
        { label: tx('柱图', 'Columns', '縦棒', '柱圖'), cells: [columns(HOURS.map((label) => ({ key: label, label, value: 0 })), none), columns([{ key: '9', label: '09:00', value: 6 }], `09:00 6`), columns(days.map((label, i) => ({ key: label, label, value: wave[i] })), tx('近 30 天', 'Last 30 days', '過去 30 日', '近 30 天'))] },
        { label: tx('折线图', 'Line', '折れ線', '折線圖'), cells: [lines(HOURS, HOURS.map(() => null), none), lines(['09:00'], [6], `09:00 6`), lines(days, wave, tx('近 30 天', 'Last 30 days', '過去 30 日', '近 30 天'))] },
        { label: tx('横条', 'Bars', '横棒', '橫條'), cells: [bars([0, 0, 0]), bars([8]), bars([18, 14, 11, 8, 5, 3])] },
        { label: tx('环形图', 'Donut', 'ドーナツ', '環形圖'), cells: [donut([0, 0, 0]), donut([8]), donut([18, 14, 11, 8, 5, 3])] },
        { label: tx('迷你线', 'Sparkline', 'ミニ折れ線', '迷你線'), cells: [spark([], '--'), spark([6], '6'), spark(wave, String(wave[29]))] },
        { label: tx('进度环', 'Ring', 'リング', '進度環'), cells: [ring(0, '--'), ring(0.45, '45%'), ring(1, '100%')] },
      ]}
    />
  )
}

const CATEGORIES = () => [
  tx('开户', 'Account opening', '口座開設', '開戶'),
  tx('入金出金', 'Deposits and withdrawals', '入出金', '入金出金'),
  tx('交易', 'Trading', '取引', '交易'),
  tx('行情', 'Quotes', '相場', '行情'),
  tx('认证', 'Verification', '本人確認', '認證'),
  tx('其他', 'Other', 'その他', '其他'),
]
