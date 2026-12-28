import { View, host, mount, setTheme } from 'nsh'
import type { Theme } from 'nsh'
import olo from 'nacre-ui/theme.json'
import { Badge, DockTabs, IconButton, Sidebar, SidebarItem, Tabs } from 'nacre-ui'
import amber from '../../../theme/amber.json'
import neutral from '../../../theme/neutral.json'
import ocean from '../../../theme/ocean.json'
import rose from '../../../theme/rose.json'
import whale from '../../../theme/whale.json'

const SKINS = { neutral, olo, whale, ocean, rose, amber }
host.on('skin', (name) => setTheme({ cssVars: SKINS[String(name) as keyof typeof SKINS].cssVars } as unknown as Theme))

const badge = { label: '等你确认' }
const noop = () => {}

/** 提示点压在选中底上：图标页签、连体页签、胶囊页签、开着的图标钮、收起的侧栏里当前页的点。旁边各有一枚没选中的 */
mount(() => (
  <View testID="page" class="flex-1 gap-4 p-4 items-start bg-background">
    <Tabs variant="rail" orientation="horizontal" size="sm" testID="rail" accessibilityLabel="面板" value="a" onChange={noop}
      items={[{ value: 'a', label: '助手', shortLabel: '助手', icon: 'chat', badge }, { value: 'b', label: '工单', shortLabel: '工单', icon: 'file', badge }]} />
    <View class="h-10 w-60">
      <DockTabs testID="dock" accessibilityLabel="工具" value="a" onChange={noop} onDetach={noop} itemTestID={(value) => `dock-${value}`} groupTestID={(first) => `dock-group-${first}`}
        entries={[[{ value: 'a', label: '助手', icon: 'chat', badge }, { value: 'c', label: '资料', icon: 'user' }], [{ value: 'b', label: '工单', icon: 'file', badge }]]} />
    </View>
    <View class="w-60"><Tabs variant="pill" testID="pill" accessibilityLabel="视图" value="a" onChange={noop} items={[{ value: 'a', label: '助手', badge }, { value: 'b', label: '工单', badge }]} /></View>
    <View class="flex-row gap-3">
      <IconButton testID="on" icon="filter" label="筛选" dot pressed onPress={noop} />
      <IconButton testID="off" icon="filter" label="筛选，没开" dot onPress={noop} />
      <IconButton testID="filled" icon="filter" label="筛选，有底" variant="secondary" dot pressed onPress={noop} />
    </View>
    <Sidebar testID="side" variant="collapsed" class="h-40">
      <SidebarItem testID="here" icon="inbox" label="会话" selected onPress={noop} trailing={<Badge testID="here-badge" count={3} />} />
      <SidebarItem testID="late" icon="clock" label="超时" selected onPress={noop} trailing={<Badge testID="late-badge" tone="attention" count={3} />} />
      <SidebarItem testID="there" icon="mail" label="邮件" onPress={noop} trailing={<Badge testID="there-badge" count={3} />} />
    </Sidebar>
  </View>
))
