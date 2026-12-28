import { Text, View, signal } from 'nsh'
import { ChoiceChip, TEXT_SIZE } from 'nacre-ui'
import { tx } from '../i18n'

const reasons = () => [
  { value: 'inaccurate', label: tx('答案不准确', 'Inaccurate', '回答が不正確', '答案不準確') },
  { value: 'incomplete', label: tx('不够完整', 'Incomplete', '不十分', '不夠完整') },
  { value: 'tone', label: tx('语气不合适', 'Wrong tone', '口調が不適切', '語氣不合適') },
  { value: 'outdated', label: tx('信息过时', 'Outdated', '情報が古い', '資訊過時') },
]

export function ChoiceChipUsage() {
  const picked = signal<string[]>(['incomplete'])
  const toggle = (value: string, checked: boolean) => picked.update((list) => (checked ? [...list, value] : list.filter((v) => v !== value)))
  return (
    <View class="gap-2">
      <View class="flex-row flex-wrap gap-1.5">
        <Each of={reasons()} key={(r) => r.value}>
          {(reason) => (
            <ChoiceChip
              testID={`choice-usage-${reason().value}`}
              size="xs"
              label={reason().label}
              checked={picked().includes(reason().value)}
              onChange={(checked) => toggle(reason().value, checked)}
            />
          )}
        </Each>
      </View>
      <Text testID="choice-usage-count" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`${tx('已选', 'Selected', '選択済み', '已選')} ${picked().length}`}</Text>
    </View>
  )
}

export function ChoiceChipStates() {
  const on = signal(true)
  const off = signal(false)
  const small = signal(true)
  const idle = signal(false)
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-1.5">
        <ChoiceChip testID="choice-sm-on" label={tx('开户', 'Account opening', '口座開設', '開戶')} checked={on()} onChange={(next) => on.set(next)} />
        <ChoiceChip testID="choice-sm-off" label={tx('入金', 'Deposit', '入金', '入金')} checked={off()} onChange={(next) => off.set(next)} />
        <ChoiceChip testID="choice-sm-disabled" label={tx('出金', 'Withdrawal', '出金', '出金')} checked={false} disabled onChange={() => {}} />
        <ChoiceChip testID="choice-sm-disabled-on" label={tx('交易', 'Trading', '取引', '交易')} checked disabled onChange={() => {}} />
      </View>
      <View class="flex-row flex-wrap items-center gap-1.5">
        <ChoiceChip testID="choice-xs-on" size="xs" label={tx('开户', 'Account opening', '口座開設', '開戶')} checked={small()} onChange={(next) => small.set(next)} />
        <ChoiceChip testID="choice-xs-off" size="xs" label={tx('入金', 'Deposit', '入金', '入金')} checked={idle()} onChange={(next) => idle.set(next)} />
        <ChoiceChip size="xs" label={tx('出金', 'Withdrawal', '出金', '出金')} checked={false} disabled onChange={() => {}} />
        <ChoiceChip size="xs" label={tx('交易', 'Trading', '取引', '交易')} checked disabled onChange={() => {}} />
      </View>
    </View>
  )
}
