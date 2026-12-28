import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { Avatar, Button, Card, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatJumpToLatestButton, ChatMessage, ChatReplyReference, ChatSystemLine, ChatUnreadDivider, ComposerFrame, chatTextClass } from 'nacre-ui/chat'
import type { ChatDeliveryStatus } from 'nacre-ui/chat'
import { tx } from '../../../docs/i18n'
import { agent, customers, seed } from './cast'
import { beats, typed } from './scene'
import type { TileScene } from './scene'

const say = (side: 'incoming' | 'outgoing', text: string) => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{text}</Text>

/** 回复发出去：发送中、已送达、已读，客户跟着回了一句 */
export const chatMessage: TileScene = {
  steps: [1500, 900, 900, 1200, 2300], poster: 4, align: 'top',
  render: (step) => {
    const status = (): ChatDeliveryStatus => step() <= 1 ? 'sending' : step() === 2 ? 'delivered' : 'read'
    return (
      <Card variant="tile" flush class="w-78 h-60 -mt-2">
        <View class="-mt-2">
          <ChatMessage side="incoming" first last avatar={<Avatar name={customers.grace()} colorSeed={seed.grace} size={32} />}>
            <ChatBubble side="incoming" first last author={customers.grace()} time="10:42">{say('incoming', tx('出金申请到哪一步了？', 'Where’s my payout?', '出金はまだですか？', '出金申請到哪一步了？'))}</ChatBubble>
          </ChatMessage>
          <If when={step() >= 1}>
            <ChatMessage side="outgoing" first last animate loading={status() === 'sending'} avatar={<Avatar name={agent()} self size={32} />}>
              <ChatBubble side="outgoing" first last author={tx('我', 'Me', '自分', '我')} time="10:43" status={<ChatDeliveryIndicator size="sm" status={status()} accessibilityLabel="" />}>
                {say('outgoing', tx('已受理，今天到账', 'It arrives today', '本日着金します', '已受理，今天到賬'))}
              </ChatBubble>
            </ChatMessage>
          </If>
          <If when={step() >= 4}>
            <ChatMessage side="incoming" first last animate avatar={<Avatar name={customers.grace()} colorSeed={seed.grace} size={32} />}>
              <ChatBubble side="incoming" first last author={customers.grace()} time="10:44">{say('incoming', tx('好的，谢谢！', 'Great, thank you!', '助かります！', '好的，謝謝！'))}</ChatBubble>
            </ChatMessage>
          </If>
        </View>
      </Card>
    )
  },
}

const TYPING = 9
/** 一段一段打出回复，发送钮亮起，发出去之后输入区清空、消息落进会话 */
export const composer: TileScene = {
  steps: [1400, ...beats(TYPING), 900, 2100], poster: TYPING,
  render: (step) => {
    const reply = tx('可以的，我现在帮您换绑新卡。', 'Sure, I’ll link your new card now.', 'はい、新しいカードに変更しますね。', '可以的，我現在幫您換綁新卡。')
    const sent = () => step() === TYPING + 2
    const text = () => sent() ? '' : typed(reply, step(), TYPING)
    return (
      <Card variant="tile" flush class="w-78 h-52">
        <View class="flex-1 min-h-0 justify-end pb-3 overflow-hidden">
          <ChatMessage side="outgoing" first last compact>
            <ChatBubble side="outgoing" first last>{say('outgoing', tx('您好，请问要办什么？', 'Hi, how can I help?', 'ご用件をお伺いします', '您好，請問要辦什麼？'))}</ChatBubble>
          </ChatMessage>
          <ChatMessage side="incoming" first last compact>
            <ChatBubble side="incoming" first last>{say('incoming', tx('能换张卡收款吗？', 'Can I change cards?', 'カードを変更したい', '能換張卡收款嗎？'))}</ChatBubble>
          </ChatMessage>
          <If when={sent()}>
            <ChatMessage side="outgoing" first last compact animate>
              <ChatBubble side="outgoing" first last>{say('outgoing', reply)}</ChatBubble>
            </ChatMessage>
          </If>
        </View>
        <ComposerFrame class="mx-3 mb-3" accessibilityLabel={tx('回复', 'Reply', '返信', '回覆')} focused={step() > 0} value={text()} onChange={() => {}} onSend={() => {}} canSend={text().length > 0}
          placeholder={tx('回复客户…', 'Reply to the customer…', 'お客様に返信…', '回覆客戶…')} />
      </Card>
    )
  },
}

const line = (side: 'incoming' | 'outgoing', text: string, extra?: { highlighted?: () => 'flash' | null; animate?: boolean; quote?: JSX.Element; afterSeparator?: boolean }) => (
  <ChatMessage side={side} first last compact animate={extra?.animate} afterSeparator={extra?.afterSeparator} highlighted={extra?.highlighted?.() ?? null}>
    <ChatBubble side={side} first last quote={extra?.quote}>{say(side, text)}</ChatBubble>
  </ChatMessage>
)

/** 引用客户的原话来回复；点引用，原消息亮一下 */
export const chatReply: TileScene = {
  steps: [1400, 1700, 2200], poster: 1,
  render: (step) => {
    const question = tx('要手续费？', 'Any fees?', '手数料は？', '要手續費？')
    return (
      <Card variant="tile" flush class="w-78 h-53">
        <View class="flex-1 py-2">
          {line('incoming', question, { highlighted: () => step() === 2 ? 'flash' : null })}
          <If when={step() >= 1}>
            {line('outgoing', tx('出金每笔只收 50 港币', 'HKD 50 per payout', '1 件 50 香港ドルです', '出金每筆只收 50 港幣'), { animate: true, quote: <ChatReplyReference side="outgoing" author={customers.owen().split(' ')[0]!} preview={question} onPress={() => {}} /> })}
          </If>
        </View>
      </Card>
    )
  },
}

/** 日期、从哪条开始没看；没滚到底时，底部的按钮提示还有新消息 */
export const chatTimeline: TileScene = {
  steps: [1700, 2400], poster: 1,
  render: (step) => (
    <Card variant="tile" flush class="w-78 h-53">
      <View class="flex-1">
        <ChatDatePill label={tx('今天', 'Today', '今日', '今天')} />
        {line('outgoing', tx('今天会到账', 'It arrives today', '本日着金します', '今天會到賬'), { afterSeparator: true })}
        <If when={step() === 1}><ChatUnreadDivider label={tx('以下为新消息', 'New messages', 'ここから未読', '以下為新訊息')} /></If>
        <If when={step() === 1}>{line('incoming', tx('还没收到', 'Still not here', 'まだ届きません', '還沒收到'), { animate: true, afterSeparator: true })}</If>
      </View>
      <ChatJumpToLatestButton visible={step() === 1} accessibilityLabel={tx('回到最新消息', 'Jump to latest', '最新へ移動', '回到最新訊息')} label={tx('2 条新消息', '2 new', '新着 2 件', '2 條新訊息')} onPress={() => {}} bottomOffset={12} />
    </Card>
  ),
}

/** 系统说的话居中、没有气泡：转接、撤回 */
export const chatSystemLine: TileScene = {
  steps: [1500, 1600, 2000], poster: 2,
  render: (step) => {
    const system = (text: string, action?: string) => (
      <ChatSystemLine>
        <View class="flex-row items-center gap-1.5">
          <Text class={`${TEXT_SIZE.caption} text-muted-foreground text-center`}>{text}</Text>
          {action ? <Button variant="plain" size="inline">{action}</Button> : null}
        </View>
      </ChatSystemLine>
    )
    return (
      <Card variant="tile" flush class="w-78 h-49">
        <View class="flex-1 py-2">
          {system(tx('10:41 已由 AI 转给人工', '10:41 Handed over by AI', '10:41 AI から担当者へ引き継ぎ', '10:41 已由 AI 轉給人工'))}
          {line('incoming', tx('你好，有人在吗？', 'Hi, is anyone there?', 'どなたかいますか？', '你好，有人在嗎？'), { afterSeparator: true })}
          <If when={step() === 1}>{line('outgoing', tx('您好，马上帮您查', 'Hi, let me check', 'はい、すぐに確認します', '您好，馬上幫您查'), { animate: true })}</If>
          <If when={step() === 2}>{system(tx('10:43 你撤回了一条消息', '10:43 You unsent a message', '10:43 メッセージを取り消しました', '10:43 你撤回了一條訊息'), tx('重新编辑', 'Edit', '編集', '重新編輯'))}</If>
        </View>
      </Card>
    )
  },
}
