import { View, mount } from 'nsh'
import { RatioBar } from 'nacre-ui'

mount(() => (
  <View class="w-[200px]">
    <RatioBar testID="under" label="已用额度" ratio={-0.4} />
    <RatioBar testID="over" label="已用额度" ratio={1.2} />
  </View>
))
