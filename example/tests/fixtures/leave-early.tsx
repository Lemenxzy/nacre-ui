import { Storage, Text, View, host, mount, signal } from 'nsh'
import { Button, CommandPalette, Dialog, MediaViewer, PopLayer, Presence, Switch, ToastHost, toast } from 'nacre-ui'

/** 进场还没播完就关：一种浮层一屏。底是纯黑、浮层是白的（看图是黑的，底换成白），看一个点的明暗就知道它有多实 */
const kind = signal('')
void Storage.getItem('case').then((value) => kind.set(value ?? ''))
const open = signal(false)
const on = signal(false)
let shown = false
const go = () => {
  if (kind() === 'toast') {
    if (shown) toast.dismiss('early')
    else toast.show({ key: 'early', message: '已复制', duration: 60000 })
    shown = !shown
  }
  if (kind() === 'switch') on.update((now) => !now)
  open.update((now) => !now)
}
host.on('flip', go)
const is = (name: string) => kind() === name && open()

mount(() => (
  <View class="flex-1 p-4 items-start gap-4" style={{ backgroundColor: kind() === 'viewer' || kind() === 'switch' ? '#ffffff' : '#000000' }}>
    <Button testID="go" onPress={go}>开关</Button>
    <Text testID="state">{open() ? '开' : '关'}</Text>
    <If when={kind() === 'switch'}><Switch testID="switch" accessibilityLabel="上线" checked={on()} onChange={on.set} /></If>
    <Presence when={is('pop')}>
      {(_, leave) => <PopLayer leave={leave} class="w-80"><View testID="pop" class="self-stretch" style={{ height: 120, backgroundColor: '#ffffff' }} /></PopLayer>}
    </Presence>
    <Dialog testID="dialog" open={is('dialog')} onClose={go} title="转派" footer={<Button onPress={go}>好</Button>} />
    <CommandPalette testID="palette" width={360} open={is('palette')} onClose={go} items={[]} onSelect={() => {}} />
    <MediaViewer index={is('viewer') ? 0 : null} onIndexChange={() => {}} onClose={go} items={[{ key: 'a', kind: 'image', src: '', title: '图' }]} />
    <ToastHost />
  </View>
))
