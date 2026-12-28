import { Text, View, host, mount, signal } from 'nsh'
import { Activity, Button, ContextMenuHost, QueryTable, TextField, ToastHost, actionMenu, openContextMenu } from 'nacre-ui'
import type { RowAction } from 'nacre-ui'
import { asked } from '../../../src/table/rowRuns'

/** 表格行操作的确认：轻的贴着按钮或「更多」弹气泡，重的居中对话框；接口由测试应答（宿主消息 reply，带 reason 就是失败） */
type Row = { id: string; name: string }

mount(() => {
  const rows = signal<Row[]>([{ id: 'a', name: '售后' }, { id: 'b', name: '开户' }, { id: 'c', name: '出入金' }])
  const calls = signal<string[]>([])
  const note = signal('')
  const loading = signal(false)
  const waiting: { resolve: () => void; reject: (error: Error) => void }[] = []
  host.on('reply', (data) => {
    const reason = (data as { reason?: string }).reason
    const next = waiting.shift()
    if (reason === undefined) next?.resolve()
    else next?.reject(new Error(reason))
  })
  // 后台刷新：内容变了的行，表格会重建它的格子
  host.on('rename', () => {
    rows.set(rows().map((row) => ({ ...row, name: `${row.name}组` })))
    apart.set(null)
  })
  host.on('drop', (data) => rows.set(rows().filter((row) => row.id !== (data as { id: string }).id)))
  // 后台刷新：同样的内容、新的行对象，格子不重建
  host.on('refresh', () => rows.set(rows().map((row) => ({ ...row }))))
  /** 第二张表画同一批行；先各自加载时是另一批对象，改名之后共用一份 */
  const mirrored = signal(false)
  const apart = signal<Row[] | null>(null)
  const shown = signal(true)
  const visible = signal(true)
  host.on('mirror', (data) => {
    if ((data as { apart?: boolean }).apart) apart.set(rows().map((row) => ({ ...row })))
    mirrored.set(true)
  })
  // 第一张表直接换上第二张表手里的那批对象
  host.on('adopt', () => rows.set(apart() ?? rows()))
  host.on('leave', () => shown.set(false))
  // 保活的页面：切走时表格还在，只是看不见
  host.on('page', (data) => visible.set((data as { visible: boolean }).visible))
  const request = (name: string) => {
    calls.set([...calls(), name])
    return new Promise<void>((resolve, reject) => waiting.push({ resolve, reject }))
  }
  const errorText = (error: unknown) => (error as Error).message
  const actions = (row: Row): RowAction[] => [
    { key: 'view', label: '详情', run: () => calls.set([...calls(), `view ${row.id}`]) },
    { key: 'stop', label: '停用', confirm: { title: `停用「${row.name}」？`, errorText }, run: () => request(`stop ${row.id}`) },
    {
      key: 'remove',
      label: '删除',
      destructive: true,
      confirm: { title: `删除「${row.name}」？`, description: '删除后不可恢复。', errorText },
      run: async () => {
        await request(`remove ${row.id}`)
        rows.set(rows().filter((other) => other.id !== row.id))
      },
    },
    {
      key: 'purge',
      label: '清空',
      destructive: true,
      confirm: { variant: 'dialog', title: `清空「${row.name}」？`, confirmLabel: '全部清空', checkbox: { label: '同时删除附件' }, errorText },
      run: (checked) => request(`purge ${row.id} ${String(checked)}`),
    },
    { key: 'sync', label: '同步', run: () => request(`sync ${row.id}`) },
  ]
  const batch = (selected: Row[]): RowAction[] => {
    const ids = selected.map((row) => row.id).join('')
    return [
      { key: 'remove', label: '批量删除', destructive: true, confirm: { title: `删除选中的 ${selected.length} 条？`, errorText }, run: () => request(`batch ${ids}`) },
      { key: 'sync', label: '批量同步', confirm: { title: `同步选中的 ${selected.length} 条？`, errorText }, run: () => request(`sync-batch ${ids}`) },
    ]
  }
  const rowMenu = (row: Row, _index: number, at: { x: number; y: number }) => void openContextMenu(actionMenu(actions(row), row, at), at)
  // 不是表格的列表也用行操作的右键菜单，行给的是字符串
  host.on('list-menu', (data) => {
    const at = data as { x: number; y: number }
    const row = rows()[0]
    if (row) void openContextMenu(actionMenu(actions(row), `list:${row.id}`, at), at)
  })
  // 确认开着时，同一条记录从别处（另一个窗口、快捷键）执行了同步
  host.on('sync', (data) => {
    const row = rows().find((other) => other.id === (data as { id: string }).id)
    if (row) actionMenu(actions(row), row).find((item) => item.label === '同步')?.onSelect?.()
  })
  return (
    <View class="flex-1 bg-background p-4 gap-3">
      <Text testID="calls" class="text-foreground">{`calls ${calls().join(', ')}`}</Text>
      <View class="flex-row gap-2">
        <Button testID="toggle-loading" onPress={() => loading.set(!loading())}>加载中</Button>
        <Button testID="refresh" onPress={() => rows.set(rows().map((row) => ({ ...row })))}>后台刷新</Button>
        <TextField testID="note" class="w-40" accessibilityLabel="备注" value={note()} onChange={note.set} />
        {/* 还有几个确认拿着按钮的引用 */}
        <Text testID="asked" class="text-foreground">{`asked ${asked().length}`}</Text>
      </View>
      <If when={shown()}>
        <Activity active={visible()} class="h-60">
          <QueryTable
            testID="table"
            columns={[{ key: 'name', title: '名称', width: 200 }]}
            rows={rows()}
            loading={loading()}
            rowActions={actions}
            inlineActions={2}
            onOpen={(row) => calls.set([...calls(), `open ${row.id}`])}
            openOnPress={false}
            selection={{ actions: batch }}
            onRowContextMenu={rowMenu}
          />
        </Activity>
      </If>
      <If when={mirrored()}>
        <View class="h-60">
          <QueryTable
            testID="mirror"
            columns={[{ key: 'name', title: '名称', width: 200 }]}
            rows={apart() ?? rows()}
            rowActions={actions}
            inlineActions={2}
            onOpen={(row) => calls.set([...calls(), `mirror-open ${row.id}`])}
            openOnPress={false}
            selection={{ actions: batch }}
            onRowContextMenu={rowMenu}
          />
        </View>
      </If>
      <ContextMenuHost />
      <ToastHost />
    </View>
  )
})
