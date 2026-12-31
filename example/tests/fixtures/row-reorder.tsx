import { Text, View, effect, host, keymap, mount, signal, untracked } from 'nsh'
import type { GestureResponderEvent, ScrollEvent, ViewRef } from 'nsh'
import { Activity, Button, ListBox, ListRow, ReorderArea, ReorderHandle, ReorderRow, ScrollArea, SectionList, WindowFocusContext, createRowReorder } from 'nacre-ui'
import type { RowReorder } from 'nacre-ui'

type Item = { id: string; lines: number }

const items = signal<Item[]>(Array.from({ length: 40 }, (_, i) => ({ id: `r${i + 1}`, lines: (i % 3) + 1 })))
const enabled = signal(true)
const shown = signal(true)
const focused = signal(true)
const builds = signal(0)
const log = signal('')
const opened = signal(0)
const active = signal<number | null>(null)
const short = signal(['甲', '乙', '丙'])
const pulled = signal(0)
/** 松手后行正在滑的时候动过几次手脚 */
const landings = signal(0)
/** 普通列表换位的记录：每次一条「谁>第几」 */
const moves = signal<string[]>([])
/** 每次只改行里的字，不换记录 */
const wording = signal(0)
/** 普通列表的外框：平常宽 256；旁边展开挤成 96，左边往里收或右边往里收 */
const frame = signal<'w-64' | 'w-24' | 'w-24 mr-40'>('w-64')
/** 第一行变高 */
const tall = signal(false)
/** 上面多出一条提示，两个列表整块往下挪，自己的大小不变 */
const pushed = signal(false)

const moved = <T,>(list: readonly T[], from: number, to: number) => {
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

/** 每一行让位挪了多少，浮着的写「浮」。测试引擎的 layout() 不算位移 */
const shifts = ({ lifted, parts }: RowReorder, count: number) => Array.from({ length: count }, (_, i) => (lifted(i) ? '浮' : String(Math.round(parts.shiftOf(i, parts.gap()))))).join(' ')

const toggle = () => enabled.set(!untracked(enabled))
const dropFirst = () => items.set(untracked(items).slice(1))

function Lists() {
  const reorder = createRowReorder({
    ids: () => items().map((item) => item.id),
    enabled,
    reason: () => '清空筛选后才能排序',
    label: () => '拖动调整顺序',
    preview: (index) => untracked(items)[index]!.id,
    onStart: (index) => active.set(index),
    onMove: (from, to) => {
      log.set(`${untracked(log)} ${from}>${to}`.trim())
      items.set(moved(untracked(items), from, to))
    },
  })
  const plain = createRowReorder({
    ids: short,
    enabled: () => true,
    label: () => '拖动调整顺序',
    preview: (index) => untracked(short)[index]!,
    onMove: (from, to) => {
      const list = untracked(short)
      moves.set([...untracked(moves), `${list[from]}>${to}`])
      short.set(moved(list, from, to))
    },
  })
  // 测试引擎松手的位置总是最后一次移动的位置；两点不同时直接把指针事件交给它
  host.on('pull', (steps) => {
    const [down, move, up] = (steps as [number, number][]).map(([pageX, pageY]) => ({ pageX, pageY }) as GestureResponderEvent)
    const { parts } = plain
    parts.arm({ index: () => 0, node: undefined as unknown as ViewRef })
    parts.claim()
    parts.grant(down!)
    setTimeout(() => {
      parts.move(move!)
      parts.release(up!)
      pulled.update((n) => n + 1)
    }, 60)
  })
  // 松手前后列表滚到别处。真的松手是平台派发的，插不进「松手后同一轮」，直接把松手那一点交给它
  let list: { reveal: (index: number) => void } | undefined
  let atScroll: (() => void) | undefined
  const { onScroll } = reorder
  reorder.onScroll = (e: ScrollEvent) => {
    onScroll(e)
    atScroll?.()
    atScroll = undefined
  }
  host.on('reveal', (index) => list?.reveal(index as number))
  host.on('release', (steps) => {
    const [pageX, pageY, when] = steps as [number, number, string]
    const release = () => reorder.parts.release({ pageX, pageY } as GestureResponderEvent)
    if (when.startsWith('滚动刚报上来就松手')) {
      atScroll = () => {
        release()
        if (when.endsWith('又滚')) list?.reveal(30)
      }
      return list?.reveal(14)
    }
    release()
    if (when === '同一轮') list?.reveal(14)
    if (when === '0 毫秒后') setTimeout(() => list?.reveal(14), 0)
    if (when === '下一帧') requestAnimationFrame(() => list?.reveal(14))
  })
  // 测试引擎一步就把动画走完，滑到一半的事在开始滑的那一刻做
  let whileLanding = ''
  host.on('while-landing', (what) => (whileLanding = what as string))
  effect(() => {
    if (reorder.dragging() !== null || reorder.parts.floatingIndex() === null) return
    const what = whileLanding
    whileLanding = ''
    if (!what) return
    landings.update((n) => n + 1)
    if (what === 'hide') shown.set(false)
    else dropFirst()
  })
  host.on('frame', (next) => frame.set(next as 'w-64' | 'w-24'))
  // 松手以后外框量不出来（浮层正在关、页面正在拆）
  keymap.bind({ 'mod+i': () => plain.parts.setArea({ measure: () => Promise.resolve(null) } as unknown as ViewRef) })
  return (
    <View class="flex-1 bg-background p-4 gap-3">
      <View class="flex-row items-center gap-2">
        <Button testID="toggle" onPress={toggle}>能不能排</Button>
        <Button testID="drop-first" onPress={dropFirst}>删掉第一行</Button>
        <Button testID="only-one" onPress={() => items.set(untracked(items).slice(0, 1))}>只留一行</Button>
        <Text testID="log" class="text-foreground">{`移动 ${log()}`}</Text>
        <Text testID="builds" class="text-foreground">{String(builds())}</Text>
        <Text testID="opened" class="text-foreground">{`打开 ${opened()}`}</Text>
        <Text testID="pulled" class="text-foreground">{`拉过 ${pulled()}`}</Text>
        <Text testID="landings" class="text-foreground">{`滑过 ${landings()}`}</Text>
        <Text testID="moves" class="text-foreground">{`换位 ${moves().join(' ')}`}</Text>
        <Text testID="shifts" class="text-foreground">{shifts(plain, short().length)}</Text>
        <Text testID="row-shifts" class="text-foreground">{shifts(reorder, 6)}</Text>
        <Text testID="order" class="text-foreground">{items().slice(0, 5).map((item) => item.id).join(',')}</Text>
      </View>
      <If when={pushed()}><View class="h-40" /></If>
      <View class="flex-1 flex-row gap-4">
        <View class="flex-1">
          <SectionList
            testID="rows"
            items={items()}
            layout="preview"
            rowHeight={60}
            dividers
            active={active}
            reorder={reorder}
            handle={(handle) => (list = handle)}
            onOpen={() => opened.set(opened() + 1)}
            renderRow={(item) => {
              builds.set(untracked(builds) + 1)
              return {
              accessibilityLabel: item.id,
              testID: item.id,
              content: (
                <View>
                  <Each of={Array.from({ length: item.lines }, (_, i) => i)}>{(line) => <Text class="text-foreground">{`${item.id} 第 ${line() + 1} 行`}</Text>}</Each>
                </View>
              ),
              }
            }}
          />
        </View>
        <ReorderArea testID="plain" reorder={plain} class={`self-start ${frame()}`}>
          <ScrollArea scrollRef={plain.scrollRef} onScroll={plain.onScroll} scrollValue={plain.scrollValue}>
            <ListBox>
              <Each of={short()} key={(name) => name}>
                {(name, index) => <ReorderRow reorder={plain} index={index()}><ListRow testID={`plain-${name()}`} title={wording() ? `${name()} 改过 ${wording()} 次` : name()} height={tall() && index() === 0 ? 120 : undefined} onPress={() => opened.set(opened() + 1)} handle={<ReorderHandle reorder={plain} index={index()} testID={`plain-handle-${index()}`} class="top-1.5" />} /></ReorderRow>}
              </Each>
            </ListBox>
          </ScrollArea>
        </ReorderArea>
      </View>
    </View>
  )
}

function Fixture() {
  // 指针按着时点不了按钮，拖动中途的变化用键触发
  keymap.bind({
    'mod+1': dropFirst,
    'mod+2': toggle,
    'mod+3': () => shown.set(!untracked(shown)),
    'mod+4': () => focused.set(!untracked(focused)),
    'mod+5': () => short.set(['丁', '乙', '丙']),
    'mod+6': () => short.set(['丙', '甲', '乙']),
    'mod+7': () => wording.set(untracked(wording) + 1),
    'mod+8': () => frame.set('w-24'),
    'mod+9': () => frame.set('w-24 mr-40'),
    'mod+0': () => tall.set(true),
    'mod+u': () => pushed.set(true),
  })
  return (
    <WindowFocusContext.Provider value={focused}>
      <Activity active={shown()} class="flex-1"><Lists /></Activity>
    </WindowFocusContext.Provider>
  )
}

mount(() => <Fixture />)
