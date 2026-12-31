import { Storage, Text, View, host, keymap, mount, signal } from 'nsh'
import { Input } from 'nsh/base'
import type { InputRef, ViewRef } from 'nsh'
import { Button, Drawer, DrawerArea, FloatingLayer, GrowMenu, MenuContent, OverlayScope, Popover, Presence, TextField, useWindowKeymap } from 'nacre-ui'

/**
 * 抽屉、浮着的面板、气泡、账号菜单收起时，焦点在外面谁手里：按钮（other）、直接用的 nsh 输入框（raw）、库的输入框（field），还是谁也没拿着（page 是空白处）。
 * 无头里点不中输入框，按 label 代替：它把焦点送进 field。开着气泡时 field 在右下角，不被气泡挡住。
 * 面里有两颗按钮：按了不收的（inside），先把焦点送去 other 再收起的（hand）。`kind` 是 drawer、area（抽屉，整页包了 `DrawerArea`）、float、popover、plain（触发器直接写成元素的气泡，没有 `ref`）或 grow（只有 inside 一项）；`scope` 是 yes 时窗口的根包了 `OverlayScope`。
 * 测试发 `late`：beat 是点外面以后等一拍才收，measure 是量完位置才收，应用常这么写；不发是当场收。
 * 测试发 `leave`、`enter`、`hand`、`mine`、`field`，焦点就放到 other、inside、hand、mine、field 上；发 `words`，field 里先写上字；发 `drop`，inside 放开焦点、谁也不接；发 `close` 收起面。
 * `home` 是收起后焦点还给谁：raw 还给 raw，面里多一个输入框（mine）；none 谁也不还，焦点留在面里；不给时还给打开它的按钮。
 * `state` 写着面要不要开着、焦点在不在面里：收起的途中面还在，这里已经是「收着」。页面和面各有自己的 ⌘⏎，面的是提交并收起；
 * 面还绑了没有控件接的回车。这两个直接用 `keymap.bind` 绑，到卸下才解除，收起的途中都还在；`more` 是 follow 时改用 `useWindowKeymap`，一开始收起就解除。
 * `more` 是 nest 时面里还有一个气泡（deep 打开，里面的 both 把两层一起收掉）；是 open 时气泡自己在 `onOpen` 里把焦点放到 inside 上，每叫一次记一个「到」；
 * 是 field 时气泡里只有一个输入框（mine），焦点由气泡放；是 menu 时气泡里是一列菜单行（MenuContent）
 */
const kind = signal('')
const scope = signal<boolean>()
const back = signal('')
const more = signal('')
void Promise.all(['kind', 'scope', 'home', 'more'].map((key) => Storage.getItem(key))).then(([one, two, three, four]) => {
  kind.set(one ?? '')
  back.set(three ?? '')
  more.set(four ?? '')
  scope.set(two === 'yes')
})
const opened = signal(false)
const log = signal<string[]>([])
const note = (word: string) => log.update((all) => [...all, word])
const late = signal('')
const close = () => opened.set(false)
/** 点外面收起：照 `late` 说的等一会儿 */
const shut = () => {
  if (late() === 'beat') setTimeout(close, 0)
  else if (late() === 'measure') void other?.measure().then(close)
  else close()
}
const turn = (open: boolean) => (open ? opened.set(true) : shut())
const raw = signal('')
const text = signal('')
const nested = signal(false)
let field: InputRef | undefined
let go: ViewRef | undefined
let other: ViewRef | undefined
let input: InputRef | undefined
let within: ViewRef | undefined
let handing: ViewRef | undefined
const mine = signal('')
let own: InputRef | undefined
const home = () => (back() === 'raw' ? input : go)
host.on('leave', () => other?.focus())
host.on('enter', () => within?.focus())
host.on('drop', () => within?.blur())
host.on('hand', () => handing?.focus())
host.on('mine', () => own?.focus())
host.on('field', () => field?.focus())
host.on('words', (words) => text.set(String(words)))
host.on('late', (how) => late.set(String(how)))
host.on('close', close)
const focused = signal('外')
keymap.bind({ 'mod+enter': () => note('页') }, { when: 'always' })

const Inside = () => {
  const keys = more() === 'follow' ? useWindowKeymap() : keymap
  keys.bind({ 'mod+enter': () => { note('提'); close() } }, { when: 'always' })
  keys.bind({ enter: () => note('回') })
  return (
    <View class="p-4 gap-3 items-start" onFocusIn={() => focused.set('里')} onFocusOut={() => focused.set('外')}>
      <Button testID="inside" viewRef={(node) => { within = node }} onPress={() => note('里')}>里面</Button>
      <Button testID="hand" viewRef={(node) => { handing = node }} onPress={() => { note('交'); other?.focus(); close() }}>交给旁边</Button>
      <If when={back() === 'raw'}><TextField testID="mine" accessibilityLabel="里面的输入框" inputRef={(node: InputRef) => { own = node }} value={mine()} onChange={mine.set} /></If>
      <If when={more() === 'nest'}>
        <Popover testID="nested" open={nested()} onOpenChange={nested.set} trigger={({ ref }) => <Button testID="deep" viewRef={ref} onPress={() => nested.set(true)}>再开一层</Button>}>
          <Button testID="both" onPress={() => { note('都收'); nested.set(false); close() }}>一起收</Button>
        </Popover>
      </If>
    </View>
  )
}
/** 气泡里放什么：平常是两颗按钮 */
const Content = () => (
  <If when={more() === 'field'} else={<If when={more() === 'menu'} else={<Inside />}><MenuContent entries={[{ value: 'a', label: '里面', testID: 'inside' }]} onSelect={() => note('里')} /></If>}>
    <View testID="inside" class="p-4"><TextField testID="mine" accessibilityLabel="里面的输入框" value={mine()} onChange={mine.set} /></View>
  </If>
)
const arrive = () => (more() === 'open' ? () => { note('到'); within?.focus() } : undefined)
const bubble = () => kind() === 'popover' || kind() === 'plain'
const drawer = () => kind() === 'drawer' || kind() === 'area'
const Page = () => (
  <View class="flex-1 p-4 gap-3 items-start bg-background">
    <View testID="page" class="absolute inset-0" focusable={false} onPress={() => note('空')} />
    <View testID="label" class="absolute left-4 top-60 w-40 h-8" focusable={false} onPress={() => { note('字'); field?.focus() }} />
    <If when={kind() === 'plain'}>
      <Popover testID="layer" open={opened()} onOpenChange={turn} returnFocus={back() !== 'none'} onOpen={arrive()} trigger={<Button testID="go" onPress={() => opened.set(true)}>打开</Button>}><Content /></Popover>
    </If>
    <If when={bubble()} else={<Button testID="go" viewRef={(node) => { go = node }} onPress={() => opened.set(true)}>打开</Button>}>
      <If when={kind() === 'popover'}><Popover testID="layer" open={opened()} onOpenChange={turn} returnFocus={back() !== 'none'} onOpen={arrive()} trigger={({ ref }) => <Button testID="go" viewRef={ref} onPress={() => opened.set(true)}>打开</Button>}><Content /></Popover></If>
    </If>
    <Button testID="other" viewRef={(node) => { other = node }} onPress={() => note('旁')}>旁边</Button>
    <Input testID="raw" ref={(node) => { input = node }} class="h-7 w-60 text-body text-foreground" accessibilityLabel="没登记的" value={raw()} onChange={(e) => raw.set(e.value)} onSubmit={() => note('发出')} />
    <TextField testID="field" class={bubble() ? 'absolute right-4 bottom-4 w-40' : 'w-60'} accessibilityLabel="登记过的" inputRef={(node: InputRef) => { field = node }} value={text()} onChange={text.set} />
    <Text testID="log" class="absolute left-4 bottom-4 text-body text-foreground">{log().join(' ')}</Text>
    <Text testID="state" class="absolute left-4 bottom-10 text-body text-foreground">{`${opened() ? '开着' : '收着'} ${focused()}`}</Text>
    <If when={kind() === 'grow'}>
      <GrowMenu testID="layer" open={opened()} onClose={shut} width={200} left={420} bottom={80} focusFirst returnFocus={() => go} items={[{ label: '里面', testID: 'inside', onSelect: () => note('里') }]} />
    </If>
    <Presence when={opened() && (kind() === 'float' || drawer())}>
      {(_, leave) => kind() === 'float'
        ? <FloatingLayer testID="layer" leave={leave} position={back() === 'none' ? { left: 400, bottom: 200 } : { anchor: go!, placement: 'right' }} returnFocus={back() === 'none' ? undefined : home} onCancel={close} onPressOutside={shut}><Inside /></FloatingLayer>
        : <Drawer testID="layer" width={360} minWidth={280} room={900} leave={leave} accessibilityLabel="详情" returnFocus={back() === 'none' ? undefined : home} onDismiss={shut}><Inside /></Drawer>}
    </Presence>
  </View>
)

mount(() => (
  <If when={scope() !== undefined}>
    <If when={scope()} else={<Page />}><OverlayScope main><If when={kind() === 'area'} else={<Page />}><DrawerArea class="flex-1"><Page /></DrawerArea></If></OverlayScope></If>
  </If>
))
