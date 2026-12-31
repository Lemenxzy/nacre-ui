import { View, mount, signal } from 'nsh'
import { Button, CheckMark, RadioMark } from 'nacre-ui'

const on = signal(false), mixed = signal(false)

mount(() => (
  <View class="flex-1 p-4 gap-4 bg-background items-start">
    <View class="flex-row gap-4">
      <View testID="check"><CheckMark checked={on()} /></View>
      <View testID="mixed"><CheckMark checked={on()} mixed={mixed()} /></View>
      <View testID="radio"><RadioMark checked={on()} /></View>
      {/* 一打开就勾着、选着的 */}
      <View testID="check-early"><CheckMark checked /></View>
      <View testID="radio-early"><RadioMark checked /></View>
    </View>
    <View class="flex-row gap-2">
      <Button testID="toggle" onPress={() => on.update((v) => !v)}>切换</Button>
      <Button testID="half" onPress={() => mixed.update((v) => !v)}>半选</Button>
    </View>
  </View>
))
