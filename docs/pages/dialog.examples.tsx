import { signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Dialog, DialogPanel, Field, Presence, TextField, toast } from 'nacre-ui'
import { tx } from '../i18n'

export function DialogConfirm() {
  const open = signal(false)
  let trigger: ViewRef | undefined
  return (
    <>
      <Button testID="demo-dialog-confirm-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>
        {tx('结束会话', 'End chat', 'チャットを終了', '結束會話')}
      </Button>
      <Dialog
        testID="demo-dialog-confirm"
        open={open()}
        onClose={() => open.set(false)}
        returnFocus={() => trigger}
        role="alertdialog"
        width="sm"
        icon="warning"
        tone="warning"
        title={tx('还没写小记，确定结束会话吗？', 'No summary yet. End the chat anyway?', 'まだメモがありません。チャットを終了しますか？', '還沒寫小記，確定結束會話嗎？')}
        description={tx('结束后客户需要重新发起会话。', 'The customer will have to start a new chat.', '終了後、お客様は新しいチャットを開始する必要があります。', '結束後客戶需要重新發起會話。')}
        footer={
          <>
            <Button onPress={() => open.set(false)}>{tx('取消', 'Cancel', 'キャンセル', '取消')}</Button>
            <Button variant="primary" tone="destructive" onPress={() => open.set(false)}>
              {tx('结束会话', 'End chat', 'チャットを終了', '結束會話')}
            </Button>
          </>
        }
      />
    </>
  )
}

export function DialogForm() {
  const open = signal(false)
  const reason = signal('')
  const busy = signal(false)
  let trigger: ViewRef | undefined
  const submit = () => {
    busy.set(true)
    setTimeout(() => {
      busy.set(false)
      open.set(false)
      toast.show({ tone: 'success', message: tx('已转派', 'Reassigned', '転送しました', '已轉派') })
    }, 900)
  }
  return (
    <>
      <Button testID="demo-dialog-form-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>
        {tx('转派客诉', 'Reassign complaint', '苦情を転送', '轉派客訴')}
      </Button>
      <Dialog
        testID="demo-dialog-form"
        open={open()}
        onClose={() => open.set(false)}
        returnFocus={() => trigger}
        dismissible={!busy()}
        title={tx('转派客诉', 'Reassign complaint', '苦情を転送', '轉派客訴')}
        description={tx('转给其他坐席处理，原处理人会收到通知。', 'Hand it to another agent; the current owner is notified.', '別の担当者に引き継ぎます。現在の担当者に通知されます。', '轉給其他坐席處理，原處理人會收到通知。')}
        footerHint={reason().trim() ? undefined : tx('请填写转派原因', 'Give a reason to reassign', '転送の理由を入力してください', '請填寫轉派原因')}
        footer={
          <>
            <Button size="md" disabled={busy()} onPress={() => open.set(false)}>
              {tx('取消', 'Cancel', 'キャンセル', '取消')}
            </Button>
            <Button size="md" variant="primary" loading={busy()} disabled={!reason().trim()} onPress={submit}>
              {tx('转派', 'Reassign', '転送', '轉派')}
            </Button>
          </>
        }
      >
        <Field label={tx('原因', 'Reason', '理由', '原因')} required>
          <TextField multiline rows={4} maxLength={200} counter autoFocus value={reason()} onChange={(v) => reason.set(v)} accessibilityLabel={tx('原因', 'Reason', '理由', '原因')} />
        </Field>
      </Dialog>
    </>
  )
}

export function DialogWithPresence() {
  const doomed = signal<string | null>(null)
  let trigger: ViewRef | undefined
  return (
    <>
      <Button testID="demo-dialog-panel-open" variant="destructive" viewRef={(node) => (trigger = node)} onPress={() => doomed.set(tx('常用回复 A', 'Quick reply A', '定型文 A', '常用回覆 A'))}>
        {tx('删除常用回复', 'Delete quick reply', '定型文を削除', '刪除常用回覆')}
      </Button>
      <Presence when={doomed()}>
        {(name, leave) => (
          <DialogPanel
            testID="demo-dialog-panel"
            leave={leave}
            onClose={() => doomed.set(null)}
            returnFocus={() => trigger}
            role="alertdialog"
            width="sm"
            icon="trash"
            tone="destructive"
            title={tx('删除这条常用回复？', 'Delete this quick reply?', 'この定型文を削除しますか？', '刪除這條常用回覆？')}
            description={name()}
            footer={
              <>
                <Button onPress={() => doomed.set(null)}>{tx('取消', 'Cancel', 'キャンセル', '取消')}</Button>
                <Button variant="destructive" onPress={() => doomed.set(null)}>
                  {tx('删除', 'Delete', '削除', '刪除')}
                </Button>
              </>
            }
          />
        )}
      </Presence>
    </>
  )
}
