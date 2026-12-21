import { View, Text, mount } from 'nsh'
import { Avatar } from 'nacre-ui'
import { ChatMessage } from 'nacre-ui/chat'

// 单独一条（组首兼组尾）只给头像，不给作者与时间；头像只在组尾画
mount(() => (
  <View class="py-4 flex-1 bg-background">
    <ChatMessage testID="bare" side="incoming" first last avatar={<Avatar testID="bare-avatar" name="陈智源" size={32} />}>
      <Text>结果什么时候公布？</Text>
    </ChatMessage>
  </View>
))
