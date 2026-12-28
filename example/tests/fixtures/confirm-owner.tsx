import { Text, View, host, mount, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Input } from 'nsh/base'
import { Activity, Button, ConfirmPopover, ContextMenuHost, Dialog, DropdownMenu, OverlayScope, Popover, RowActionsCell, TextField, ToastHost, confirmAt, confirmDialog, confirmNear } from 'nacre-ui'
import type { RowAction } from 'nacre-ui'

/**
 * 等接口的确认：同一个操作会不会提交两次，等的时候键盘归谁。接口由测试应答（宿主消息 reply，带 reason 就是失败），先发的先应答。
 * `scope` 为 false 时窗口的根不包 OverlayScope（单窗口应用可以不包）；`inDialog` 时保活的那几块放在一个开着的对话框里；
 * `banner` 时保活的那几块上面多一行，收掉它（宿主消息 raise）之后整块上移，页面的按钮正好到了 aside 原来的位置；
 * `takeover` 时切过去的那一页有个一挂上就拿键盘的输入框；`inPopover` 时气泡确认的触发钮在一个开着的浮层里
 */
const calls = signal<string[]>([])
const results = signal<string[]>([])
const waiting: { resolve: () => void; reject: (error: Error) => void }[] = []
host.on('reply', (data) => {
  const reason = (data as { reason?: string }).reason
  const next = waiting.shift()
  if (reason === undefined) next?.resolve()
  else next?.reject(new Error(reason))
})
const request = (id: string) => {
  calls.set([...calls(), id])
  return new Promise<void>((resolve, reject) => waiting.push({ resolve, reject }))
}
const errorText = (error: unknown) => (error as Error).message

const buttons: Record<string, ViewRef | undefined> = {}
type Ask = { kind: 'dialog' | 'at' | 'near'; id: string; title?: string; description?: string; key?: string; button?: string; x?: number; y?: number; times?: number; back?: boolean }
/** `id` 是交给接口的名字，也是 testID；问话默认按它写 */
/** 弹出确认的同一拍里还做什么 */
let alongside: (() => void) | undefined
const ask = ({ kind, id, title, description, key, button = 'first', x = 60, y = 200, back = true }: Ask) => {
  const options = { testID: id, title: title ?? `删除 ${id}？`, description: description ?? '删除后不可恢复。', confirmLabel: '删除', key, onConfirm: () => request(id), errorText, returnFocus: back ? () => buttons[button] : undefined }
  const answer = kind === 'dialog' ? confirmDialog(options) : kind === 'near' ? confirmNear(buttons[button], options) : confirmAt({ x, y }, options)
  void answer.then((value) => results.set([...results(), `${id}=${value}`]))
  alongside?.()
}
host.on('ask', (data) => {
  for (let i = 0; i < ((data as Ask).times ?? 1); i++) ask(data as Ask)
})

const text = signal('')
const focus = signal('')
const outer = signal(false)
host.on('outer', () => outer.set(true))
host.on('focus', (data) => buttons[(data as { id: string }).id]?.focus())
/** 保活的几块：page 里有触发确认的按钮，切走后换成 other；aside 只有一行字，和它们并排 */
const shown = { page: signal(true), aside: signal(true) }
host.on('hide', (data) => shown[(data as { which: 'page' | 'aside' }).which].set(false))
/** 不保活：page 整个卸载 */
const mounted = signal(true)
host.on('unmount', () => mounted.set(false))
const asideMounted = signal(true)
host.on('alongside', (data) => {
  const { which, drop } = data as { which: 'page' | 'aside'; drop: '隐藏' | '卸载' }
  const kept = which === 'page' ? mounted : asideMounted
  alongside = drop === '隐藏' ? () => shown[which].set(false) : () => kept.set(false)
})
const banner = signal(host.params.banner === true)
host.on('raise', () => banner.set(false))
host.on('back', () => shown.page.set(true))
/** confirmAt 弹在按钮上，像右键点了它 */
const askAt = async (id: string) => {
  const box = await buttons[id]?.measure()
  if (box) ask({ kind: 'at', id: 'at', button: id, x: box.pagePosition.x + 4, y: box.pagePosition.y + 4 })
}

/** 几条记录用同一句话问 */
const rowActions = (id: string): RowAction[] => [
  { key: 'drop', label: '移除', confirm: { variant: 'dialog', title: '移除这一条？', testID: `drop-${id}`, errorText }, run: () => request(`drop ${id}`) },
]

function Trigger(props: { id: string; onPress: () => void }) {
  return <Button testID={props.id} viewRef={(node) => (buttons[props.id] = node)} onPress={props.onPress}>{props.id}</Button>
}

const PopConfirm = () => (
  <ConfirmPopover testID="pop" title="删除？" trigger={{ testID: 'popover', icon: 'trash', label: '删除' }} onConfirm={() => request('pop')} errorText={errorText} />
)
const Pages = () => (
  <>
    <If when={asideMounted()}><Activity active={shown.aside()}><Text class="text-foreground">一行说明</Text></Activity></If>
    <Activity active={!shown.page()}>
      <Text class="text-foreground">另一页</Text>
      <If when={host.params.takeover && !shown.page()}>
        <TextField autoFocus testID="next-input" accessibilityLabel="新页的输入框" value={text()} onChange={text.set} onFocus={() => focus.set('next-input')} onBlur={() => focus.set('')} />
      </If>
    </Activity>
    <If when={mounted()}><Activity active={shown.page()} class="flex-row gap-2">
      <Trigger id="page-near" onPress={() => ask({ kind: 'near', id: 'near', button: 'page-near' })} />
      <Trigger id="page-at" onPress={() => void askAt('page-at')} />
      <Trigger id="page-dialog" onPress={() => ask({ kind: 'dialog', id: 'dialog-ask', button: 'page-dialog' })} />
      <If when={host.params.inPopover} else={<PopConfirm />}>
        <Popover open onOpenChange={() => {}} trigger={<Button testID="panel">面板</Button>}><PopConfirm /></Popover>
      </If>
    </Activity></If>
  </>
)

const Content = () => (
  <>
    <Text testID="calls" class="text-foreground">{`calls ${calls().join(', ')}`}</Text>
    <Text testID="results" class="text-foreground">{`results ${results().join(', ')}`}</Text>
    <Text testID="text" class="text-foreground">{`text ${text()}`}</Text>
    <Text testID="focus" class="text-foreground">{`focus ${focus()}`}</Text>
    <View class="flex-row gap-2">
      <Trigger id="first" onPress={() => ask({ kind: 'near', id: 'near' })} />
      <Trigger id="second" onPress={() => calls.set([...calls(), 'second pressed'])} />
      <Trigger id="dialog" onPress={() => ask({ kind: 'dialog', id: 'dialog-ask', button: 'dialog' })} />
      <DropdownMenu items={() => [{ label: '导出', onSelect: () => {} }]} trigger={<Button testID="menu">更多</Button>} />
      <RowActionsCell testID="row-a" row="row:a" actions={rowActions('a')} />
      <RowActionsCell testID="row-b" row="row:b" actions={rowActions('b')} />
    </View>
    {/* 直接用 NSH 的输入框，组件库不知道它拿走了焦点。靠右放，不被气泡盖住 */}
    <Input testID="raw" class="self-end h-7 w-60 px-2 bg-muted text-foreground" accessibilityLabel="原生输入框" value={text()} onChange={(e) => text.set(e.value)} />
    <If when={banner()}><View class="h-5" /></If>
    <If when={host.params.inDialog} else={<View class="gap-3"><Pages /></View>}>
      <Dialog testID="editor" title="编辑" open onClose={() => {}}><Pages /></Dialog>
    </If>
    <View testID="blank" class="flex-1" onPress={() => {}} />
    <ContextMenuHost />
    <ToastHost />
    {/* 后开的对话框要写在后面：两个对话框同时开着时，按键归写在后面的那个，不看谁后开 */}
    <Dialog testID="outer" title="别的事" open={outer()} onClose={() => outer.set(false)}>
      <TextField testID="inner" accessibilityLabel="名称" value={text()} onChange={text.set} />
    </Dialog>
  </>
)

mount(() =>
  host.params.scope === false
    ? <View class="flex-1 bg-background p-4 gap-3"><Content /></View>
    : <OverlayScope main class="flex-1 bg-background p-4 gap-3"><Content /></OverlayScope>)
