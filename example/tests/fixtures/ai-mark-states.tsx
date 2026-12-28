import { View, mount, signal } from 'nsh'
import { AiMark, Button, ShimmerText, TEXT_SIZE } from 'nacre-ui'

function AiMarkStatesFixture() {
  const started = signal(false)
  const chunks = signal(0)
  const finished = signal(false)
  const labeled = signal(false)
  const state = () => (finished() ? 'done' : started() && chunks() >= 0 ? 'think' : 'rest')
  return (
    <View class="flex-1 gap-2 p-4 items-start bg-background">
      <View class="flex-row items-center gap-2">
        <Each of={[0, 1, 2, 3, 4]}>{(i) => <AiMark testID={`mark-${i()}`} state={state()} />}</Each>
        <ShimmerText testID="label" text="Searching the knowledge base" loading={labeled()} class={TEXT_SIZE.small} />
      </View>
      <Button testID="start" onPress={() => started.set(true)}>Start</Button>
      <Button testID="chunk" onPress={() => chunks.update((n) => n + 1)}>Chunk</Button>
      <Button testID="label-toggle" onPress={() => labeled.update((on) => !on)}>Label</Button>
      <Button testID="finish" onPress={() => finished.set(true)}>Finish</Button>
    </View>
  )
}

mount(AiMarkStatesFixture)
