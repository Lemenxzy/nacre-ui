import { Text, View, signal } from 'nsh'
import { Button, IconButton, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { Input } from 'nsh/base'
import { ChatReplyReference, ComposerFrame } from 'nacre-ui/chat'
import type { ComposerChip } from 'nacre-ui/chat'
import { tx } from '../i18n'

export function ComposerUsage() {
  const text = signal('')
  const sent = signal<string[]>([])
  const chips = signal<ComposerChip[]>([
    { id: 'q1', text: tx('那中签率大概多少？', 'What’s the allotment rate, roughly?', '当選率はどのくらいですか？', '那中籤率大概多少？') },
  ])
  const canSend = () => text().trim() !== '' || chips().length > 0
  const send = () => {
    if (!canSend()) return
    sent.update((list) => [...list, text()])
    text.set('')
    chips.set([])
  }
  return (
    <View class="w-105 max-w-full gap-2">
      <ComposerFrame
        testID="demo-composer-frame"
        value={text()}
        onChange={(value) => text.set(value)}
        onSubmit={send}
        placeholder={tx('问点什么', 'Ask anything', '何でも質問', '問點甚麼')}
        chips={chips()}
        onRemoveChip={(id) => chips.update((list) => list.filter((chip) => chip.id !== id))}
        onSend={send}
        sendIcon="sparkles"
        canSend={canSend()}
      />
      <Text testID="demo-composer-frame-sent" class={`${TOUCH ? 'px-4' : ''} ${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('已发送', 'Sent', '送信済み', '已發送')} ${sent().length}`}</Text>
    </View>
  )
}

export function ComposerStreaming() {
  const text = signal('')
  const streaming = signal(true)
  return (
    <View class="w-105 max-w-full">
      <ComposerFrame
        testID="demo-composer-streaming"
        value={text()}
        onChange={(value) => text.set(value)}
        placeholder={tx('继续追问', 'Follow up', '続けて質問', '繼續追問')}
        streaming={streaming()}
        onStop={() => streaming.set(false)}
        onSend={() => streaming.set(true)}
        canSend={text().trim() !== ''}
      />
    </View>
  )
}

export function ComposerDisabled() {
  const started = signal(false)
  const text = signal('')
  const canSend = () => started() && text().trim().length > 0
  const send = () => { if (canSend()) text.set('') }
  return (
    <View class="w-105 max-w-full" classList={{ 'h-30': !started() }}>
      <ComposerFrame
        testID="demo-composer-disabled"
        class="flex-1"
        disabled={!started()}
        stacked={!started()}
        value={text()}
        onChange={(value) => text.set(value)}
        onSubmit={send}
        onSend={send}
        canSend={canSend()}
        accessibilityLabel={tx('消息内容', 'Message', 'メッセージ本文', '訊息內容')}
        placeholder={started()
          ? tx('输入消息…', 'Write a message…', 'メッセージを入力…', '輸入訊息…')
          : tx('会话已结束', 'This conversation has ended', 'この会話は終了しました', '會話已結束')}
        footer={
          <>
            <View class="flex-1" />
            <Button testID="demo-composer-start" variant="primary" size="sm" onPress={() => started.set(true)}>
              {tx('发起会话', 'Start conversation', '会話を開始', '發起會話')}
            </Button>
          </>
        }
      />
    </View>
  )
}

export function ComposerEditorUsage() {
  const focused = signal(false)
  const text = signal('')
  const quoting = signal(true)
  const send = () => {
    if (!text().trim()) return
    text.set('')
    quoting.set(false)
  }
  return (
    <View class="w-130 max-w-full h-40">
      <ComposerFrame
        testID="demo-composer"
        class="flex-1"
        stacked
        align="center"
        focused={focused()}
        header={
          <If when={quoting()}>
            <ChatReplyReference
              variant="composer"
              class="mx-3 mt-2"
              prefix={tx('回复', 'Reply to', '返信先', '回覆')}
              author={tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')}
              preview={tx('那中签率大概多少？', 'What’s the allotment rate, roughly?', '当選率はどのくらいですか？', '那中籤率大概多少？')}
              onDismiss={() => quoting.set(false)}
              dismissLabel={tx('取消引用', 'Cancel quote', '引用を取り消す', '取消引用')}
            />
          </If>
        }
        footer={
          <>
            <IconButton icon="reply" label={tx('引用上一条消息', 'Quote last message', '直前のメッセージを引用', '引用上一則訊息')} disabled={quoting()} onPress={() => quoting.set(true)} />
            <View class="flex-1" />
            <If when={!TOUCH}><Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground mr-2`}>{tx('⏎ 发送', '⏎ to send', '⏎ で送信', '⏎ 發送')}</Text></If>
            <IconButton testID="demo-composer-send" icon="send" variant="primary" size={TOUCH ? 'xs' : 'md'} round={TOUCH} label={tx('发送', 'Send', '送信', '發送')} disabled={!text().trim()} onPress={send} />
          </>
        }
      >
        <Input
          testID="demo-composer-input"
          accessibilityLabel={tx('消息内容', 'Message', 'メッセージ本文', '訊息內容')}
          multiline
          submitBehavior="submit"
          onSubmit={send}
          value={text()}
          onChange={(e) => text.set(e.value)}
          onFocus={() => focused.set(true)}
          onBlur={() => focused.set(false)}
          placeholder={tx('输入消息…', 'Write a message…', 'メッセージを入力…', '輸入訊息…')}
          class={`flex-1 px-3 pt-2 ${TEXT_SIZE.body} text-foreground placeholder:text-text-tertiary`}
        />
      </ComposerFrame>
    </View>
  )
}
