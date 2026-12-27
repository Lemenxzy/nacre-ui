import { Text, View, host, keymap, mount, signal } from 'nsh'
import { ChartLegend, DonutChart } from 'nacre-ui'

/** 受控的环和图例：亮着哪一段由外面记。按下「清空」1 秒后没有数据，再过 2 秒恢复；按 a b n 从外面改选，e 清空，f 恢复，r 重新记。给了 lag 时外面慢几拍：最多欠着 lag 次，按 w 跟上一次。两个按钮不收焦点：各平台按第一下 Tab 都到环上；最后一个收焦点：从环上往回走，macOS 会绕到末尾，停在它上面，不碰图例 */
const DATA = [{ key: 'a', label: '甲', value: 70 }, { key: 'b', label: '乙', value: 30 }]
const segments = signal(DATA)
const picked = signal<string | null>(null)
const opened = signal('无')
const told = signal<string[]>([])
const lag = Number(host.params.lag ?? 0)
const owed: (string | null)[] = []
const follow = () => {
  if (owed.length) picked.set(owed.shift()!)
}
const tell = (key: string | null) => {
  told.set([...told(), key ?? '空'])
  owed.push(key)
  if (owed.length > lag) follow()
}
const cycle = () => {
  setTimeout(() => segments.set([]), 1000)
  setTimeout(() => segments.set(DATA), 3000)
}
// 外面改选、撤数据、恢复都用按键：指针和焦点不动。不用宿主消息，网页静止时收不到（FINDINGS 341）
keymap.bind({
  a: () => picked.set('a'),
  b: () => picked.set('b'),
  n: () => picked.set(null),
  e: () => segments.set([]),
  f: () => segments.set(DATA),
  w: follow,
  r: () => {
    picked.set(null)
    told.set([])
  },
})
mount(() => (
  <View class="flex-1 bg-background p-4 gap-3 items-start">
    <Text testID="cycle" focusable={false} onPress={cycle}>清空</Text>
    <Text testID="outer" focusable={false} onPress={() => { picked.set('b'); cycle() }}>外面选乙</Text>
    <View>
      <DonutChart testID="ring" size={160} thickness={40} segments={segments()} active={picked()} onActiveChange={tell} onOpen={opened.set} accessibilityLabel="环" />
      <View testID="spot" class="absolute w-px h-px" style={{ left: 140, top: 80, pointerEvents: 'none' }} />
      <View testID="spot-b" class="absolute w-px h-px" style={{ left: 32, top: 45, pointerEvents: 'none' }} />
    </View>
    <ChartLegend testID="list" active={picked()} onActiveChange={tell} onOpen={opened.set} items={segments().map((s) => ({ key: s.key, label: s.label, testID: `row-${s.key}` }))} />
    <Text testID="away">{`选中 ${picked() ?? '空'}，报过 ${told().join('、') || '无'}，打开 ${opened()}`}</Text>
    <Text testID="after" focusable onPress={() => {}}>末尾</Text>
  </View>
))
