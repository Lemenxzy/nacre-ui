import { Text, View, mount, signal } from 'nsh'
import { Button } from 'nacre-ui'
import { ChatBubble } from 'nacre-ui/chat'

mount(() => {
  const seekable = signal(false)
  const current = signal(false)
  return (
    <View>
      <Button testID="enable" onPress={() => seekable.update((enabled) => !enabled)}>切换录音</Button>
      <ChatBubble testID="line" side="incoming" selected={current()} accessibilityLabel="转写"
        onPress={seekable() ? () => current.update((value) => !value) : undefined}>
        <Text>转写</Text>
      </ChatBubble>
    </View>
  )
})
