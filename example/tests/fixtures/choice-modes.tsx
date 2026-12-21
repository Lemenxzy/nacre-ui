import { Text, View, mount, signal } from 'nsh'
import { Button, ChoiceList } from 'nacre-ui'

mount(() => {
  const mode = signal<'single' | 'multiple' | 'tags'>('single')
  const value = signal<string[]>(['old'])
  const options = [{ value: 'a', label: '甲' }, { value: 'b', label: '乙' }, { value: 'c', label: '丙', disabled: true }]
  return (
    <View>
      <ChoiceList testID="choice" mode={mode()} value={value()} options={options} height={152}
        fallbackNames={{ old: '历史坐席' }} onChange={(next) => value.set(next)} placeholder="搜索" emptyText="无匹配" />
      <Text testID="selected">{value().join(',')}</Text>
      <Button testID="multiple" onPress={() => mode.set('multiple')}>多选</Button>
      <Button testID="tags" onPress={() => { mode.set('tags'); value.set(['old', 'c']) }}>已选标签</Button>
    </View>
  )
})
