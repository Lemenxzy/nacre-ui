import { Text, View, cleanup, signal } from 'nsh'
import { Button, Field, FormActions, SelectTrigger, Switch, TEXT_SIZE, TextField } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

export function FieldUsage() {
  const name = signal('')
  return (
    <Field size="sm" class="w-65 max-w-full" label={tx('客户姓名', 'Customer name', '顧客名', '客戶姓名')} required>
      <TextField placeholder={tx('请输入姓名', 'Enter a name', '名前を入力', '請輸入姓名')} value={name()} onChange={(value) => name.set(value)} accessibilityLabel={tx('客户姓名', 'Customer name', '顧客名', '客戶姓名')} />
    </Field>
  )
}

export function FieldVertical() {
  const reason = signal('')
  return (
    <View class="w-65 max-w-full gap-4">
      <Field size="sm" label={tx('分类', 'Category', 'カテゴリ', '分類')} required description={tx('选到最细一级', 'Choose the most specific level', '最も細かい階層まで選択', '選到最細一級')}>
        <SelectTrigger block placeholder={tx('请选择', 'Choose…', '選択してください', '請選擇')} accessibilityLabel={tx('分类', 'Category', 'カテゴリ', '分類')} />
      </Field>
      <Field size="sm" label={tx('原因', 'Reason', '理由', '原因')} required error={reason() ? null : tx('请填写转派原因', 'Enter a reason for reassigning', '転送理由を入力してください', '請填寫轉派原因')}>
        <TextField
          multiline
          rows={2}
          maxLength={200}
          counter
          value={reason()}
          onChange={(value) => reason.set(value)}
          invalid={!reason()}
          accessibilityLabel={tx('原因', 'Reason', '理由', '原因')}
        />
      </Field>
    </View>
  )
}

export function FieldAction() {
  return (
    <Field
      class="w-65 max-w-full"
      label={tx('状态', 'Status', 'ステータス', '狀態')}
      action={
        <Button variant="secondary" size="xs" icon="sparkles">
          {tx('AI 填写', 'Fill with AI', 'AI で入力', 'AI 填寫')}
        </Button>
      }
    >
      <SelectTrigger block value={tx('已解决', 'Resolved', '解決済み', '已解決')} accessibilityLabel={tx('状态', 'Status', 'ステータス', '狀態')} />
    </Field>
  )
}

export function FieldHorizontal() {
  const nickname = signal('Jiayi')
  return (
    <View testID="example-horizontal-fields" class="w-105 max-w-full gap-3">
      <Field orientation="horizontal" label={tx('昵称', 'Nickname', 'ニックネーム', '暱稱')}>
        <TextField size="md" value={nickname()} onChange={(value) => nickname.set(value)} />
      </Field>
      <Field orientation="horizontal" label={tx('工号', 'Employee ID', '社員番号', '工號')} error={tx('工号已被占用', 'This employee ID is already taken', 'この社員番号は使用されています', '工號已被佔用')}>
        <TextField size="md" value="A1024" invalid />
      </Field>
    </View>
  )
}

export function FieldSettingRow() {
  const quiet = signal(true)
  return (
    <View testID="example-setting-row" class="w-105 max-w-full">
      <Field orientation="horizontal" labelWidth="flex" label={tx('免打扰', 'Do not disturb', 'おやすみモード', '免打擾')} description={tx('不响铃，也不弹通知', 'No ringtone and no notifications', '着信音も通知も出しません', '不響鈴，也不彈通知')}>
        <Switch testID="example-field-trailing-switch" checked={quiet()} onChange={(checked) => quiet.set(checked)} accessibilityLabel={tx('免打扰', 'Do not disturb', 'おやすみモード', '免打擾')} />
      </Field>
    </View>
  )
}

export function FieldNarrow() {
  const remind = signal(true)
  return (
    <View class="flex-row flex-wrap items-start gap-6">
      <View testID="example-narrow-fields" class="w-60 max-w-full gap-3">
        <Field orientation="horizontal" label={tx('昵称', 'Nickname', 'ニックネーム', '暱稱')}>
          <TextField testID="example-narrow-field" size="md" defaultValue="Jiayi" />
        </Field>
        <Field orientation="horizontal" label={tx('工号', 'Employee ID', '社員番号', '工號')} error={tx('工号已被占用，换一个再试', 'This employee ID is taken. Try another one.', 'この社員番号は使用されています。別の番号をお試しください', '工號已被佔用，換一個再試')}>
          <TextField size="md" defaultValue="A1024" invalid />
        </Field>
      </View>
      <View class="w-90 max-w-full gap-3">
        <Field orientation="horizontal" label={tx('会话里给客户看的名字', 'Name customers see in chat', 'チャットで顧客に見える名前', '會話裡給客戶看的名字')}>
          <TextField size="md" defaultValue="Jiayi" />
        </Field>
        <Field orientation="horizontal" labelWidth="flex" label={tx('客户 5 分钟没有回复时，自动发一条提醒', 'Send a reminder when the customer hasn’t replied for 5 minutes', '顧客から 5 分間返信がないとき、リマインドを自動送信する', '客戶 5 分鐘沒有回覆時，自動發一條提醒')}>
          <Switch checked={remind()} onChange={(checked) => remind.set(checked)} accessibilityLabel={tx('客户 5 分钟没有回复时，自动发一条提醒', 'Send a reminder when the customer hasn’t replied for 5 minutes', '顧客から 5 分間返信がないとき、リマインドを自動送信する', '客戶 5 分鐘沒有回覆時，自動發一條提醒')} />
        </Field>
      </View>
    </View>
  )
}

export function FormActionsExample() {
  const note = signal('')
  const saving = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const save = () => {
    saving.set(true)
    timer = setTimeout(() => saving.set(false), 800)
  }
  // 保存中也能取消：先停下这次保存，再清空
  const cancel = () => {
    clearTimeout(timer)
    saving.set(false)
    note.set('')
  }
  return (
    <View class="w-80 max-w-full gap-3">
      <Field size="sm" label={tx('备注', 'Note', 'メモ', '備註')}>
        <TextField multiline rows={2} value={note()} onChange={(value) => note.set(value)} />
      </Field>
      <FormActions
        testID="demo-form-actions"
        cancelTestID="demo-form-cancel"
        submitTestID="demo-form-save"
        leading={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{note() ? tx('有未保存的修改', 'Unsaved changes', '未保存の変更があります', '有未儲存的修改') : ''}</Text>}
        loading={saving()}
        submitDisabled={!note()}
        onCancel={cancel}
        onSubmit={save}
      />
    </View>
  )
}

export function FormActionsPlain() {
  const name = signal('')
  return (
    <View class="w-80 max-w-full gap-3">
      <Field size="sm" label={tx('分类名称', 'Category name', 'カテゴリ名', '分類名稱')}>
        <TextField testID="demo-form-plain-name" value={name()} onChange={(value) => name.set(value)} placeholder={tx('例如：出入金', 'For example: Deposits', '例：入出金', '例如：出入金')} />
      </Field>
      <FormActions
        testID="demo-form-plain"
        submitTestID="demo-form-plain-save"
        quietWhenDisabled
        submitDisabled={!name()}
        onSubmit={() => name.set('')}
      />
    </View>
  )
}

export function FormActionsTable() {
  const looks = [
    { label: tx('平常', 'Rest', '通常', '平常'), props: {} },
    { label: tx('提交中', 'Submitting', '送信中', '提交中'), props: { loading: true } },
    { label: tx('提交中，停不下来', 'Submitting, can’t be stopped', '送信中・中止不可', '提交中，停不下來'), props: { loading: true, cancelDisabled: true } },
    { label: tx('还没填', 'Nothing entered', '未入力', '還沒填'), props: { submitDisabled: true } },
    { label: 'quietWhenDisabled', props: { submitDisabled: true, quietWhenDisabled: true } },
    { label: 'tone="destructive"', props: { tone: 'destructive' as const } },
  ]
  return (
    <StateGrid labelWidth={168} cellWidth={176} columns={['sm', 'md']}
      rows={looks.map((look) => ({ label: look.label, cells: (['sm', 'md'] as const).map((size) => () => <FormActions size={size} onCancel={() => {}} onSubmit={() => {}} {...look.props} />) }))} />
  )
}
