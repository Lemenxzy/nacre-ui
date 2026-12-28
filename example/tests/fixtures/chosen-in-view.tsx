// 每种下拉都选着第 20 项，一屏放不下。页面自己也能滚：打开浮层不许带着页面一起滚
import { Scroll, Text, View, effect, mount, signal } from 'nsh'
import { Button, Cascader, ComboboxPopover, DropdownMenu, FilterBar, SelectMenu, SelectTrigger } from 'nacre-ui'
import type { FilterValues } from 'nacre-ui'

const options = Array.from({ length: 30 }, (_, i) => ({ value: `v${i + 1}`, label: `第 ${i + 1} 项` }))
const tree = [{ value: 'a', label: '大类', children: options.map((o) => ({ ...o, children: [] })) }]
const picked = signal('none')
const filters = signal<FilterValues>({ team: 'v20' })
/** 打开以后才回来的选项 */
const loaded = signal(false)
const say = (value: string) => picked.set(value)
/** 点开 0.3 秒以后选项才到 */
const lateTrigger = (open: () => boolean) => {
  effect(() => {
    if (open()) setTimeout(() => loaded.set(true), 300)
  })
  return <SelectTrigger testID="open-late" placeholder="" value="还在加载" accessibilityLabel="还在加载" />
}

mount(() => (
  <Scroll class="flex-1 bg-background" contentClass="p-4 gap-2 items-start">
    <Text testID="picked" class="text-foreground">{`picked ${picked()}`}</Text>
    <Text testID="filters" class="text-foreground">{`filters ${filters().team ?? ''}`}</Text>
    <SelectMenu testID="search" accessibilityLabel="能搜的" options={options} value="v20" onChange={say} trigger={<SelectTrigger testID="open-search" placeholder="" value="能搜的" accessibilityLabel="能搜的" />} />
    <SelectMenu testID="plain" searchable={false} accessibilityLabel="不能搜的" options={options} value="v20" onChange={say} trigger={<SelectTrigger testID="open-plain" placeholder="" value="不能搜的" accessibilityLabel="不能搜的" />} />
    <ComboboxPopover testID="several" title="选了几个" multiple options={options} value={['v29', 'v20']} onChange={() => {}} trigger={<SelectTrigger testID="open-several" placeholder="" value="选了几个" accessibilityLabel="选了几个" />} />
    <ComboboxPopover testID="empty" title="没选" multiple options={options} value={[]} onChange={() => {}} trigger={<SelectTrigger testID="open-empty" placeholder="" value="没选" accessibilityLabel="没选" />} />
    <ComboboxPopover testID="late" title="还在加载" loading={!loaded()} options={loaded() ? options : []} value={['v20']} onChange={([value]) => say(value)} trigger={lateTrigger} />
    <DropdownMenu testID="menu" items={() => options.map((o) => ({ key: o.value, label: o.label, checked: o.value === 'v20', onSelect: () => say(o.value) }))} trigger={<Button testID="open-menu">菜单</Button>} />
    <View class="w-40"><Cascader testID="cascader" label="级联" tree={tree} value={['a', 'v20']} onChange={(path) => say(path.join('/'))} /></View>
    <FilterBar fields={[{ key: 'team', label: '队列', type: 'tree', options }]} values={filters()} onChange={(next) => filters.set(next)} />
    <View style={{ height: 1600 }} />
  </Scroll>
))
