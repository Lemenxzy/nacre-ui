import { Text, View, mount } from 'nsh'
import { ChatBubble, ChatDeliveryIndicator, ChatJumpToLatestButton, ChatMessage } from 'nacre-ui/chat'

/** 聊天这一组改过名的属性：新名和弃用旧名各摆一份 */
mount(() => (
  <View class="flex-1 p-4 gap-3 bg-background">
    <ChatMessage testID="row-new" side="outgoing" first last loading><ChatBubble testID="bubble-new" side="outgoing" first last tone="destructive"><Text>稍后回复您</Text></ChatBubble></ChatMessage>
    <ChatMessage testID="row-old" side="outgoing" first last pending><ChatBubble testID="bubble-old" side="outgoing" first last borderClass="border-destructive"><Text>稍后回复您</Text></ChatBubble></ChatMessage>
    <ChatBubble testID="picked-new" side="incoming" variant="compact" selected onPress={() => {}}><Text>好的</Text></ChatBubble>
    <ChatBubble testID="picked-old" side="incoming" variant="compact" current onPress={() => {}}><Text>好的</Text></ChatBubble>
    <ChatBubble testID="picked-both" side="incoming" variant="compact" selected={false} current onPress={() => {}}><Text>好的</Text></ChatBubble>
    <ChatDeliveryIndicator testID="mark-old" status="read" label="已读" />
    <ChatDeliveryIndicator testID="mark-both" status="read" label="旧" accessibilityLabel="已读" />
    <View class="relative h-14"><ChatJumpToLatestButton testID="jump-old" labelTestID="jump-old-label" visible label="回到底部" text="3 条新消息" onPress={() => {}} /></View>
    <View class="relative h-14"><ChatJumpToLatestButton testID="jump-old-arrow" visible label="回到底部" onPress={() => {}} /></View>
    <View class="relative h-14"><ChatJumpToLatestButton testID="jump-same" labelTestID="jump-same-label" visible label="回到底部" text="回到底部" onPress={() => {}} /></View>
  </View>
))
