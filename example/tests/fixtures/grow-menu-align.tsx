import { View, mount, signal } from 'nsh'
import { Avatar, Button, GrowMenu, GrowMenuFooter } from 'nacre-ui'

/** 有的项带图标有的不带；底行分别放 24 和 28 的头像 */
const open = signal(false)
const large = signal(false)

mount(() => (
  <View class="flex-1 p-6 bg-background">
    <View class="flex-row gap-2">
      <Button testID="open-24" onPress={() => { large.set(false); open.set(true) }}>24</Button>
      <Button testID="open-28" onPress={() => { large.set(true); open.set(true) }}>28</Button>
    </View>
    <GrowMenu testID="menu" open={open()} onClose={() => open.set(false)} left={24} bottom={24} width={240}
      items={[
        { label: '带图标', icon: 'settings', onSelect: () => {} },
        { label: '不带图标', onSelect: () => {} },
        { label: '带状态', presence: 'online', onSelect: () => {} },
      ]}
      footer={<GrowMenuFooter testID="footer" leading={<Avatar testID="avatar" name="林嘉怡" size={large() ? 28 : 24} />} title="林嘉怡" subtitle="在线" onPress={() => open.set(false)} />}
    />
  </View>
))
