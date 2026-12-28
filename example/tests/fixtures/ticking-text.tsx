import { View, mount, signal } from 'nsh'
import { Button, Pill, SeparatedText, TEXT_SIZE } from 'nacre-ui'

const seconds = signal(0)
const left = signal(60)
const overdue = signal(false)

mount(() => (
  <View class="flex-1 p-4 gap-4 bg-background">
    <SeparatedText testID="ticking" leading class={`${TEXT_SIZE.small} text-muted-foreground`} parts={['待回复 3', `最长等待 ${seconds()} 秒`, overdue() && '已超时', '香港']} />
    <SeparatedText testID="ticking-short" class={`w-80 truncate ${TEXT_SIZE.small} text-muted-foreground`} parts={['话后处理', `剩余 ${left()} 秒`]} />
    <Pill testID="ticking-pill" label={`剩余 ${left()} 秒`} />
    <Button testID="tick" onPress={() => seconds.set(seconds() + 1)}>tick</Button>
    <Button testID="tick-short" onPress={() => left.set(left() - 1)}>tick short</Button>
    <Button testID="overdue" onPress={() => overdue.set(!overdue())}>overdue</Button>
  </View>
))
