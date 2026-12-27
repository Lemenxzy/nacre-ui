import { Text, View, keymap, mount, signal } from 'nsh'
import { ChartLegend, DonutChart, OverlayScope } from 'nacre-ui'

/**
 * 受控的环和图例，外面每次都当场照做。换数据时外面同时自己改选：
 * d 换数值、选甲；e 换数值、选丙（环上甲变长，压过原来乙的一截）；s 甲乙两行对调、选丙；u 撤掉乙、选甲；c 清空、选丙；b 恢复三行
 */
const ROWS = [{ key: 'x', label: '甲', value: 3 }, { key: 'y', label: '乙', value: 5 }, { key: 'z', label: '丙', value: 4 }]
const name = (key: string | null) => ROWS.find((row) => row.key === key)?.label ?? '空'
const segments = signal(ROWS)
const rows = signal(ROWS)
const active = signal<string | null>(null)
const said = signal<string[]>([])
const opened = signal('无')
const tell = (key: string | null) => {
  said.set([...said(), name(key)])
  active.set(key)
}
const grow = (key: string) => () => {
  segments.set(ROWS.map((row, i) => ({ ...row, value: [6, 3, 3][i]! })))
  active.set(key)
}
keymap.bind({
  d: grow('x'),
  e: grow('z'),
  s: () => {
    rows.set([ROWS[1]!, ROWS[0]!, ROWS[2]!])
    active.set('z')
  },
  u: () => {
    rows.set(ROWS.filter((row) => row.key !== 'y'))
    active.set('x')
  },
  c: () => {
    rows.set([])
    active.set('z')
  },
  b: () => rows.set(ROWS),
})

/** 环上的几处。原来乙从正右到左下；换过数值后正下方是甲乙的分界，right 归了甲，left 一直是乙 */
const SPOTS = { right: [81, 72], edge: [49, 89], near: [50, 88], over: [47, 89], left: [30, 85] } as const

mount(() => (
  <OverlayScope main class="flex-1 gap-4 bg-background p-4">
    <Text>{`报 ${said().join('、') || '无'}；外面 ${name(active())}；打开 ${opened()}`}</Text>
    <View style={{ width: 96, height: 96 }}>
      <DonutChart testID="ring" size={96} segments={segments()} active={active()} onActiveChange={tell} onOpen={(key) => opened.set(name(key))} describe={(s) => s.label} accessibilityLabel="占比" />
      {Object.entries(SPOTS).map(([id, [left, top]]) => <View testID={id} class="absolute w-px h-px" style={{ left, top, pointerEvents: 'none' }} />)}
    </View>
    <View style={{ width: 200 }}>
      <ChartLegend active={active()} onActiveChange={tell} onOpen={(key) => opened.set(name(key))} items={rows().map((row) => ({ key: row.key, label: row.label, testID: `row-${row.key}` }))} />
    </View>
    <Text testID="away">别处</Text>
  </OverlayScope>
))
