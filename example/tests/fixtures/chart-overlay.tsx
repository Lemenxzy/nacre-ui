import { Text, View, keymap, mount, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Activity, Button, ChartFrame, ChartLegend, ComboChart, ContextMenuHost, Dialog, DonutChart, Drawer, DropdownMenu, IconButton, OverlayScope, Popover, Sparkline, confirmNear, useActive } from 'nacre-ui'
import type { ChartState } from 'nacre-ui'

/** 图表卡片里的菜单、确认气泡、重试，和放在对话框、抽屉、气泡、页面上的图。卡片里的确认，接口 600 毫秒才回来；别处的按 d 才回来 */
const state = signal<ChartState>('ready')
/** 开着哪一个：对话框 big、抽屉 side、气泡 pop、直接放在页面上 page；wide 是对话框里系列很多、读数成了一张表的图 */
const open = signal('')
/** 焦点在哪张图上；外面指定亮着哪一段的环报出去过什么 */
const at = signal('')
const asked = signal<string[]>([])
/** 不抢焦点的小面板，叠在正读着的图上面。busy 是等接口，关不掉 */
const panel = signal<'' | 'idle' | 'busy'>('')
const retried = signal(0)
const result = signal('-')
/** 键盘焦点在图表外框里 */
const inFrame = signal(false)
/** 图所在的那一层关不掉（按 l 切换）：对话框、气泡是 dismissible，抽屉是不给 onDismiss */
const locked = signal(false)
/** 抽屉所在的页面没切走（按 h 切换） */
const shown = signal(true)
let answer = () => {}
const ask = (near: ViewRef | undefined, slow = false) =>
  void confirmNear(near, {
    testID: 'ask',
    title: '移除这张图？',
    confirmLabel: '移除',
    onConfirm: () => new Promise<void>((resolve) => {
      if (slow) answer = resolve
      else setTimeout(resolve, 600)
    }),
  }).then((ok) => result.set(String(ok)))

const Combo = (props: { testID: string; legend?: boolean }) => (
  <ComboChart testID={props.testID} legend={props.legend} labels={['一', '二', '三']} series={[{ key: 'a', label: '来电', mark: 'bar', values: [10, 20, 30] }, { key: 'b', label: '接通', mark: 'line', values: [8, 15, 28] }]} left={{ unit: '个' }} accessibilityLabel="来电" />
)
const RING = [{ key: 'x', label: '甲', value: 3 }, { key: 'y', label: '乙', value: 5 }]

function Card() {
  let more: ViewRef | undefined
  return (
    <View class="h-64 w-120 gap-2 rounded-lg bg-card p-3">
      <View class="flex-row gap-2">
        <DropdownMenu
          testID="more"
          trigger={<IconButton testID="more-trigger" viewRef={(ref) => { more = ref }} icon="more" label="更多" />}
          items={() => [{ key: 'remove', label: '移除', onSelect: () => ask(more) }, { key: 'fail', label: '取数失败', onSelect: () => state.set('error') }]}
        />
        <Button testID="open-big" onPress={() => open.set('big')}>放大</Button>
      </View>
      <View class="flex-1" onFocusIn={() => inFrame.set(true)} onFocusOut={() => inFrame.set(false)}>
        <ChartFrame testID="frame" state={state()} onRetry={() => { retried.set(retried() + 1); state.set('ready') }}>
          <Combo testID="card" />
        </ChartFrame>
      </View>
    </View>
  )
}

/** 记下焦点在这张图上 */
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

const Panel = () => (
  <Popover surface="menu" testID="panel" open={panel() !== ''} dismissible={panel() !== 'busy'} onOpenChange={() => panel.set('')} trigger={<Text>说明</Text>}>
    <Text>不抢焦点</Text>
  </Popover>
)

function Plots(props: { id: string }) {
  let self: ViewRef | undefined
  return (
    <View class="gap-3">
      <Spot name="combo" class="h-56"><Combo testID={`${props.id}-combo`} legend={false} /></Spot>
      <View class="flex-row items-center gap-4">
        <Spot name="ring"><DonutChart testID={`${props.id}-ring`} size={96} segments={RING} describe={(s) => `${s.label} ${s.value}`} onActiveChange={() => {}} accessibilityLabel="占比" /></Spot>
        <Spot name="fixed"><DonutChart testID={`${props.id}-fixed`} size={64} segments={RING} active="x" describe={(s) => `${s.label} ${s.value}`} onActiveChange={(key) => asked.set([...asked(), String(key)])} accessibilityLabel="一直亮着甲" /></Spot>
        <Spot name="line"><Sparkline testID={`${props.id}-line`} values={[1, 3, 2]} labels={['一', '二', '三']} accessibilityLabel="走势" /></Spot>
        <ChartLegend items={RING.map((s) => ({ key: s.key, label: s.label, value: String(s.value) }))} />
      </View>
      <View class="flex-row gap-2">
        <Button testID={`${props.id}-remove`} viewRef={(ref) => { self = ref }} onPress={() => ask(self, true)}>移除</Button>
        <Panel />
      </View>
    </View>
  )
}

/** 页面切走、或者 l 锁着时不给 onDismiss：抽屉能不能关会在挂上以后变 */
function Side() {
  const active = useActive()
  const close = () => open.set('')
  return (
    <Drawer testID="side" width={480} onDismiss={active() && !locked() ? close : undefined}>
      <View class="p-4"><Plots id="side" /></View>
    </Drawer>
  )
}

/** 页面自己也用 Esc（退出全屏这一类） */
const left = signal(0)
keymap.bind('escape', () => left.set(left() + 1), { when: 'always' })
keymap.bind({ d: () => answer(), l: () => locked.set(!locked()), h: () => shown.set(!shown()), m: () => panel.set('idle'), b: () => panel.set(panel() === 'busy' ? '' : 'busy') }, { when: 'notEditing' })

mount(() => (
  <OverlayScope main class="flex-1 gap-3 bg-background p-4">
    <If when={open() !== 'page'} else={<Plots id="page" />}><Card /></If>
    <Text testID="focus">{inFrame() ? '焦点在图里' : '焦点在别处'}</Text>
    <Text>{`结果 ${result()}，重试 ${retried()} 次`}</Text>
    <Text>{`页面收到 Esc ${left()} 次`}</Text>
    <Text>{`焦点 ${at()}；报出 ${asked().join('、')}`}</Text>
    <View class="flex-row gap-2">
      <Button testID="open-side" onPress={() => open.set('side')}>抽屉</Button>
      <Button testID="open-page" onPress={() => open.set('page')}>页面</Button>
      <Button testID="open-wide" onPress={() => open.set('wide')}>读数表</Button>
      <Popover testID="pop" width={480} dismissible={!locked()} open={open() === 'pop'} onOpenChange={(on) => open.set(on ? 'pop' : '')} trigger={<Button testID="open-pop">气泡</Button>}>
        <Plots id="pop" />
      </Popover>
    </View>
    <Dialog testID="big" dismissible={!locked()} open={open() === 'big'} onClose={() => open.set('')} title="放大看">
      <Plots id="big" />
    </Dialog>
    <Dialog open={open() === 'wide'} onClose={() => open.set('')} title="读数表">
      <View class="gap-3">
        <Spot name="wide">
          <ComboChart testID="wide" class="h-56 w-60" labels={['N1', 'N2', 'N3', 'N4', 'N5']} series={Array.from({ length: 16 }, (_, i) => ({ key: `s${i}`, label: `分类 ${i}`, mark: 'line' as const, values: [10, 12, 14, 16, 18].map((v) => v + i) }))} accessibilityLabel="很多系列" />
        </Spot>
        <Panel />
        <Button testID="wide-remove" onPress={() => {}}>移除</Button>
      </View>
    </Dialog>
    <If when={open() === 'side'}>
      {/* 只占抽屉那一块，铺满会挡住底下的按钮 */}
      <Activity active={shown()} class="absolute top-0 bottom-0 right-0 w-[480px]"><Side /></Activity>
    </If>
    <ContextMenuHost />
  </OverlayScope>
))
