import { Text, View, mount, signal } from 'nsh'
import { Button, RowActionsCell, SelectionBar } from 'nacre-ui'
import type { RowAction } from 'nacre-ui'

/** 行操作的执行中状态：收进「…」的异步操作在 Promise 结束前不可再点，菜单重开、移到内联后同样 */
mount(() => {
  const runs = signal(0)
  const inline = signal(1)
  let finish: (() => void) | undefined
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
    </View>
  )
})
