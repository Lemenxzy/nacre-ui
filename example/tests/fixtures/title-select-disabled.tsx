import { View, mount } from 'nsh'
import { PaneHeader } from 'nacre-ui'

// 标题切换禁用：按了不展开；读屏名的冒号跟着名字的语言
mount(() => (
  <View class="flex-1 p-4 bg-background">
    <PaneHeader
      titleSelect={{
        testID: 'source',
        accessibilityLabel: 'Message source',
        value: 'online',
        options: [{ value: 'online', label: 'Online' }, { value: 'call', label: 'Voicemails' }],
        onChange: () => {},
        disabled: true,
      }}
    />
  </View>
))
