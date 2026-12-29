import { View, mount, signal } from 'nsh'
import { Button, QueryTable, createTableState } from 'nacre-ui'
import type { RowAction } from 'nacre-ui'

/** 三种列头（普通、可排序、数字）和一组带删除的批量操作；列宽刚好放下 13 号的列名 */
mount(() => {
  const compact = signal(false)
  const state = createTableState()
  const actions = (): RowAction[] => [
    { key: 'assign', label: '分配', run: () => {} },
    { key: 'delete', label: '删除', destructive: true, run: () => {} },
  ]
  return (
    <View class="flex-1 bg-background">
      <Button testID="compact" onPress={() => compact.set(true)}>紧凑</Button>
      <QueryTable
        testID="sized"
        state={state}
        density={compact() ? 'compact' : 'default'}
        columns={[
          { key: 'name', title: '客户昵称', autoFit: true },
          { key: 'created', title: '创建时间', autoFit: true, sortable: true },
          { key: 'count', title: '进线次数', width: 120, numeric: true },
        ]}
        rows={[{ name: '林', created: '昨天', count: '3' }, { name: '陈', created: '今天', count: '12' }]}
        sort={null}
        onSortChange={() => {}}
        rowActions={actions}
        inlineActions={2}
        selection={{ actions }}
      />
    </View>
  )
})
