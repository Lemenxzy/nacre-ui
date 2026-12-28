import { View, mount } from 'nsh'
import { CommandPalette } from 'nacre-ui'

/** 窗口高由测试定：结果多到要滚，窗口又矮 */
const items = Array.from({ length: 20 }, (_, i) => ({ id: `row-${i + 1}`, label: `第 ${i + 1} 条` }))

mount(() => (
  <View class="flex-1 bg-background">
    <CommandPalette open testID="short" accessibilityLabel="搜索" placeholder="搜索" items={items} onSelect={() => {}} onClose={() => {}} />
  </View>
))
