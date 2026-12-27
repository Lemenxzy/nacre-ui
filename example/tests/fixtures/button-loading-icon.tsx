import { Text, View, mount, signal } from 'nsh'
import { AiMark, Button, IconButton } from 'nacre-ui'

function ButtonLoadingIconFixture() {
  const presses = signal(0)
  const loading = signal(true)
  const mark = () => <AiMark testID="custom" state="write" />
  return (
    <View class="flex-1 gap-2 p-4 items-start bg-background">
      <Button testID="button" icon="plus" loading={loading()} loadingIcon={mark} onPress={() => presses.update((n) => n + 1)}>Save</Button>
      <IconButton testID="icon-button" icon="refresh" label="Refresh" loading={loading()} loadingIcon={() => <AiMark testID="custom-icon" state="write" />} onPress={() => presses.update((n) => n + 1)} />
      <Text testID="presses">{String(presses())}</Text>
      <Button testID="done" onPress={() => loading.set(false)}>Done</Button>
    </View>
  )
}

mount(ButtonLoadingIconFixture)
