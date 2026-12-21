import { Text, View, cleanup, signal } from 'nsh'
import { Avatar, Button, Icon, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatReplyReference, chatTextClass } from 'nacre-ui/chat'
import { tx } from '../i18n'

function createReplyHighlight() {
  const highlighted = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  const locate = () => {
    if (timer !== undefined) clearTimeout(timer)
    highlighted.set(true)
    timer = setTimeout(() => highlighted.set(false), 1500)
  }
  cleanup(() => { if (timer !== undefined) clearTimeout(timer) })
  return { highlighted, locate }
}

export function ChatReplyUsage() {
  const { highlighted, locate } = createReplyHighlight()
  const original = () => tx('结算币种在「资产 › 现金 › 结算币种」里改', 'Change the settlement currency in “Assets › Cash › Settlement currency”', '決済通貨は「資産 › 現金 › 決済通貨」で変更できます', '結算幣種在「資產 › 現金 › 結算幣種」裡改')
  const reply = () => tx('改完之后新成交按港币结算', 'After the change, new trades settle in HKD', '変更後の新規約定は香港ドルで決済されます', '改完之後新成交按港幣結算')
  const customer = () => tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')
  const agent = () => tx('林嘉怡', 'Lin Jiayi', 'リン・ジアイー', '林嘉怡')
  const read = () => <ChatDeliveryIndicator size="sm" status="read" label={tx('已读', 'Read', '既読', '已讀')} />
  const row = (side: 'incoming' | 'outgoing', time: string, body: string, afterSeparator = false, testID?: string) => (
    <ChatMessage testID={testID} side={side} first last afterSeparator={afterSeparator} highlighted={testID && highlighted() ? 'flash' : null}
      avatar={<Avatar size={32} name={side === 'incoming' ? customer() : agent()} />}>
      <ChatBubble side={side} first last author={side === 'incoming' ? customer() : agent()} time={time} status={side === 'outgoing' ? read() : undefined}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{body}</Text>
      </ChatBubble>
    </ChatMessage>
  )
  return (
    <View testID="demo-reply-thread" class="w-full pb-4">
      <ChatDatePill testID="demo-reply-date" label={tx('今天', 'Today', '今日', '今天')} />
      {row('incoming', '09:45', tx('我想把结算币种换成港币，请问在哪里设置？', 'Where do I change my settlement currency to HKD?', '決済通貨を香港ドルに変更する設定はどこですか？', '我想把結算幣種換成港幣，請問在哪裡設置？'), true)}
      {row('outgoing', '09:46', original(), false, 'demo-reply-original-row')}
      {row('incoming', '09:56', tx('找到了，已经改好了。今天新下的单用哪种币结算？', 'Found it and made the change. What currency will my new orders settle in?', '設定を変更できました。今日の新しい注文はどの通貨で決済されますか？', '找到了，已經改好了。今天新下的單用哪種幣結算？'))}
      <ChatMessage testID="demo-reply-outgoing" side="outgoing" first last avatar={<Avatar size={32} name={agent()} />}>
        {/* 原作者与摘要直接排在回复上方。点击或按回车定位原消息。 */}
        <ChatBubble side="outgoing" first last author={agent()} time="09:57" status={read()}
          quote={<ChatReplyReference testID="demo-reply" author={agent()} side="outgoing" preview={original()}
            openHint={tx('跳转到原消息', 'Go to original message', '元のメッセージに移動', '跳至原訊息')}
            onPress={locate} />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>{reply()}</Text>
        </ChatBubble>
      </ChatMessage>
    </View>
  )
}

export function ChatReplyKinds() {
  const customer = () => tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')
  const recalled = () => tx('原消息已撤回', 'The original was recalled', '元のメッセージは取り消されました', '原訊息已撤回')
  // 未指定 color 时，竖线按气泡所在侧取色。跨侧引用可以显式传原作者色。
  return (
    <View class="flex-row flex-wrap items-start gap-4 p-3">
      <ChatBubble side="incoming"
        quote={<ChatReplyReference side="incoming" author={customer()} preview={tx('图片', 'Photo', '画像', '圖片')}
          leading={<View class="w-10 h-10 rounded bg-muted items-center justify-center"><Icon name="image" size={16} color="text-tertiary" /></View>} />}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{tx('就是这张', 'This one', 'これです', '就是這張')}</Text>
      </ChatBubble>
      <ChatBubble side="incoming"
        quote={<ChatReplyReference side="incoming" author={tx('林嘉怡', 'Lin Jiayi', 'リン・ジアイー', '林嘉怡')} leading={<Icon name="file" size={16} color="muted-foreground" />} preview="statement.pdf" />}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{tx('文件收到了吗？', 'Did you get the file?', 'ファイルは届きましたか？', '文件收到了嗎？')}</Text>
      </ChatBubble>
      <ChatBubble side="outgoing"
        quote={<ChatReplyReference side="outgoing" color="bubble-other-accent" testID="demo-reply-audio" author={customer()} preview={tx('语音', 'Voice message', '音声', '語音')}
          leading={<Icon name="volume" size={16} color="muted-foreground" />} />}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>{tx('语音收到了', 'I got your voice message', '音声が届きました', '語音收到了')}</Text>
      </ChatBubble>
      <ChatBubble side="outgoing"
        quote={<ChatReplyReference side="outgoing" color="bubble-other-accent" testID="demo-reply-disabled" author={customer()} preview={recalled()} disabled />}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>{tx('方便再发一次吗？', 'Could you send it again?', 'もう一度送っていただけますか？', '方便再傳一次嗎？')}</Text>
      </ChatBubble>
    </View>
  )
}

export function ChatReplyComposer() {
  const quoting = signal(true)
  const { highlighted, locate } = createReplyHighlight()
  const original = () => tx('那中签率大概多少？', 'What’s the allotment rate, roughly?', '当選率はどのくらいですか？', '那中籤率大概多少？')
  return (
    <View class="w-105 max-w-full gap-2">
      <ChatMessage testID="demo-reply-original" side="incoming" first last highlighted={highlighted() ? 'flash' : null}>
        <ChatBubble side="incoming" first last>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{original()}</Text>
        </ChatBubble>
      </ChatMessage>
      <If when={quoting()} else={<Button testID="demo-reply-again" size="xs" onPress={() => quoting.set(true)}>{tx('再引用一次', 'Quote again', 'もう一度引用', '再引用一次')}</Button>}>
        <ChatReplyReference
          variant="composer"
          testID="demo-reply-bar"
          prefix={tx('回复', 'Reply to', '返信先', '回覆')}
          author={tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')}
          preview={original()}
          onPress={locate}
          onDismiss={() => quoting.set(false)}
          dismissLabel={tx('取消引用', 'Cancel quote', '引用を取り消す', '取消引用')}
        />
      </If>
    </View>
  )
}
