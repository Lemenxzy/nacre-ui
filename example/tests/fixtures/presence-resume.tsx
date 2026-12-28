import { Text, View, mount, signal } from 'nsh'
import { Button, MOTION, Presence, presenceMotion } from 'nacre-ui'
import type { Leave } from 'nacre-ui'

const open = signal(true)
const builds = signal(0)
/** 按「看」时记下此刻真正画出来的透明度和缩放 */
const seen = signal('')
let look = () => {}

function Notice(props: { leave: Leave }) {
  const motion = presenceMotion(props.leave, { enter: MOTION.popIn, exit: () => MOTION.popOut })
  const touched = signal(0)
  builds.update((n) => n + 1)
  look = () => void Promise.all([motion.opacity.getValue(), motion.scale.getValue()]).then((all) => seen.set(all.join(' ')))
  return (
    <View testID="notice" class="self-start p-4 bg-muted" style={motion.style}>
      <Button testID="touch" onPress={() => touched.update((n) => n + 1)}>{`按过 ${touched()}`}</Button>
    </View>
  )
}

mount(() => (
  <View class="flex-1 p-4 gap-4 bg-background">
    <Button testID="toggle" onPress={() => open.update((on) => !on)}>开关</Button>
    <Button testID="look" onPress={() => look()}>看</Button>
    <Text testID="seen">{seen()}</Text>
    <Text testID="builds" class="text-body text-foreground">{`第 ${builds()} 份`}</Text>
    <Presence when={open()}>{(_, leave) => <Notice leave={leave} />}</Presence>
  </View>
))
