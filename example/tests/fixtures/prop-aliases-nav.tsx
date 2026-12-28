import { Text, View, mount } from 'nsh'
import { Dock, DockIconTab, GrowMenuFooter, GrowMenuTrigger, Sidebar, SidebarAccount, SidebarGroup, SidebarItem, SidebarStatusEntry, TabPanel, Tabs, TouchAction } from 'nacre-ui'
import type { DockProps } from 'nacre-ui'

/** 导航这一组改过名的属性：新名和弃用旧名各摆一份，测试比两者画出来一样 */
const layout: DockProps['defaultLayout'] = {
  center: { type: 'split', axis: 'horizontal', children: [{ type: 'tabs', panels: ['a'] }, { type: 'tabs', panels: ['b'] }] },
}
const Avatar = () => <View class="w-6 h-6 rounded-full bg-muted" />
const panels = [{ value: 'info', label: '客户资料', shortLabel: '资料', icon: 'user' as const }, { value: 'note', label: '服务小记', shortLabel: '小记', icon: 'pencil' as const }]
const rail = { variant: 'rail' as const, items: panels, value: 'info', onChange: () => {} }
const account = { accessibilityLabel: '账号', avatar: () => <Avatar />, name: '林嘉怡', status: '小休', open: false, onPress: () => {}, onClose: () => {}, items: [] }

mount(() => (
  <View class="flex-1 flex-row gap-4 p-4 bg-background">
    <View class="h-100"><Sidebar testID="rail-new" variant="rail"><SidebarItem testID="rail-new-item" icon="chat" label="会话" /></Sidebar></View>
    <View class="h-100"><Sidebar testID="rail-old" rail collapsed><SidebarItem testID="rail-old-item" icon="chat" label="会话" /></Sidebar></View>
    <View class="h-100"><Sidebar testID="narrow-new" variant="collapsed"><SidebarItem testID="narrow-new-item" icon="chat" label="会话" /></Sidebar></View>
    <View class="h-100"><Sidebar testID="narrow-old" collapsed><SidebarItem testID="narrow-old-item" icon="chat" label="会话" /></Sidebar></View>
    <View class="h-100"><Sidebar testID="hidden-new" variant="hidden"><SidebarItem testID="hidden-new-item" icon="chat" label="会话" /></Sidebar></View>
    <View class="h-100"><Sidebar testID="hidden-old" collapsed collapsedAs="hidden"><SidebarItem testID="hidden-old-item" icon="chat" label="会话" /></Sidebar></View>
    <View class="h-100"><Sidebar testID="hidden-open" collapsedAs="hidden"><SidebarItem testID="hidden-open-item" icon="chat" label="会话" /></Sidebar></View>
    <View class="h-100"><Sidebar testID="both" variant="default" collapsed><SidebarItem testID="both-item" icon="chat" label="会话" /></Sidebar></View>
    <View class="w-50 gap-1">
      <SidebarGroup testID="group-old" title="旧组" collapsed><SidebarItem testID="item-old" icon="chat" label="会话" collapsed /></SidebarGroup>
      <SidebarItem testID="item-both" icon="chat" label="会话" variant="default" collapsed />
      <SidebarItem testID="item-md" icon="chat" label="会话" size="md" />
      <SidebarItem testID="item-default" icon="chat" label="会话" size="default" />
      <SidebarAccount testID="account-new" {...account} status="挂起中" statusTone="neutral" />
      <SidebarAccount testID="account-old" {...account} collapsed={false} rail={false} width={200} status="挂起着" statusTone="muted" />
      <SidebarAccount testID="account-narrow" {...account} collapsed rail={false} width={200} />
      <SidebarStatusEntry testID="entry-new" icon="phone" label="电话" accessibilityLabel="电话，在线" variant="collapsed" />
      <SidebarStatusEntry testID="entry-old" icon="phone" title="电话" label="电话，在线" collapsed />
      <SidebarStatusEntry testID="entry-ringing" icon="phone" label="来电" variant="ringing" />
      <SidebarStatusEntry testID="entry-ringing-old" icon="phone" label="来电" tone="ringing" />
      <SidebarStatusEntry testID="entry-solid" icon="phone" label="来电" variant="solid" />
      <SidebarStatusEntry testID="entry-solid-old" icon="phone" label="来电" tone="inverse" />
    </View>
    <View class="w-50 gap-1">
      <GrowMenuTrigger testID="footer-new" accessibilityLabel="收起，新名" label="收起，旧名" variant="footer" onPress={() => {}}><Text>收起</Text></GrowMenuTrigger>
      <GrowMenuTrigger testID="footer-old" label="收起，旧名" footer onPress={() => {}}><Text>收起</Text></GrowMenuTrigger>
      <GrowMenuFooter testID="account-footer-new" leading={<Avatar />} title="林嘉怡" subtitle="小休中" subtitleTone="neutral" onPress={() => {}} />
      <GrowMenuFooter testID="account-footer-old" leading={<Avatar />} title="林嘉怡" subtitle="小休着" subtitleTone="muted" onPress={() => {}} />
      <TouchAction testID="action-new" accessibilityLabel="返回，新名" label="返回，旧名" onPress={() => {}}><Text>返回</Text></TouchAction>
      <TouchAction testID="action-old" label="返回，旧名" onPress={() => {}}><Text>返回</Text></TouchAction>
    </View>
    <View class="w-15 gap-2">
      <Tabs {...rail} testID="tabs-md" size="md" />
      <Tabs {...rail} testID="tabs-default" size="default" />
      <Tabs {...rail} testID="tabs-sm" size="sm" />
      <Tabs {...rail} testID="tabs-compact" compact />
      <Tabs {...rail} testID="tabs-size-wins" size="md" compact />
      <TabPanel testID="panel-new" selected accessibilityLabel="资料"><Text>新名的内容</Text></TabPanel>
      <TabPanel testID="panel-old" active accessibilityLabel="资料"><Text>旧名的内容</Text></TabPanel>
      <TabPanel testID="panel-both" selected={false} active accessibilityLabel="资料"><Text>藏起的内容</Text></TabPanel>
    </View>
    <View class="w-100 h-100 gap-2">
      <Dock testID="dock-new" class="flex-1" variant="single" defaultLayout={layout} renderTab={(tab) => <DockIconTab testID={`new-${tab.panel}`} icon="user" accessibilityLabel={`新名 ${tab.panel}`} label="旧名" selected={tab.active} />} />
      <Dock testID="dock-old" class="flex-1" compact defaultLayout={layout} renderTab={(tab) => <DockIconTab testID={`old-${tab.panel}`} icon="user" label={`旧名 ${tab.panel}`} selected={tab.active} />} />
      <Dock testID="dock-both" class="flex-1" variant="split" compact defaultLayout={layout} renderTab={(tab) => <DockIconTab testID={`both-${tab.panel}`} icon="user" accessibilityLabel={tab.panel} selected={tab.active} />} />
    </View>
  </View>
))
