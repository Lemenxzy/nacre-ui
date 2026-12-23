import { Text, View, effect, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Window, currentWindow } from 'nsh/desktop'
import { Button, ContextMenuHost, OverlayScope, ToastHost, confirmAt, confirmDialog, confirmNear, openContextMenu, toast, useOverlayWindow } from 'nacre-ui'
import type { ViewRef } from 'nsh'

/** 主窗口加两个子窗口：各自的确认框、右键菜单和提示；`log-*` 记下每个窗口里触发的结果 */
const log = signal<Record<string, string>>({})
const note = (id: string, value: string) => log.update((all) => ({ ...all, [id]: value }))
const answer = (id: string) => (ok: boolean) => note(id, ok ? 'yes' : 'no')

function Root(props: { id: string; main?: boolean; children?: JSX.Element }) {
  const win = currentWindow()
  return (
    <OverlayScope main={props.main} class="flex-1 bg-background" testID={`root-${props.id}`} focused={() => win.state()?.focused !== false} onFocusRequest={() => win.focus()}>
      {props.children}
      <ContextMenuHost />
      <ToastHost />
    </OverlayScope>
  )
}

function Panel(props: { id: string; width: number }) {
  const overlay = useOverlayWindow()
  const win = currentWindow()
  const id = props.id
  let near: ViewRef | undefined
  const ask = (window?: typeof overlay) => void confirmDialog({ testID: `dialog-${id}`, title: `dialog ${id}`, window }).then(answer(id))
  return (
    // 宽度不同，浮层落在哪个窗口能从坐标看出来
    <View class="gap-2 p-4" style={{ width: props.width }}>
      <View
        testID={`target-${id}`}
        class="h-10 bg-card"
        onContextMenu={(e) => {
          const at = e.pagePosition
          void openContextMenu([{ label: `remove ${id}`, onSelect: () => void confirmAt(at, { testID: `at-${id}`, title: `at ${id}` }).then(answer(id)) }], at).then(() => note(`menu-${id}`, 'closed'))
        }}
      >
        <Text>{id}</Text>
      </View>
      <Button testID={`ask-${id}`} onPress={() => ask()}>ask</Button>
      <Button testID={`focus-${id}`} onPress={() => {}}>focus</Button>
      <Button testID={`later-${id}`} onPress={() => setTimeout(() => ask(), 300)}>later</Button>
      <Button testID={`later-own-${id}`} onPress={() => setTimeout(() => ask(overlay), 300)}>later own</Button>
      <Button testID={`main-${id}`} onPress={() => void confirmDialog({ testID: 'dialog-app', title: 'app', window: 'main' }).then(answer('app'))}>main</Button>
      <Button testID={`near-${id}`} viewRef={(node) => (near = node)} onPress={() => void confirmNear(near, { testID: `at-${id}`, title: `near ${id}` }).then(answer(id))}>near</Button>
      <Button testID={`toast-${id}`} onPress={() => toast.show({ message: `toast ${id}` })}>toast</Button>
      <Button testID={`close-${id}`} onPress={() => win.close()}>close</Button>
      <Button testID={`menu-of-a-${id}`} onPress={() => setTimeout(() => void openContextMenu([{ label: 'pointer', onSelect: () => {} }], { x: 40, y: 40 }), 1000)}>pointer menu</Button>
      <Text testID={`focused-${id}`}>{`${id} ${win.state()?.focused ? 'focused' : 'blurred'}`}</Text>
    </View>
  )
}

mount(() => {
  const ready = signal(false)
  setTimeout(() => ready.set(true), 0)
  effect(() => {
    if (!ready()) return
    for (const id of ['a', 'b']) {
      Window.open(() => <Root id={id}><Panel id={id} width={300} /></Root>, { id, defaultSize: { width: id === 'a' ? 500 : 700, height: 460 } })
    }
  })
  return (
    <Root id="main" main>
      <Panel id="main" width={300} />
      <Text testID="log">{Object.entries(log()).map(([k, v]) => `${k}=${v}`).sort().join(' ') || '-'}</Text>
    </Root>
  )
})
