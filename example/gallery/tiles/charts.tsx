import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { BarList, Card, ChartFrame, ChartLegend, ColumnChart, ComboChart, DonutChart, LineChart, ProgressRing, SeparatedText, Sparkline, TEXT_SIZE, Tag } from 'nacre-ui'
import { tx } from '../../../docs/i18n'
import { channelNames, days, hours } from './cast'
import type { TileScene } from './scene'

/** 今天换成昨天：柱和线一起变形，超过一分钟没人回的时段画红圈 */
export const comboChart: TileScene = {
  steps: [2600, 2600], poster: 0,
  render: (step) => (
    <Card variant="tile" class="w-78 h-53 px-3 pt-3 pb-2 gap-1.5">
      <View class="flex-row items-center px-1">
        <Text class={`flex-1 ${TEXT_SIZE.body} font-semibold text-foreground`}>{tx('会话量与首次响应', 'Chats and first reply', 'チャット数と初回応答', '會話量與首次回應')}</Text>
        <Tag variant="soft" label={step() ? tx('昨天', 'Yesterday', '昨日', '昨天') : tx('今天', 'Today', '今日', '今天')} />
      </View>
      <ComboChart class="flex-1" labels={hours} valueLabels="none" legend={false}
        series={[
          { key: 'chats', label: tx('会话量', 'Chats', 'チャット数', '會話量'), mark: 'bar', values: days[step()]!.chats },
          { key: 'wait', label: tx('首次响应', 'First reply', '初回応答', '首次回應'), mark: 'line', axis: 'right', values: days[step()]!.wait },
        ]}
        right={{ unit: tx('秒', 's', '秒', '秒') }}
        references={[{ key: 'limit', label: tx('上限', 'Limit', '上限', '上限'), value: 60, axis: 'right', goal: 'below' }]}
        accessibilityLabel={tx('每小时会话量与首次响应', 'Chats and first reply by hour', '時間別のチャット数と初回応答', '每小時會話量與首次回應')} />
    </Card>
  ),
}

/** 各渠道占比：逐段抬起，清单上同一行跟着亮，圆心换成这一段的占比 */
export const donutChart: TileScene = {
  steps: [1700, 1300, 1300, 1300, 1300], poster: 1,
  render: (step) => {
    const keys = ['web', 'app', 'phone', 'mail']
    const names = channelNames()
    const values = days[0]!.channels
    const total = values.reduce((sum, value) => sum + value, 0)
    const share = (value: number) => `${Math.round(value / total * 100)}%`
    const series = [1, 2, 3, 4] as const
    const active = () => step() ? keys[step() - 1]! : null
    return (
      <Card variant="tile" class="w-78 flex-row items-center gap-4">
        <DonutChart size={124} active={active()} onActiveChange={() => {}} accessibilityLabel={tx('渠道分布', 'By channel', 'チャネル別', '渠道分佈')}
          segments={keys.map((key, i) => ({ key, label: names[i]!, value: values[i]!, series: series[i]! }))}>
          <View class="items-center">
            <Text class="text-heading font-semibold text-foreground tabular-nums">{step() ? share(values[step() - 1]!) : String(total)}</Text>
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{step() ? names[step() - 1]! : tx('会话', 'chats', '会話', '會話')}</Text>
          </View>
        </DonutChart>
        <ChartLegend class="flex-1 min-w-0" active={active()} onActiveChange={() => {}}
          items={keys.map((key, i) => ({ key, label: names[i]!, series: series[i]!, value: share(values[i]!) }))} />
      </Card>
    )
  },
}

const chatsLabel = () => tx('会话量', 'Chats', 'チャット数', '會話量')
const title = (text: string) => <Text class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{text}</Text>

/** 比大小、看走势、看占比、看进度，四种问题各用一种图；今天换昨天，四张一起变 */
export const charts: TileScene = {
  steps: [2200, 2200], poster: 0,
  render: (step) => {
    const day = () => days[step()]!
    const cell = (name: string, chart: JSX.Element) => (
      <View class="w-37 h-24 px-3 pt-2 pb-2.5 gap-1.5 rounded-xl border border-border bg-card">
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{name}</Text>
        <View class="flex-1 justify-center">{chart}</View>
      </View>
    )
    return (
      <View class="w-76 flex-row flex-wrap gap-2">
        {cell(tx('比大小', 'Compare', '比べる', '比大小'), <ColumnChart class="h-13" emphasis="all" data={day().chats.map((value, i) => ({ key: hours[i]!, label: '', value }))} describe={(d) => String(d.value)} accessibilityLabel={chatsLabel()} />)}
        {cell(tx('看走势', 'Trend', '推移', '看走勢'), <Sparkline class="w-full h-13" values={day().wait} series={2} accessibilityLabel={chatsLabel()} />)}
        {cell(tx('看占比', 'Share', '割合', '看佔比'), <View class="items-center"><DonutChart size={56} thickness={9} accessibilityLabel={chatsLabel()} segments={channelNames().map((label, i) => ({ key: label, label, value: day().channels[i]!, series: ([1, 2, 3, 4] as const)[i]! }))} /></View>)}
        {cell(tx('看进度', 'Progress', '進み具合', '看進度'), <View class="items-center"><ProgressRing size={56} thickness={7} value={step() ? .96 : .58} accessibilityLabel={chatsLabel()}><Text class={`${TEXT_SIZE.small} font-semibold text-foreground tabular-nums`}>{step() ? '96%' : '58%'}</Text></ProgressRing></View>)}
      </View>
    )
  },
}

/** 当前这一小时用实色，还没到的只有底轨；时间往前走一格，柱子长出来 */
export const columnChart: TileScene = {
  steps: [1500, 1500, 1900], poster: 1,
  render: (step) => {
    const now = () => 7 + step()
    const values = days[0]!.chats
    return (
      <Card variant="tile" class="w-78 h-50 gap-2.5">
        <View class="flex-row items-baseline">
          <View class="flex-1">{title(chatsLabel())}</View>
          <SeparatedText class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={[`${hours[now()]}:00`, String(values[now()])]} />
        </View>
        <ColumnChart class="flex-1" max={100} data={hours.map((label, i) => ({ key: label, label, value: i <= now() ? values[i]! : 0, current: i === now() }))} describe={(d) => String(d.value)} accessibilityLabel={chatsLabel()} />
      </Card>
    )
  },
}

/** 面积线沿着时间走，读数跟着当前这一点 */
export const lineChart: TileScene = {
  steps: [1300, 1100, 1100, 1700], poster: 2,
  render: (step) => {
    const at = () => [3, 5, 8, 10][step()]!
    const values = days[0]!.chats
    return (
      <Card variant="tile" class="w-78 h-50 gap-2.5">
        <View class="flex-row items-baseline">
          <View class="flex-1">{title(chatsLabel())}</View>
          <SeparatedText class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={[`${hours[at()]}:00`, String(values[at()])]} />
        </View>
        <LineChart class="flex-1" area labels={hours} current={at()} series={[{ key: 'chats', label: chatsLabel(), values }]} describe={(i) => String(values[i])} accessibilityLabel={chatsLabel()} />
      </Card>
    )
  },
}

/** 各组满意度对着目标线，掉到线下的那一行变色 */
export const barList: TileScene = {
  steps: [2000, 2000], poster: 1,
  render: (step) => {
    const teams: [string, number[]][] = [[tx('出金组', 'Payouts', '出金', '出金組'), [94, 95]], [tx('开户组', 'Opening', '口座開設', '開戶組'), [88, 87]], [tx('夜班组', 'Nights', '夜間', '夜班組'), [86, 81]]]
    return (
      <Card variant="tile" class="w-78 gap-3">
        <View class="flex-row items-center">
          <View class="flex-1">{title(tx('各组满意度', 'Rating by team', 'チーム別の満足度', '各組滿意度'))}</View>
          <Tag variant="soft" label={step() ? tx('本周', 'This week', '今週', '本週') : tx('上周', 'Last week', '先週', '上週')} />
        </View>
        <BarList labelWidth={64} items={teams.map(([label, scores]) => ({ key: label, label, ratio: scores[step()]! / 100, value: `${scores[step()]}%` }))} target={{ label: tx('目标', 'goal', '目標', '目標'), ratio: .85, value: '85%' }} />
      </Card>
    )
  },
}

/** 数字旁边放一条线，看得出是在涨还是在跌；来了新的一天，线往前走一格 */
export const sparkline: TileScene = {
  steps: [1700, 1700, 1700], poster: 0,
  render: (step) => {
    const rows: { label: string; unit: string; values: number[]; tone?: 'warning' | 'neutral' }[] = [
      { label: chatsLabel(), unit: '', values: [612, 655, 640, 698, 742, 731, 776, 802, 790] },
      { label: tx('平均等待', 'Average wait', '平均待ち時間', '平均等待'), unit: tx(' 秒', ' s', ' 秒', ' 秒'), values: [30, 32, 35, 33, 38, 41, 42, 39, 45], tone: 'warning' },
      { label: tx('满意度', 'Rating', '満足度', '滿意度'), unit: '%', values: [94, 95, 95, 96, 95, 96, 96, 97, 96], tone: 'neutral' },
    ]
    return (
      <Card variant="tile" class="w-76 gap-4">
        {rows.map((row) => {
          const values = () => row.values.slice(step(), step() + 7)
          return (
            <View class="flex-row items-center gap-3">
              <Text class={`flex-1 ${TEXT_SIZE.body} text-muted-foreground`}>{row.label}</Text>
              <Sparkline class="w-24 h-8" values={values()} tone={row.tone} accessibilityLabel={row.label} />
              <Text class={`w-14 text-right ${TEXT_SIZE.body} font-semibold text-foreground tabular-nums`}>{`${values()[6]}${row.unit}`}</Text>
            </View>
          )
        })}
      </Card>
    )
  },
}

/** 今天的目标完成了多少，过了目标换成绿色 */
export const progressRing: TileScene = {
  steps: [1500, 1500, 2000], poster: 2,
  render: (step) => {
    const done = () => [58, 82, 100][step()]!
    return (
      <Card variant="tile" class="w-76 flex-row items-center gap-5">
        <ProgressRing size={104} thickness={10} tone={done() === 100 ? 'success' : undefined} value={done() / 100} accessibilityLabel={`${done()}%`}>
          <Text class="text-heading font-semibold text-foreground tabular-nums">{`${done()}%`}</Text>
        </ProgressRing>
        <View class="flex-1 gap-1">
          {title(tx('今日回访', 'Call-backs today', '本日の折り返し', '今日回訪'))}
          <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{tx(`已完成 ${Math.round(done() / 2)} / 50`, `${Math.round(done() / 2)} of 50 done`, `${Math.round(done() / 2)} / 50 件完了`, `已完成 ${Math.round(done() / 2)} / 50`)}</Text>
        </View>
      </Card>
    )
  },
}

/** 加载中、出错、出图，三种情况占的地方一样大 */
export const chartFrame: TileScene = {
  steps: [1700, 2000, 2200], poster: 2,
  render: (step) => (
    <Card variant="tile" class="w-78 h-53 gap-2.5">
      {title(chatsLabel())}
      <ChartFrame class="flex-1" state={(['loading', 'error', 'ready'] as const)[step()]!} onRetry={() => {}}>
        <LineChart area labels={hours} series={[{ key: 'chats', label: chatsLabel(), values: days[0]!.chats }]} describe={(i) => String(days[0]!.chats[i])} accessibilityLabel={chatsLabel()} />
      </ChartFrame>
    </Card>
  ),
}
