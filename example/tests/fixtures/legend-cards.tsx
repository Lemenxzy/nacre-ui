import { Text, View, keymap, mount, signal } from 'nsh'
import { ChartLegend, DonutChart, OverlayScope } from 'nacre-ui'

/** 两张各管各的图，分类用同一套键：今日只有环，昨日是图例加环。v 昨日的数据回来，外面给它选上电话 */
const ROWS = [{ key: 'a', label: '电话', value: 2 }, { key: 'b', label: '邮件', value: 3 }]
const name = (key: string | null) => ROWS.find((row) => row.key === key)?.label ?? '空'
const today = signal<string | null>(null)
const past = signal<string | null>(null)
const opened = signal('无')
const open = (key: string) => opened.set(name(key))
keymap.bind({ v: () => past.set('a') })

mount(() => (
  <OverlayScope main class="flex-1 gap-4 bg-background p-4">
    <Text>{`今日 ${name(today())}；昨日 ${name(past())}；打开 ${opened()}`}</Text>
    <DonutChart testID="today" size={96} segments={ROWS} active={today()} onActiveChange={today.set} describe={(s) => s.label} accessibilityLabel="今日" />
    <View style={{ width: 200 }}>
      <ChartLegend active={past()} onActiveChange={past.set} onOpen={open} items={ROWS.map((row) => ({ key: row.key, label: row.label, testID: `row-${row.key}` }))} />
    </View>
    <DonutChart testID="past" size={96} segments={ROWS} active={past()} onActiveChange={past.set} onOpen={open} describe={(s) => s.label} accessibilityLabel="昨日" />
  </OverlayScope>
))
