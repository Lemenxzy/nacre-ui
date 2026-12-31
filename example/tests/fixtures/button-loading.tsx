import { View, mount, signal } from 'nsh'
import { Button, Icon } from 'nacre-ui'

function ButtonLoadingFixture() {
  const busy = signal(false)
  const done = signal(false)
  const mark = (id: string) => (state: { size: number }) => <View testID={id} class="bg-destructive" style={{ width: state.size, height: state.size }} />
  const start = () => {
    done.set(false)
    busy.set(true)
  }
  const succeed = () => {
    done.set(true)
    busy.set(false)
  }
  return (
    <View class="flex-1 gap-2 bg-background text-foreground p-3">
      <View class="flex-row items-center gap-2">
        <Button testID="ordinary">保存</Button>
        <Button testID="unused" loadingIcon={mark('unused-mark')}>保存</Button>
        <Button testID="save" labelTestID="save-label" loading={busy()} onPress={start}>保存</Button>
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
      <View class="flex-row items-center gap-2">
        <Button testID="cover" labelTestID="cover-label" loading={busy()} loadingIcon={mark('cover-mark')} done={done()}>保存设置</Button>
        <Button testID="lead" icon="phone" loading={busy()} loadingIcon={mark('lead-mark')}>接听</Button>
        <Button testID="render" icon={(state) => <View testID="original"><Icon name="phone" size={state.size} color={state.color} /></View>} loading={busy()} loadingIcon={mark('render-mark')}>拨号</Button>
        <Button testID="ok" onPress={succeed}>成功</Button>
      </View>
    </View>
  )
}

mount(ButtonLoadingFixture)
