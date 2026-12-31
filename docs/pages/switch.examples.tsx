import { Text, View, signal } from 'nsh'
import { Field, Switch, TEXT_SIZE, TOUCH, TouchRow } from 'nacre-ui'
import type { SwitchProps } from 'nacre-ui'
import { tx } from '../i18n'
import { StateGrid } from '../StateGrid'

export function SwitchUsage() {
  const sound = signal(true)
  const label = () => tx('新消息提示音', 'New message sound', '新着メッセージの通知音', '新訊息提示音')
  return (
    <Field class="w-60 max-w-full" orientation="horizontal" label={label()}>
      <Switch checked={sound()} onChange={(checked) => sound.set(checked)} accessibilityLabel={label()} />
    </Field>
  )
}

/** 状态表里的一格，自己记住开没开 */
function StateCell(props: { label: string; checked: boolean; disabled?: boolean; surface?: SwitchProps['surface'] }) {
  const on = signal(props.checked)
  return <Switch accessibilityLabel={props.label} checked={on()} disabled={props.disabled} surface={props.surface} onChange={(checked) => on.set(checked)} />
}

export function SwitchStates() {
  const states = [
    { label: tx('关', 'Off', 'オフ', '關'), checked: false, disabled: false },
    { label: tx('开', 'On', 'オン', '開'), checked: true, disabled: false },
    { label: tx('禁用关', 'Disabled off', '無効（オフ）', '停用關'), checked: false, disabled: true },
    { label: tx('禁用开', 'Disabled on', '無効（オン）', '停用開'), checked: true, disabled: true },
  ]
  return (
    <StateGrid labelWidth={72} cellWidth={TOUCH ? 104 : 88} columns={states.map((state) => state.label)}
      rows={[
        { label: 'default', cells: states.map((state) => () => <StateCell label={state.label} checked={state.checked} disabled={state.disabled} />) },
        {
          label: 'inverse',
          cells: states.map((state) => () => (
            <View class="px-3 py-1.5 rounded-lg bg-primary"><StateCell label={`inverse ${state.label}`} surface="inverse" checked={state.checked} disabled={state.disabled} /></View>
          )),
        },
      ]} />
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
  const hk = signal(true)
  const sg = signal(false)
  return (
    <View class="items-start">
      <View class={`${TOUCH ? 'min-h-12' : 'min-h-9'} max-w-full px-3 py-1 rounded-lg bg-primary flex-row flex-wrap items-center gap-x-4 gap-y-1`}>
        <View class="flex-row items-center gap-2">
          <Text class={`${TEXT_SIZE.small} font-medium text-primary-foreground`}>{tx('香港热线', 'HK hotline', '香港ホットライン', '香港熱線')}</Text>
          <Switch surface="inverse" checked={hk()} onChange={(checked) => hk.set(checked)} accessibilityLabel={tx('香港热线上线', 'HK hotline online', '香港ホットラインにログイン', '香港熱線上線')} />
        </View>
        <View class="flex-row items-center gap-2">
          <Text class={`${TEXT_SIZE.small} font-medium text-primary-foreground`}>{tx('新加坡热线', 'SG hotline', 'シンガポールホットライン', '新加坡熱線')}</Text>
          <Switch surface="inverse" checked={sg()} onChange={(checked) => sg.set(checked)} accessibilityLabel={tx('新加坡热线上线', 'SG hotline online', 'シンガポールホットラインにログイン', '新加坡熱線上線')} />
        </View>
      </View>
    </View>
  )
}
