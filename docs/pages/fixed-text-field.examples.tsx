import { View, signal } from 'nsh'
import { Field, FixedTextField, TOUCH } from 'nacre-ui'
import type { FixedTextValue } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

const agent = () => tx('转人工', 'Live agent', '有人対応', '轉人工')
const label = () => tx('转人工引导语', 'Hand-off message', '有人対応への案内', '轉人工引導語')
const width = TOUCH ? 'w-full' : 'w-80 max-w-full'

export function FixedTextFieldUsage() {
  const text = signal<FixedTextValue>({
    before: tx('您可以点击 ', 'You can tap ', '', '您可以點擊 '),
    after: tx(' 联系客服', ' to reach our team', ' をタップするとご相談いただけます', ' 聯絡客服'),
  })
  return (
    <View class={width}>
      <Field label={label()}>
        <FixedTextField testID="example-fixed" size="md" fixedText={agent()} value={text()} onChange={(value) => text.set(value)} maxLength={40} counter counterWarnAt={36} />
      </Field>
    </View>
  )
}

export function FixedTextFieldStates() {
  const sample = () => ({ before: tx('点击 ', 'Tap ', '', '點擊 '), after: tx(' 联系客服', ' for help', ' をタップ', ' 聯絡客服') })
  return (
    <View class={`${width} gap-3`}>
      <Field label={tx('还没写', 'Empty', '未入力', '還沒寫')}>
        <FixedTextField testID="example-fixed-empty" size="md" fixedText={agent()} placeholder={tx('在前后写引导语', 'Write around it', '前後に案内文を入力', '在前後寫引導語')} />
      </Field>
      <Field label={tx('只读', 'Read-only', '読み取り専用', '唯讀')}>
        <FixedTextField testID="example-fixed-readonly" size="md" readOnly fixedText={agent()} defaultValue={sample()} />
      </Field>
      <Field label={tx('出错', 'Error', 'エラー', '出錯')} error={tx('请填写引导语', 'Enter a message', '案内文を入力してください', '請填寫引導語')}>
        <FixedTextField testID="example-fixed-error" size="md" invalid fixedText={agent()} />
      </Field>
      <Field label={tx('禁用', 'Disabled', '無効', '停用')} description={tx('先打开「转人工」开关', 'Turn on live agent hand-off first', '先に有人対応をオンにしてください', '先打開「轉人工」開關')}>
        <FixedTextField testID="example-fixed-disabled" size="md" disabled fixedText={agent()} defaultValue={sample()} />
      </Field>
    </View>
  )
}

export function FixedTextFieldLong() {
  return (
    <View class={width}>
      <Field label={label()}>
        <FixedTextField
          testID="example-fixed-long"
          size="md"
          fixedText={agent()}
          maxLength={40}
          counter
          defaultValue={{
            before: tx('如果上面的回答没有解决您的问题，可以随时点击 ', 'If this did not answer your question, tap ', '上記で解決しない場合は、いつでも ', '如果上面的回答沒有解決您的問題，可以隨時點擊 '),
            after: tx(' 由真人客服继续为您服务，工作时间 9:00–18:00', ' and our team will help you from 9:00 to 18:00', ' をタップしてください。担当者が 9:00–18:00 に対応します', ' 由真人客服繼續為您服務，工作時間 9:00–18:00'),
          }}
        />
      </Field>
    </View>
  )
}

export function FixedTextFieldSizes() {
  return (
    <View class={`${width} gap-2`}>
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <FixedTextField testID={`example-fixed-${size}`} size={size} fixedText={agent()} placeholder={tx('在前后写引导语', 'Write around it', '前後に案内文を入力', '在前後寫引導語')} accessibilityLabel={`${label()} ${size}`} />
      ))}
    </View>
  )
}

export function FixedTextFieldTable() {
  const full = { before: tx('点击 ', 'Tap ', '', '點擊 '), after: tx(' 找我们', ' for help', ' をタップ', ' 找我們') }
  const hint = tx('写引导语', 'Write it', '案内文', '寫引導語')
  const states = [
    { label: tx('占位', 'Placeholder', 'プレースホルダー', '佔位'), props: { placeholder: hint } },
    { label: tx('有字', 'Filled in', '入力済み', '有字'), props: { defaultValue: full } },
    { label: tx('计数快满', 'Near the limit', '上限間近', '計數快滿'), props: { defaultValue: full, maxLength: 20, counter: true, counterWarnAt: 6 } },
    { label: tx('只读', 'Read-only', '読み取り専用', '唯讀'), props: { defaultValue: full, readOnly: true } },
    { label: tx('只读，没填', 'Read-only, empty', '読み取り専用・未入力', '唯讀，沒填'), props: { readOnly: true } },
    { label: tx('出错', 'Error', 'エラー', '出錯'), props: { defaultValue: full, invalid: true } },
    { label: tx('禁用', 'Disabled', '無効', '停用'), props: { defaultValue: full, disabled: true } },
  ]
  return (
    <StateGrid labelWidth={88} cellWidth={200} columns={['xs', 'sm', 'md', 'lg']}
      rows={states.map((state) => ({
        label: state.label,
        cells: (['xs', 'sm', 'md', 'lg'] as const).map((size) => () => (
          <FixedTextField class="w-full" size={size} fixedText={agent()} accessibilityLabel={`${label()} ${state.label} ${size}`} {...state.props} />
        )),
      }))} />
  )
}
