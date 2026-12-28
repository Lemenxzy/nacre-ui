import { Text, View, host, mount, signal } from 'nsh'
import { Button, Dialog, DropdownMenu, Popover, QueryTable, SelectMenu } from 'nacre-ui'
import type { RowAction } from 'nacre-ui'

/**
 * 一上来没有当前行的表格：行尾「更多」，和自己画的菜单、下拉、对话框三列。
 * `where` 表格放在哪（page / dialog / popover）；`plain` 只有文字列，Tab 直接落在表格上；`actionsOnly` 文字列加行尾操作
 */
type Row = { id: string; name: string }

mount(() => {
  const where = String(host.params.where ?? 'page')
  const plain = host.params.plain === true
  const actionsOnly = host.params.actionsOnly === true
  const rows: Row[] = [{ id: 'a', name: '售后' }, { id: 'b', name: '开户' }, { id: 'c', name: '出入金' }]
  const last = signal('-')
  const shown = signal(false)
  const editing = signal('')
  const actions = (row: Row): RowAction[] => ['view 详情', 'copy 复制', 'archive 归档', 'export 导出'].map((entry) => {
    const [key, label] = entry.split(' ') as [string, string]
    return { key, label, run: () => last.set(`${key} ${row.id}`) }
  })
  const Table = () => (
    <View class="h-80 w-180 max-w-full">
      <QueryTable
        testID="table"
        columns={[
          { key: 'name', title: '名称', width: 120 },
          ...(plain || actionsOnly ? [] : [
            {
              key: 'status',
              title: '状态',
              width: 110,
              render: (row: Row) => (
                <DropdownMenu
                  items={() => [{ label: '停用', onSelect: () => last.set(`停用 ${row.id}`) }]}
                  trigger={<Button testID={`status-${row.id}`} size="xs">启用中</Button>}
                />
              ),
            },
            {
              key: 'level',
              title: '级别',
              width: 110,
              render: (row: Row) => (
                <SelectMenu
                  testID={`level-list-${row.id}`}
                  accessibilityLabel={`级别 ${row.name}`}
                  trigger={<Button testID={`level-${row.id}`} size="xs">普通</Button>}
                  value="normal"
                  onChange={(value) => last.set(`${value} ${row.id}`)}
                  options={[{ value: 'normal', label: '普通' }, { value: 'urgent', label: '紧急' }]}
                />
              ),
            },
            {
              key: 'edit',
              title: '备注',
              width: 110,
              render: (row: Row) => (
                <View>
                  <Button testID={`edit-${row.id}`} size="xs" onPress={() => editing.set(row.id)}>编辑</Button>
                  <Dialog testID="edit" open={editing() === row.id} onClose={() => editing.set('')} title={`编辑 ${row.name}`} footer={<Button testID="edit-ok" onPress={() => editing.set('')}>好</Button>} />
                </View>
              ),
            },
          ]),
        ]}
        rows={rows}
        onOpen={plain ? (row) => last.set(`打开 ${row.id}`) : undefined}
        rowActions={plain ? undefined : actions}
        inlineActions={1}
      />
    </View>
  )
  return (
    <View class="flex-1 bg-background p-4 gap-3">
      <View class="flex-row gap-2">
        <Button testID="before" onPress={() => shown.set(true)}>前面的按钮</Button>
        <Text class="text-foreground">{last()}</Text>
      </View>
      <If when={where === 'page'}><Table /></If>
      <If when={where === 'dialog'}><Dialog testID="outer" open={shown()} onClose={() => shown.set(false)} title="导入明细" width={800}><Table /></Dialog></If>
      <If when={where === 'popover'}><Popover testID="outer" open={shown()} onOpenChange={shown.set} trigger={<Button testID="anchor">明细</Button>}><Table /></Popover></If>
    </View>
  )
})
