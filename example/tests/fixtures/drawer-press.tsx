import { Text, View, host, mount, signal } from 'nsh'
import { Button, ContextMenuHost, Drawer, DrawerArea, DropdownMenu, openContextMenu, useDrawerLock } from 'nacre-ui'

/** 同一页内容放两份：area 在 DrawerArea 里，bare 直接用 Drawer */
const area = signal(true)
const active = signal(true)
const picked = signal('')
const dismissed = signal<string[]>([])
const busy = signal(false)
host.on('busy', (data) => busy.set((data as { on: boolean }).on))

function Row(props: { testID: string }) {
  return (
    <View testID={props.testID} class="w-40 h-9 bg-muted" onContextMenu={(e) => void openContextMenu([{ label: '复制', onSelect: () => picked.set(props.testID) }], e.pagePosition)}>
      <Text>{props.testID}</Text>
    </View>
  )
}

/** 抽屉里正在保存的内容 */
function Saving() {
  useDrawerLock(busy)
  return <Text testID="saving">{busy() ? '保存中' : '已保存'}</Text>
}

function Page() {
  return (
    <>
      <View class="p-4 gap-2 items-start">
        <Button testID="outside">外面</Button>
        <Row testID="page-row" />
      </View>
      <Drawer testID="drawer" width={300} minWidth={280} room={700} onDismiss={active() ? (why) => dismissed.set([...dismissed(), why]) : undefined}>
        <View class="p-4 gap-2 items-start">
          <Button testID="inside">里面</Button>
          <Row testID="drawer-row" />
          <Saving />
          <DropdownMenu testID="menu" items={() => [{ label: '甲', onSelect: () => picked.set('甲') }]} trigger={<Button testID="menu-trigger">菜单</Button>} />
        </View>
      </Drawer>
    </>
  )
}

mount(() => (
  <View class="flex-1 bg-background">
    <View class="flex-row gap-2 p-2">
      <Button testID="use-bare" onPress={() => area.set(false)}>直接用</Button>
      <Button testID="deactivate" onPress={() => active.set(false)}>停用</Button>
      <Text testID="dismissed">{`dismissed:${dismissed().join(',')}`}</Text>
      <Text testID="picked">{`picked:${picked()}`}</Text>
    </View>
    <If when={area()}>
      <DrawerArea class="flex-1"><Page /></DrawerArea>
    </If>
    <If when={!area()}>
      <View class="flex-1"><Page /></View>
    </If>
    <ContextMenuHost />
  </View>
))
