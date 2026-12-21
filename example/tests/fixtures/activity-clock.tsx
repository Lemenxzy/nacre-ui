import { Text, View, effect, mount, signal } from 'nsh'
import { Activity, useClock } from 'nacre-ui'

const active = signal(true)
/** 时钟的值抄到 Activity 外面（失活时里面的字不画、读不到） */
const seen = signal(0)

function Ticker() {
  const now = useClock(1000)
  effect(() => seen.set(Math.floor(now() / 1000)))
  return <View />
}

mount(() => (
  <View class="p-4 gap-2 flex-1 bg-background">
    <View testID="toggle" role="button" onPress={() => active.set(!active())}><Text>toggle</Text></View>
    <Text testID="tick">{String(seen())}</Text>
    <View class="relative h-10">
      <Activity active={active()}><Ticker /></Activity>
    </View>
  </View>
))
