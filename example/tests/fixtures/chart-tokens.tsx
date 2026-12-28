import { Text, View, mount, setTheme, signal } from 'nsh'
import type { Theme } from 'nsh'
import { BarList, Button, ChartLegend, ColumnChart, DonutChart, LineChart, Progress, ProgressRing,
  RatioBar, SegmentBar, Sparkline, StatCard, StatStrip, TOUCH, touchStructureTokens } from 'nacre-ui'
import theme from 'nacre-ui/theme.json'

const data = [0, 42, 67, 100].map((value, i) => ({ key: String(i), label: String(i + 1), value, current: i === 2 }))
const rows = data.map(d => ({ ...d, ratio: d.value / 100, value: String(d.value), testID: 'row-' + d.key }))

function apply(large: boolean, gap = large ? 12 : 2) {
  setTheme({ cssVars: { ...theme.cssVars, theme: {
    ...theme.cssVars.theme, ...(TOUCH ? touchStructureTokens() : {}),
    'control-h-sm': large ? '44px' : '36px',
    'control-gap-sm': `${gap}px`,
    'r-control-sm': large ? '0px' : '12px',
  } } } as Theme)
}

mount(() => {
  const active = signal<number | null>(null)
  return (
    <View class="flex-1 gap-3 p-4 bg-background">
      <View class="flex-row items-center gap-3">
        <Button testID="large" onPress={() => apply(true)}>放大</Button>
        <Button testID="small" onPress={() => apply(false)}>缩小</Button>
        <Button testID="spacing" onPress={() => apply(false, 12)}>加宽间距</Button>
        <Text class="text-foreground">{active() === null ? '会话量' : '读数 ' + data[active()!].value}</Text>
      </View>
      <ColumnChart testID="chart" class="h-28" data={data} describe={d => d.label + ' ' + d.value}
        accessibilityLabel="分时" onActiveChange={active.set} />
      <LineChart testID="trend" class="h-28" labels={data.map(d => d.label)} onActiveChange={active.set}
        series={[{ key: 'traffic', label: '趋势', values: data.map(d => d.value) }]} current={0}
        describe={i => String(data[i].value)} accessibilityLabel="趋势" />
      <BarList testID="bars" items={rows} />
      <View class="flex-row gap-3 items-center">
        <DonutChart testID="donut" segments={data} accessibilityLabel="分布" />
        <ProgressRing testID="fixed" value={0.4} size={36} thickness={4} accessibilityLabel="40%" />
        <ProgressRing testID="ring" value={0.8} accessibilityLabel="80%" />
        <Sparkline testID="mini" values={[35, 42, 22, 52]} accessibilityLabel="走势" />
      </View>
      <ChartLegend testID="legend" items={[
        { key: 'online', testID: 'legend-0', label: '在线', value: '12h 50m' },
        { key: 'break', testID: 'legend-1', label: '小休', value: '5m' },
      ]} />
      <RatioBar testID="ratio" ratio={0.67} accessibilityLabel="满意度" />
      <SegmentBar testID="segments" segments={data.map(d => ({ ...d, testID: 'part-' + d.key, tone: 'brand' }))} accessibilityLabel="占比" />
      <StatStrip variant="inline" items={[{ testID: 'total', label: '总计', value: '209' }, { testID: 'peak', label: '最高', value: '100' }]} />
      <Progress testID="progress" value={42} accessibilityLabel="进度" />
      <View class="w-60">
        <StatCard variant="tray" title="会话量" value="128"
          delta={{ label: '较昨日 +28.0%', change: '+28.0%', caption: '较昨日', trend: 'up' }}
          viz={<Sparkline testID="overview-line" values={[3, 8, 5, 12]} accessibilityLabel="趋势概览" />} />
      </View>
    </View>
  )
})
