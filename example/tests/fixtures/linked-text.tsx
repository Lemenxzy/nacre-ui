import { Text, View, mount, signal } from 'nsh'
import { Button, InlineLink, LinkedText, TEXT_SIZE } from 'nacre-ui'

// 一段话里三个链接，前后各一个按钮，中间还有一段没有链接的。鼠标点的是段落正中，那里是普通文字。opened 依次记下打开过谁
const opened = signal<string[]>([])
const open = (href: string) => opened.update((list) => [...list, href])

mount(() => (
  <View class="flex-1 p-6 gap-4 items-start bg-background">
    <Button onPress={() => open('前')}>前</Button>
    <LinkedText testID="paragraph" class={`w-96 ${TEXT_SIZE.body} text-foreground`}>
      <InlineLink label="第一条" href="一" onOpen={open} />、<InlineLink label="第二条" href="二" onOpen={open} />、<InlineLink label="第三条" href="三" onOpen={open} />，都写着开户要带的资料，来之前先看一遍。
    </LinkedText>
    <LinkedText class={`${TEXT_SIZE.body} text-foreground`}>这一段没有链接。</LinkedText>
    <Button testID="after" onPress={() => open('后')}>后</Button>
    <Text testID="opened" class={`${TEXT_SIZE.small} text-muted-foreground`}>{opened().join(' ')}</Text>
  </View>
))
