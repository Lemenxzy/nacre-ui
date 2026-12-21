import { signal } from 'nsh'
import { TimeField } from 'nacre-ui'
import { tx } from '../i18n'

export function TimeFieldUsage() {
  const time = signal('09:30')
  return <TimeField testID="demo-time" accessibilityLabel={tx('开始时间', 'Start time', '開始時刻', '開始時間')} value={time()} onChange={time.set} />
}

export function TimeFieldDisabled() {
  return <TimeField testID="demo-time-disabled" accessibilityLabel={tx('结束时间', 'End time', '終了時刻', '結束時間')} value="18:00" onChange={() => {}} disabled />
}
