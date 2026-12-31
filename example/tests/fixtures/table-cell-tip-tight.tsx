import { Text, View, mount, platform } from 'nsh'
import { QueryTable } from 'nacre-ui'

// 网页上量出来刚好放得下、画出来却是省略号的两格：`count` 没写宽，留给字的是 96，字量出来差不到 1 就满；
// `reason` 两行，折行的地方和按字数估的不一样。`tab` 有制表符，放得下也弹：它画多宽估不准。
// `word`、`wrap` 两行，按总宽算放得下，画出来要三行：长单词断不开，逗号不能放到行首，前一行都空出一截。
// `nbsp` 两行，金额里是不换行空格，整个金额断不开，画出来也要三行
const row = { id: '1', name: '林嘉怡', count: '已添加 {count} 個', reason: 'No failure reason available', tab: '入金\t100', word: 'Paid authentication fees', wrap: '转接失败，请重试', nbsp: 'Paid 10\u00a0000\u00a0000\u00a0000\u00a0HKD today', short: '已开户' }

mount(() => (
  <View class="flex-1 p-3 bg-background">
    <Text testID="os">{platform.os}</Text>
    <View style={{ height: 160 }}>
      <QueryTable
        testID="table"
        density="compact"
        rows={[row]}
        rowKey={(one) => one.id}
        columns={[
          { key: 'name', title: '客户' },
          { key: 'count', title: '结果' },
          { key: 'reason', title: '原因', width: 120, lines: 2 },
          { key: 'tab', title: '金额', width: 200 },
          { key: 'word', title: '备注', width: 120, lines: 2 },
          { key: 'wrap', title: '回访', width: 82, lines: 2 },
          { key: 'nbsp', title: '到账', width: 164, lines: 2 },
          { key: 'short', title: '状态' },
          { key: 'rest', title: '' },
        ]}
      />
    </View>
  </View>
))
