import { Text, View, mount, signal } from 'nsh'
import type { InputRef, ViewRef } from 'nsh'
import { Button, FloatingLayer, Presence, TextField } from 'nacre-ui'

/** 浮层收起时焦点去哪：跟着按钮的、停靠在窗口边上的、点外面就收起的各一个，外面还有一个输入框。焦点进了浮层，页面上写「焦点在浮层里」 */
const near = signal(false)
const docked = signal(false)
const light = signal(false)
const muted = signal(0)
const lightAnchor = signal<ViewRef | undefined>(undefined)
const note = signal('')
const inside = signal(false)
const anchor = signal<ViewRef | undefined>(undefined)
let entry: ViewRef | undefined
let field: InputRef | undefined
const watched = { onFocusIn: () => inside.set(true), onFocusOut: () => inside.set(false) }

mount(() => (
  <View class="flex-1 pt-24 px-8 gap-3 items-start bg-background">
    <Button testID="near" viewRef={(node) => anchor.set(node)} onPress={() => near.update((open) => !open)}>跟着按钮</Button>
    <Button testID="docked" viewRef={(node) => (entry = node)} onPress={() => docked.update((open) => !open)}>停靠在边上</Button>
    <TextField testID="outside" accessibilityLabel="外面的输入框" class="w-40" inputRef={(node) => (field = node)} value={note()} onChange={note.set} />
    <View testID="blank" onPress={() => {}}><Text>空白处</Text></View>
    <Button testID="to-outside" onPress={() => field?.focus()}>去外面的输入框</Button>
    <Button testID="light" viewRef={(node) => lightAnchor.set(node)} onPress={() => light.update((open) => !open)}>点外面就收起</Button>
    <Text>{inside() ? '焦点在浮层里' : '焦点在外面'}</Text>
    <Text>{`静音 ${muted()} 次`}</Text>
    <Presence when={light() && lightAnchor()}>
      {(at, leave) => (
        <FloatingLayer testID="light-layer" position={{ anchor: at(), placement: 'right' }} leave={leave} onCancel={() => light.set(false)} onPressOutside={() => light.set(false)}>
          <View {...watched}><Button testID="mute" onPress={() => muted.update((n) => n + 1)}>静音</Button></View>
        </FloatingLayer>
      )}
    </Presence>
    <Presence when={near() && anchor()}>
      {(at, leave) => (
        <FloatingLayer testID="near-layer" variant="compact" position={{ anchor: at(), placement: 'top' }} leave={leave} onCancel={() => near.set(false)}>
          <View {...watched}><Button onPress={() => near.set(false)}>复制</Button></View>
        </FloatingLayer>
      )}
    </Presence>
    <Presence when={docked()}>
      {(_, leave) => (
        <FloatingLayer testID="docked-layer" position={{ left: 240, bottom: 16 }} leave={leave} returnFocus={() => entry} onCancel={() => docked.set(false)}>
          <View {...watched}><Button onPress={() => docked.set(false)}>知道了</Button></View>
        </FloatingLayer>
      )}
    </Presence>
  </View>
))
