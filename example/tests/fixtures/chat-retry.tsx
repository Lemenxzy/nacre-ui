import { Text, View, mount, signal } from 'nsh'
import { Button } from 'nacre-ui'
import { ChatDeliveryIndicator } from 'nacre-ui/chat'

/** 发送失败的消息点了重试：发送中 400ms，又失败 */
const sending = signal(false)
const tries = signal(0)
const others = signal(0)
mount(() => (
  <View class="flex-1 p-4 gap-3 bg-background items-start">
    <ChatDeliveryIndicator testID="mark" size="sm" status={sending() ? 'sending' : 'failed'} accessibilityLabel={sending() ? '发送中' : '发送失败'} retryLabel="重试"
      onRetry={() => {
        tries.update((n) => n + 1)
        sending.set(true)
        setTimeout(() => sending.set(false), 400)
      }} />
    <Button testID="next" onPress={() => others.update((n) => n + 1)}>下一个</Button>
    <Text testID="tries">{`tries ${tries()} others ${others()}`}</Text>
  </View>
))
