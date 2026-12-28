import { Text, View, host, mount, signal } from 'nsh'
import { SearchField, TEXT_SIZE } from 'nacre-ui'

// 框的宽由测试定；natural 是占位字单独排开的宽
const TEXT = '请输入姓名、昵称、分组'
const width = signal(400)
host.on('width', (value) => width.set(value as number))

mount(() => (
  <View class="flex-1 bg-background p-4 gap-3">
    <View class="flex-row">
      <Text testID="natural" class={`shrink-0 ${TEXT_SIZE.body}`}>{TEXT}</Text>
    </View>
    <View style={{ width: width() }}>
      <SearchField testID="fit" value="" placeholder={TEXT} onChange={() => {}} />
    </View>
  </View>
))
