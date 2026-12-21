import { View, mount, signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre-ui'

/** 没有选项的下拉：「暂无选项」在浮层里上下左右居中 */
const value = signal<string | null>(null)

mount(() => (
  <View class="flex-1 bg-background p-4">
    <View class="w-80">
      <SelectMenu
        testID="empty-select"
        accessibilityLabel="分类"
        options={[]}
        value={value() ?? ''}
        block
        onChange={(v) => value.set(v)}
        trigger={(open) => <SelectTrigger testID="empty-select-trigger" expanded={open()} block value="" />}
      />
    </View>
  </View>
))
