import { Text, View, mount, signal } from 'nsh'
import { DonutChart, RatioBar, SegmentBar } from 'nacre-ui'
import type { DonutSegment } from 'nacre-ui'

/** 环形图的悬停要指在环上：测试只能指到某个视图的正中，所以在环上放几个点不到的小记号 */
const SPOTS = [
  { id: 'app', x: 114, y: 60 },
  { id: 'web', x: 6, y: 65 },
  { id: 'wa', x: 37, y: 11 },
  { id: 'middle', x: 60, y: 60 },
]
const SEGMENTS: DonutSegment[] = [{ key: 'app', label: 'App', value: 62 }, { key: 'web', label: '网页', value: 23, series: 2 }, { key: 'wa', label: 'WhatsApp', value: 15, tone: 'neutral' }]
const pointed = signal<string | null>(null)

mount(() => (
  <View class="flex-1 gap-6 p-4 bg-background items-start">
    <View class="relative">
      <DonutChart
        testID="donut"
        size={120}
        thickness={12}
        segments={SEGMENTS}
        accessibilityLabel="渠道分布"
        onActiveChange={(key) => pointed.set(key)}
      />
      <Each of={SPOTS} key={(s) => s.id}>
        {(spot) => <View testID={`spot-${spot().id}`} class="absolute" style={{ left: spot().x - 1, top: spot().y - 1, width: 2, height: 2, pointerEvents: 'none' }} />}
      </Each>
    </View>
    <Text testID="read">{SEGMENTS.find((s) => s.key === pointed())?.label ?? '没指着'}</Text>
    <View style={{ width: 300 }} class="gap-6">
      <RatioBar testID="ratio" accessibilityLabel="剩余额度" ratio={0.256} />
      <SegmentBar
        accessibilityLabel="今日时长"
        segments={[
          { testID: 'online', label: '在线', tone: 'brand', value: 290, text: '4h 50m' },
          { testID: 'break', label: '小休', tone: 'brand', soft: true, value: 6, text: '6m' },
        ]}
      />
    </View>
  </View>
))
