import { Text, View, mount, signal } from 'nsh'
import { Button, MediaButton } from 'nacre-ui'

/** 图还没到时按下、到了以后再按下 */
function Fixture() {
  const loading = signal(true)
  const pressed = signal(0)
  return (
    <View class="flex-1 p-4 gap-2 bg-background">
      <MediaButton testID="picture" accessibilityLabel="合同.png" loading={loading()} width={48} height={48} onPress={() => pressed.set(pressed() + 1)}>
        <View class="w-full h-full bg-chart-2" />
      </MediaButton>
      <Button testID="arrived" size="xs" onPress={() => loading.set(false)}>到了</Button>
      <Text>{`按过 ${pressed()} 次`}</Text>
    </View>
  )
}

mount(() => <Fixture />)
