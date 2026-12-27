import { Text, View, mount, signal } from 'nsh'
import { chartPalette, createSeriesColors } from 'nacre-ui'
import type { SeriesLook } from 'nacre-ui'

/** 自动取色和手动指定混着用，把每一项实际用的颜色写出来 */
const items = (n: number, own: Record<number, string> = {}): SeriesLook[] => Array.from({ length: n }, (_, i) => ({ key: `k${i}`, color: own[i] }))
const all = chartPalette()
const CASES: Record<string, SeriesLook[]> = {
  last: items(24, { 0: all[23] }),
  five: items(20, Object.fromEntries([0, 1, 2, 3, 4].map((i) => [i, all[19 + i]]))),
  short: items(2, { 1: all[0].slice(0, 7) }),
  upper: items(2, { 1: all[0].slice(0, 7).toUpperCase() }),
  full: items(24),
  more: items(30),
}
/** 先都自动，第一项后来指定了别的颜色，再加一项：让出来的那个颜色有人用 */
const later = signal<SeriesLook[]>(items(3))
function Colors(props: { id: string; list: readonly SeriesLook[] }) {
  const colorOf = createSeriesColors(() => props.list)
  return <Text testID={props.id}>{props.list.map((s) => colorOf(s.key)).join(' ')}</Text>
}
mount(() => (
  <View class="flex-1 bg-background p-4 gap-2">
    <Each of={Object.keys(CASES)}>{(name) => <Colors id={name()} list={CASES[name()]} />}</Each>
    <Colors id="later" list={later()} />
    <Text testID="own" onPress={() => later.set(items(3, { 0: all[7] }))}>第一项自己选</Text>
    <Text testID="add" onPress={() => later.set(items(4, { 0: all[7] }))}>再加一项</Text>
  </View>
))
