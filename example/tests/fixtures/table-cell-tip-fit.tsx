import { Text, View, host, mount, platform, signal } from 'nsh'
import { QueryTable, TEXT_SIZE } from 'nacre-ui'

// 按内容定宽的几列都量得比字窄：首列画 500 字重，金额画等宽数字，都比定宽时量的宽；`note` 只有最后一行长，头一次定宽量不到那么远。
// 不同系统给中西文间隔留的宽度不同，表格下方另排一行相同的字，量这台机器上实际需要的宽度。
const mixed = '入金 1,111.11 HKD'
const mixedWidth = host.params.mixedWidth
const measure = signal(false)
host.on('measure', () => measure.set(true))
const rows = Array.from({ length: 600 }, (_, i) => ({
  id: String(i),
  name: i === 0 ? 'Alexander Hamilton' : i === 599 ? '末行' : 'Ann',
  money: i === 0 ? '1,118,210.15' : '20.00',
  note: i === 599 ? '客户说入金以后一直没有到账，已经联系银行核对过两次' : '已回访',
  broken: i === 0 ? '已打过\n没接' : '',
  party: i === 0 ? '🎉🎉🎉🎉🎉🎉🎉🎉' : '',
  mark: i === 0 ? '✅ 已开户\n' : '',
  mixed: i === 0 ? mixed : '',
  cheer: i === 0 ? '客户🎉🎉🎉🎉' : '',
  plain: i === 0 ? '银行说这笔钱已经退回' : '',
}))

mount(() => (
  <View class="flex-1 p-3 bg-background">
    <Text testID="os">{platform.os}</Text>
    <View style={{ height: 300 }}>
      <QueryTable
        testID="table"
        rows={rows}
        rowKey={(one) => one.id}
        columns={[
          { key: 'name', title: '客户', autoFit: true },
          { key: 'money', title: '金额', autoFit: true, numeric: true },
          { key: 'note', title: '小结', autoFit: true },
          { key: 'broken', title: '回访' },
          { key: 'party', title: '心情' },
          { key: 'mark', title: '状态' },
          { key: 'mixed', title: '入账', ...(typeof mixedWidth === 'number' ? { width: mixedWidth } : { autoFit: true }) },
          { key: 'cheer', title: '反馈' },
          { key: 'plain', title: '进度', autoFit: true },
          { key: 'rest', title: '' },
        ]}
      />
    </View>
    <If when={measure()}>
      <View class="items-start">
        <Text testID="mixed-natural" class={`${TEXT_SIZE.body} text-foreground`}>{mixed}</Text>
      </View>
    </If>
  </View>
))
