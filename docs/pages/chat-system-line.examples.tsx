import { Text, View, signal } from 'nsh'
import { Avatar, Button, LongPressMenu, TEXT_SIZE, TOUCH, TextField, openContextMenu } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatMessage, ChatSystemLine, chatTextClass } from 'nacre-ui/chat'
import { tx } from '../i18n'

export function ChatSystemLineUsage() {
  const customer = () => tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')
  const located = signal(false)
  const copied = signal(false)
  const draft = signal('')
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
    <View class="w-full gap-3 pb-(--space-section)">
      <View testID="demo-system-thread" class="w-full pb-4">
        <ChatDatePill label={tx('今天', 'Today', '今日', '今天')} />
        {TOUCH ? <LongPressMenu variant="inverse" items={() => [{ label: copyLabel(), icon: 'copy', onSelect: () => copied.set(true) }]}>{line}</LongPressMenu> : line()}
        <ChatMessage side="incoming" first last avatar={<Avatar size={32} name={customer()} />}>
          <ChatBubble side="incoming" first last author={customer()} time="09:41">
            <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{tx('好的，那我明天再问', 'OK, I’ll ask again tomorrow', 'わかりました。明日また聞きます', '好的，那我明天再問')}</Text>
          </ChatBubble>
        </ChatMessage>
        <ChatSystemLine testID="demo-system-revoked">
          <View class="flex-row items-center gap-1.5">
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{tx('09:42 你撤回了一条消息', '09:42 You recalled a message', '09:42 メッセージの送信を取り消しました', '09:42 你撤回了一條訊息')}</Text>
            <Button testID="demo-system-edit" variant="link" size="inline" onPress={() => draft.set(tx('资料收到了，明天回复您', 'We have your documents and will reply tomorrow', '書類を受け取りました。明日ご返信します', '資料收到了，明天回覆您'))}>{tx('重新编辑', 'Edit again', '再編集', '重新編輯')}</Button>
          </View>
        </ChatSystemLine>
      </View>
      <View class="px-(--space-section) flex-row flex-wrap items-center gap-3">
        <Button testID="demo-system-locate" variant="outline" size="sm" onPress={() => located.set(!located())}>{tx('定位系统消息', 'Locate the notice', 'お知らせへ移動', '定位系統訊息')}</Button>
        <Text testID="demo-system-copied" class={`${TEXT_SIZE.small} text-muted-foreground`}>{copied() ? tx('已复制', 'Copied', 'コピーしました', '已複製') : ''}</Text>
      </View>
      <If when={draft()}>
        {(text) => <View class="px-(--space-section)"><TextField testID="demo-system-draft" accessibilityLabel={tx('输入消息', 'Message', 'メッセージ', '輸入訊息')} value={text()} onChange={(next) => draft.set(next)} /></View>}
      </If>
    </View>
  )
}

export function ChatSystemLineRecords() {
  const line = (id: string, text: string, props: { continued?: boolean; highlighted?: 'current' | 'hit' } = {}) => (
    <ChatSystemLine testID={`demo-record-${id}`} {...props}>
      <Text class={`${TEXT_SIZE.caption} text-muted-foreground text-center`}>{text}</Text>
    </ChatSystemLine>
  )
  return (
    <View testID="demo-system-records" class="w-full pb-4">
      {line('first', tx('09:12 会话已分配给林嘉怡', '09:12 Assigned to Lin Jiayi', '09:12 担当をリン・ジアイーに割り当てました', '09:12 會話已分配給林嘉怡'))}
      {line('second', tx('09:13 林嘉怡 已接入', '09:13 Lin Jiayi joined', '09:13 リン・ジアイーが参加しました', '09:13 林嘉怡 已接入'), { continued: true })}
      {line('current', tx('09:26 已转接给二线支持', '09:26 Transferred to tier 2 support', '09:26 二次サポートに転送しました', '09:26 已轉接給二線支援'), { highlighted: 'current' })}
      {line('hit', tx('09:31 转接已撤回', '09:31 Transfer canceled', '09:31 転送を取り消しました', '09:31 轉接已撤回'), { highlighted: 'hit' })}
      {line('long', tx('09:40 客户在离开前留了言，想确认港股孖展的利率、出金多久到账，以及补交的住址证明有没有通过。会话会在下一个工作日 9:00 重新进入「港股开户」队列，由当时在线的坐席接待', '09:40 The customer left a message before leaving, asking about the margin rate, how long withdrawals take and whether the new proof of address was accepted. The conversation returns to the HK account opening queue at 9:00 on the next business day, for whoever is online', '09:40 お客様が離席前にメッセージを残しました。信用取引の金利、出金にかかる日数、追加の住所証明の審査結果を確認したいそうです。翌営業日 9:00 に「香港株口座開設」キューに戻り、オンラインの担当者が対応します', '09:40 客戶在離開前留了言，想確認港股孖展的利率、出金多久到帳，以及補交的住址證明有沒有通過。會話會在下一個工作日 9:00 重新進入「港股開戶」隊列，由當時在線的坐席接待'))}
    </View>
  )
}
