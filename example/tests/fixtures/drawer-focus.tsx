import { Text, View, host, mount, signal } from 'nsh'
import type { InputRef, ViewRef } from 'nsh'
import { Button, Drawer, DrawerHeader, Presence, TextField } from 'nacre-ui'

/** 抽屉的焦点和键盘改宽：打开它的按钮、能不能改宽、里面有没有输入框都能切 */
const opened = signal(false)
const width = signal(360)
const resizable = signal(true)
const withField = signal(false)
const inner = signal('')
const outer = signal('')
let trigger: ViewRef | undefined
let outside: InputRef | undefined
// 不动鼠标就撤掉把手：点按钮的话，焦点先被带走
host.on('fixed', () => resizable.set(false))

mount(() => (
  <View class="flex-1 bg-background">
    <View class="p-4 gap-2 items-start">
      <Button testID="open" viewRef={(node) => (trigger = node)} onPress={() => opened.set(true)}>open</Button>
      <Button testID="shut" onPress={() => opened.set(false)}>shut</Button>
      <Button testID="fixed" onPress={() => resizable.set(false)}>fixed</Button>
      <Button testID="with-field" onPress={() => withField.set(true)}>with field</Button>
      <TextField testID="outside-field" accessibilityLabel="外面的输入框" class="w-40" inputRef={(node) => (outside = node)} value={outer()} onChange={outer.set} />
      <Button testID="go-outside" onPress={() => outside?.focus()}>go outside</Button>
      <Text>{`宽 ${width()}`}</Text>
    </View>
    <Presence when={opened()}>
      {(_, leave) => (
        <Drawer
          testID="drawer"
          width={width()}
          minWidth={280}
          room={900}
          leave={leave}
          returnFocus={() => trigger}
          onDismiss={(why) => why === 'cancel' && opened.set(false)}
          onWidthChange={resizable() ? (next) => width.set(next) : undefined}
        >
          <DrawerHeader title="会话详情" closeLabel="关闭" onClose={() => opened.set(false)} />
          <View class="p-4 gap-2 items-start">
            <Button testID="inside">inside</Button>
            <If when={withField()}>
              <TextField testID="field" accessibilityLabel="备注" class="w-40" value={inner()} onChange={inner.set} />
            </If>
          </View>
        </Drawer>
      )}
    </Presence>
  </View>
))
