import { View, Text, mount, signal } from 'nsh'
import { ChatBubble, ChatMessage } from 'nacre-ui/chat'

const mode = signal<'flash' | 'hit' | null>(null)
mount(() => (
  <View class="p-6 gap-3 flex-1 bg-background">
    <View>
      <ChatMessage testID="loc-prev" side="incoming" first last={false} inset={21} avatarSize={0}>
        <ChatBubble testID="loc-prev-bubble" side="incoming" first last={false}>
          <Text>新股申购什么时候出结果？</Text>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage testID="loc-row" side="incoming" first={false} last inset={21} avatarSize={0} highlighted={mode()}>
        <ChatBubble testID="loc-bubble" side="incoming" first={false} last>
        <Text>那中签率大概多少？</Text>
        </ChatBubble>
      </ChatMessage>
    </View>
    <View testID="loc-flash" role="button" onPress={() => mode.set('flash')}><Text>flash</Text></View>
    <View testID="loc-hit" role="button" onPress={() => mode.set('hit')}><Text>hit</Text></View>
  </View>
))
