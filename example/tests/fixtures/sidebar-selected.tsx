import { View, mount } from 'nsh'
import { SidebarItem } from 'nacre-ui'

// 当前项：selected 是规范名；active 已弃用但仍生效（公开接口兼容）
mount(() => (
  <View class="flex-1 p-4 gap-1 w-60">
    <SidebarItem testID="item-selected" icon="chat" label="会话" selected onPress={() => {}} />
    <SidebarItem testID="item-legacy" icon="user" label="资料" active onPress={() => {}} />
    <SidebarItem testID="item-plain" icon="bell" label="通知" selected={false} onPress={() => {}} />
    {/* 两个都给时以 selected 为准：不是当前项 */}
    <SidebarItem testID="item-override" icon="user" label="档案" selected={false} active onPress={() => {}} />
    {/* 弹层触发器展开：不是当前页 */}
    <SidebarItem testID="item-expanded" icon="bell" label="提醒" expanded onPress={() => {}} />
  </View>
))
