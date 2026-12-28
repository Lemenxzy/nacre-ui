import { Text, View, mount, signal } from 'nsh'
import { Button, PaneStack } from 'nacre-ui'

mount(() => {
  const item = signal<string | null>(null)
  const backs = signal(0)
  const interrupt = (next: string | null) => {
    item.set(next)
    setTimeout(() => item.set('B'), 50)
  }
  return (
    <View class="flex-1">
      <Button testID="switch" onPress={() => item.set('B')}>B</Button>
      <Text testID="backs">{backs()}</Text>
      <PaneStack
        class="flex-1"
        testID="stack"
        value={item()}
        base={<Button testID="list" onPress={() => interrupt('A')}>A</Button>}
      >
        {(value, settled) => (
          <View testID="detail" class="flex-1">
            <Button testID="back" onPress={() => { backs.update((n) => n + 1); item.set(null) }}>Back</Button>
            <Button testID="reopen" onPress={() => interrupt(null)}>Reopen</Button>
            <If when={settled()}>
              <Text testID="ready">{`Selected ${value()}`}</Text>
            </If>
          </View>
        )}
      </PaneStack>
    </View>
  )
})
