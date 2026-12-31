import { View, mount, signal } from 'nsh'
import { Badge, Pager } from 'nacre-ui'

const page = signal(18)

mount(() => (
  <View class="flex-1 p-4 gap-3 bg-background">
    <View class="flex-row"><Badge testID="count" count={page()} accessibilityLabel={`未读 ${page()}`} /></View>
    <Pager testID="list" page={page()} pageSize={10} total={420} onPage={page.set} />
  </View>
))
