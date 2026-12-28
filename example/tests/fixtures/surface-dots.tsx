import { View, colorScheme, mount, signal, token } from 'nsh'
import { Badge, Button, Card, ChromeFillContext, Dialog, PaneStack, PresenceDot, Sidebar, SidebarGroup } from 'nacre-ui'

const dialog = signal(false)
const raised = signal(false)
const railFill = () => {
  colorScheme()
  return { backgroundColor: token(raised() ? 'destructive' : 'cutout') }
}

/** 状态点叠在各种面上：外圈要和它压着的那块面同色。ref-* 是各个面的颜色 */
mount(() => (
  <View class="flex-1 bg-background p-4 gap-4">
    <View class="flex-row gap-2">
      <View testID="ref-background" class="w-4 h-4 bg-background" />
      <View testID="ref-card" class="w-4 h-4 bg-card" />
      <View testID="ref-popover" class="w-4 h-4 bg-popover" />
      <View testID="ref-chrome" class="w-4 h-4 bg-cutout" />
      <View testID="ref-error" class="w-4 h-4 bg-destructive" />
    </View>
    <PresenceDot testID="on-page" variant="overlay" kind="error" accessibilityLabel="页面上" />
    <Card>
      <PresenceDot testID="on-card" variant="overlay" kind="offline" accessibilityLabel="卡片上" />
      <Badge testID="badge-on-card" variant="overlay" accessibilityLabel="有新内容" />
    </Card>
    <View class="h-20">
      <Sidebar rail>
        <SidebarGroup collapsed>
          <PresenceDot testID="on-rail" variant="overlay" size="sm" kind="online" accessibilityLabel="图标栏上" />
        </SidebarGroup>
      </Sidebar>
    </View>
    <Button testID="raise" size="sm" onPress={() => raised.set(!raised())}>换图标栏的底</Button>
    <ChromeFillContext.Provider value={railFill}>
      <View class="h-20">
        <Sidebar rail>
          <SidebarGroup collapsed>
            <PresenceDot testID="on-changing-rail" variant="overlay" size="sm" kind="online" accessibilityLabel="会变的图标栏上" />
            <Card size="xs"><PresenceDot testID="on-rail-card" variant="overlay" size="sm" kind="online" accessibilityLabel="图标栏的卡片上" /></Card>
          </SidebarGroup>
        </Sidebar>
      </View>
    </ChromeFillContext.Provider>
    <PaneStack class="h-10" value={1} base={<View />}>
      {() => <PresenceDot testID="on-pane" variant="overlay" kind="online" accessibilityLabel="推入的面板上" />}
    </PaneStack>
    <Button testID="open-dialog" onPress={() => dialog.set(true)}>打开</Button>
    <Dialog open={dialog()} onClose={() => dialog.set(false)} title="选坐席">
      <PresenceDot testID="on-dialog" variant="overlay" kind="break" accessibilityLabel="对话框里" />
    </Dialog>
  </View>
))
