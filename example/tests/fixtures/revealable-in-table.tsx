import { Text, View, mount, signal } from 'nsh'
import { QueryTable, RevealableValue } from 'nacre-ui'

/** 表格单元格里的脱敏值：眼睛和值在同一格，整行能点开。opened 记下点开了哪一行 */
type Row = { id: string; phone: string; plain: string }
const rows: Row[] = [{ id: 'T1', phone: '138****0001', plain: '13800000001' }, { id: 'T2', phone: '139****0002', plain: '13900000002' }]
const opened = signal('没点开')

function Phone(props: { row: Row; copyMode?: 'button' | 'text' }) {
  const masked = signal(true)
  return (
    <RevealableValue
      testID={`${props.copyMode ?? 'button'}-${props.row.id}`}
      value={masked() ? props.row.phone : props.row.plain}
      masked={masked()}
      onChange={(next) => masked.set(next)}
      toggleLabel={masked() ? '查看号码' : '隐藏号码'}
      copyable
      copyMode={props.copyMode}
      copyTestID={`copy-${props.copyMode ?? 'button'}-${props.row.id}`}
    />
  )
}

mount(() => (
  <View class="flex-1 gap-3 p-4">
    <View class="rounded-xl border border-border overflow-hidden" style={{ height: 240 }}>
      <QueryTable
        testID="table"
        columns={[
          { key: 'phone', title: '手机号', width: 220, render: (row) => <Phone row={row} /> },
          { key: 'plain', title: '点值复制', width: 220, render: (row) => <Phone row={row} copyMode="text" /> },
        ]}
        rows={rows}
        onOpen={(row) => opened.set(`点开 ${row.id}`)}
      />
    </View>
    <Text testID="opened">{opened()}</Text>
  </View>
))
