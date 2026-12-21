import { Text, View, signal } from 'nsh'
import { Icon, TextField, TouchComposer, TouchGroup, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { tx } from '../i18n'

export function TextFieldDial() {
  const number = signal('+852')
  return <TextField variant="dial" keyboardType="phone-pad" autoCorrect={false} value={number()} onChange={(value) => number.set(value)} accessibilityLabel={tx('电话号码', 'Phone number', '電話番号', '電話號碼')} />
}

export function TextFieldUsage() {
  const name = signal('')
  return <TextField class={TOUCH ? 'w-full' : 'w-60 max-w-full'} value={name()} onChange={(value) => name.set(value)} placeholder={tx('客户姓名', 'Customer name', '顧客名', '客戶姓名')} accessibilityLabel={tx('客户姓名', 'Customer name', '顧客名', '客戶姓名')} />
}

export function TextFieldStates() {
  const name = signal('')
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <TextField class="w-50 max-w-full" size="md" value={name()} onChange={(value) => name.set(value)} placeholder={tx('点进来看聚焦', 'Click to see focus', 'クリックしてフォーカスを確認', '點進來看聚焦')} accessibilityLabel={tx('示例', 'Example', '例', '示例')} />
      <TextField class="w-50 max-w-full" size="md" value="138 0000" invalid accessibilityLabel={tx('出错', 'Error', 'エラー', '出錯')} />
      <TextField class="w-50 max-w-full" size="md" value={tx('禁用', 'Disabled', '無効', '停用')} disabled accessibilityLabel={tx('禁用', 'Disabled', '無効', '停用')} />
    </View>
  )
}

export function TextFieldMultiline() {
  const note = signal(tx('已核实身份', 'Identity verified', '本人確認済み', '已核實身份'))
  return (
    <TextField
      testID="example-notes-field"
      class="w-80 max-w-full"
      multiline
      rows={3}
      maxLength={200}
      counter
      counterWarnAt={180}
      value={note()}
      onChange={(value) => note.set(value)}
      placeholder={tx('写一段会话小记', 'Write a chat note', 'チャットのメモを書く', '寫一段會話小記')}
      accessibilityLabel={tx('会话小记', 'Chat notes', 'チャットメモ', '會話小記')}
    />
  )
}

export function TextFieldSizes() {
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <TextField testID={`demo-textfield-${size}`} class="w-50 max-w-full" size={size} placeholder={tx('输入', 'Enter text', '入力', '輸入')} accessibilityLabel={`${tx('输入', 'Enter text', '入力', '輸入')} ${size}`} />
      ))}
    </View>
  )
}

export function TextFieldAffixes() {
  const amount = signal('5000')
  const email = signal('')
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <TextField testID="example-counted-name" class="w-50" defaultValue="Sam" maxLength={12} counter
        accessibilityLabel={tx('显示名', 'Display name', '表示名', '顯示名')} />
      <TextField
        class="w-50 max-w-full"
        value={amount()}
        onChange={(value) => amount.set(value)}
        accessibilityLabel={tx('入金金额', 'Deposit amount', '入金額', '入金金額')}
        trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>HKD</Text>}
      />
      <TextField
        class="w-55 max-w-full"
        value={email()}
        onChange={(value) => email.set(value)}
        placeholder={tx('客户邮箱', 'Customer email', '顧客のメールアドレス', '客戶郵箱')}
        accessibilityLabel={tx('客户邮箱', 'Customer email', '顧客のメールアドレス', '客戶郵箱')}
        leading={<Icon name="mail" size={14} color="muted-foreground" />}
      />
    </View>
  )
}

export function TextFieldTouchNote() {
  const note = signal('')
  return <TouchGroup>
    <TextField testID="demo-touch-note" multiline accessibilityLabel={tx('备注', 'Note', 'メモ', '備註')} placeholder={tx('备注', 'Note', 'メモ', '備註')} maxLength={120} counter value={note()} onChange={(v) => note.set(v)} />
  </TouchGroup>
}

export function TextFieldTouchComposer() {
  const note = signal('')
  const open = signal(false)
  return <TouchGroup>
    <TouchComposer
      testID="demo-touch-composer"
      label={tx('添加备注', 'Add a note', 'メモを追加', '新增備註')}
      value={note()}
      onChange={(v) => note.set(v)}
      maxLength={500}
      expanded={open()}
      onExpand={() => open.set(true)}
      submitLabel={tx('保存', 'Save', '保存', '儲存')}
      canSubmit={note().trim().length > 0}
      onSubmit={() => {
        note.set('')
        open.set(false)
      }}
      onCancel={() => open.set(false)}
    />
  </TouchGroup>
}
