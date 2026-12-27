import { Text, View, host, mount, signal } from 'nsh'
import { DonutChart } from 'nacre-ui'

/** 环从 from 换到 to。live 是能指向的那种环，两种环是两份画法 */
const read = (text: unknown) => (JSON.parse(String(text)) as number[]).map((value, i) => ({ key: `k${i}`, label: `第 ${i + 1} 段`, value }))
const [before, after] = [read(host.params.from), read(host.params.to)]
const segments = signal(before)
mount(() => (
  <View class="flex-1 bg-background p-4 gap-3">
    <DonutChart testID="ring" size={96} thickness={16} segments={segments()} accessibilityLabel="环" {...(host.params.live ? { onOpen: () => {} } : {})}>
      <Text>圆心</Text>
    </DonutChart>
    <Text testID="go" onPress={() => segments.set(after)}>换数据</Text>
  </View>
))
