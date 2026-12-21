import { Text, View, signal } from 'nsh'
import { Field, Switch, TEXT_SIZE, TOUCH, TouchRow } from 'nacre-ui'
import { tx } from '../i18n'

export function SwitchUsage() {
  const sound = signal(true)
  return (
    <View class="flex-row items-center gap-3">
      <Switch checked={sound()} onChange={(checked) => sound.set(checked)} accessibilityLabel={tx('新消息提示音', 'New message sound', '新着メッセージの通知音', '新訊息提示音')} />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('新消息提示音', 'New message sound', '新着メッセージの通知音', '新訊息提示音')}</Text>
    </View>
  )
}

export function SwitchStates() {
  const on = signal(true)
  const off = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <Switch checked={on()} onChange={(checked) => on.set(checked)} accessibilityLabel={tx('开', 'On', 'オン', '開')} />
      <Switch checked={off()} onChange={(checked) => off.set(checked)} accessibilityLabel={tx('关', 'Off', 'オフ', '關')} />
      <Switch checked onChange={() => {}} accessibilityLabel={tx('禁用开', 'Disabled on', '無効（オン）', '停用開')} disabled />
      <Switch checked={false} onChange={() => {}} accessibilityLabel={tx('禁用关', 'Disabled off', '無効（オフ）', '停用關')} disabled />
    </View>
  )
}

export function SwitchSettings() {
  const quiet = signal(false)
  const badge = signal(true)
  const quietLabel = () => tx('免打扰', 'Do not disturb', 'サイレントモード', '免打擾')
  const badgeLabel = () => tx('Dock 角标', 'Dock badge', 'Dock バッジ', 'Dock 角標')
  const hint = () => tx('开启后新消息不弹通知，仍计入未读', 'New messages won’t show notifications but still count as unread', 'オンにすると新着メッセージの通知を表示しませんが、未読には数えます', '開啟後新訊息不彈通知，仍計入未讀')
  const quietSwitch = <Switch checked={quiet()} onChange={(checked) => quiet.set(checked)} accessibilityLabel={quietLabel()} />
  const badgeSwitch = <Switch checked={badge()} onChange={(checked) => badge.set(checked)} accessibilityLabel={badgeLabel()} />
  if (TOUCH) return <View class="self-stretch">
    <TouchRow label={quietLabel()} description={hint()} trailing={quietSwitch} />
    <TouchRow label={badgeLabel()} trailing={badgeSwitch} />
  </View>
  return (
    <View class="w-90 max-w-full gap-3">
      <Field orientation="horizontal" label={quietLabel()} description={hint()}>{quietSwitch}</Field>
      <Field orientation="horizontal" label={badgeLabel()}>{badgeSwitch}</Field>
    </View>
  )
}

export function SwitchInverse() {
  const online = signal(true)
  return (
    <View class={`${TOUCH ? 'min-h-12' : 'h-9'} px-3 rounded-lg bg-primary flex-row items-center gap-3 self-start`}>
      <Text class={`${TEXT_SIZE.small} font-medium text-primary-foreground`}>{tx('香港热线', 'HK hotline', '香港ホットライン', '香港熱線')}</Text>
      <Switch surface="inverse" checked={online()} onChange={(checked) => online.set(checked)} accessibilityLabel={tx('香港热线上线', 'HK hotline online', '香港ホットラインにログイン', '香港熱線上線')} />
      <Switch surface="inverse" checked={false} onChange={() => {}} disabled accessibilityLabel={tx('禁用', 'Disabled', '無効', '停用')} />
    </View>
  )
}
