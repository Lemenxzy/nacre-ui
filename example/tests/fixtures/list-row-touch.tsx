import { Text, View, mount, signal } from 'nsh'
import { ListRow } from 'nacre-ui'

/** 触控端定高行：布局 32，点击区由 hitSlop 补到 44 */
mount(() => {
  const presses = signal(0)
  return (
    <View class="flex-1 bg-background px-4 py-20 gap-20">
      <ListRow testID="touch-fixed" size="sm" height={32} title="定高紧凑行" onPress={() => presses.update((n) => n + 1)} />
      <Text>{`按到 ${presses()} 次`}</Text>
    </View>
  )
})
