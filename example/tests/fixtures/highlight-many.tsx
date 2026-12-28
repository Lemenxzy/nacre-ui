import { View, mount } from 'nsh'
import { Highlight, TEXT_SIZE } from 'nacre-ui'

/** 命中 60 处，一行、两行都放不下 */
const LONG = Array.from({ length: 60 }, (_, i) => `a${i}`).join(' ')

function Fixture() {
  return (
    <View class="p-6 gap-4 bg-background" style={{ width: 420 }}>
      <Highlight testID="many-one" class={`${TEXT_SIZE.body} text-foreground`} text={LONG} keyword="a" />
      <Highlight testID="many-two" lines={2} class={`${TEXT_SIZE.body} text-foreground`} text={LONG} keyword="a" />
    </View>
  )
}

mount(() => <Fixture />)
