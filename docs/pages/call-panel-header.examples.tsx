import { Text, View, signal } from 'nsh'
import { Button, Icon, IconButton, TEXT_SIZE } from 'nacre-ui'
import { CallPanelHeader } from 'nacre-ui/call'
import { tx } from '../i18n'

export function CallPanelHeaderExample() {
  const hotline = tx('香港热线', 'Hong Kong hotline', '香港ホットライン', '香港熱線')
  const dialer = signal(true)
  return (
    <View class="flex-row flex-wrap gap-3">
      <View class="w-64 rounded-lg border border-border bg-popover overflow-hidden">
        <CallPanelHeader testID="demo-incoming-header" title={tx('来电呼入', 'Incoming call', '着信', '來電呼入')} meta={hotline}
          icon={(glyph) => <Icon name="phone" size={glyph.size} color={glyph.color} />} />
        <Text class={`px-4 py-3 ${TEXT_SIZE.body} text-popover-foreground`}>+852 5555 0123</Text>
      </View>
      <If when={dialer()} else={<Button size="sm" onPress={() => dialer.set(true)}>{tx('打开拨号盘', 'Open dialer', 'ダイヤルを開く', '開啟撥號盤')}</Button>}>
        <View class="w-64 rounded-lg border border-border bg-popover overflow-hidden">
          <CallPanelHeader testID="demo-dialer-header" title={hotline} subtitle="+852 5555 0100"
            actions={<IconButton icon="close" label={tx('关闭', 'Close', '閉じる', '關閉')} onPress={() => dialer.set(false)} />} />
        </View>
      </If>
    </View>
  )
}
