import { Text, View, signal } from 'nsh'
import { Avatar, Button, IconButton, LongPressMenu, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { ChatBubble, ChatCollapsibleMessage, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatReplyReference, chatTextClass } from 'nacre-ui/chat'
import type { ChatDeliveryStatus } from 'nacre-ui/chat'
import { tx } from '../i18n'

export function ChatMessageUsage() {
  const customer = () => tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')
  const agent = () => tx('林嘉怡', 'Lin Jiayi', 'リン・ジアイー', '林嘉怡')
  // 自己发的组头写「我」（GoMyDesk 的 Me），头像仍是自己的
  const me = () => tx('我', 'Me', '自分', '我')
  const question = () => tx('结果什么时候公布？', 'When are the results out?', '結果はいつ発表されますか？', '結果甚麼時候公佈？')
  const reply = () => tx('回复', 'Reply', '返信', '回覆')
  const hovered = signal(false)
  const focused = signal(false)
  const quoting = signal(false)
  const read = () => <ChatDeliveryIndicator size="sm" status="read" label={tx('已读', 'Read', '既読', '已讀')} />
  const avatarOf = (side: 'incoming' | 'outgoing') => <Avatar size={32} name={side === 'incoming' ? customer() : agent()} />
  const earlier = (side: 'incoming' | 'outgoing', time: string, body: string, afterSeparator = false) => (
    <ChatMessage side={side} first last afterSeparator={afterSeparator} avatar={avatarOf(side)}>
      <ChatBubble side={side} first last author={side === 'incoming' ? customer() : me()} time={time} status={side === 'outgoing' ? read() : undefined}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{body}</Text>
      </ChatBubble>
    </ChatMessage>
  )
  const questionRow = (openMenu?: () => void) => (
    <View onFocusIn={() => focused.set(true)} onFocusOut={() => focused.set(false)}>
      <ChatMessage testID="demo-chat-in-2" side="incoming" last
        onLongPress={openMenu} focusable={!TOUCH} accessibilityLabel={question()} onHoverChange={(next) => hovered.set(next)}
        actionsVisible={hovered() || focused()} actionsTestID="demo-chat-actions"
        actions={<IconButton round size="xs" icon="reply" testID="demo-chat-reply" label={reply()} onPress={() => quoting.set(true)} />}>
        <ChatBubble testID="demo-chat-in-2-bubble" side="incoming" last time="10:42" timeTooltip={tx('今天 10:42:18', 'Today 10:42:18', '今日 10:42:18', '今天 10:42:18')}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{question()}</Text>
        </ChatBubble>
      </ChatMessage>
    </View>
  )
  return (
    <View testID="demo-chat" class="w-full pb-4">
      <ChatDatePill testID="demo-chat-date" label={tx('今天', 'Today', '今日', '今天')} />
      {earlier('incoming', '10:32', tx('您好，我昨天提交了新股申购。在哪里看进度？', 'Hi, I applied for an IPO yesterday. Where can I check its status?', '昨日 IPO に申し込みました。進捗はどこで確認できますか？', '您好，我昨天提交了新股申購。在哪裡看進度？'), true)}
      {earlier('outgoing', '10:33', tx('打开申购记录，点进这笔申请就能看到进度。', 'Open your subscription history and select the application to see its status.', '申込履歴から該当の申込を開くと、進捗を確認できます。', '打開申購記錄，點進這筆申請就能看到進度。'))}
      {/* 一组两条：组头（名字、时间）和头像只在组首；组内第二条不写时间，悬停气泡看完整时间 */}
      <ChatMessage testID="demo-chat-in-1" side="incoming" first avatar={<Avatar testID="demo-chat-in-avatar" size={32} name={customer()} />}>
        <ChatBubble testID="demo-chat-in-1-bubble" side="incoming" first author={customer()} authorTestID="demo-chat-in-1-author" time="10:42" timeTestID="demo-chat-group-time">
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{tx('那中签率大概多少？', 'What’s the allotment rate, roughly?', '当選率はどのくらいですか？', '那中籤率大概多少？')}</Text>
        </ChatBubble>
      </ChatMessage>
      {TOUCH
        ? <LongPressMenu scrim={false} inverse items={() => [{ label: reply(), icon: 'reply', onSelect: () => quoting.set(true) }]}>{questionRow}</LongPressMenu>
        : questionRow()}
      <ChatMessage testID="demo-chat-out-1" side="outgoing" first avatar={<Avatar testID="demo-chat-out-avatar" size={32} name={agent()} />}>
        <ChatBubble testID="demo-chat-out-1-bubble" side="outgoing" first author={me()} time="10:43" timeTestID="demo-chat-out-1-time" status={<ChatDeliveryIndicator testID="demo-chat-out-1-status" size="sm" status="read" label={tx('已读', 'Read', '既読', '已讀')} />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>{tx('中签结果一般在上市前一个交易日晚上公布', 'Results usually come out the evening before listing', '当選結果は通常、上場前営業日の夜に発表されます', '中籤結果一般在上市前一個交易日晚上公佈')}</Text>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage testID="demo-chat-out-2" side="outgoing" last pending>
        <ChatBubble testID="demo-chat-out-2-bubble" side="outgoing" last time="10:43" status={<ChatDeliveryIndicator size="sm" status="sending" label={tx('发送中', 'Sending', '送信中', '發送中')} />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>{tx('稍后我把链接发给您', 'I’ll send you the link shortly', '後ほどリンクをお送りします', '稍後我把連結發給您')}</Text>
        </ChatBubble>
      </ChatMessage>
      <If when={quoting()}>
        <ChatReplyReference testID="demo-chat-quoting" variant="composer" class="mx-3 mt-2" prefix={reply()}
          author={customer()} preview={question()} onDismiss={() => quoting.set(false)} />
      </If>
    </View>
  )
}

export function ChatMessageArrival() {
  const sent = signal(false)
  const me = () => tx('我', 'Me', '自分', '我')
  return (
    <View class="w-full">
      <ChatMessage side="outgoing" first last={!sent()} avatar={<Avatar size={32} name="Jiayi Lin" />}>
        <ChatBubble side="outgoing" first last={!sent()} author={me()} time="10:43" testID="arrival-first">
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>
            {tx('地址已经更新。', 'Your address is up to date.', '住所を更新しました。', '地址已經更新。')}
          </Text>
        </ChatBubble>
      </ChatMessage>
      <View class={TOUCH ? 'min-h-12' : 'min-h-10'}>
        <If when={sent()}>
          <ChatMessage side="outgoing" last animate testID="arrival-row">
            <ChatBubble side="outgoing" last testID="arrival-next">
              <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>
                {tx('请查收确认邮件。', 'Check your inbox for confirmation.', '確認メールをご覧ください。', '請查收確認電郵。')}
              </Text>
            </ChatBubble>
          </ChatMessage>
        </If>
      </View>
      <View class="self-center mt-3">
        <Button testID="arrival-toggle" onPress={() => sent.update((value) => !value)}>
          {sent() ? tx('重置', 'Reset', 'リセット', '重設') : tx('发送下一条', 'Send next message', '次のメッセージを送信', '傳送下一則')}
        </Button>
      </View>
    </View>
  )
}

export function ChatMessageTimes() {
  const read = (id: string) => <ChatDeliveryIndicator testID={id} size="sm" status="read" label={tx('已读', 'Read', '既読', '已讀')} />
  const text = (side: 'incoming' | 'outgoing', s: string) => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{s}</Text>
  return (
    <View testID="demo-times" class="w-full pb-4">
      <ChatMessage side="incoming" first avatar={<Avatar size={32} name={tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')} />}>
        <ChatBubble testID="demo-times-in-1" side="incoming" first author={tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')}
          timePlacement="beside" time="10:42" timeTooltip={tx('今天 10:42:18', 'Today 10:42:18', '今日 10:42:18', '今天 10:42:18')} timeTestID="demo-times-in-1-time">
          {text('incoming', tx('资料已经交了', 'I’ve sent the documents', '書類を提出しました', '資料已經交了'))}
        </ChatBubble>
      </ChatMessage>
      <ChatMessage side="incoming" last>
        <ChatBubble testID="demo-times-in-2" side="incoming" last timePlacement="beside" time="10:43" timeTestID="demo-times-in-2-time">
          {text('incoming', tx('身份证、住址证明和银行月结单都在里面，麻烦看看还缺什么，缺的话我今天下班前补上，明天要出差。', 'It has my ID, proof of address and bank statement. Could you check whether anything is missing? I can add it before I leave work today, as I’m traveling tomorrow.', '身分証、住所証明、銀行明細が入っています。不足があれば教えてください。明日から出張なので、今日の退勤前に追加します。', '身份證、住址證明和銀行月結單都在裡面，麻煩看看還欠甚麼，欠的話我今天下班前補上，明天要出差。'))}
        </ChatBubble>
      </ChatMessage>
      <ChatMessage side="outgoing" first last avatar={<Avatar size={32} name={tx('林嘉怡', 'Lin Jiayi', 'リン・ジアイー', '林嘉怡')} />}>
        <ChatBubble testID="demo-times-out" side="outgoing" first last author={tx('我', 'Me', '自分', '我')} timePlacement="beside" time="10:45" timeTestID="demo-times-out-time" status={read('demo-times-out-status')}>
          {text('outgoing', tx('都齐了，谢谢', 'All set, thank you', 'すべて揃っています', '都齊了，謝謝'))}
        </ChatBubble>
      </ChatMessage>
    </View>
  )
}

export function ChatMessageBubbles() {
  const text = (side: 'incoming' | 'outgoing', s: string, variant?: 'attachment') => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side, false, variant)}`}>{s}</Text>
  return (
    <View class="flex-row flex-wrap items-start gap-4 p-3">
      <ChatBubble testID="demo-bubble-in" side="incoming" first last author={tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')}>{text('incoming', tx('对方，中性灰、靠左', 'Incoming, neutral, on the left', '相手、ニュートラル・左寄せ', '對方，中性灰、靠左'))}</ChatBubble>
      <ChatBubble testID="demo-bubble-out" side="outgoing" first last time="10:43" status={<ChatDeliveryIndicator size="sm" status="read" label={tx('已读', 'Read', '既読', '已讀')} />}>{text('outgoing', tx('我方，主题色、靠右', 'Outgoing, theme tint on the right', '自分、テーマカラー・右寄せ', '我方，主題色、靠右'))}</ChatBubble>
      <ChatBubble testID="demo-bubble-border" side="outgoing" borderClass="border-brand">{text('outgoing', tx('自定义描边', 'Custom outline', 'カスタムの枠線', '自訂描邊'))}</ChatBubble>
      <ChatBubble testID="demo-bubble-attachment" variant="attachment" side="incoming" time="10:44">{text('incoming', tx('attachment，嵌在气泡里的附件卡', 'attachment, card inside the bubble', 'attachment、吹き出し内の添付カード', 'attachment，嵌在氣泡裡的附件卡'), 'attachment')}</ChatBubble>
    </View>
  )
}

export function ChatMessageDelivery() {
  const retried = signal(0)
  const label = (status: ChatDeliveryStatus) =>
    status === 'sending' ? tx('发送中', 'Sending', '送信中', '發送中') : status === 'sent' ? tx('已发送', 'Sent', '送信済み', '已發送') : status === 'delivered' ? tx('已送达', 'Delivered', '配信済み', '已送達') : tx('已读', 'Read', '既読', '已讀')
  const states: ChatDeliveryStatus[] = ['sending', 'sent', 'delivered', 'read']
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      {states.map((status) => (
        <View class="flex-row items-center gap-1.5">
          <ChatDeliveryIndicator testID={`demo-delivery-${status}`} status={status} label={label(status)} />
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{label(status)}</Text>
        </View>
      ))}
      <View class="flex-row items-center gap-1.5">
        <ChatDeliveryIndicator
          testID="demo-delivery-failed"
          status="failed"
          label={tx('发送失败', 'Not sent', '送信失敗', '發送失敗')}
          retryLabel={tx('重试', 'Retry', '再試行', '重試')}
          onRetry={() => retried.update((n) => n + 1)}
        />
        <Text testID="demo-delivery-retried" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('重试', 'Retry', '再試行', '重試')} ${retried()}`}</Text>
      </View>
      <Button size="xs" variant="ghost" onPress={() => retried.set(0)}>
        {tx('清零', 'Reset', 'リセット', '清零')}
      </Button>
    </View>
  )
}

export function ChatMessageCollapsible() {
  const open = signal(false)
  return (
    <View class="w-full max-w-105">
      <ChatBubble side="incoming" first>
        <ChatCollapsibleMessage
          testID="demo-collapsible"
          open={open()}
          onOpenChange={(next) => open.set(next)}
          maxHeight={TOUCH ? 72 : 60}
          showMoreLabel={tx('展开全文', 'Show more', 'すべて表示', '展開全文')}
          showLessLabel={tx('收起', 'Show less', '折りたたむ', '收起')}
        >
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>
            {tx(
              '我上周三通过 FPS 入金 5 万港币，银行那边显示已经扣款，但 App 里一直没到账。客服说一般 1–3 个工作日，现在已经第 5 天了。期间我还提交过一次工单，编号 T0123，回复说在核实。想确认三件事：第一，资金现在在哪一步；第二，如果入金失败，会原路退回还是需要我再操作；第三，这几天里我挂的港股孖展订单会不会因为资金没到账被取消。另外我下周要出差，能不能先把进度发到我的邮箱。',
              'Last Wednesday I deposited HKD 50,000 by FPS. My bank shows it was debited, but it has not arrived in the app. Support said it usually takes 1–3 business days, and this is day 5. I also filed ticket T0123 in the meantime, and the reply said it was being checked. I’d like to confirm three things: first, which step the funds are at; second, if the deposit fails, whether it is refunded the same way or I need to do something; third, whether my HK margin orders placed these days will be cancelled because the funds have not arrived. I’m also traveling next week, so could you email me the progress first.',
              '先週水曜日に FPS で 5 万香港ドルを入金しました。銀行では引き落とし済みですが、アプリにはまだ反映されていません。サポートからは通常 1〜3 営業日と言われましたが、今日で 5 日目です。その間にチケット T0123 も提出し、確認中との回答でした。確認したいことは 3 つです。1 つ目、資金は今どの段階にあるか。2 つ目、入金に失敗した場合は同じ経路で返金されるのか、こちらで操作が必要か。3 つ目、この数日に出した香港株の信用注文が、資金未着のため取り消されないか。また来週出張なので、進捗を先にメールで送っていただけますか。',
              '我上週三通過 FPS 入金 5 萬港幣，銀行那邊顯示已經扣款，但 App 裡一直沒到賬。客服說一般 1–3 個工作日，現在已經第 5 天了。期間我還提交過一次工單，編號 T0123，回覆說在核實。想確認三件事：第一，資金現在在哪一步；第二，如果入金失敗，會原路退回還是需要我再操作；第三，這幾天裡我掛的港股孖展訂單會不會因為資金沒到賬被取消。另外我下週要出差，能不能先把進度發到我的郵箱。',
            )}
          </Text>
        </ChatCollapsibleMessage>
      </ChatBubble>
    </View>
  )
}

export function ChatCurrentBubble() {
  const current = signal(false)
  const label = () => tx('我帮您查看记录', 'I will check the record', '記録を確認します', '我幫您查看記錄')
  return (
    <ChatBubble testID="demo-current-bubble" side="outgoing" variant="compact" current={current()}
      accessibilityLabel={label()} onPress={() => current.update((value) => !value)}>
      <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing', current())}`}>{label()}</Text>
    </ChatBubble>
  )
}
