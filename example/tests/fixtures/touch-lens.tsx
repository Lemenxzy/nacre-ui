import { Text, View, mount, signal } from 'nsh'
import { Button } from 'nacre-ui'
import { createLens } from '../../../src/touch/lens'

// 底部导航的选中块：切到另一格，滑到一半时来一条未读（整份 tabs 换新），停稳后读它的位置和放大的倍数
const tabs = signal([{ value: 'chat', count: 0 }, { value: 'more', count: 0 }])
const value = signal('chat')
const read = signal('')

mount(() => {
  const lens = createLens(() => tabs().findIndex((tab) => tab.value === value()), () => 80)
  const look = () => void Promise.all([lens.translateX.getValue(), lens.scale.getValue()]).then((got) => read.set(got.map((n) => n.toFixed(2)).join(' / ')))
  return (
    <View class="flex-1 gap-3 p-4 bg-background">
      <View class="w-20 h-10 rounded-full bg-muted" style={lens.style} />
      <Button testID="switch" onPress={() => {
        value.update((v) => (v === 'chat' ? 'more' : 'chat'))
        setTimeout(() => tabs.update((list) => list.map((tab) => ({ ...tab, count: tab.count + 1 }))), 40)
      }}>切换</Button>
      <Button testID="look" onPress={look}>看</Button>
      <Text testID="lens">{read()}</Text>
    </View>
  )
})
