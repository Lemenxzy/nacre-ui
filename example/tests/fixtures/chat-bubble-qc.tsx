import { View, Text, mount, signal } from 'nsh'
import { ChatBubble } from 'nacre-ui/chat'

// 质检结果晚到：消息先按无描边排好，结果回来后才加描边
const hit = signal(false)
mount(() => (
  <View class="p-6 gap-3 flex-1 bg-background items-start">
    <ChatBubble testID="qc-bubble" side="outgoing" borderClass={hit() ? 'border-destructive' : undefined}>
      <Text>稍后我把链接发给您</Text>
    </ChatBubble>
    <View testID="qc-arrive" role="button" onPress={() => hit.set(true)}><Text>arrive</Text></View>
  </View>
))
