import { Text, View, keymap, mount, platform, signal } from 'nsh'
import { Activity, Button, Dialog, DonutChart, OverlayScope } from 'nacre-ui'

/**
 * 对话框里一个环，外面怎么对待它报出去的由 parent 定。原来外面亮着甲（不受控的没有原来）。
 * 按 1 到 7 换一种外面并打开；f 是后两种中途换做法；k 晚采纳的跟上一次；z 外面改成丙；q 外面关框；u 撤掉环；h 藏起、再按回来；w 窗口失焦、再按回来。
 * 都用按键：指针和焦点不动，网页静止时也收得到（FINDINGS 341）
 */
const PARENTS = ['不受控', '采纳', '晚采纳', '拒绝', '改成丙', '先拒绝再采纳', '先采纳再拒绝'] as const
const DATA = [{ key: 'x', label: '甲', value: 3 }, { key: 'y', label: '乙', value: 5 }, { key: 'z', label: '丙', value: 4 }]
const NAME: Record<string, string> = { x: '甲', y: '乙', z: '丙' }
const name = (key: string | null) => (key === null ? '空' : NAME[key]!)

const parent = signal<(typeof PARENTS)[number]>('不受控')
const active = signal<string | null>('x')
const log = signal<string[]>([])
const open = signal(false)
const there = signal(true)
const shown = signal(true)
const windowFocused = signal(true)
const onRing = signal(false)
const owed: (string | null)[] = []
let flipped = false
const write = (what: string) => log.set([...log(), what])

const tell = (key: string | null) => {
  write(name(key))
  if (parent() === '晚采纳') owed.push(key)
  else {
    const refuses = parent() === '拒绝' || parent() === (flipped ? '先采纳再拒绝' : '先拒绝再采纳')
    // 拒绝的只拒绝乙、丙，取消和还原都照做
    if (!refuses || key === null || key === 'x') active.set(key)
  }
}
const close = () => {
  write('关框')
  open.set(false)
}
const start = (which: (typeof PARENTS)[number]) => {
  parent.set(which)
  active.set('x')
  owed.length = 0
  flipped = false
  for (const on of [there, shown, windowFocused]) on.set(true)
  onRing.set(false)
  log.set([])
  open.set(true)
}
keymap.bind({
  ...Object.fromEntries(PARENTS.map((which, i) => [String(i + 1), () => start(which)])),
  k: () => {
    if (owed.length) active.set(owed.shift()!)
  },
  f: () => {
    flipped = true
  },
  z: () => active.set('z'),
  q: close,
  u: () => there.set(false),
  h: () => shown.set(!shown()),
  w: () => windowFocused.set(!windowFocused()),
})

mount(() => (
  <OverlayScope main focused={windowFocused} class="flex-1 bg-background p-4">
    <Text>{`${log().join('、') || '没报'}；外面 ${parent() === '不受控' ? '不管' : name(active())}；${open() ? '开着' : '关了'}；焦点${onRing() ? '在环上' : '在别处'}`}</Text>
    <Text>{platform.os === 'web' ? '网页' : '原生'}</Text>
    <Dialog testID="box" open={open()} onClose={close} title="占比">
      <View class="flex-row gap-4">
        <Activity active={shown()}>
          <If when={there()}>
            <View onFocusIn={() => onRing.set(true)} onFocusOut={() => onRing.set(false)}>
              <DonutChart testID="ring" size={96} segments={DATA} active={parent() === '不受控' ? undefined : active()} onActiveChange={tell} describe={(s) => s.label} accessibilityLabel="占比" />
              {/* 环的正下方，是乙 */}
              <View testID="spot" class="absolute w-px h-px" style={{ left: 48, top: 89, pointerEvents: 'none' }} />
            </View>
          </If>
        </Activity>
        <Button testID="away">别处</Button>
      </View>
    </Dialog>
  </OverlayScope>
))
