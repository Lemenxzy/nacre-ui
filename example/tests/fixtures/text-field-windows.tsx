import { Text, View, host, mount, signal } from 'nsh'
import type { InputRef } from 'nsh'
import { Window } from 'nsh/desktop'
import { Button, TextField } from 'nacre-ui'
import type { FieldSelection } from 'nacre-ui'

/** 主窗口里插变量，第二个窗口打开时把光标放进自己的输入框 */
const value = signal('你好，订单已发货')
const last = signal<FieldSelection>({ start: 0, end: 0 })
const second = signal(false)

host.on('second', () => {
  Window.open(
    () => (
      <View class="flex-1 bg-background p-4">
        <TextField testID="second-field" accessibilityLabel="搜索" autoFocus defaultValue="开户" onFocus={() => second.set(true)} />
      </View>
    ),
    { id: 'second', defaultSize: { width: 320, height: 200 } },
  )
})
host.on('back', () => Window.get('main')?.focus())
host.on('close', () => Window.get('second')?.close())

mount(() => {
  let node: InputRef | undefined
  const place = (at: FieldSelection) => {
    node?.focus()
    node?.setSelection(at.start, at.end)
  }
  return (
    <View class="flex-1 bg-background p-4 gap-3 items-start">
      <TextField testID="field" accessibilityLabel="模板" value={value()} onChange={(next) => value.set(next)} inputRef={(ref) => (node = ref)} onSelectionChange={(at) => last.set(at)} />
      <Button testID="start" onPress={() => place({ start: 3, end: 3 })}>光标放到第三个字后</Button>
      <Button testID="insert" onPress={() => {
        place(last())
        node?.insertText('{name}')
      }}>插入变量</Button>
      <Text testID="log">{`${last().start}-${last().end}`}</Text>
      <Text>{second() ? '第二个窗口在输入' : '只有主窗口'}</Text>
    </View>
  )
})
