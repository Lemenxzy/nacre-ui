import { View, mount } from 'nsh'
import { QueryTable } from 'nacre-ui'

const LONG = '客户说入金以后一直没有到账，已经联系银行核对过两次'
/** 列宽的几种给法，各配放得下和放不下的字。`lilt` 是窄字母，按字数估会以为放不下 */
const row = { id: '1', name: '林嘉怡', plain: '已开户', plainLong: `甲${LONG}`, fit: '2026/11/06 09:00:00', sized: `乙${LONG}`, lilt: 'illi-illi-illi-illi', lines: `丙${LONG}${LONG}${LONG}` }

mount(() => (
  <View class="flex-1 p-3 bg-background">
    <View style={{ height: 160 }}>
      <QueryTable
        testID="table"
        rows={[row]}
        rowKey={(one) => one.id}
        columns={[
          { key: 'name', title: '客户' },
          { key: 'plain', title: '状态' },
          { key: 'plainLong', title: '小结' },
          { key: 'fit', title: '时间', autoFit: true },
          { key: 'sized', title: '备注', width: 140 },
          { key: 'lilt', title: '编号', width: 120 },
          { key: 'lines', title: '经过', width: 160, lines: 2 },
        ]}
      />
    </View>
  </View>
))
