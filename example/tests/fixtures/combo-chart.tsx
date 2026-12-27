import { Scroll, Text, View, computed, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, ComboChart } from 'nacre-ui'
import type { ComboReference, ComboSeries } from 'nacre-ui'

/** 组合图的各种配置：双轴、并排、堆叠、折线、面积、系列很多、窄卡。「换一组数据」看变形 */
const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`)
const span = (labels: readonly string[]) => (i: number) => `${labels[i]}–${String(Number(labels[i].slice(0, 2)) + 1).padStart(2, '0')}:00`

function rows(seed: number, count: number) {
  let s = seed
  const next = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  return Array.from({ length: count }, (_, i) => {
    const base = Math.round(40 + 80 * Math.sin((i / count) * Math.PI) + next() * 30)
    const phone = Math.round(base * 0.3)
    const web = Math.round(base * 0.5)
    return {
      total: Math.round(base * 1.6),
      answered: Math.round(base * (0.8 + next() * 0.15)),
      score: i === 9 || i === 10 || i === 15 ? null : Math.round(70 + next() * 28),
      web,
      phone,
      mail: base - phone - web,
      wait: i === 4 ? null : Math.round(20 + next() * 60),
    }
  })
}

const turn = signal(0)
const day = computed(() => rows(7 + turn(), 24))
const short = computed(() => rows(3 + turn(), 8))
type Row = ReturnType<typeof rows>[number]
const pick = (data: Row[], key: keyof Row) => data.map((d) => d[key])
/** 比上一格 */
const before = (values: (number | null)[]) => [null, ...values.slice(0, -1)]
const channels = (data: Row[], mark: ComboSeries['mark']): ComboSeries[] =>
  (['web', 'phone', 'mail'] as const).map((key, i) => ({ key, label: ['网页', '电话', '邮件'][i], mark, values: pick(data, key), compare: before(pick(data, key)) }))
const many = (count: number, mark: ComboSeries['mark']): ComboSeries[] =>
  Array.from({ length: count }, (_, k) => ({ key: `s${k}`, label: `分类 ${k + 1}`, mark, values: rows(k * 13 + 1 + turn(), 8).map((d) => d.phone) }))

const TARGET: ComboReference = { key: 'target', label: '目标', value: 85, axis: 'right', goal: 'above' }
const PLAN: ComboReference = { key: 'plan', label: '预期', value: 30, goal: 'below', tone: 'success' }
const SLA: ComboReference = { key: 'sla', label: '准入', value: 60, goal: 'below', tone: 'destructive', zone: true }

function Card(props: { title: string; width: number; height?: number; children: JSX.Element }) {
  return (
    <View class="rounded-lg border border-border bg-card px-4 py-3 gap-3" style={{ width: props.width, height: props.height ?? 310 }}>
      <Text class="text-body-lg font-medium text-card-foreground">{props.title}</Text>
      {props.children}
    </View>
  )
}

export function Dual(props: { testID: string }) {
  return (
    <ComboChart
      testID={props.testID}
      labels={HOURS}
      slotLabel={span(HOURS)}
      compareLabel="上一小时"
      series={[
        { key: 'answered', label: '接通量', mark: 'bar', values: pick(day(), 'answered'), compare: before(pick(day(), 'answered')) },
        { key: 'score', label: '满意度', mark: 'line', axis: 'right', rise: 'good', values: pick(day(), 'score'), compare: before(pick(day(), 'score')) },
      ]}
      left={{ unit: '个' }}
      right={{ unit: '%', max: 100 }}
      references={[TARGET]}
      accessibilityLabel="每小时接通量与满意度"
    />
  )
}

mount(() => (
  <View class="flex-1 bg-background">
    <View class="flex-row px-4 pt-3">
      <Button testID="shuffle" size="sm" variant="outline" onPress={() => turn.set(turn() + 1)}>换一组数据</Button>
    </View>
    <Scroll class="flex-1" testID="page">
      <View class="flex-row flex-wrap gap-4 p-4 items-start">
        <Card title="接通量与满意度" width={560}><Dual testID="dual" /></Card>
        <Card title="各渠道会话" width={560}>
          <ComboChart testID="grouped" labels={HOURS.slice(0, 8)} slotLabel={span(HOURS)} compareLabel="上一小时" series={channels(short(), 'bar')} left={{ unit: '个' }} references={[{ key: 'plan', label: '预期', value: 40, goal: 'above', series: 'web' }]} accessibilityLabel="各渠道会话" />
        </Card>
        <Card title="会话来源构成" width={560}>
          <ComboChart testID="stacked" stacked labels={HOURS} slotLabel={span(HOURS)} compareLabel="上一小时" series={channels(day(), 'bar')} left={{ unit: '个' }} references={[{ key: 'floor', label: '下限', value: 60, goal: 'above' }]} accessibilityLabel="会话来源构成" />
        </Card>
        <Card title="首次响应时长" width={560}>
          <ComboChart testID="line" labels={HOURS} slotLabel={span(HOURS)} compareLabel="上一小时" series={[{ key: 'wait', label: '首次响应', mark: 'line', rise: 'bad', values: pick(day(), 'wait'), compare: before(pick(day(), 'wait')) }]} left={{ unit: '秒', max: 100 }} references={[PLAN, SLA]} accessibilityLabel="首次响应时长" />
        </Card>
        <Card title="访客趋势" width={560}>
          <ComboChart testID="area" labels={HOURS} slotLabel={span(HOURS)} series={[{ key: 'total', label: '访客', mark: 'area', values: pick(day(), 'total') }]} left={{ unit: '人' }} accessibilityLabel="访客趋势" />
        </Card>
        <Card title="三条线" width={560}>
          <ComboChart testID="lines" labels={HOURS} slotLabel={span(HOURS)} compareLabel="上一小时" series={channels(day(), 'line')} left={{ unit: '个' }} accessibilityLabel="三条线" />
        </Card>
        <Card title="单个指标，没达标的柱换颜色" width={560}>
          <ComboChart testID="single" labels={HOURS.slice(0, 8)} slotLabel={span(HOURS)} valueLabels="all" series={[{ key: 'web', label: '网页', mark: 'bar', values: pick(short(), 'web') }]} left={{ unit: '个' }} references={[{ key: 'plan', label: '目标', value: 40, goal: 'above' }]} accessibilityLabel="单个指标" />
        </Card>
        <Card title="12 个系列" width={560} height={360}>
          <ComboChart testID="many" labels={HOURS.slice(0, 8)} slotLabel={span(HOURS)} series={many(12, 'line')} valueLabels="none" left={{ unit: '个' }} accessibilityLabel="12 个系列" />
        </Card>
        <Card title="24 个系列" width={560} height={400}>
          <ComboChart testID="most" stacked labels={HOURS.slice(0, 8)} slotLabel={span(HOURS)} series={many(24, 'bar')} valueLabels="none" left={{ unit: '个' }} accessibilityLabel="24 个系列" />
        </Card>
        <Card title="窄卡：双轴" width={300} height={400}><Dual testID="narrow-dual" /></Card>
        <Card title="窄卡：堆叠" width={300} height={400}>
          <ComboChart testID="narrow-stacked" stacked labels={HOURS} slotLabel={span(HOURS)} compareLabel="上一小时" series={channels(day(), 'bar')} left={{ unit: '个' }} accessibilityLabel="会话来源构成" />
        </Card>
        <Card title="空数据" width={300}>
          <ComboChart testID="empty" labels={HOURS} series={[{ key: 'none', label: '满意度', mark: 'line', values: HOURS.map(() => null) }]} accessibilityLabel="空数据" />
        </Card>
      </View>
    </Scroll>
  </View>
))
