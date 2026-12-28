import { Text, View, host, mount, signal } from 'nsh'
import { Window, currentWindow } from 'nsh/desktop'
import { Button, ContextMenuHost, OverlayScope, QueryTable, RowActionsCell, ToastHost, confirmDialog, useOverlayWindow } from 'nacre-ui'
import type { RowAction } from 'nacre-ui'

/** 两个窗口画着同一条记录，各有一张表：各自开着确认、换成别的确认之后才失败；接口由测试应答（宿主消息 reply，带 reason 就是失败） */
const record = { id: 'a' }
const people = [{ id: 'x', name: '售后' }, { id: 'y', name: '开户' }]
const calls = signal<string[]>([])
const result = signal('-')
const waiting: { resolve: () => void; reject: (error: Error) => void }[] = []
host.on('reply', (data) => {
  const reason = (data as { reason?: string }).reason
  const next = waiting.shift()
  if (reason === undefined) next?.resolve()
  else next?.reject(new Error(reason))
})
const request = (name: string) => {
  calls.set([...calls(), name])
  return new Promise<void>((resolve, reject) => waiting.push({ resolve, reject }))
}

function Panel(props: { name: string }) {
  const window = useOverlayWindow()
  const name = props.name
  const actions: RowAction[] = [{ key: 'purge', label: '清空', confirm: { variant: 'dialog', title: '清空？', testID: `purge-${name}` }, run: () => request(name) }]
  // 两个窗口问话不一样，用 key 说明是同一件事
  host.on(`keyed-${name}`, () => void confirmDialog({ title: `清空 ${name}`, testID: `keyed-${name}`, key: 'purge:a', window, onConfirm: () => request(name), errorText: (error) => (error as Error).message }).then((ok) => result.set(`${name}:${ok}`)))
  host.on(`replace-${name}`, () => void confirmDialog({ title: '后问的', testID: `next-${name}`, window }))
  return (
    <View class="p-4 gap-2 items-start">
      <Text class="text-foreground">{`${name} calls ${calls().join(',')} result ${result()}`}</Text>
      <RowActionsCell testID={`row-${name}`} row={record} actions={actions} />
      <Button testID={`ask-${name}`} onPress={() => void confirmDialog({ title: '先问的', testID: `ask-${name}-dialog`, window, onConfirm: () => request(name), errorText: (error) => (error as Error).message }).then((ok) => result.set(String(ok)))}>
        询问
      </Button>
      <Button testID={`focus-${name}`} onPress={() => {}}>聚焦</Button>
      <View class="w-80 h-40">
        <QueryTable testID={`table-${name}`} columns={[{ key: 'name', title: '名称', width: 160 }]} rows={people} rowActions={() => actions} onOpen={(row) => calls.set([...calls(), `${name}-open-${row.id}`])} openOnPress={false} />
      </View>
    </View>
  )
}

function Root(props: { name: string }) {
  const win = currentWindow()
  // 切窗口不动窗口里的焦点
  host.on(`activate-${props.name}`, () => win.focus())
  return (
    <OverlayScope main={props.name === 'main'} focused={() => win.state()?.focused !== false} onFocusRequest={() => win.focus()}>
      <View class="flex-1 bg-background">
        <Panel name={props.name} />
        <ContextMenuHost />
        <ToastHost />
      </View>
    </OverlayScope>
  )
}

mount(() => {
  setTimeout(() => Window.open(() => <Root name="child" />, { id: 'child', defaultSize: { width: 540, height: 480 } }), 0)
  return <Root name="main" />
})
