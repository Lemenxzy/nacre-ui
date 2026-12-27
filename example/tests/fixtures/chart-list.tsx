import { Text, View, keymap, mount, signal } from 'nsh'
import { Button, DonutChart, OverlayScope } from 'nacre-ui'

/** 环和它旁边的清单，外面原来亮着甲。a 照做、r 只听不照做、n 只不答应乙、s 先欠着；k 跟上一次；z 外面自己改成丙；d 换数据，环上原来乙的地方成了甲；u 撤掉乙 */
const ROWS = [{ key: 'x', label: '甲', value: 3 }, { key: 'y', label: '乙', value: 5 }, { key: 'z', label: '丙', value: 4 }]
const name = (key: string | null) => ROWS.find((row) => row.key === key)?.label ?? '空'
const rows = signal(ROWS)
const active = signal<string | null>('x')
const opened = signal('无')
const said = signal<string[]>([])
let way: 'a' | 'r' | 'n' | 's' = 'a'
const owed: (string | null)[] = []
const tell = (key: string | null) => {
  said.set([...said(), name(key)])
  if (way === 'a' || (way === 'n' && key !== 'y')) active.set(key)
  if (way === 's') owed.push(key)
}
keymap.bind({
  a: () => { way = 'a' },
  r: () => { way = 'r' },
  n: () => { way = 'n' },
  s: () => { way = 's' },
  k: () => { if (owed.length) active.set(owed.shift()!) },
  z: () => active.set('z'),
  d: () => rows.set(ROWS.map((row, i) => ({ ...row, value: [8, 1, 3][i]! }))),
  u: () => rows.set(ROWS.filter((row) => row.key !== 'y')),
}, { when: 'notEditing' })

mount(() => (
  <OverlayScope main class="flex-1 gap-4 bg-background p-4">
    <Text>{`报 ${said().join('、') || '无'}；外面 ${name(active())}`}</Text>
    <Text>{`打开 ${opened()}`}</Text>
    <Button testID="first">开头</Button>
    <View class="h-48 w-120">
      <DonutChart testID="ring" labels="list" segments={rows()} active={active()} onActiveChange={tell} onOpen={(key) => opened.set(name(key))} accessibilityLabel="占比" describe={(s) => s.label} />
      {/* 甲从 12 点钟方向起占四分之一，这是它中间的一点 */}
      <View testID="ring-x" class="absolute w-px h-px" style={{ left: 174, top: 44, pointerEvents: 'none' }} />
      {/* 环的正下方，原来是乙 */}
      <View testID="ring-y" class="absolute w-px h-px" style={{ left: 122, top: 170, pointerEvents: 'none' }} />
    </View>
    <Button testID="last">末尾</Button>
  </OverlayScope>
))
