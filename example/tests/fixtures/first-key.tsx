// 五种下拉，最后一项都禁用。选中了谁写在 picked 上
import { Text, View, mount, signal } from 'nsh'
import { Button, Cascader, ComboboxPopover, DropdownMenu, SelectMenu, SelectTrigger } from 'nacre-ui'

const picked = signal('none')
const NAMES = ['甲', '乙', '丙', '丁']
const options = NAMES.map((name) => ({ value: name, label: name, disabled: name === '丁' }))
const say = (name: string) => picked.set(name)

mount(() => (
  <View class="flex-1 bg-background p-4 gap-2 items-start">
    <Text testID="picked" class="text-foreground">{`picked ${picked()}`}</Text>
    <SelectMenu testID="one" accessibilityLabel="选一个" searchable={false} options={options} value="" onChange={say} trigger={<SelectTrigger testID="select" placeholder="选一个" value={null} accessibilityLabel="选一个" />} />
    <ComboboxPopover testID="short" title="短名单" searchable={false} options={options} value={[]} onChange={(values) => say(values[0])} trigger={<SelectTrigger testID="combobox" placeholder="短名单" value={null} accessibilityLabel="短名单" />} />
    <ComboboxPopover testID="long" title="能搜的" searchable options={options} value={[]} onChange={(values) => say(values[0])} trigger={<SelectTrigger testID="combobox-search" placeholder="能搜的" value={null} accessibilityLabel="能搜的" />} />
    <DropdownMenu items={() => options.map((o) => ({ key: o.value, label: o.label, disabled: o.disabled, onSelect: () => say(o.value) }))} trigger={<Button testID="menu">更多</Button>} />
    {/* 级联没有禁用项，最后一项就是丙 */}
    <View class="w-40"><Cascader testID="cascader" label="分类" tree={NAMES.slice(0, 3).map((name) => ({ value: name, label: name, children: [] }))} value={[]} onChange={(path) => say(path[0])} /></View>
  </View>
))
