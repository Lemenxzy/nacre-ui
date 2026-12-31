import '../../gallery/enableTouchPreview'
import { View, host, mount, signal } from 'nsh'
import { StatCard, StatCardGroup } from 'nacre-ui'

const width = signal(254)
host.on('width', (next) => width.set(Number(next)))
mount(() => (
  <View class="flex-1 items-start bg-plane">
    <View style={{ width: width() }}>
      <StatCardGroup testID="row">
        <StatCard testID="left" title="Messages to date" value="123,456,789" />
        <StatCard testID="right" title="Chats handled" value="1,284" />
      </StatCardGroup>
      <StatCardGroup testID="wrap" class="flex-wrap">
        <StatCard testID="first" delta={{ trend: 'up', label: '+5.0%' }} title="Messages to date" value="123,456,789" />
        <StatCard testID="next" title="Chats handled" value="1,284" />
      </StatCardGroup>
      <StatCard testID="single" title="Chats handled" value="1,284" />
    </View>
  </View>
))
