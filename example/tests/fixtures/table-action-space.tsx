import { Text, View, host, mount, signal } from 'nsh'
import { QueryTable, RowActionsCell, TEXT_SIZE } from 'nacre-ui'

const subject = '核对上月账单中的退款记录'
const width = signal(380)
const idWidth = signal(80)
const did = signal('')
const mode = signal('mixed')
const action = (key: string, label: string) => ({ key, label, run: () => { did.set('已执行' + label) } })
const view = action('view', '查看完整记录')
const edit = action('edit', '改')
const remove = action('remove', '删')
host.on('idWidth', (next) => idWidth.set(next as number))
host.on('width', (next) => width.set(next as number))
host.on('mode', (next) => mode.set(next as string))

mount(() => (
  <View class="flex-1 bg-surface items-start p-4 gap-4">
    <View style={{ width: width() }}>
      <QueryTable
        testID="t"
        columns={[{ key: 'id', title: '编号', width: idWidth() }, { key: 'subject', title: '事项', width: 120 }]}
        rows={[{ id: 'T001', subject: mode() === 'long' ? subject.repeat(3) : mode() === 'second' ? '核对账单' : subject }, { id: 'T002', subject: mode() === 'second' ? subject : '修改收件地址' }]}
        borderTop={false}
        sizing="content"
        inlineActions={1}
        actionsOverflow="strict"
        rowActions={(row) => row.id === 'T001' ? (mode() === 'menus' ? [view, remove] : [view]) : (mode() === 'plain' ? [edit] : [edit, remove])}
        onColumnResize={(key, next) => { if (key === 'id') idWidth.set(next) }}
      />
    </View>
    <Text testID="natural" class={`text-text-secondary ${TEXT_SIZE.body}`}>{subject}</Text>
    <View class="flex-row w-40"><RowActionsCell testID="reserved" actions={[edit]} moreSlot /></View>
    <View class="flex-row w-40"><RowActionsCell testID="plain" actions={[edit]} /></View>
    <Text>{did()}</Text>
  </View>
))
