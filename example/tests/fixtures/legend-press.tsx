import { Text, View, host, keymap, mount, signal } from 'nsh'
import { ChartLegend, DonutChart, OverlayScope } from 'nacre-ui'

/**
 * 点图例的一行：选中它、打开它，外面每次都当场照做。
 * where：inside 清单是环自带的，beside 是旁边单独的图例。
 * then 是外面收到选中后马上做的：lock 加载预览，400 毫秒不给 onOpen；drop 撤掉乙；swap 把乙排到最前。
 * 桌面上移过去就会选中，所以 late 时先不做，等按了 z、外面自己改成丙以后再做：正好落在点的那一下
 */
const ROWS = [{ key: 'x', label: '甲', value: 3 }, { key: 'y', label: '乙', value: 5 }, { key: 'z', label: '丙', value: 4 }]
const name = (key: string | null) => ROWS.find((row) => row.key === key)?.label ?? '空'
const rows = signal(ROWS)
const active = signal<string | null>(null)
const ready = signal(true)
let armed = !host.params.late
const said = signal<string[]>([])
const opened = signal<string[]>([])
const tell = (key: string | null) => {
  said.set([...said(), name(key)])
  active.set(key)
  if (key === null || !armed) return
  if (host.params.then === 'lock') {
    ready.set(false)
    setTimeout(() => ready.set(true), 400)
  }
  if (host.params.then === 'drop') rows.set(ROWS.filter((row) => row.key !== 'y'))
  if (host.params.then === 'swap') rows.set([ROWS[1]!, ROWS[0]!, ROWS[2]!])
}
const open = (key: string) => opened.set([...opened(), name(key)])
keymap.bind({
  z: () => {
    armed = true
    active.set('z')
  },
})

mount(() => (
  <OverlayScope main class="flex-1 gap-4 bg-background p-4">
    <Text>{`报 ${said().join('、') || '无'}；外面 ${name(active())}；打开 ${opened().join('、') || '无'}`}</Text>
    <If when={host.params.where === 'inside'} else={
      <View class="gap-4" style={{ width: 200 }}>
        <DonutChart testID="ring" size={96} segments={rows()} active={active()} onActiveChange={tell} onOpen={ready() ? open : undefined} describe={(s) => s.label} accessibilityLabel="占比" />
        <ChartLegend active={active()} onActiveChange={tell} onOpen={ready() ? open : undefined} items={rows().map((row) => ({ key: row.key, label: row.label, testID: `ring-item-${row.key}` }))} />
      </View>
    }>
      {() => (
        <View style={{ width: 320, height: 240 }}>
          <DonutChart testID="ring" labels="list" segments={rows()} active={active()} onActiveChange={tell} onOpen={ready() ? open : undefined} describe={(s) => s.label} accessibilityLabel="占比" />
        </View>
      )}
    </If>
    <Text testID="away">别处</Text>
  </OverlayScope>
))
