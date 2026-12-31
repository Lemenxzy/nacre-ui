import { Storage, Text, View, host, mount, signal } from 'nsh'
import type { ScrollRef, ViewRef } from 'nsh'
import { Button, Drawer, FloatingLayer, GrowMenu, OverlayScope, Popover, Presence, ScrollArea } from 'nacre-ui'

/**
 * 页面滚过以后，点空白处把浮层收起。上面一条 60 高的工具栏不跟着滚，里面有一块空白（blank），按了记一个「空」；下面是滚动区，打开浮层的按钮（go）在开头，后面垫着 2000 高。
 * `kind` 是 popover、plain（触发器直接写成元素）、float、grow 或 drawer。测试发 `to`，页面滚到那里；`at` 写着滚到了哪；发 `enter`，焦点放到浮层里的按钮上。
 * 发 `apart`，挂上一个没打开过的气泡，它的触发器是 go；再发一次就卸掉
 */
const kind = signal('')
void Storage.getItem('kind').then((value) => kind.set(value ?? ''))
const opened = signal(false)
const apart = signal(false)
const at = signal(0)
const log = signal('')
let page: ScrollRef | undefined
let go: ViewRef | undefined
let inside: ViewRef | undefined
const close = () => opened.set(false)
host.on('to', (y) => page?.scrollTo({ y: Number(y), animated: false }))
host.on('enter', () => inside?.focus())
host.on('apart', () => apart.update((on) => !on))

const Inside = () => <View class="p-4"><Button testID="inside" viewRef={(node) => { inside = node }} onPress={() => log.update((all) => all + '里')}>里面</Button></View>
const Go = (props: { ref?: (node: ViewRef) => void }) => (
  <Button testID="go" viewRef={(node) => { go = node; props.ref?.(node) }} onPress={() => opened.set(true)}>打开</Button>
)

mount(() => (
  <OverlayScope main>
    <View class="flex-1 bg-background">
      <View class="h-15 px-4 flex-row items-center gap-4">
        <Text testID="at" class="text-body text-foreground">{String(Math.round(at()))}</Text>
        <Text testID="log" class="text-body text-foreground">{log()}</Text>
        <View testID="blank" class="absolute top-2 w-20 h-10" focusable={false} style={{ left: 300 }} onPress={() => log.update((all) => all + '空')} />
      </View>
      <ScrollArea class="flex-1" scrollRef={(node) => { page = node }} scrollEventThrottle={16} onScroll={(e) => at.set(e.offset.y)}>
        <View class="p-4 items-start">
          <If when={kind() === 'popover'}><Popover testID="layer" open={opened()} onOpenChange={opened.set} trigger={({ ref }) => <Go ref={ref} />}><Inside /></Popover></If>
          <If when={kind() === 'plain'}><Popover testID="layer" open={opened()} onOpenChange={opened.set} trigger={<Button testID="go" onPress={() => opened.set(true)}>打开</Button>}><Inside /></Popover></If>
          <If when={kind() === 'float' || kind() === 'grow' || kind() === 'drawer'}><Go /></If>
          <View style={{ height: 2000 }} />
        </View>
      </ScrollArea>
      <If when={kind() === 'grow'}><GrowMenu testID="layer" open={opened()} onClose={close} width={200} left={420} bottom={80} focusFirst returnFocus={() => go} items={[{ label: '里面', onSelect: () => {} }]} /></If>
      <Presence when={opened() && (kind() === 'float' || kind() === 'drawer')}>
        {(_, leave) => kind() === 'float'
          ? <FloatingLayer testID="layer" leave={leave} position={{ left: 420, bottom: 80 }} returnFocus={() => go} onCancel={close} onPressOutside={close}><Inside /></FloatingLayer>
          : <Drawer testID="layer" width={360} minWidth={280} room={900} leave={leave} accessibilityLabel="详情" returnFocus={() => go} onDismiss={close}><Inside /></Drawer>}
      </Presence>
      <If when={apart()}><Popover open={false} onOpenChange={() => {}} trigger={({ ref }) => { if (go) ref(go); return <View /> }}><Inside /></Popover></If>
    </View>
  </OverlayScope>
))
