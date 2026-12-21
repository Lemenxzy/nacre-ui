import { Text, View, signal } from 'nsh'
import { InlineAction, InlineLink, Icon, TEXT_SIZE } from 'nacre-ui'
import { tx } from '../i18n'
export function InlineActionUsage() {
  const count = signal(0)
  const label = () => tx('打开工单', 'Open ticket', 'チケットを開く', '打開工單')
  return <View class="gap-3 items-start">
    <InlineAction testID="inline-action" label={label()} tooltip={label()} onPress={() => count.update((n) => n + 1)}>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('已创建工单 ', 'Created ticket ', 'チケット作成 ', '已建立工單 ')}<Text class="font-medium">C20261125</Text></Text>
    </InlineAction>
    <InlineAction label={tx('回拨', 'Call back', '折り返す', '回撥')} padded={false} class="flex-row items-center gap-1" onPress={() => count.update((n) => n + 1)}>
      <Text class={`${TEXT_SIZE.title} text-foreground`}>138 0000 0000</Text><Icon name="phone" size={12} />
    </InlineAction>
    <InlineAction testID="inline-disabled" disabled label={label()} onPress={() => count.update((n) => n + 1)}><Text class={`${TEXT_SIZE.small}`}>{tx('不可用', 'Unavailable', '利用不可', '不可用')}</Text></InlineAction>
    <Text testID="inline-count" class={`${TEXT_SIZE.caption} tabular-nums text-muted-foreground`}>{`count=${count()}`}</Text>
  </View>
}

export function InlineLinkUsage() {
  const target = signal('')
  const href = 'https://example.com/help'
  return (
    <View class="gap-2">
      <Text testID="demo-link-paragraph" class={`${TEXT_SIZE.body} text-foreground`}>
        {tx('参阅：', 'See: ', '参照：', '參閱：')}
        <InlineLink testID="demo-inline-link" label="example.com/help" href={href} onOpen={(url) => target.set(url)} />
      </Text>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{target()}</Text>
    </View>
  )
}
