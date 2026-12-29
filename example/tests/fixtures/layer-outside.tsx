import { Storage, Text, View, host, keymap, mount, signal } from 'nsh'
import { Input } from 'nsh/base'
import type { InputRef, ViewRef } from 'nsh'
import { Button, Drawer, FloatingLayer, OverlayScope, Popover, Presence, TextField } from 'nacre-ui'

/**
 * 抽屉、浮着的面板、气泡收起时，焦点在外面谁手里：按钮（other）、直接用的 nsh 输入框（raw），还是谁也没拿着（page 是空白处）。
 * 面里有两颗按钮：按了不收的（inside），先把焦点送去 other 再收起的（hand）。`kind` 是 drawer、float 或 popover；`scope` 是 yes 时窗口的根包了 `OverlayScope`。
 * 测试发 `leave`、`enter`、`hand`、`mine`，焦点就放到 other、inside、hand、mine 上。
 * `home` 是收起后焦点还给谁：raw 还给 raw，面里多一个输入框（mine）；none 谁也不还，焦点留在面里；不给时还给打开它的按钮。
 * `state` 写着面要不要开着、焦点在不在面里：收起的途中面还在，这里已经是「收着」。页面和面各有自己的 ⌘⏎，面的是提交并收起；
 * 面还绑了没有控件接的回车。面绑的到卸下才解除，和工作台的待办备注一样，收起的途中都还在
 */
const kind = signal('')
const scope = signal<boolean>()
const back = signal('')
void Promise.all(['kind', 'scope', 'home'].map((key) => Storage.getItem(key))).then(([one, two, three]) => {
  kind.set(one ?? '')
  back.set(three ?? '')
  scope.set(two === 'yes')
})
const opened = signal(false)
const log = signal<string[]>([])
const note = (word: string) => log.update((all) => [...all, word])
const close = () => opened.set(false)
const raw = signal('')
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
host.on('hand', () => handing?.focus())
host.on('mine', () => own?.focus())
const focused = signal('外')
keymap.bind({ 'mod+enter': () => note('页') }, { when: 'always' })

const Inside = () => {
  keymap.bind({ 'mod+enter': () => { note('提'); close() } }, { when: 'always' })
  keymap.bind({ enter: () => note('回') })
  return (
    <View class="p-4 gap-3 items-start" onFocusIn={() => focused.set('里')} onFocusOut={() => focused.set('外')}>
      <Button testID="inside" viewRef={(node) => { within = node }} onPress={() => note('里')}>里面</Button>
      <Button testID="hand" viewRef={(node) => { handing = node }} onPress={() => { note('交'); other?.focus(); close() }}>交给旁边</Button>
      <If when={back() === 'raw'}><TextField testID="mine" accessibilityLabel="里面的输入框" inputRef={(node: InputRef) => { own = node }} value={mine()} onChange={mine.set} /></If>
    </View>
  )
}
const Page = () => (
  <View class="flex-1 p-4 gap-3 items-start bg-background">
    <View testID="page" class="absolute inset-0" focusable={false} onPress={() => note('空')} />
    <If when={kind() === 'popover'} else={<Button testID="go" viewRef={(node) => { go = node }} onPress={() => opened.set(true)}>打开</Button>}>
      <Popover testID="layer" open={opened()} onOpenChange={opened.set} returnFocus={back() !== 'none'} trigger={({ ref }) => <Button testID="go" viewRef={ref} onPress={() => opened.set(true)}>打开</Button>}><Inside /></Popover>
    </If>
    <Button testID="other" viewRef={(node) => { other = node }} onPress={() => note('旁')}>旁边</Button>
    <Input testID="raw" ref={(node) => { input = node }} class="h-7 w-60 text-body text-foreground" accessibilityLabel="没登记的" value={raw()} onChange={(e) => raw.set(e.value)} onSubmit={() => note('发出')} />
    <Text testID="log" class="absolute left-4 bottom-4 text-body text-foreground">{log().join(' ')}</Text>
    <Text testID="state" class="absolute left-4 bottom-10 text-body text-foreground">{`${opened() ? '开着' : '收着'} ${focused()}`}</Text>
    <Presence when={opened() && kind() !== 'popover'}>
      {(_, leave) => kind() === 'float'
        ? <FloatingLayer testID="layer" leave={leave} position={back() === 'none' ? { left: 400, bottom: 200 } : { anchor: go!, placement: 'right' }} returnFocus={back() === 'none' ? undefined : home} onCancel={close} onPressOutside={close}><Inside /></FloatingLayer>
        : <Drawer testID="layer" width={360} minWidth={280} room={900} leave={leave} accessibilityLabel="详情" returnFocus={back() === 'none' ? undefined : home} onDismiss={close}><Inside /></Drawer>}
    </Presence>
  </View>
)

mount(() => (
  <If when={scope() !== undefined}>
    <If when={scope()} else={<Page />}><OverlayScope main><Page /></OverlayScope></If>
  </If>
))
