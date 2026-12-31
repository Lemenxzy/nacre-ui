import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Avatar, Button, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatJumpToLatestButton, ChatMessage, ChatSystemPill, ChatTimelineSkeleton, ChatUnreadDivider, chatTextClass } from 'nacre-ui/chat'
import { tx } from '../i18n'

export function ChatTimelineUsage() {
  const customer = () => tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')
  const agent = () => tx('林嘉怡', 'Lin Jiayi', 'リン・ジアイー', '林嘉怡')
  const line = (side: 'incoming' | 'outgoing', time: string, body: string, first = true, last = true, afterSeparator = false) => (
    <ChatMessage side={side} first={first} last={last} afterSeparator={afterSeparator}
      avatar={<Avatar size={32} name={side === 'incoming' ? customer() : agent()} />}>
      {/* 左右气泡：组头（名字、时间）在组首气泡外上方，头像在组首 */}
      <ChatBubble side={side} first={first} last={last} author={first ? (side === 'incoming' ? customer() : tx('我', 'Me', '自分', '我')) : undefined} time={time}
        status={side === 'outgoing' ? <ChatDeliveryIndicator size="sm" status="read" accessibilityLabel={tx('已读', 'Read', '既読', '已讀')} /> : undefined}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{body}</Text>
      </ChatBubble>
    </ChatMessage>
  )
  return (
    <View testID="demo-timeline" class="w-full pb-4">
      <ChatDatePill testID="demo-date" label={tx('昨天', 'Yesterday', '昨日', '昨天')} />
      {line('incoming', '15:20', tx('资金什么时候退回？', 'When will the funds come back?', '資金はいつ戻りますか？', '資金甚麼時候退回？'), true, true, true)}
      {line('outgoing', '15:21', tx('一般 1–3 个工作日', 'Usually 1–3 business days', '通常 1〜3 営業日です', '一般 1–3 個工作日'))}
      <ChatDatePill label={tx('今天', 'Today', '今日', '今天')} />
      {line('incoming', '09:32', tx('还没到账', 'It hasn’t arrived yet', 'まだ入金されていません', '還沒到賬'), true, true, true)}
      {line('outgoing', '09:33', tx('麻烦发一下这笔转账的流水号，我帮您核对进度。', 'Please send the transfer reference so I can check its status.', '進捗を確認しますので、振込の取引番号を教えてください。', '麻煩發一下這筆轉賬的流水號，我幫您核對進度。'))}
      <ChatUnreadDivider testID="demo-unread" label={tx('以下为新消息', 'New messages', 'ここから新着', '以下為新訊息')} />
      {line('incoming', '10:04', tx('能帮我查一下吗？', 'Could you check for me?', '確認してもらえますか？', '能幫我查一下嗎？'), true, false, true)}
      {line('incoming', '10:04', tx('流水号 T0123', 'Reference T0123', '取引番号 T0123', '流水號 T0123'), false, true)}
    </View>
  )
}

export function ChatTimelineJump() {
  const away = signal(true)
  const fresh = signal(3)
  let scrollUp: ViewRef | undefined
  return (
    <View class="gap-2">
      <View class={`relative w-120 max-w-full ${TOUCH ? 'h-40' : 'h-30'} rounded-xl border border-border bg-background items-center justify-center`}>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{away()
          ? tx('正在看历史消息', 'Reading history', '履歴を表示中', '正在看歷史訊息')
          : tx('已到最新消息', 'At the latest message', '最新のメッセージを表示中', '已到最新訊息')}</Text>
        <ChatJumpToLatestButton
          testID="demo-jump"
          labelTestID="demo-jump-label"
          visible={away()}
          accessibilityLabel={tx('回到底部', 'Back to latest', '最新へ', '回到底部')}
          label={fresh() > 0 ? `${fresh()} ${tx('条新消息', 'new messages', '件の新着', '條新訊息')}` : undefined}
          onPress={() => {
            away.set(false)
            fresh.set(0)
          }}
          returnFocus={() => scrollUp}
        />
      </View>
      <View class="flex-row gap-2">
        <Button size="xs" testID="demo-jump-away" viewRef={(node) => (scrollUp = node)} onPress={() => away.set(true)}>
          {tx('往上翻', 'Scroll up', '上へスクロール', '往上翻')}
        </Button>
        <Button size="xs" variant="ghost" testID="demo-jump-arrival" onPress={() => { if (away()) fresh.update((n) => n + 1) }}>
          {tx('来一条新消息', 'A new message', '新着を追加', '來一條新訊息')}
        </Button>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground mt-2`}>{tx('没有新消息时只有箭头', 'Just the arrow when nothing is new', '新着がないときは矢印だけ', '沒有新訊息時只有箭頭')}</Text>
      <View class="relative w-120 max-w-full h-14 rounded-xl border border-border bg-background">
        <ChatJumpToLatestButton testID="demo-jump-arrow" visible accessibilityLabel={tx('回到底部', 'Back to latest', '最新へ', '回到底部')} onPress={() => {}} />
      </View>
    </View>
  )
}

export function ChatTimelineNotice() {
  return (
    <View class="w-45 gap-2">
      <ChatSystemPill testID="demo-notice-short" label={tx('已创建工单', 'Ticket created', 'チケット作成済み', '已建立工單')} />
      <ChatSystemPill testID="demo-notice-long" label={tx('客服已创建跟进工单，将在下一个工作日与客户联系。', 'A follow-up ticket was created. Support will contact the customer on the next business day.', 'フォローアップチケットを作成しました。翌営業日にお客様へご連絡します。', '客服已建立跟進工單，將在下一個工作日與客戶聯絡。')} />
    </View>
  )
}

export function ChatTimelineLoading() {
  return (
    <View class="w-120 max-w-full gap-3">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('初次加载', 'Initial load', '初回読み込み', '初次載入')}</Text>
      <View class={`${TOUCH ? 'h-80' : 'h-64'} rounded-xl border border-border`}>
        <ChatTimelineSkeleton testID="demo-timeline-loading" />
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('加载更早消息', 'Loading earlier messages', '過去のメッセージを読み込み中', '載入較早訊息')}</Text>
      <ChatTimelineSkeleton testID="demo-timeline-earlier" variant="earlier" />
    </View>
  )
}
