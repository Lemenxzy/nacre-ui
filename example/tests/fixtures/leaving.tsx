import { Storage, Text, View, mount, signal } from 'nsh'
import type { InputRef, JSX, ViewRef } from 'nsh'
import { Button, CommandPalette, ConfirmPopover, ContextMenuHost, Dialog, Drawer, DropdownMenu, FloatingLayer, GrowMenu, MediaViewer, Popover, Presence, TextField, ToastHost, confirmDialog, toast } from 'nacre-ui'

/** 正在收起的浮层还接不接按键和点击：`case` 决定摆哪种，里面都有一个会记账的「执行」，底下铺满能点的页面 */
const kind = signal('')
void Storage.getItem('case').then((value) => kind.set(value ?? ''))
const log = signal<string[]>([])
const note = (word: string) => log.update((all) => [...all, word])
const on = signal(false)
const draft = signal('草稿')
const run = () => note('执行')
const runAndClose = () => {
  run()
  on.set(false)
}
/** 组件自己说要关：Esc、点遮罩、点 × */
const close = () => {
  note('关')
  on.set(false)
}
let go: ViewRef | undefined
let field: InputRef | undefined
let yes: ViewRef | undefined
const open = () => {
  on.set(true)
  if (kind() === 'ask') void confirmDialog({ testID: 'layer', title: '确定结束吗？', confirmLabel: '执行', destructive: true, onConfirm: async () => run() })
  if (kind() === 'toast') toast.show({ tone: 'destructive', message: '没发出去', duration: 60_000, action: { label: '执行', onPress: run } })
  // 这种面板打开时不拿焦点
  if (kind() === 'float') setTimeout(() => yes?.focus(), 300)
}
const Yes = () => <Button testID="yes" viewRef={(node) => { yes = node }} onPress={runAndClose}>执行</Button>
const only = (name: string, body: () => JSX.Element) => <If when={kind() === name}>{body()}</If>

mount(() => (
  <View class="flex-1 p-4 gap-3 items-start bg-background">
    <View testID="page" class="absolute inset-0" focusable={false} onPress={() => note('漏')} />
    {/* 看大图的标题行会接住点击，按钮放在它下面 */}
    <If when={!['bubble', 'popover', 'menu'].includes(kind())}><View style={{ marginTop: kind() === 'viewer' ? 120 : 0 }}><Button testID="go" viewRef={(node) => { go = node }} onPress={open}>打开</Button></View></If>
    {only('bubble', () => <ConfirmPopover testID="layer" title="确定删除吗？" confirmLabel="执行" onConfirm={async () => run()} trigger={({ ref }) => <Button testID="go" viewRef={ref}>打开</Button>} />)}
    {only('popover', () => <Popover open={on()} onOpenChange={on.set} trigger={({ ref }) => <Button testID="go" viewRef={ref} onPress={open}>打开</Button>}><Yes /></Popover>)}
    {only('menu', () => <DropdownMenu testID="layer" align="start" trigger={() => <Button testID="go">打开</Button>} items={() => [{ label: '执行', onSelect: run }, { label: '别的', onSelect: () => {} }]} />)}
    {/* 这两样放在浮层都压不到的地方，第二下点的才是页面 */}
    <View class="absolute w-60" style={{ left: 300, top: 16 }}><TextField testID="outside" accessibilityLabel="外面" value={draft()} onChange={draft.set} onSubmit={() => note('发出')} inputRef={(node: InputRef) => { field = node }} /></View>
    <Text testID="log" class="absolute text-body text-foreground" style={{ left: 300, bottom: 16 }}>{log().join(' ')}</Text>
    {only('dialog', () => <Dialog testID="layer" open={on()} onClose={close} title="确定结束吗？" footer={<Yes />} />)}
    {only('field', () => <Dialog testID="layer" open={on()} onClose={close} title="重命名"><TextField testID="name" accessibilityLabel="名称" value="甲" onChange={() => {}} onSubmit={runAndClose} /></Dialog>)}
    {only('drawer', () => <Presence when={on()}>{(_, leave) => <Drawer testID="layer" width={360} minWidth={280} room={900} leave={leave} accessibilityLabel="详情" returnFocus={() => go} onDismiss={close}><Yes /></Drawer>}</Presence>)}
    {only('float', () => <Presence when={on()}>{(_, leave) => <FloatingLayer testID="layer" leave={leave} position={{ anchor: go!, placement: 'bottom' }} onCancel={close} onPressOutside={close}><View class="p-6"><Yes /></View></FloatingLayer>}</Presence>)}
    {only('grow', () => <GrowMenu testID="layer" open={on()} onClose={close} left={40} bottom={40} width={220} focusFirst returnFocus={() => go} items={[{ label: '执行', onSelect: run }]} />)}
    {/* 不写 returnFocus：收起的途中焦点还停在子菜单的项上 */}
    {only('submenu', () => <GrowMenu testID="layer" open={on()} onClose={close} left={40} bottom={40} width={220} focusFirst items={[{ label: '更多', submenu: [{ label: '执行', onSelect: run }] }]} />)}
    {only('viewer', () => (
      <MediaViewer items={[{ key: 'a', kind: 'image', src: '', title: '甲' }, { key: 'b', kind: 'image', src: '', title: '乙' }]} index={on() ? 0 : null} onIndexChange={() => {}} onClose={close}
        actions={[{ key: 'yes', icon: 'copy', label: '执行', onSelect: runAndClose }]} />
    ))}
    <CommandPalette testID="layer" open={kind() === 'palette' && on()} onClose={close} returnFocus={() => field} placeholder="搜索" accessibilityLabel="命令面板" items={[{ id: 'a', label: '执行' }]} onSelect={run} />
    <ContextMenuHost />
    <ToastHost />
  </View>
))
