import { Text, View, host, mount, signal } from 'nsh'
import { ChartFrame, ComboChart, chartPalette } from 'nacre-ui'
import type { ChartState, ComboSeries } from 'nacre-ui'

/**
 * 同一张图里系列换顺序、只留一条；指着图时数据变短、图被撤下。
 * 点按钮会让指针离开图，所以 cut、trim、reload 按下 1 秒后才变
 */
const line = (key: string, label: string, value: number, color: string): ComboSeries => ({ key, label, mark: 'line', color, values: [value, value, value] })
const A = line('a', '甲', 10, '#d92d20')
const B = line('b', '乙', 85, '#175cd3')
/** 甲没给颜色，乙后来选了甲正用着的那个默认色 */
const PLAIN = [A, B].map((s) => ({ ...s, color: undefined }))
const PAINTED = () => [PLAIN[0], { ...PLAIN[1], color: chartPalette()[0] }]
const series = signal<ComboSeries[]>([A, B])
// 到点自己撤掉甲：点按钮会把键盘焦点带走
if (host.params.drop) setTimeout(() => series.set([B]), Number(host.params.drop))
const reorder = (id: string, next: ComboSeries[], text: string) => <Text testID={id} onPress={() => series.set(next)}>{text}</Text>

const NAMES = ['一格', '二格', '三格', '四格', '五格']
const count = signal(5)
const state = signal<ChartState>('ready')
const active = signal<number | null>(null)
const retried = signal(0)
const values = () => NAMES.slice(0, count()).map((_, i) => 10 + i)

mount(() => (
  <View class="flex-1 gap-3 bg-background p-3">
    <ComboChart testID="r" class="h-44" labels={['一', '二', '三']} series={series()} left={{ unit: '%', max: 100 }} accessibilityLabel="换顺序" />
    <View class="flex-row flex-wrap gap-x-4 gap-y-1">
      {reorder('swap', [B, A], '对调')}
      {reorder('alone', [B], '只留乙')}
      {reorder('both', [A, B], '都要')}
      {reorder('plain', PLAIN, '都不选颜色')}
      <Text testID="paint" onPress={() => series.set(PAINTED())}>乙选甲的颜色</Text>
      <Text testID="order">{`顺序：${series().map((s) => s.label).join('、')}`}</Text>
    </View>
    <ChartFrame testID="frame" class="h-44" state={state()} description="每月 2 号可看" onRetry={host.params.bare ? undefined : () => retried.set(retried() + 1)}>
      <ComboChart
        testID="c"
        labels={NAMES.slice(0, count())}
        series={[{ key: 'v', label: '数量', mark: 'bar', values: values(), compare: values().map((v, i) => (i === 0 ? null : i === 1 ? v : v - 1)) }]}
        compareLabel="上一格"
        left={{ unit: '个' }}
        accessibilityLabel="会变短"
        onActiveChange={(i) => {
          active.set(i)
          // 指到第三格，过一会儿自己只剩三格：不用点按钮，焦点和指针都留在图上
          if (host.params.trim && i === 2 && count() === 5) setTimeout(() => count.set(3), 1000)
        }}
      />
    </ChartFrame>
    <View class="flex-row flex-wrap gap-x-4 gap-y-1">
      <Text testID="cut" onPress={() => void setTimeout(() => count.set(1), 1000)}>只剩一格</Text>
      <Text testID="trim" onPress={() => void setTimeout(() => count.set(3), 1000)}>只剩三格</Text>
      <Text testID="reload" onPress={() => void setTimeout(() => state.set('loading'), 1000)}>重新加载</Text>
      <Each of={['ready', 'loading', 'empty', 'error', 'pending'] as ChartState[]}>{(s) => <Text testID={`to-${s()}`} onPress={() => state.set(s())}>{s()}</Text>}</Each>
      <Text>{`正在看：${active() ?? '无'}`}</Text>
      <Text>{`重试 ${retried()} 次`}</Text>
    </View>
  </View>
))
