// 量字：把给的几段字按菜单选项的字号各排一行、不受任何宽度限制，测试读每行的宽
import { Text, View, host, mount } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'

const { texts } = host.params as { texts: string[] }

mount(() => (
  <View class="flex-1 items-start p-4 bg-background">
    {texts.map((text, index) => <Text testID={`text-${index}`} class={`shrink-0 ${TEXT_SIZE.body} tabular-nums`}>{text}</Text>)}
  </View>
))
