import { Text, View, mount, signal } from 'nsh'
import { Button, ConfirmPopover, DropdownMenu, IconButton, Popover } from 'nacre-ui'

// 浮层的触发器在加载中：外层的 Popover / Menu 不展开，ConfirmPopover 的 skip 也不再执行一遍
function OverlayTriggerFixture() {
  const busy = signal(false)
  const runs = signal(0)
  const popover = signal(false)
  return (
    <View class="flex-1 gap-3 bg-background p-3">
      <Button testID="toggle" onPress={() => busy.set(!busy())}>{busy() ? '忙完' : '开始忙'}</Button>
      <Popover open={popover()} onOpenChange={(open) => popover.set(open)} trigger={(state) => <IconButton testID="popover" icon="refresh" label="刷新" viewRef={state.ref} expanded={state.open()} loading={busy()} />}>
        <Text>气泡内容</Text>
      </Popover>
      <DropdownMenu trigger={(open) => <Button testID="menu" expanded={open()} loading={busy()}>更多</Button>} items={() => [{ label: '归档', onSelect: () => {} }]} />
      <ConfirmPopover
        title="要覆盖吗"
        skip={() => true}
        onConfirm={() => runs.set(runs() + 1)}
        trigger={(state) => <Button testID="confirm" viewRef={state.ref} expanded={state.open()} loading={busy()}>自动填写</Button>}
      />
      <Text>{`runs=${runs()}`}</Text>
    </View>
  )
}

mount(OverlayTriggerFixture)
