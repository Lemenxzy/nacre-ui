import { Text, View, mount, signal } from 'nsh'
import { Button, QueryTable, TEXT_SIZE } from 'nacre-ui'

/** 单击打开的表格行里放着置灰、加载中的勾选框、按钮和行操作：按在它们身上不打开这一行 */
type Row = { id: string; name: string; locked: boolean }
mount(() => {
  const log = signal<string[]>([])
  const add = (what: string) => log.set([...log(), what])
  const loading = signal(false)
  const rows: Row[] = [{ id: 'a', name: '第一行', locked: true }, { id: 'b', name: '第二行', locked: false }]
  return (
    <View class="flex-1 bg-background p-4 gap-3">
      <Text testID="log" class={`${TEXT_SIZE.small} text-foreground`}>{log().join(' ') || '-'}</Text>
      <QueryTable testID="t" rows={rows} selection={{ actions: () => [], canSelect: (row) => !row.locked }}
        columns={[
          { key: 'name', title: '名称', width: 140, render: (row) => <Text class={`${TEXT_SIZE.body} text-foreground`}>{row.name}</Text> },
          { key: 'cell', title: '按钮', width: 100, render: (row) => <Button testID={`cell-${row.id}`} size="xs" disabled={row.locked} onPress={() => add(`cell-${row.id}`)}>启用</Button> },
          { key: 'busy', title: '同步', width: 100, render: (row) => <Button testID={`busy-${row.id}`} size="xs" loading={loading()} onPress={() => { add(`busy-${row.id}`); loading.set(true) }}>同步</Button> },
        ]}
        rowActions={(row) => [{ key: 'edit', label: '编辑', disabled: row.locked, run: () => add(`edit-${row.id}`) }]}
        onOpen={(row) => add(`open-${row.id}`)} />
    </View>
  )
})
