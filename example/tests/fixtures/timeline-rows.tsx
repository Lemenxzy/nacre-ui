import { View, mount } from 'nsh'
import { Timeline } from 'nacre-ui'
import type { TimelineItem } from 'nacre-ui'

const item = (id: string, prefix: string): TimelineItem => ({ id, testID: `${prefix}-${id}`, time: '14:20', title: `版本 ${id}`, content: '调整了流量占比' })

/** 同样两条：写成一个 Timeline，和长列表里一行放一个 */
mount(() => (
  <View class="flex-1 flex-row bg-background p-4 gap-6">
    <View class="w-60">
      <Timeline testID="whole" size="md" timePlacement="start" timeWidth={40} items={[item('a', 'whole'), item('b', 'whole')]} />
    </View>
    <View class="w-60" testID="rows">
      <Timeline size="md" timePlacement="start" timeWidth={40} continues items={[item('a', 'row')]} />
      <Timeline size="md" timePlacement="start" timeWidth={40} items={[item('b', 'row')]} />
    </View>
  </View>
))
