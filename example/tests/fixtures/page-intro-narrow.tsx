import { Text, View, mount } from 'nsh'
import { PageIntro, Segmented } from 'nacre-ui'

// 同一个页面开头放在两种宽里：宽的 aside 在标题行右端；窄的放不下，aside 落到标题下面一行
const intro = (id: string) => (
  <PageIntro
    testID={id}
    title="Good afternoon, 林嘉怡"
    detail={['Thu, November 5', 'VIP 客服组', '港股组']}
    aside={
      <View class="flex-row items-center gap-4">
        <Text>Updates every 15 s</Text>
        <Segmented testID={`${id}-range`} value="today" onChange={() => {}} options={[{ value: 'today', label: 'Today' }, { value: 'yesterday', label: 'Yesterday' }, { value: 'week', label: 'Last 7 days' }]} />
      </View>
    }
  />
)

mount(() => (
  <View class="flex-1 p-4 gap-8 bg-background">
    <View style={{ width: 1100 }}>{intro('wide')}</View>
    <View style={{ width: 600 }}>{intro('narrow')}</View>
  </View>
))
