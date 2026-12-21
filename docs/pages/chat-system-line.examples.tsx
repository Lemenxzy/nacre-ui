import { Text, View, signal } from 'nsh'
import { Avatar, Button, LongPressMenu, TEXT_SIZE, TOUCH, openContextMenu } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatMessage, ChatSystemLine, chatTextClass } from 'nacre-ui/chat'
import { tx } from '../i18n'

export function ChatSystemLineUsage() {
  const customer = () => tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')
  const located = signal(false)
  const copied = signal(false)
  const notice = () => tx('09:40 服务时间为工作日 9:00–18:00，非服务时间的留言次日回复', '09:40 Support hours are 9:00–18:00 on business days. Messages sent after hours are answered the next day.', '09:40 対応時間は平日 9:00〜18:00 です。時間外のメッセージには翌営業日に返信します', '09:40 服務時間為工作日 9:00–18:00，非服務時間的留言次日回覆')
  const copyLabel = () => tx('复制', 'Copy', 'コピー', '複製')
  const line = () => (
    <ChatSystemLine
      testID="demo-system-line"
      highlighted={located() ? 'flash' : null}
      onContextMenu={TOUCH ? undefined : (e) => void openContextMenu([{ label: copyLabel(), icon: 'copy', onSelect: () => copied.set(true) }], e.pagePosition)}
    >
      <Text class={`${TEXT_SIZE.caption} text-muted-foreground text-center`}>{notice()}</Text>
    </ChatSystemLine>
  )
  return (
    <View class="w-full gap-3">
      <View testID="demo-system-thread" class="w-full pb-4">
        <ChatDatePill label={tx('今天', 'Today', '今日', '今天')} />
        {TOUCH ? <LongPressMenu scrim={false} inverse items={() => [{ label: copyLabel(), icon: 'copy', onSelect: () => copied.set(true) }]}>{line}</LongPressMenu> : line()}
        <ChatMessage side="incoming" first last avatar={<Avatar size={32} name={customer()} />}>
          <ChatBubble side="incoming" first last author={customer()} time="09:41">
            <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{tx('好的，那我明天再问', 'OK, I’ll ask again tomorrow', 'わかりました。明日また聞きます', '好的，那我明天再問')}</Text>
          </ChatBubble>
        </ChatMessage>
        <ChatSystemLine testID="demo-system-revoked">
          <View class="flex-row items-center gap-1.5">
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{tx('09:42 你撤回了一条消息', '09:42 You recalled a message', '09:42 メッセージの送信を取り消しました', '09:42 你撤回了一條訊息')}</Text>
            <Button variant="plain" size="inline">{tx('重新编辑', 'Edit again', '再編集', '重新編輯')}</Button>
          </View>
        </ChatSystemLine>
      </View>
      <View class="flex-row items-center gap-3">
        <Button testID="demo-system-locate" variant="outline" size="sm" onPress={() => located.set(!located())}>{tx('定位系统消息', 'Locate the notice', 'お知らせへ移動', '定位系統訊息')}</Button>
        <Text testID="demo-system-copied" class={`${TEXT_SIZE.small} text-muted-foreground`}>{copied() ? tx('已复制', 'Copied', 'コピーしました', '已複製') : ''}</Text>
      </View>
    </View>
  )
}
