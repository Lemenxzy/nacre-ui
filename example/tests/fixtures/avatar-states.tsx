import { Text, View, mount, signal } from 'nsh'
import { Avatar } from 'nacre-ui'

mount(() => {
  const presses = signal(0)
  const press = () => presses.update((n) => n + 1)
  return (
    <View class="flex-1 flex-row gap-3 p-4 bg-background">
      <Avatar testID="on" name="陈智源" size={36} accessibilityLabel="查看客户信息" pressed expanded onPress={press} />
      <Avatar testID="off" name="黄诗涵" size={36} accessibilityLabel="查看客户信息" disabled onPress={press} />
      <Text>{`按了 ${presses()} 次`}</Text>
    </View>
  )
})
