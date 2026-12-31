import { ErrorBoundary, Storage, Text, View, host, keymap, mount, signal } from 'nsh'
import type { InputRef, ViewRef } from 'nsh'
import { Button, Dialog, GrowMenu, MenuContent, OverlayScope, Popover, SelectMenu, SelectTrigger, TextField } from 'nacre-ui'

/**
 * 收起一块面时别的面也开着，或者收到一半又打开，焦点到了谁手里。`log` 按先后记着按到了谁，`state` 写着 a 开没开。
 * 测试发 `a`、`b` 打开那个气泡，发 `in` 把焦点放到 other 上，发 `shut` 由应用收起 a，发 `go`、`pick` 把焦点放到打开 a 的按钮、打开下拉的按钮上。`case` 选一种：
 * - pair、plain：两个互不相干的气泡 a、b，other 在 b 里；plain 时 a 的触发器直接写成元素
 * - dialog：对话框里有账号菜单（a）和 other
 * - select：气泡 a 里有一个下拉（pick）
 * - menu、long、turn、dead：气泡 a 里是一列能连着选的菜单行，选了谁记进 `log`；long 时有 40 行，一屏放不下；turn 时一打开勾选就从 alpha 换成 beta；dead 时全都不能选
 * - mixed：dead 那列菜单下面再放一个输入框 below，气泡是卡片
 * - swap、less、once：气泡 a 里有两个输入框，下面的 below 一直在；swap 时一收起，上面的 one 就换成 two；less 时一打开就把 one 撤掉；once 时只有第一次打开给 `onOpen`，它不管焦点
 * - grow：账号菜单（a）的第一项带子菜单，页面自己也绑了 →；点 page 是空白处
 * - throws、leaves：气泡 a 第二次打开时在 `onOpen` 里抛错，外面的错误边界接住了写在 `failed` 上；leaves 时先把整个气泡撤掉再抛
 * - drops：气泡 a 打开时在 `onOpen` 里记一个「到」；第二次按打开它的按钮，紧接着就把整个气泡撤掉
 */
const kind = signal('')
void Storage.getItem('case').then((one) => kind.set(one ?? ''))
const a = signal(false)
const b = signal(false)
const log = signal<string[]>([])
const note = (word: string) => log.update((all) => [...all, word])
const chosen = signal('alpha')
const gone = signal(false)
let times = 0
const first = signal(true)
const second = signal(false)
const text = signal('')
let go: ViewRef | undefined
let other: ViewRef | undefined
let pick: ViewRef | undefined
host.on('a', () => a.set(true))
host.on('b', () => b.set(true))
host.on('in', () => other?.focus())
host.on('shut', () => a.set(false))
host.on('go', () => go?.focus())
host.on('pick', () => pick?.focus())
keymap.bind({ right: () => note('右') })

const Go = (props: { viewRef?: (node: ViewRef) => void }) => (
  <Button testID="go" viewRef={(node) => { go = node; props.viewRef?.(node) }} onPress={() => {
    note('开')
    if (kind() === 'drops' && times > 0) queueMicrotask(() => gone.set(true))
    a.set(true)
  }}>打开</Button>
)
const Other = () => <Button testID="other" viewRef={(node) => { other = node }} onPress={() => note('旁')}>旁边</Button>
const Account = () => (
  <View class="gap-3 items-start">
    <Go />
    <GrowMenu testID="layer" open={a()} onClose={() => a.set(false)} width={200} left={200} bottom={40} focusFirst returnFocus={() => go}
      items={kind() === 'grow' ? [{ label: '语言', testID: 'parent', submenu: [{ label: '中文', onSelect: () => note('中文') }] }] : [{ label: '里面', onSelect: () => note('里') }]} />
  </View>
)
/** 气泡 a 里放什么 */
const Content = () => {
  // 内容一建好就变，赶在放焦点以前
  if (kind() === 'turn') queueMicrotask(() => chosen.set('beta'))
  if (kind() === 'less') queueMicrotask(() => second.set(true))
  return <Inside />
}
const Inside = () => (
  <View testID="layer" class="p-3 gap-2">
    <If when={kind() === 'pair' || kind() === 'plain'}><Button testID="inside" onPress={() => note('里')}>里面</Button></If>
    <If when={kind() === 'select'}>
      <SelectMenu testID="pick" accessibilityLabel="坐席" options={[{ value: 'x', label: '陈志远' }, { value: 'y', label: '林嘉怡' }]} value="x" onChange={note}
        trigger={<SelectTrigger viewRef={(node) => { pick = node }} class="w-40" value="陈志远" accessibilityLabel="坐席" />} />
    </If>
    <If when={kind() === 'dead' || kind() === 'mixed'}><MenuContent testID="menu" closeOnSelect={false} onSelect={() => note('选')} entries={[{ value: 'alpha', label: 'Alpha', disabled: true }, { value: 'beta', label: 'Beta', disabled: true }]} /></If>
    <If when={kind() === 'menu' || kind() === 'turn'}>
      <MenuContent testID="menu" value={chosen()} closeOnSelect={false} onSelect={(item) => { chosen.set(item.value!); note(item.value!) }}
        entries={[{ value: 'alpha', label: 'Alpha' }, { value: 'beta', label: 'Beta' }, { value: 'abacus', label: 'Abacus' }]} />
    </If>
    <If when={kind() === 'long'}>
      <MenuContent testID="menu" value="row0" closeOnSelect={false} onSelect={(item) => note(item.value!)}
        entries={Array.from({ length: 40 }, (_, i) => ({ value: `row${i}`, label: `第 ${i} 行`, testID: `row${i}` }))} />
    </If>
    <If when={kind() === 'less' || kind() === 'once' || kind() === 'mixed'}>
      <If when={!second() && kind() !== 'mixed'}><TextField testID="one" accessibilityLabel="第一个" value={text()} onChange={(v) => text.set(`一${v}`)} /></If>
      <TextField testID="below" accessibilityLabel="下面的" value={text()} onChange={(v) => text.set(`下${v}`)} />
    </If>
    <If when={kind() === 'swap'}>
      <If when={second()} else={<TextField testID="one" accessibilityLabel="第一个" value={text()} onChange={(v) => text.set(`一${v}`)} />}>
        <TextField testID="two" accessibilityLabel="第二个" value={text()} onChange={(v) => text.set(`二${v}`)} />
      </If>
      <TextField testID="below" accessibilityLabel="下面的" value={text()} onChange={(v) => text.set(`下${v}`)} />
    </If>
  </View>
)
const change = (open: boolean) => {
  // 互不相干的两个：点到另一个上不收
  if (!open && (kind() === 'pair' || kind() === 'plain')) return
  a.set(open)
  if (!open) second.set(true)
}
const arrive = () => {
  times += 1
  if (kind() === 'drops') return note('到')
  if (times < 2) return
  if (kind() === 'leaves') gone.set(true)
  throw new Error('打不开')
}
const Page = () => (
  <View class="flex-1 p-4 gap-3 items-start bg-background">
    <View testID="page" class="absolute inset-0" focusable={false} onPress={() => note('空')} />
    <If when={kind() === 'dialog'}><Dialog open title="对话框" onClose={() => {}}><Account /><Other /></Dialog></If>
    <If when={kind() === 'grow'}><Account /></If>
    <If when={kind() === 'plain'}><Popover open={a()} onOpenChange={change} trigger={<Go />}><Content /></Popover></If>
    <If when={['throws', 'leaves', 'drops'].includes(kind()) && !gone()}><Popover open={a()} onOpenChange={change} onOpen={arrive} trigger={({ ref }) => <Go viewRef={ref} />}><Content /></Popover></If>
    <If when={!['dialog', 'grow', 'plain', 'throws', 'leaves', 'drops'].includes(kind())}><Popover open={a()} onOpenChange={change} surface={kind() === 'dead' ? 'menu' : 'card'} onOpen={kind() === 'once' && first() ? () => first.set(false) : undefined} trigger={({ ref }) => <Go viewRef={ref} />}><Content /></Popover></If>
    <If when={kind() === 'pair' || kind() === 'plain'}>
      <View class="absolute right-4 top-4"><Popover open={b()} onOpenChange={b.set} trigger={({ ref }) => <Button viewRef={ref}>另一个</Button>}><Other /></Popover></View>
    </If>
    <Text testID="log" class="absolute left-4 bottom-4 text-body text-foreground">{log().join(' ')}</Text>
    <Text testID="state" class="absolute left-4 bottom-10 text-body text-foreground">{a() ? '开着' : '收着'}</Text>
  </View>
)

mount(() => (
  <If when={kind()}>
    <OverlayScope main><ErrorBoundary fallback={(error) => <Text testID="failed" class="text-foreground">{(error as Error).message}</Text>}><Page /></ErrorBoundary></OverlayScope>
  </If>
))
