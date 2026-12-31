import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, IconButton, TEXT_SIZE, TOUCH, TextField } from 'nacre-ui'
import { CallPanelHeader } from 'nacre-ui/call'
import { tx } from '../i18n'

const Panel = (props: { children: JSX.Element }) => <View class={`${TOUCH ? 'w-full' : 'w-64'} rounded-xl border border-border bg-popover overflow-hidden`}>{props.children}</View>

const Caller = () => (
  <View class="px-4 py-3 gap-0.5">
    <Text class={`${TEXT_SIZE.body} font-medium text-popover-foreground`}>{tx('林嘉怡', 'Casey Lin', '林 嘉怡', '林嘉怡')}</Text>
    <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>+852 5555 0123</Text>
  </View>
)

const hotline = () => tx('香港热线', 'Hong Kong hotline', '香港ホットライン', '香港熱線')
const closeLabel = () => tx('关闭', 'Close', '閉じる', '關閉')

export function CallPanelHeaderExample() {
  const ringing = signal(true)
  const dialer = signal(true)
  const number = signal('')
  let ring: ViewRef | undefined
  let dial: ViewRef | undefined
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <If when={ringing()} else={<Button size="sm" testID="demo-incoming-again" viewRef={(node) => (ring = node)} onPress={() => ringing.set(true)}>{tx('再来一通', 'Ring again', 'もう一度着信', '再來一通')}</Button>}>
        <Panel>
          <CallPanelHeader testID="demo-incoming-header" title={tx('来电呼入', 'Incoming call', '着信', '來電呼入')} meta={hotline()} icon="phone-incoming" returnFocus={() => ring}
            actions={<IconButton icon="chevron-down" label={tx('先收起', 'Hide for now', 'いったん隠す', '先收起')} testID="demo-incoming-hide" onPress={() => ringing.set(false)} />} />
          <Caller />
        </Panel>
      </If>
      <If when={dialer()} else={<Button size="sm" testID="demo-dialer-again" viewRef={(node) => (dial = node)} onPress={() => dialer.set(true)}>{tx('打开拨号盘', 'Open dialer', 'ダイヤルを開く', '開啟撥號盤')}</Button>}>
        <Panel>
          <CallPanelHeader testID="demo-dialer-header" title={hotline()} subtitle="+852 5555 0100" returnFocus={() => dial}
            actions={<IconButton icon="close" label={closeLabel()} testID="demo-dialer-close" onPress={() => dialer.set(false)} />} />
          <View class="px-4 py-3 flex-row items-center gap-2">
            <TextField class="flex-1" accessibilityLabel={tx('要拨的号码', 'Number to dial', '発信先の番号', '要撥的號碼')} placeholder={tx('输入号码', 'Enter a number', '番号を入力', '輸入號碼')} value={number()} onChange={(value) => number.set(value)} />
            <Button size="sm" variant="primary" icon="phone" disabled={!number()} onPress={() => number.set('')}>{tx('呼叫', 'Call', '発信', '呼叫')}</Button>
          </View>
        </Panel>
      </If>
    </View>
  )
}

/** 只有标题时高 40；热线名、号码太长时各自省略，标题至少留四成宽 */
export function CallPanelHeaderText() {
  const long = () => tx('香港新客开户与入金咨询热线', 'Hong Kong account opening and deposit hotline', '香港 新規口座開設・入金相談ホットライン', '香港新客開戶與入金諮詢熱線')
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <Panel>
        <CallPanelHeader testID="demo-plain-header" title={tx('正在呼叫', 'Calling', '発信中', '正在呼叫')} />
        <Caller />
      </Panel>
      <Panel>
        <CallPanelHeader testID="demo-long-header" title={tx('来电呼入', 'Incoming call', '着信', '來電呼入')} meta={long()} icon="phone-incoming" />
        <Caller />
      </Panel>
      <Panel>
        <CallPanelHeader title={long()} subtitle={tx('外显号码 +852 5555 0100 转 8021，仅工作日可回拨', 'Caller ID +852 5555 0100 ext. 8021, call back on weekdays only', '発信者番号 +852 5555 0100 内線 8021、平日のみ折り返し可', '外顯號碼 +852 5555 0100 轉 8021，僅工作日可回撥')}
          actions={<IconButton icon="close" label={closeLabel()} />} />
        <Caller />
      </Panel>
    </View>
  )
}
