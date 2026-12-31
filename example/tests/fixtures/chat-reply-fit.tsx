import { Text, View, mount } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatReplyReference, chatTextClass } from 'nacre-ui/chat'

const quote = (id: string, author: string, preview: string, readOnly = false) => (
  <ChatBubble testID={`bubble-${id}`} first last side="incoming"
    quote={<ChatReplyReference testID={id} author={author} preview={preview} onPress={readOnly ? undefined : () => {}} />}>
    <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>收到</Text>
  </ChatBubble>
)

mount(() => (
  <View class="flex-1 items-start p-4 gap-4 bg-background antialiased">
    {quote('long', '客服组', '已收到你的申请，我们会在下一个工作日回复。请保留原始凭证，方便核实。')}
    {quote('short', '客服组', '申请已收到')}
    {quote('read', '客服组', '申请已收到', true)}
    <View class="w-40">
      {quote('narrow', '客户服务中心综合查询与账户管理团队', '请查收')}
    </View>
  </View>
))
