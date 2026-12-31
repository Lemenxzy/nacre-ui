import { Text, View, mount, signal } from 'nsh'
import { Button, Tag } from 'nacre-ui'

const seconds = signal(10)
const custom = signal(false)

mount(() => (
  <View class="flex-1 p-4 gap-10 items-start bg-background">
    <View testID="box" style={{ width: 80 }}>
      <Tag testID="tag" variant="status" size="md" tone="warning" truncate label={`话后处理剩余 ${seconds()} 秒`} tooltip={custom() ? '写完小记再点完成' : undefined} />
    </View>
    <View style={{ width: 80 }}>
      <Tag testID="small" truncate label="默认尺寸的长标签文字" />
    </View>
    <Button testID="tick" onPress={() => seconds.set(seconds() - 1)}>tick</Button>
    <Button testID="later" onPress={() => { setTimeout(() => seconds.set(seconds() - 1), 2000) }}>later</Button>
    <Button testID="custom" onPress={() => custom.set(true)}>custom</Button>
    <Text testID="away">away</Text>
  </View>
))
