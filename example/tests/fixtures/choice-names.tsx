import { Text, View, mount, signal } from 'nsh'
import { CheckBox, CheckRow, RadioRow, Slider, Switch } from 'nacre-ui'

// 勾选、单选、滑条：改过名的参数新旧各放一个，表现要一样；另放几种能点和禁用的看悬停
mount(() => {
  const next = signal(0)
  const old = signal(0)
  const zoom = signal(0)
  return (
    <View class="flex-1 gap-3 p-6 bg-background items-start">
      <View testID="column" class="w-60 gap-3">
        <CheckRow testID="check-row" label="同时通知协作人" checked={false} onChange={() => {}} />
        <CheckRow testID="check-row-off" label="由管理员统一设置" checked={false} disabled onChange={() => {}} />
      </View>
      <View class="flex-row gap-3">
        <CheckBox testID="box-new" accessibilityLabel="选择第 2 行" checked={false} onChange={() => {}} />
        <CheckBox testID="box-old" label="选择第 2 行" checked={false} onChange={() => {}} />
        <CheckBox testID="box-both" accessibilityLabel="选择第 2 行" label="旧名" checked={false} onChange={() => {}} />
      </View>
      <RadioRow testID="radio-new" label="新名" checked={false} onChange={() => next.update((n) => n + 1)} />
      <RadioRow testID="radio-old" label="旧名" checked={false} onSelect={() => old.update((n) => n + 1)} />
      <RadioRow testID="radio-both" label="两个都给" checked={false} onChange={() => next.update((n) => n + 1)} onSelect={() => old.update((n) => n + 1)} />
      <RadioRow testID="radio-off" label="转给主管（无权限）" checked={false} disabled onChange={() => {}} />
      <Text>{`新名 ${next()} 次，旧名 ${old()} 次`}</Text>
      <RadioRow testID="tint-new" variant="tinted" label="染底" checked onChange={() => {}} />
      <RadioRow testID="tint-old" selectedTint label="染底（旧写法）" checked onChange={() => {}} />
      <RadioRow testID="tint-default" label="不染底" checked onChange={() => {}} />
      <View testID="slider-box" class="w-60">
        <Slider testID="slider" accessibilityLabel="缩放" value={zoom()} max={100} onChange={(value) => zoom.set(value)} />
      </View>
      <Slider class="w-60" testID="slider-old" label="旧名滑条" value={20} max={100} />
      <Text testID="zoom">{`缩放 ${zoom()}`}</Text>
      <Switch testID="switch" accessibilityLabel="免打扰" checked={false} onChange={() => {}} />
    </View>
  )
})
