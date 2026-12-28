import { Text, View, host, mount, signal } from 'nsh'
import { ContextMenuHost, QueryTable, actionMenu, openContextMenu } from 'nacre-ui'
import type { RowAction, RowActionConfirm } from 'nacre-ui'

/** 每条记录、每个操作都用同一句话问，只有记录和操作的 key 分得出是哪一个；气泡的 testID 写明是哪一个。接口由测试应答（reply，先问的先回） */
type Row = { id: string; name: string }

mount(() => {
  const rows = signal<Row[]>([{ id: 'a', name: '甲组' }, { id: 'b', name: '乙组' }, { id: 'd', name: '丁组' }])
  const calls = signal<string[]>([])
  const waiting: (() => void)[] = []
  const request = (name: string) => {
    calls.set([...calls(), name])
    return new Promise<void>((resolve) => waiting.push(resolve))
  }
  host.on('reply', () => waiting.shift()?.())
  // 后台刷新：第一行换成了另一条记录，位置不变
  host.on('replace', () => rows.set([{ id: 'c', name: '丙组' }, { id: 'b', name: '乙组' }, { id: 'd', name: '丁组' }]))
  const actionsOf = (id: string, variant?: RowActionConfirm['variant']): RowAction[] =>
    ['view', 'stop', 'reset'].map((key) => ({
      key,
      label: key,
      confirm: { title: '是否继续？', description: '影响当前记录。', testID: `${id}-${key}`, variant },
      run: () => request(`${id}-${key}`),
    }))
  // 不经过右键，直接选菜单里的一项（快捷键、应用自己的列表）；loose 是没告诉菜单是哪条记录
  host.on('choose', (data) => {
    const { id, key, at, loose } = data as { id: string; key: string; at?: { x: number; y: number }; loose?: boolean }
    actionMenu(actionsOf(id), loose ? undefined : `list:${id}`, at).find((item) => item.label === key)?.onSelect?.()
  })
  return (
    <View class="flex-1 bg-background p-4 gap-3">
      <Text class="text-foreground">{`calls ${calls().join(', ')}`}</Text>
      <View class="h-80">
        <QueryTable
          testID="table"
          columns={[{ key: 'name', title: '名称', width: 200 }]}
          rows={rows()}
          rowActions={(row) => actionsOf(row.id)}
          inlineActions={1}
          selection={{ actions: (selected) => actionsOf(selected.map((row) => row.id).join('')) }}
          onRowContextMenu={(row, _index, at) => void openContextMenu(actionMenu(actionsOf(row.id), row, at), at)}
        />
      </View>
      <ContextMenuHost />
    </View>
  )
})
