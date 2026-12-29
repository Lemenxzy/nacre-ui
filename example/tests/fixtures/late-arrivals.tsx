import { Text, View, mount, signal } from 'nsh'
import { Button } from 'nacre-ui'

/** 两种「不在当拍出来」的东西：过几帧才排好的，和画面空闲以后才到点的 */
const rows = signal(0)
const late = signal(false)
const fill = () => {
  rows.set(rows() + 1)
  if (rows() < 12) requestAnimationFrame(fill)
}

mount(() => (
  <View class="flex-1 gap-2 p-4 items-start bg-background">
    <Button testID="later" onPress={() => { setTimeout(() => late.set(true), 60) }}>稍后</Button>
    <Button testID="fill" onPress={() => { requestAnimationFrame(fill) }}>铺行</Button>
    <Text>{`已铺 ${rows()} 行`}</Text>
    {late() ? <Text>迟到的提示</Text> : null}
  </View>
))
