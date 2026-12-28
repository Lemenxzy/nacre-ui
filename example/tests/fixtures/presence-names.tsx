import { Text, View, mount } from 'nsh'
import { PresenceDot } from 'nacre-ui'

mount(() => (
  <View class="flex-1 gap-3 p-4 bg-background">
    <PresenceDot testID="named" kind="online" accessibilityLabel="在线" />
    <View class="flex-row items-center gap-1.5">
      <PresenceDot testID="silent" kind="online" />
      <Text class="text-foreground">在线</Text>
    </View>
  </View>
))
