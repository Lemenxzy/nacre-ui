import { Text, View, mount, signal } from 'nsh'
import { Button } from 'nacre-ui'
import { ChatBubble, ChatMessage } from 'nacre-ui/chat'

let builds = 0
/** 头像探针：组件函数每跑一次，编号加一 */
function AvatarProbe() {
  const build = ++builds
  return <Text testID="avatar-probe">{`avatar ${build}`}</Text>
}

/** 每次更新都换一个新对象，和消息列表对账后的行一样 */
const row = signal({ first: true, text: '第 0 版' })

mount(() => (
  <View class="p-4 gap-4 flex-1 bg-background">
    <Button testID="update-row" onPress={() => row.set({ ...row(), text: `${row().text}+` })}>更新</Button>
    <Button testID="toggle-first" onPress={() => row.set({ ...row(), first: !row().first })}>切换组首</Button>
    <ChatMessage testID="row" side="incoming" first={row().first} last avatar={<AvatarProbe />}>
      <ChatBubble side="incoming" first={row().first} last><Text>{row().text}</Text></ChatBubble>
    </ChatMessage>
  </View>
))
