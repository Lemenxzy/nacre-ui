import { View, mount } from 'nsh'
import { CheckBox } from 'nacre-ui'

mount(() => (
  <View class="flex-1 bg-background p-4 items-start">
    <CheckBox testID="half" accessibilityLabel="全选" checked={false} mixed onChange={() => {}} />
  </View>
))
