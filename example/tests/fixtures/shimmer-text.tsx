import { Text, View, mount, signal } from 'nsh'
import { Button, Shimmer, ShimmerText, TEXT_SIZE } from 'nacre-ui'

const LONG = 'Searching the knowledge base for withdrawal rules and recent answers'
const CASES = [['short', 'Thinking', ''], ['wrapped', LONG, ''], ['cut', LONG, 'truncate'], ['clamped', LONG, 'line-clamp-2']] as const

function ShimmerTextFixture() {
  const active = signal(true)
  return (
    <View class="flex-1 gap-2 p-4 items-start bg-background">
      <Button testID="toggle" onPress={() => active.update((on) => !on)}>Toggle</Button>
      <Each of={CASES}>
        {(item) => (
          <View class="w-40 gap-1 items-start">
            <Text testID={`plain-${item()[0]}`} class={`${TEXT_SIZE.small} ${item()[2]}`}>{item()[1]}</Text>
            <ShimmerText testID={item()[0]} text={item()[1]} loading={active()} class={`${TEXT_SIZE.small} ${item()[2]}`} />
          </View>
        )}
      </Each>
      {/* 旧名 active 只为兼容留着 */}
      <ShimmerText testID="old-text" text="Thinking" active={active()} class={TEXT_SIZE.small} />
      <Shimmer testID="old-band" active={active()} class="w-40"><Text class={TEXT_SIZE.small}>Withdrawal progress</Text></Shimmer>
    </View>
  )
}

mount(ShimmerTextFixture)
