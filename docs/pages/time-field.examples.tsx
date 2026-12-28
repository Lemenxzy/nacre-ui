import { View, signal } from 'nsh'
import { Field, TimeField } from 'nacre-ui'
import type { TimeFieldProps } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

export function TimeFieldUsage() {
  const start = signal('09:30')
  const end = signal('18:00')
  // 都是 HH:mm，直接比字就是比早晚
  const wrong = () => end() <= start()
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field label={tx('开始时间', 'Start time', '開始時刻', '開始時間')}>
        <TimeField testID="demo-time" class="w-24" value={start()} onChange={start.set} />
      </Field>
      <Field class="w-55 max-w-full" label={tx('结束时间', 'End time', '終了時刻', '結束時間')} error={wrong() ? tx('要晚于开始时间', 'Must be after the start time', '開始時刻より後にしてください', '要晚於開始時間') : null}>
        <TimeField testID="demo-time-end" class="w-24" invalid={wrong()} value={end()} onChange={end.set} />
      </Field>
    </View>
  )
}

export function TimeFieldStates() {
  const remind = signal('')
  const close = signal('08:30')
  const open = '09:00'
  const wrong = () => close() <= open
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field class="w-40" label={tx('提醒时间', 'Reminder', 'リマインダー', '提醒時間')} description={tx('不填就不提醒', 'Leave empty for none', '空欄なら通知しません', '不填就不提醒')}>
        <TimeField testID="demo-time-empty" size="md" class="w-24" value={remind()} onChange={remind.set} />
      </Field>
      <Field class="w-40" label={tx('下班时间', 'Closing time', '終業時刻', '下班時間')} error={wrong() ? tx('要晚于 09:00', 'Must be after 09:00', '09:00 より後にしてください', '要晚於 09:00') : null}>
        <TimeField testID="demo-time-invalid" size="md" class="w-24" invalid={wrong()} value={close()} onChange={close.set} />
      </Field>
      <Field class="w-40" label={tx('上班时间', 'Opening time', '始業時刻', '上班時間')} description={tx('由主管设定，不能改', 'Set by your lead', '管理者が設定します', '由主管設定，不能改')}>
        <TimeField testID="demo-time-readonly" size="md" class="w-24" readOnly value={open} onChange={() => {}} />
      </Field>
      <Field class="w-40" label={tx('午休开始', 'Break starts', '休憩開始', '午休開始')} description={tx('先打开午休排班', 'Turn on break shifts first', '先に休憩シフトをオンにしてください', '先打開午休排班')}>
        <TimeField testID="demo-time-disabled" size="md" class="w-24" disabled value="12:00" onChange={() => {}} />
      </Field>
    </View>
  )
}

/** 状态表里的一格，自己记住填的时间 */
function StateCell(props: Omit<TimeFieldProps, 'onChange'>) {
  const value = signal(props.value)
  return <TimeField {...props} class="w-24" value={value()} onChange={value.set} />
}

export function TimeFieldTable() {
  const states = [
    { label: tx('有值', 'Filled in', '入力済み', '有值'), props: { value: '09:30' } },
    { label: tx('没填', 'Empty', '未入力', '沒填'), props: { value: '' } },
    { label: tx('只读', 'Read-only', '読み取り専用', '唯讀'), props: { value: '09:30', readOnly: true } },
    { label: tx('只读，没填', 'Read-only, empty', '読み取り専用・未入力', '唯讀，沒填'), props: { value: '', readOnly: true } },
    { label: tx('出错', 'Error', 'エラー', '出錯'), props: { value: '09:30', invalid: true } },
    { label: tx('禁用', 'Disabled', '無効', '停用'), props: { value: '09:30', disabled: true } },
  ]
  return (
    <StateGrid labelWidth={88} cellWidth={112} columns={['xs', 'sm', 'md', 'lg']}
      rows={states.map((state) => ({
        label: state.label,
        cells: (['xs', 'sm', 'md', 'lg'] as const).map((size) => () => <StateCell size={size} accessibilityLabel={`${state.label} ${size}`} {...state.props} />),
      }))} />
  )
}
