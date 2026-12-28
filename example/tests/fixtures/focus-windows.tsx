import { Text, View, host, mount, signal } from 'nsh'
import type { InputRef } from 'nsh'
import { Window, currentWindow } from 'nsh/desktop'
import { CommandPalette, ContextMenuHost, OverlayScope, TextField } from 'nacre-ui'

/** 两个窗口各有一个输入框，主窗口还能打开命令面板。焦点放在哪、哪个窗口在前面，由测试发消息定 */
const palette = signal(false)
host.on('palette', () => palette.set(true))

function Root(props: { name: string }) {
  const win = currentWindow()
  const name = props.name
  const value = signal('')
  let input: InputRef | undefined
  host.on(`activate-${name}`, () => win.focus())
  host.on(`focus-${name}`, () => input?.focus())
  return (
    <OverlayScope main={name === 'main'} focused={() => win.state()?.focused !== false} onFocusRequest={() => win.focus()}>
      <View class="flex-1 p-4 gap-2 bg-background">
        <Text testID={`typed-${name}`}>{value()}</Text>
        <TextField testID={`field-${name}`} accessibilityLabel="姓名" inputRef={(node) => { input = node }} value={value()} onChange={value.set} />
        <If when={name === 'main'}>
          <CommandPalette testID="palette" open={palette()} items={[{ id: 'a', label: '甲' }]} onSelect={() => {}} onClose={() => palette.set(false)} />
        </If>
        <ContextMenuHost />
      </View>
    </OverlayScope>
  )
}

mount(() => {
  setTimeout(() => Window.open(() => <Root name="child" />, { id: 'child', defaultSize: { width: 400, height: 300 } }), 0)
  return <Root name="main" />
})
