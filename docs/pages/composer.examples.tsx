import { Text, View, signal } from 'nsh'
import type { InputRef } from 'nsh'
import { Button, Field, IconButton, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { Input } from 'nsh/base'
import { ChatReplyReference, ComposerFrame } from 'nacre-ui/chat'
import type { ComposerChip, ComposerFrameProps } from 'nacre-ui/chat'
import { tx } from '../i18n'
import { StateGrid } from '../StateGrid'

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
        accessibilityLabel={tx('问题', 'Question', '質問', '問題')}
        placeholder={tx('问点什么', 'Ask anything', '何でも質問', '問點甚麼')}
        chips={chips()}
        onRemoveChip={(id) => chips.update((list) => list.filter((chip) => chip.id !== id))}
        onSend={send}
        sendIcon="sparkles"
        canSend={canSend()}
      />
      <Text testID="demo-composer-frame-sent" class={`${TOUCH ? 'px-4' : ''} ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`${tx('已发送', 'Sent', '送信済み', '已發送')} ${sent().length}`}</Text>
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
        accessibilityLabel={tx('追问', 'Follow-up question', '追加の質問', '追問')}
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
  let input: InputRef | undefined
  const canSend = () => started() && text().trim().length > 0
  const send = () => { if (canSend()) text.set('') }
  const start = () => {
    started.set(true)
    // 按下的按钮没了，焦点交给输入框，接着就能打字
    setTimeout(() => input?.focus(), 0)
  }
  return (
    <View class="w-105 max-w-full h-30">
      <ComposerFrame
        testID="demo-composer-disabled"
        class="flex-1"
        orientation="vertical"
        disabled={!started()}
        value={text()}
        onChange={(value) => text.set(value)}
        onSubmit={send}
        inputRef={(node) => { input = node }}
        accessibilityLabel={tx('消息内容', 'Message', 'メッセージ本文', '訊息內容')}
        placeholder={started()
          ? tx('输入消息…', 'Write a message…', 'メッセージを入力…', '輸入訊息…')
          : tx('会话已结束', 'This conversation has ended', 'この会話は終了しました', '會話已結束')}
        footer={
          <>
            <View class="flex-1" />
            <If when={started()} else={
              <Button testID="demo-composer-start" variant="primary" size="md" onPress={start}>
                {tx('发起会话', 'Start conversation', '会話を開始', '發起會話')}
              </Button>
            }>
              <IconButton testID="demo-composer-disabled-send" icon="send" variant="primary" size={TOUCH ? 'xs' : 'md'} round label={tx('发送', 'Send', '送信', '發送')} disabled={!canSend()} onPress={send} />
            </If>
          </>
        }
      />
    </View>
  )
}

export function ComposerInvalid() {
  const LIMIT = 20
  const text = signal(tx('请把 11 月的对账单和持仓明细一起发到我的邮箱，谢谢', 'Please email me the November statement and holdings, thanks', '11 月の取引報告書と保有明細をメールで送ってください', '請把 11 月的對帳單和持倉明細一起發到我的郵箱，謝謝'))
  const over = () => Math.max(0, text().length - LIMIT)
  return (
    <Field
      class="w-105 max-w-full"
      label={tx('回复内容', 'Reply', '返信内容', '回覆內容')}
      error={over() > 0 ? tx('超出 {n} 个字，删短后再发', '{n} characters over the limit. Shorten it to send', '{n} 文字超過しています。短くしてから送信してください', '超出 {n} 個字，刪短後再發').replace('{n}', String(over())) : null}
    >
      <ComposerFrame testID="demo-composer-invalid" invalid={over() > 0} value={text()} onChange={(value) => text.set(value)} onSend={() => text.set('')} canSend={text().trim() !== '' && over() === 0} />
    </Field>
  )
}

/** 状态表里的一格，自己记住打的字 */
function StateCell(props: ComposerFrameProps & { text?: string }) {
  const value = signal(props.text ?? '')
  const send = () => <IconButton icon="send" variant="primary" size={TOUCH ? 'xs' : 'md'} round label={tx('发送', 'Send', '送信', '發送')} disabled={props.disabled || props.readOnly || !value().trim()} onPress={() => value.set('')} />
  return (
    <ComposerFrame
      {...props}
      class="w-full"
      value={value()}
      onChange={(next) => value.set(next)}
      placeholder={tx('输入消息…', 'Write a message…', 'メッセージを入力…', '輸入訊息…')}
      onSend={() => value.set('')}
      canSend={value().trim() !== ''}
      footer={<><View class="flex-1" />{send()}</>}
    />
  )
}

export function ComposerTable() {
  const reply = tx('明天上午十点前给您答复', 'We’ll reply before 10 am tomorrow', '明日の午前 10 時までにご返信します', '明天上午十點前給您答覆')
  const long = [reply, tx('需要您补一张身份证反面', 'We also need the back of your ID card', '身分証の裏面もお送りください', '需要您補一張身份證反面'), tx('谢谢', 'Thank you', 'ありがとうございます', '謝謝')].join('\n')
  const states: { label: string; props: ComposerFrameProps & { text?: string } }[] = [
    { label: tx('占位', 'Placeholder', 'プレースホルダー', '佔位'), props: {} },
    { label: tx('有字', 'Filled', '入力済み', '有字'), props: { text: reply } },
    { label: tx('多行', 'Several lines', '複数行', '多行'), props: { text: long } },
    { label: tx('生成中', 'Streaming', '生成中', '生成中'), props: { streaming: true, onStop: () => {} } },
    { label: tx('出错', 'Error', 'エラー', '出錯'), props: { text: reply, invalid: true } },
    { label: tx('只读', 'Read-only', '読み取り専用', '唯讀'), props: { text: reply, readOnly: true } },
    { label: tx('禁用', 'Disabled', '無効', '停用'), props: { disabled: true } },
  ]
  return (
    <StateGrid labelWidth={72} cellWidth={320} columns={['horizontal', 'vertical']}
      rows={states.map((state) => ({
        label: state.label,
        cells: (['horizontal', 'vertical'] as const).map((orientation) => () => <StateCell {...state.props} orientation={orientation} accessibilityLabel={`${orientation} ${state.label}`} />),
      }))} />
  )
}

export function ComposerEditorUsage() {
  const focused = signal(false)
  let input: InputRef | undefined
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
        orientation="vertical"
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
              returnFocus={() => input}
            />
          </If>
        }
        footer={
          <>
            <IconButton icon="reply" size={TOUCH ? 'sm' : 'md'} label={tx('引用上一条消息', 'Quote last message', '直前のメッセージを引用', '引用上一則訊息')} disabled={quoting()} onPress={() => quoting.set(true)} />
            <View class="flex-1" />
            <If when={!TOUCH}><Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground mr-2`}>{tx('⏎ 发送', '⏎ to send', '⏎ で送信', '⏎ 發送')}</Text></If>
            <IconButton testID="demo-composer-send" icon="send" variant="primary" size={TOUCH ? 'xs' : 'md'} round label={tx('发送', 'Send', '送信', '發送')} disabled={!text().trim()} onPress={send} />
          </>
        }
      >
        <Input
          ref={(node) => (input = node)}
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
