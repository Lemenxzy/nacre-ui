import { Text, View, keymap, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, ChartLegend, ComboChart, DonutChart, OverlayScope, Sparkline } from 'nacre-ui'

/**
 * 挂上以后属性才变：n 迷你线的 labels，c 环和图例的 onActiveChange，o 图例的 onOpen，e 数据清空或回来。
 * 「点选」的环只给 active 和 onOpen：点了才换，指着不换。按 v 后先能指着换（也给 onActiveChange），打开一类就固定住：撤下 onActiveChange，留着 active
 */
const ROWS = [{ key: 'x', label: '甲', value: 3 }, { key: 'y', label: '乙', value: 5 }]
const NAME: Record<string, string> = { x: '甲', y: '乙' }
const at = signal('')
const said = signal<string[]>([])
const labelled = signal(true)
const hears = signal(false)
const opens = signal(true)
const full = signal(true)
const page = signal(0)
const lit = signal<string | null>(null)
const chosen = signal<string | null>('x')
const previews = signal(false)
const say = (what: string, key: string | null) => said.set([...said(), what + (key === null ? '空' : NAME[key])])

keymap.bind('escape', () => page.set(page() + 1), { when: 'always' })
keymap.bind({ n: () => labelled.set(!labelled()), c: () => hears.set(!hears()), o: () => opens.set(!opens()), e: () => full.set(!full()), v: () => previews.set(!previews()) }, { when: 'notEditing' })

const Spot = (props: { name: string; class?: string; children?: JSX.Element }) => (
  <View
    class={props.class}
    onFocusIn={() => at.set(props.name)}
    onFocusOut={() => {
      if (at() === props.name) at.set('')
    }}
  >
    {props.children}
  </View>
)

mount(() => (
  <OverlayScope main class="flex-1 gap-4 bg-background p-4">
    <Text>{`焦点 ${at() || '无'}；页面收到 Esc ${page()} 次；${said().join('、') || '没报'}；图例亮着 ${lit() ? NAME[lit()!] : '空'}；点选 ${chosen() ? NAME[chosen()!] : '空'}`}</Text>
    <Button testID="first">开头</Button>
    <Spot name="line"><Sparkline testID="line" class="w-40 h-16" values={full() ? [1, 3, 2] : []} labels={labelled() ? ['一', '二', '三'] : undefined} accessibilityLabel="走势" /></Spot>
    <Spot name="combo" class="h-40 w-80">
      <ComboChart testID="combo" legend={false} labels={['一', '二']} series={[{ key: 'a', label: '来电', mark: 'bar', values: full() ? [1, 2] : [] }]} accessibilityLabel="来电" />
    </Spot>
    <View class="flex-row gap-6">
      <Spot name="ring">
        <DonutChart testID="ring" size={96} segments={full() ? ROWS : []} onOpen={() => {}} onActiveChange={hears() ? (key) => say('环', key) : undefined} accessibilityLabel="占比" describe={(s) => s.label} />
      </Spot>
      <Spot name="pick">
        <DonutChart testID="pick" size={96} segments={ROWS} active={chosen()} onActiveChange={previews() ? chosen.set : undefined} onOpen={(key) => { chosen.set(key); previews.set(false) }} accessibilityLabel="点选" describe={(s) => s.label} />
        <View testID="pick-y" class="absolute w-px h-px" style={{ left: 9, top: 48, pointerEvents: 'none' }} />
      </Spot>
      <Spot name="legend" class="w-32">
        <ChartLegend
          active={lit()}
          onActiveChange={hears() ? (key) => { say('例', key); lit.set(key) } : undefined}
          onOpen={opens() ? () => {} : undefined}
          items={ROWS.map((row) => ({ key: row.key, label: row.label, testID: `row-${row.key}` }))}
        />
      </Spot>
    </View>
    <Button testID="last">末尾</Button>
  </OverlayScope>
))
