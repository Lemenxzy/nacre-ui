import { Text, View, mount, signal } from 'nsh'
import { Button, QueryTable, TEXT_SIZE } from 'nacre-ui'

/**
 * 两边有固定列的表格，中间列放着置灰的按钮：没滚动时「右下」压在右固定列底下，横向滚过去后「左下」压在左固定列底下。
 * 固定列特意不写在最前、最后，验证按列判断时列序没有错位
 */
type Row = { id: string; name: string }
mount(() => {
  const log = signal<string[]>([])
  const add = (what: string) => log.set([...log(), what])
  const rows: Row[] = [{ id: 'a', name: '第一行' }, { id: 'b', name: '第二行' }]
  const off = (id: string) => <Button testID={id} size="xs" disabled>启用</Button>
  return (
    <View class="flex-1 bg-background p-4 gap-3">
      <Text testID="log" class={`${TEXT_SIZE.small} text-foreground`}>{log().join(' ') || '-'}</Text>
      <QueryTable testID="t" rows={rows}
        columns={[
          { key: 'left', title: '左下', width: 120, render: (row) => off(`left-${row.id}`) },
          { key: 'state', title: '状态', width: 120, fixed: 'right', render: (row) => <View class="flex-row items-center gap-2"><Text testID={`state-${row.id}`} class={`${TEXT_SIZE.body} text-foreground`}>进行中</Text>{off(`state-off-${row.id}`)}</View> },
          { key: 'gap', title: '间隔', width: 60, render: () => <Text class={`${TEXT_SIZE.body} text-foreground`}>-</Text> },
          { key: 'name', title: '名称', width: 160, fixed: 'left', render: (row) => <View class="flex-row items-center gap-2"><Text testID={`name-${row.id}`} class={`${TEXT_SIZE.body} text-foreground`}>{row.name}</Text>{off(`name-off-${row.id}`)}</View> },
          { key: 'right', title: '右下', width: 400, render: (row) => off(`right-${row.id}`) },
        ]}
        onOpen={(row) => add(`open-${row.id}`)} />
    </View>
  )
})
