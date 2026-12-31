import { ErrorBoundary, Storage, Text, View, host, mount, signal } from 'nsh'
import type { InputRef, JSX } from 'nsh'
import { Button, Dialog, IconButton, OverlayScope, Popover, SelectTrigger, TextField } from 'nacre-ui'
import type { PopoverProps } from 'nacre-ui'

/**
 * 触发器直接写成元素的气泡（`case` 是 ref 的写成函数、交了 `ref`），收起后焦点到了哪。`at` 写着焦点此刻在哪一块上（触发器、浮层里面都算那个气泡的），`open` 写着哪个开着。
 * `case` 选一种触发器，`scope` 是 yes 时窗口的根包了 `OverlayScope`，是 dialog 时整页再放进对话框里。
 * 测试发 `swap` 把触发器里面的按钮换成另一颗；发 `field` 把焦点放到外面的输入框；发 `shut` 由应用收起；发 `hand`，之后一收起就在 `onOpenChange` 里把焦点送去输入框；
 * 发 `keep`，之后 `onOpenChange` 不肯收；发 `plain` 把后面的按钮换成自己写的 View（没登记过）；发 `fail`，之后一收起 `onOpenChange` 就抛错，外面的错误边界接住了写在 `failed` 上；发 `leave`，抛错以前先把整个气泡撤掉
 */
const chosen = signal('')
const scope = signal<string>()
void Promise.all([Storage.getItem('case'), Storage.getItem('scope')]).then(([one, two]) => {
  chosen.set(one ?? 'button')
  scope.set(two ?? 'no')
})
const opened = signal(false)
const swapped = signal(false)
const handing = signal(false)
const keeping = signal(false)
const plain = signal(false)
const failing = signal(false)
const leaving = signal(false)
const gone = signal(false)
const at = signal('无')
const text = signal('')
let field: InputRef | undefined
host.on('swap', () => swapped.set(true))
host.on('field', () => field?.focus())
host.on('shut', () => opened.set(false))
host.on('hand', () => handing.set(true))
host.on('keep', () => keeping.set(true))
host.on('plain', () => plain.set(true))
host.on('fail', () => failing.set(true))
host.on('leave', () => leaving.set(true))

/** 记下焦点在不在这一块里 */
const Spot = (props: { name: string; children?: JSX.Element }) => (
  <View class="self-start" onFocusIn={() => at.set(props.name)} onFocusOut={() => { if (at() === props.name) at.set('无') }}>{props.children}</View>
)
const Bubble = (props: { trigger: PopoverProps['trigger'] }) => (
  <Popover testID="bubble" open={opened()} trigger={props.trigger}
    onOpenChange={(open) => {
      if (!open && keeping()) return
      if (!open && leaving()) gone.set(true)
      if (!open && (failing() || leaving())) throw new Error('收不了')
      opened.set(open)
      if (!open && handing()) field?.focus()
    }}>
    <View class="gap-2">
      <Button testID="done" onPress={() => opened.set(false)}>好</Button>
      <Button testID="send" onPress={() => { field?.focus(); opened.set(false) }}>去填写</Button>
    </View>
  </Popover>
)
const Page = () => (
  <View class="flex-1 items-start gap-3 p-4 bg-background">
    <Button testID="before">前面的按钮</Button>
    <Spot name="气泡">
      <If when={chosen() === 'button' && !gone()}><Bubble trigger={<Button testID="go">筛选</Button>} /></If>
      <If when={chosen() === 'ref' && !gone()}><Bubble trigger={({ ref, press }) => <Button testID="go" viewRef={ref} onPress={press}>筛选</Button>} /></If>
      <If when={chosen() === 'select'}><Bubble trigger={<SelectTrigger testID="go" value="今天" accessibilityLabel="日期" opens="panel" />} /></If>
      <If when={chosen() === 'view'}><Bubble trigger={<View role="button" testID="go" class="p-2"><Text class="text-foreground">自己写的</Text></View>} /></If>
      <If when={chosen() === 'row'}><Bubble trigger={<View testID="go" accessibilityLabel="一行" class="flex-row gap-2 p-2"><Button testID="inner" onPress={() => opened.set(true)}>里面的按钮</Button><IconButton icon="close" label="移除" onPress={() => {}} /></View>} /></If>
      <If when={chosen() === 'swap'}><Bubble trigger={<View testID="go" accessibilityLabel="会换的" class="flex-row p-2"><If when={swapped()} else={<Button>旧的</Button>}><Button testID="go-new">新的</Button></If></View>} /></If>
    </Spot>
    <Spot name="后面"><If when={plain()} else={<Button testID="after">后面的按钮</Button>}><View role="button" testID="after-plain" class="p-2" onPress={() => {}}><Text class="text-foreground">自己写的按钮</Text></View></If></Spot>
    <Spot name="输入框"><TextField testID="field" accessibilityLabel="外面的输入框" value={text()} onChange={text.set} inputRef={(node: InputRef) => { field = node }} /></Spot>
    <Text testID="at" class="text-foreground">{at()}</Text>
    <Text testID="open" class="text-foreground">{opened() ? '开着' : '收着'}</Text>
  </View>
)

mount(() => (
  <If when={scope() !== undefined}>
    <If when={scope() !== 'no'} else={<Page />}>
      <OverlayScope main>
        <ErrorBoundary fallback={(error) => <Text testID="failed" class="text-foreground">{(error as Error).message}</Text>}>
          <If when={scope() === 'dialog'} else={<Page />}><Dialog open title="对话框" onClose={() => {}}><Page /></Dialog></If>
        </ErrorBoundary>
      </OverlayScope>
    </If>
  </If>
))
