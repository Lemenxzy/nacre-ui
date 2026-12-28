import { Text, View, mount, signal } from 'nsh'
import { Popover, Sidebar, SidebarStatusEntry, TEXT_SIZE } from 'nacre-ui'

/** 状态入口的几种用法：开菜单、收起时在图标的位置放一小块自己的内容、当弹层的触发器 */
const open = signal(false)
const long = signal(false)
const dialing = signal(false)
const clock = () => (long() ? '01:02:03' : '02:15')

mount(() => (
  <View class="flex-1 flex-row items-end gap-6 p-6 bg-background">
    <View class="h-80">
      <Sidebar>
        <View class="flex-1" />
        <SidebarStatusEntry
          testID="entry"
          icon="phone"
          label="电话"
          accessibilityLabel="电话，在线"
          trailing={(inMenu) => <Text testID={inMenu ? 'menu-status' : 'entry-status'} class={`${TEXT_SIZE.small} text-muted-foreground`}>在线</Text>}
          onPress={() => open.set(true)}
          menu={{ open: open(), onClose: () => open.set(false), testID: 'entry-menu', closeTestID: 'entry-close', items: [{ label: '下线', onSelect: () => open.set(false) }] }}
        />
      </Sidebar>
    </View>
    <Sidebar variant="rail">
      <SidebarStatusEntry testID="timing" icon="phone" label="通话" accessibilityLabel="通话中" onPress={() => long.set(!long())}
        leading={<Text testID="timing-clock" class={`${TEXT_SIZE.caption} text-foreground`}>{clock()}</Text>} />
    </Sidebar>
    <Popover open={dialing()} onOpenChange={dialing.set} accessibilityLabel="拨号"
      trigger={({ open: shown, ref }) => <SidebarStatusEntry testID="dial" variant="collapsed" icon="phone" label="拨号" expanded={shown()} viewRef={ref} onPress={() => dialing.set(!dialing())} />}>
      <Text testID="dial-pad" class="p-3">拨号盘</Text>
    </Popover>
  </View>
))
