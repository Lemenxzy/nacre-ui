import { View, mount, signal } from 'nsh'
import { Button, Icon } from 'nacre-ui'

function ButtonLoadingFixture() {
  const busy = signal(false)
  return (
    <View class="flex-1 gap-2 bg-background text-foreground p-3">
      <View class="flex-row items-center gap-2">
        <Button testID="ordinary">保存</Button>
        <Button testID="save" labelTestID="save-label" loading={busy()} onPress={() => busy.set(true)}>保存</Button>
        <Button testID="reset" onPress={() => busy.set(false)}>完成</Button>
      </View>
      <View class="flex-row items-center gap-2">
        <Button testID="named-icon" icon="phone" loading={busy()}>接听</Button>
        <Button testID="custom-icon" icon={(state) => <Icon name="phone" size={state.size} color={state.color} />} loading={busy()}>接听</Button>
        <Button testID="trailing" trailingIcon={busy() ? 'chevron-up' : 'chevron-down'} loading={busy()}>导出</Button>
      </View>
      <View class="flex-row items-center gap-2">
        <Button testID="start" align="start" loading={busy()}>保存</Button>
        <Button testID="inline" size="inline" loading={busy()}>保存</Button>
        <Button testID="large" size="lg" loading={busy()}>保存</Button>
        <Button testID="wide-gap" class="gap-3" loading={busy()}>保存</Button>
      </View>
      <View class="flex-row items-center gap-2">
        <Button testID="limited" class="w-[80px]" loading={busy()}>保存一段较长的文字</Button>
        <Button testID="next" icon="globe" trailingIcon="chevron-down">简体中文</Button>
      </View>
    </View>
  )
}

mount(ButtonLoadingFixture)
