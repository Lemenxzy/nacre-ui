import { Text, View, mount, signal } from 'nsh'
import { Badge, Button, Sidebar, SidebarItem } from 'nacre-ui'

/** 侧栏收起 / 展开：同一个角标在行尾与图标角之间挪动，只建一次（之前收起、展开各建一份） */
let made = 0
const madeCount = signal(0)
function CountedBadge() {
  made += 1
  madeCount.set(made)
  return <Badge testID="item-badge" count={3} accessibilityLabel="3 条未读" />
}

const collapsed = signal(false)

mount(() => (
  <View class="flex-1 p-4 gap-3 bg-background">
    <Button testID="toggle-collapse" onPress={() => collapsed.set(!collapsed())}>Toggle</Button>
    <View class="h-24">
      <Sidebar collapsed={collapsed()}>
        <SidebarItem testID="item" icon="chat" label="会话" collapsed={collapsed()} trailing={<CountedBadge />} />
      </Sidebar>
    </View>
    <Text testID="made">{`made ${madeCount()}`}</Text>
  </View>
))
