import { Text, View, host, mount, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, ContextMenuHost, RowActionsCell, SelectionBar, confirmDialog, confirmNear } from 'nacre-ui'
import type { RowAction } from 'nacre-ui'

/** 行操作的执行中状态：收进「…」的异步操作在 Promise 结束前不可再点，菜单重开、移到内联后同样；run 里自己先问一句的，问的时候不算执行 */
mount(() => {
  const runs = signal(0)
  const inline = signal(1)
  let finish: (() => void) | undefined
  let fail: (() => void) | undefined
  let anchor: ViewRef | undefined
  const rows = [{ id: 1 }, { id: 2 }]
  const current = signal(0)
  const actions: RowAction[] = [
    { key: 'view', label: '详情', run: () => {} },
    { key: 'edit', label: '编辑', run: () => {} },
    { key: 'note', label: '备注', run: () => {} },
    {
      key: 'sync',
      label: '同步',
      run: () => {
        runs.set(runs() + 1)
        return new Promise<void>((resolve) => (finish = resolve))
      },
    },
  ]
  const start = () => {
    runs.set(runs() + 1)
    return new Promise<void>((resolve, reject) => {
      finish = resolve
      fail = () => reject(new Error('failed'))
    })
  }
  // 确认框盖着按钮，结束和失败由测试发消息
  host.on('finish', () => finish?.())
  host.on('fail', () => fail?.())
  const question = { title: '停用这一条？', confirmLabel: '停用', testID: 'own' }
  /** 没用 confirm，在 run 里自己先问：居中的、贴着按钮的、带 onConfirm 的 */
  const asks: RowAction[] = [
    { key: 'disable', label: '停用', run: async () => { if (await confirmDialog(question)) await start() } },
    { key: 'archive', label: '归档', run: async () => { if (await confirmNear(anchor, question)) await start() } },
    { key: 'resend', label: '重发', run: () => confirmDialog({ ...question, onConfirm: start }) },
  ]
  const asked = [{ id: 'a' }, { id: 'b' }]
  return (
    <View class="flex-1 bg-background p-6 gap-3 items-start">
      <Text class="text-foreground">{`runs ${runs()}`}</Text>
      <Button testID="finish" onPress={() => finish?.()}>完成</Button>
      <Button testID="widen" onPress={() => inline.set(4)}>全部内联</Button>
      {/* 同一个格子换成另一行（翻页时表格按位置复用格子） */}
      <Button testID="next-row" onPress={() => current.set(1)}>换下一行</Button>
      <View class="w-80 h-8">
        <RowActionsCell actions={actions} inline={inline()} row={rows[current()]} testID="cell" />
      </View>
      {/* 自己摆的批量栏，没有说勾选的是哪几条 */}
      <View class="w-80 h-8">
        <SelectionBar actions={actions} count={1} onClear={() => {}} testID="bar" />
      </View>
      <View class="w-80 h-8">
        <RowActionsCell actions={asks} inline={3} row={asked[0]} testID="ask" />
      </View>
      <View class="w-80 h-8">
        <SelectionBar actions={asks.slice(0, 1)} rows={asked} count={2} onClear={() => {}} testID="ask-bar" />
      </View>
      <Button testID="anchor" viewRef={(node) => (anchor = node)}>贴着我</Button>
      <ContextMenuHost />
    </View>
  )
})
