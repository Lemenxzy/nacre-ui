import { View, mount } from 'nsh'
import { GrowMenu } from 'nacre-ui'

mount(() => (
  <View class="flex-1 p-6 bg-background">
    <GrowMenu testID="menu" open onClose={() => {}} left={24} bottom={24} width={260}
      items={[
        { label: '大陆热线', checked: true, onSelect: () => {} },
        { label: '香港热线', checked: false, onSelect: () => {} },
        { type: 'separator' },
        { label: '离线', submenu: [{ label: '在线', onSelect: () => {} }] },
        { label: '拨号…', shortcut: '⌃⌘N', onSelect: () => {} },
      ]}
    />
  </View>
))
