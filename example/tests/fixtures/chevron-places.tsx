import { AnimatedValue, Text, View, cleanup, host, mount, signal } from 'nsh'
import { FilterBar, GrowMenu, SidebarGroup, TreeEditor } from 'nacre-ui'
import { icons, watch } from './watch-icons'

const fields = ['创建时间', '处理时间', '结束时间', '更新时间', '回复时间'].map((label, i) => ({ key: String(i), label, type: 'dateRange' as const }))
const options = [{ value: 'cs', label: '客服' }, { value: 'hk', label: '香港', parent: 'cs' }]

function Example() {
  switch (host.params.place) {
    case 'sidebar':
      return <SidebarGroup testID="group" title="会话" collapsible defaultOpen={false}><Text class="text-body text-foreground">待回复</Text></SidebarGroup>
    case 'menu':
      return <GrowMenu testID="menu" open onClose={() => {}} left={16} bottom={16} width={220} items={[{ label: '分配', submenu: [{ label: '客服', onSelect: () => {} }] }]} />
    case 'more':
      return <FilterBar fields={fields} values={{}} onChange={() => {}} />
    default:
      return <TreeEditor autoFocus={false} field={{ key: 'team', label: '团队', type: 'tree', options }} value="" onChange={() => {}} onDone={() => {}} />
  }
}

mount(() => {
  watch('chevron-right', 'chevron-down', 'chevron-up')
  // viewStyle 读不到旋转。记下同一个动画值两次转到哪，原来的动画照跑
  const angles = signal<number[]>([])
  const spring = AnimatedValue.prototype.spring
  let arrow: AnimatedValue | undefined
  AnimatedValue.prototype.spring = function (to, options) {
    arrow ??= this
    if (this === arrow) angles.update((list) => [...list, to])
    return spring.call(this, to, options)
  }
  cleanup(() => { AnimatedValue.prototype.spring = spring })
  return (
    <View class="flex-1 p-4 gap-3 bg-background">
      <Text testID="angles">{angles().join(' ') || '静止'}</Text>
      <Text testID="icons">{[...new Set(icons())].join(' ')}</Text>
      <Example />
    </View>
  )
})
