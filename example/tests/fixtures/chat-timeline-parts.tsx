import { Text, View, mount, signal } from 'nsh'
import { Avatar, Button } from 'nacre-ui'
import { ChatBubble, ChatJumpToLatestButton, ChatMessage, ChatTimelineSkeleton } from 'nacre-ui/chat'

/** 加载占位和真实消息放在一样宽的两栏里比位置；下面一颗回到底部，过一会儿来新消息 */
const fresh = signal(0)
const presses = signal(0)
mount(() => (
  <View class="flex-1 p-4 gap-4 bg-background">
    <View class="flex-row gap-4">
      <View class="w-80 h-70" testID="loading"><ChatTimelineSkeleton testID="bones" /></View>
      <View class="w-80 h-70 justify-end pb-4" testID="real">
        <ChatMessage side="outgoing" first last avatar={<Avatar testID="real-out-avatar" size={32} name="林嘉怡" />}>
          <ChatBubble testID="real-out" side="outgoing" first last author="我" time="10:43"><Text class="text-body">明天回复您</Text></ChatBubble>
        </ChatMessage>
        <ChatMessage side="incoming" first last avatar={<Avatar testID="real-in-avatar" size={32} name="陈智源" />}>
          <ChatBubble testID="real-in" side="incoming" first last author="陈智源" time="10:44"><Text class="text-body">好的</Text></ChatBubble>
        </ChatMessage>
      </View>
    </View>
    <View class="flex-row gap-2">
      <Button testID="soon" onPress={() => setTimeout(() => fresh.set(2), 400)}>过一会儿来新消息</Button>
      <Text testID="presses">{`presses ${presses()}`}</Text>
    </View>
    <View class="relative h-20" testID="jump-area">
      <ChatJumpToLatestButton testID="jump" visible accessibilityLabel="回到底部" label={fresh() > 0 ? `${fresh()} 条新消息` : undefined} onPress={() => presses.update((n) => n + 1)} />
    </View>
  </View>
))
