import { Text, View, mount, signal } from 'nsh'
import { Button, IconButton } from 'nacre-ui'

// 加载中焦点不掉：按下进加载、300ms 后做完；加载中再按不重复触发（组件标准「键盘焦点不能丢」）
function LoadingFocusFixture() {
  const busy = signal(false)
  const count = signal(0)
  const iconBusy = signal(false)
  const iconCount = signal(0)
  const bothBusy = signal(false)
  const bothCount = signal(0)
  const run = (b: typeof busy, c: typeof count) => {
    c.set(c() + 1)
    b.set(true)
    setTimeout(() => b.set(false), 300)
  }
  return (
    <View class="flex-1 gap-2 bg-background p-3">
      <Button testID="save" loading={busy()} onPress={() => run(busy, count)}>保存</Button>
      <IconButton testID="refresh" icon="refresh" label="刷新" loading={iconBusy()} onPress={() => run(iconBusy, iconCount)} />
      {/* 调用方常把 loading 和 disabled 一起传：按加载算 */}
      <Button testID="both" loading={bothBusy()} disabled={bothBusy()} onPress={() => run(bothBusy, bothCount)}>提交</Button>
      <Text testID="count">{`save=${count()} refresh=${iconCount()}`}</Text>
      <Text testID="both-count">{`both=${bothCount()}`}</Text>
    </View>
  )
}

mount(LoadingFocusFixture)
