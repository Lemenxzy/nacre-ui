import { AnimatedValue, Text, View, cleanup, host, mount, signal } from 'nsh'
import { Button } from 'nacre-ui'
import { icons, watch } from './watch-icons'

mount(() => {
  const up = signal(host.params.start === 'up')
  const toggle = () => up.update((v) => !v)
  watch('chevron-down', 'chevron-up')
  // viewStyle 读不到角度。只记第一枚箭头的目标，折返要用同一个动画值
  const angles = signal<number[]>([])
  const spring = AnimatedValue.prototype.spring
  let arrow: AnimatedValue | undefined
  AnimatedValue.prototype.spring = function (to, options) {
    arrow ??= this
    if (this === arrow) angles.update((list) => [...list, to])
    return spring.call(this, to, options)
  }
  cleanup(() => { AnimatedValue.prototype.spring = spring })
  return (
    <View class="flex-1 p-4 gap-3 items-start bg-background">
      <Button testID="toggle" variant="subtle" size="inline" iconColor="brand-text" trailingIcon={up() ? 'chevron-up' : 'chevron-down'} expanded={up()} {...(host.params.cover ? { loading: false } : {})} onPress={toggle}>更多</Button>
      <Button testID="fixed" variant="subtle" size="inline" iconColor="brand-text" trailingIcon="chevron-down">更多</Button>
      <Text testID="angles">{angles().join(' ') || '静止'}</Text>
      <Text testID="icons">{icons().sort().join(' ')}</Text>
    </View>
  )
})
