import { Text, View, createAnimatedValue, mount, signal } from 'nsh'
import { createSwap } from '../../../src/chartMotion'

/** 文字换内容的单独入口。「读透明度」把界面线程上的实际值写出来：headless 的 viewStyle 看不到动画值 */
const items = signal(['甲'])
const read = signal('')
const seen = signal('途中')
/** web 上没有动画在跑时，取透明度等不到回音；取值期间让它一直动着 */
const awake = createAnimatedValue(0)
function Page() {
  const swap = createSwap(items, () => '1', (a, b) => a.join() === b.join())
  const flip = () => {
    items.set(['乙'])
    setTimeout(() => items.set(['甲']), 30)
  }
  /** 每 25ms 交付一份内容相同的新数据，共 24 次 */
  const burst = () => {
    for (let k = 1; k <= 24; k++) setTimeout(() => items.set(['丁']), 25 * k)
  }
  /** 每 25ms 一份内容不同的新数据，共 24 次；途中三次记下实际的透明度和字 */
  const stream = () => {
    void awake.timing(1, { duration: 1000 })
    for (let k = 1; k <= 24; k++) setTimeout(() => items.set([`K${k}`]), 25 * k)
    for (const at of [420, 580, 710]) setTimeout(() => void swap.opacity.getValue().then((v) => seen.set(`${seen()} ${swap.shown().join().slice(1)}=${v.toFixed(2)}`)), at)
  }
  return (
    <View class="p-4 gap-4">
      <Text testID="flip" onPress={flip}>换过去又换回来</Text>
      <Text testID="change" onPress={() => items.set(['丙'])}>换一次</Text>
      <Text testID="burst" onPress={burst}>连续刷新</Text>
      <Text testID="stream" onPress={stream}>连续换不同的字</Text>
      <Text testID="read" onPress={() => void swap.opacity.getValue().then((v) => read.set(`${swap.shown().join()} ${v.toFixed(2)}`))}>读透明度</Text>
      <Text>{read()}</Text>
      <Text>{seen()}</Text>
      <View class="h-1 w-1" style={{ opacity: awake }} />
      <View style={{ opacity: swap.opacity }}>
        <Text>{swap.shown().join()}</Text>
      </View>
    </View>
  )
}
mount(() => <Page />)
