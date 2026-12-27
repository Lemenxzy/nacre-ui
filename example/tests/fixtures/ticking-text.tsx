import { View, mount, signal } from 'nsh'
import { Button, SeparatedText, TEXT_SIZE } from 'nacre-ui'

const seconds = signal(0)
const overdue = signal(false)

mount(() => (
  <View class="flex-1 p-4 gap-4 bg-background">
    <SeparatedText testID="ticking" leading class={`${TEXT_SIZE.small} text-muted-foreground`} parts={['待回复 3', `最长等待 ${seconds()} 秒`, overdue() && '已超时', '香港']} />
    <Button testID="tick" onPress={() => seconds.set(seconds() + 1)}>tick</Button>
    <Button testID="overdue" onPress={() => overdue.set(!overdue())}>overdue</Button>
  </View>
))
