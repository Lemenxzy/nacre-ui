import { Text, View, host, mount, signal } from 'nsh'
import { Button, SkinnedCalendar } from 'nacre-ui'

const shown = signal(false)

// 停表时回调不会执行，能分清是撤掉了还是等着下一帧
const frames = signal(0)
const pending = new Set<number>()
const request = requestAnimationFrame
const cancel = cancelAnimationFrame
globalThis.requestAnimationFrame = (callback) => {
  const id = request((time) => {
    pending.delete(id)
    frames.set(pending.size)
    callback(time)
  })
  pending.add(id)
  frames.set(pending.size)
  return id
}
globalThis.cancelAnimationFrame = (id) => {
  if (id !== undefined) pending.delete(id)
  frames.set(pending.size)
  cancel(id)
}

// 模拟换月后，标题报上来的月份还没来得及汇总，日历就被关掉
const enqueue = queueMicrotask
const held: (() => void)[] = []
let hold = false
globalThis.queueMicrotask = (callback) => {
  if (hold) held.push(callback)
  else enqueue(callback)
}
const release = () => {
  hold = false
  for (const task of held.splice(0)) enqueue(task)
}

mount(() => (
  <View class="flex-1 items-start gap-3 p-4 bg-background">
    <View class="flex-row gap-2">
      <Button testID="show" onPress={() => shown.set(true)}>打开日历</Button>
      <Button testID="hold" onPress={() => { hold = true }}>暂缓</Button>
      <Button testID="release" onPress={release}>继续</Button>
      <Button testID="close" onPress={() => { shown.set(false); release() }}>关闭</Button>
      <Text testID="frames">{String(frames())}</Text>
    </View>
    <If when={shown()}>
      <SkinnedCalendar testID="month" numberOfMonths={host.params.multi ? 2 : 1} value={null} defaultMonth="2026-03-01" onChange={() => {}} />
    </If>
  </View>
))
