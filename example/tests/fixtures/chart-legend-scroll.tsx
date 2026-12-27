import { Text, View, mount, signal } from 'nsh'
import { ChartLegend, OverlayScope } from 'nacre-ui'

/** 图例一屏放四行、一共十行，键盘往下走时跟着滚动 */
const ITEMS = Array.from({ length: 10 }, (_, i) => ({ key: `k${i}`, label: `第 ${i} 行`, testID: `row-${i}` }))
const active = signal<string | null>(null)
const opened = signal('无')

mount(() => (
  <OverlayScope main class="flex-1 gap-4 bg-background p-4">
    <Text>{`亮着 ${active() ?? '空'}；打开 ${opened()}`}</Text>
    <View style={{ width: 200, height: 112 }}>
      <ChartLegend class="max-h-28" items={ITEMS} active={active()} onActiveChange={(key) => active.set(key)} onOpen={(key) => opened.set(key)} />
    </View>
  </OverlayScope>
))
