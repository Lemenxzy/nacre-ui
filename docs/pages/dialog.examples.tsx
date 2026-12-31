import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Dialog, DialogPanel, Field, Presence, TEXT_SIZE, TextField, confirmDialog, toast } from 'nacre-ui'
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
        title={tx('还没写小记，确定结束会话吗？', 'No summary yet. End the chat anyway?', 'まだメモがありません。チャットを終了しますか？', '還沒寫小記，確定結束會話嗎？')}
        description={tx('结束后客户需要重新发起会话。', 'The customer will have to start a new chat.', '終了後、お客様は新しいチャットを開始する必要があります。', '結束後客戶需要重新發起會話。')}
        footer={
          <>
            <Button autoFocus onPress={() => open.set(false)}>{tx('取消', 'Cancel', 'キャンセル', '取消')}</Button>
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
  let request: ReturnType<typeof setTimeout> | undefined
  // 取消、Esc、点遮罩都走这里：提交中就中断这次请求，再关
  const close = () => {
    clearTimeout(request)
    busy.set(false)
    open.set(false)
  }
  const submit = () => {
    busy.set(true)
    request = setTimeout(() => {
      close()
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
        onClose={close}
        returnFocus={() => trigger}
        title={tx('转派客诉', 'Reassign complaint', '苦情を転送', '轉派客訴')}
        description={tx('转给其他坐席处理，原处理人会收到通知。', 'Hand it to another agent; the current owner is notified.', '別の担当者に引き継ぎます。現在の担当者に通知されます。', '轉給其他坐席處理，原處理人會收到通知。')}
        footerHint={reason().trim() ? undefined : tx('请填写转派原因', 'Give a reason to reassign', '転送の理由を入力してください', '請填寫轉派原因')}
        footer={
          <>
            <Button testID="demo-dialog-form-cancel" size="md" onPress={close}>
              {tx('取消', 'Cancel', 'キャンセル', '取消')}
            </Button>
            <Button testID="demo-dialog-form-submit" size="md" variant="primary" loading={busy()} disabled={!reason().trim()} onPress={submit}>
              {tx('转派', 'Reassign', '転送', '轉派')}
            </Button>
          </>
        }
      >
        <Field label={tx('原因', 'Reason', '理由', '原因')} required>
          <TextField testID="demo-dialog-form-reason" size="md" multiline rows={4} maxLength={200} counter autoFocus value={reason()} onChange={(v) => reason.set(v)} accessibilityLabel={tx('原因', 'Reason', '理由', '原因')} />
        </Field>
      </Dialog>
    </>
  )
}

export function DialogLong() {
  const open = signal(false)
  let trigger: ViewRef | undefined
  const fields = [
    { label: tx('客户姓名', 'Customer name', '顧客名', '客戶姓名'), value: tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源') },
    { label: tx('客户号', 'Customer ID', '顧客番号', '客戶號'), value: 'H10023456' },
    { label: tx('联系电话', 'Phone', '電話番号', '聯絡電話'), value: '+852 6123 4567' },
    { label: tx('问题分类', 'Category', 'カテゴリ', '問題分類'), value: tx('出金 / 未到账', 'Withdrawal / Not received', '出金 / 未着', '出金 / 未到帳') },
    { label: tx('涉及金额', 'Amount', '金額', '涉及金額'), value: 'HKD 12,800.00' },
    { label: tx('银行回单号', 'Bank receipt number', '銀行の控え番号', '銀行回單號'), value: 'FT25122400817' },
  ]
  return (
    <>
      <Button testID="demo-dialog-long-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>
        {tx('新建工单', 'New ticket', 'チケットを作成', '新增工單')}
      </Button>
      <Dialog
        testID="demo-dialog-long"
        open={open()}
        onClose={() => open.set(false)}
        returnFocus={() => trigger}
        width="lg"
        title={tx('新建工单', 'New ticket', 'チケットを作成', '新增工單')}
        footer={
          <>
            <Button size="md" onPress={() => open.set(false)}>{tx('取消', 'Cancel', 'キャンセル', '取消')}</Button>
            <Button size="md" variant="primary" onPress={() => open.set(false)}>{tx('创建', 'Create', '作成', '建立')}</Button>
          </>
        }
      >
        <Each of={fields}>
          {(field, i) => (
            <Field label={field().label}>
              <TextField size="md" autoFocus={i() === 0} defaultValue={field().value} accessibilityLabel={field().label} />
            </Field>
          )}
        </Each>
        <Field label={tx('问题描述', 'Description', '問題の内容', '問題描述')} required>
          <TextField size="md" multiline rows={6} maxLength={500} counter defaultValue={tx('客户 12 月 24 日出金，银行显示已汇出，账户未收到。', 'The customer withdrew on December 24. The bank shows it as sent, but it has not arrived.', '12 月 24 日に出金。銀行では送金済みだが、口座に届いていない。', '客戶 12 月 24 日出金，銀行顯示已匯出，帳戶未收到。')} accessibilityLabel={tx('问题描述', 'Description', '問題の内容', '問題描述')} />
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
      <Button testID="demo-dialog-panel-open" tone="destructive" viewRef={(node) => (trigger = node)} onPress={() => doomed.set(tx('常用回复 A', 'Quick reply A', '定型文 A', '常用回覆 A'))}>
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
            title={tx('删除这条常用回复？', 'Delete this quick reply?', 'この定型文を削除しますか？', '刪除這條常用回覆？')}
            description={name()}
            footer={
              <>
                <Button autoFocus onPress={() => doomed.set(null)}>{tx('取消', 'Cancel', 'キャンセル', '取消')}</Button>
                <Button variant="primary" tone="destructive" onPress={() => doomed.set(null)}>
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

export function ConfirmDialogRequest() {
  const result = signal('')
  let trigger: ViewRef | undefined
  let attempts = 0
  // 演示用的接口：第一次失败，重试成功
  const remove = () => new Promise<void>((resolve, reject) => {
    attempts += 1
    const failed = attempts % 2 === 1
    setTimeout(() => failed ? reject(new Error(tx('还有 3 个会话在用这个标签，请稍后重试。', '3 chats still use this tag. Try again shortly.', 'このタグは 3 件のチャットで使用中です。しばらくしてからもう一度お試しください。', '還有 3 個會話在用這個標籤，請稍後重試。'))) : resolve(), 900)
  })
  const ask = async () => {
    const answer = await confirmDialog({
      testID: 'demo-confirm-request',
      returnFocus: () => trigger,
      title: tx('删除「售后」标签？', 'Delete the “After-sales” tag?', 'タグ「アフターサービス」を削除しますか？', '刪除「售後」標籤？'),
      description: tx('用过这个标签的会话会去掉它。', 'It is removed from every chat that uses it.', 'このタグが付いたチャットからも外れます。', '用過這個標籤的會話會去掉它。'),
      confirmLabel: tx('删除', 'Delete', '削除', '刪除'),
      destructive: true,
      checkbox: { label: tx('同时删除用到它的自动规则', 'Also delete automation rules that use it', 'このタグを使う自動ルールも削除する', '同時刪除用到它的自動規則') },
      onConfirm: remove,
      errorText: (error) => (error as Error).message,
    })
    if (!answer) result.set(tx('没有删除', 'Not deleted', '削除していません', '沒有刪除'))
    else result.set(answer.checked ? tx('标签和规则都删了', 'Deleted the tag and its rules', 'タグとルールを削除しました', '標籤和規則都刪了') : tx('只删了标签', 'Deleted the tag only', 'タグだけ削除しました', '只刪了標籤'))
  }
  return (
    <View class="flex-row items-center gap-3">
      <Button testID="demo-confirm-request-open" viewRef={(node) => (trigger = node)} onPress={() => void ask()}>{tx('删除标签', 'Delete tag', 'タグを削除', '刪除標籤')}</Button>
      <Text testID="demo-confirm-request-result" class={`${TEXT_SIZE.small} text-muted-foreground`}>{result()}</Text>
    </View>
  )
}

export function ConfirmDialogAlternative() {
  const result = signal('')
  let trigger: ViewRef | undefined
  const ask = async () => {
    const answer = await confirmDialog({
      testID: 'demo-confirm-save',
      returnFocus: () => trigger,
      title: tx('保存对「售后」的修改吗？', 'Save changes to “After-sales”?', '「アフターサービス」の変更を保存しますか？', '儲存對「售後」的修改嗎？'),
      description: tx('不保存的话，刚才的修改会丢失。', 'Your changes are lost if you don’t save them.', '保存しないと変更内容は失われます。', '不儲存的話，剛才的修改會丟失。'),
      confirmLabel: tx('保存', 'Save', '保存', '儲存'),
      alternative: { label: tx('不保存', 'Don’t save', '保存しない', '不儲存') },
      onConfirm: () => new Promise((resolve) => setTimeout(resolve, 900)),
    })
    if (!answer) result.set(tx('留在这一页', 'Stayed on the page', 'このページに留まりました', '留在這一頁'))
    else result.set(answer.action === 'confirm' ? tx('保存后离开', 'Saved and left', '保存して移動しました', '儲存後離開') : tx('没保存就离开', 'Left without saving', '保存せずに移動しました', '沒儲存就離開'))
  }
  return (
    <View class="flex-row items-center gap-3">
      <Button testID="demo-confirm-save-open" viewRef={(node) => (trigger = node)} onPress={() => void ask()}>{tx('离开这一页', 'Leave this page', 'このページを離れる', '離開這一頁')}</Button>
      <Text testID="demo-confirm-save-result" class={`${TEXT_SIZE.small} text-muted-foreground`}>{result()}</Text>
    </View>
  )
}
