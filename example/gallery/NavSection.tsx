import { Text, View, signal } from 'nsh'
import { Avatar, Badge, Button, Kbd, PresenceDot, SIDEBAR_WIDTH, Sidebar, SidebarAccount, SidebarGroup, SidebarItem } from 'nacre-ui'
import { Section } from './Section'

const ITEMS = [
  { key: 'dashboard', icon: 'dashboard', label: '工作看板' },
  { key: 'chat', icon: 'chat', label: '会话' },
  { key: 'history', icon: 'history', label: '会话记录' },
] as const

export function NavSection() {
  const current = signal('chat')
  const account = signal(false)
  const offline = signal(false)
  return (
    <Section title="侧栏 Sidebar、键帽 Kbd、按钮变体" testID="gallery-nav">
      <View class="flex-row flex-wrap gap-6">
        <View class="h-[400px] rounded-xl border border-border overflow-hidden">
          <Sidebar testID="demo-sidebar">
            <SidebarGroup title="工作台">
              <Each of={[...ITEMS]} key={(item) => item.key}>
                {(item) => (
                  <SidebarItem
                    testID={`demo-nav-${item().key}`}
                    icon={item().icon}
                    label={item().label}
                   
                    selected={current() === item().key}
                    trailing={item().key === 'chat' ? <Badge count={3} /> : undefined}
                    onPress={() => current.set(item().key)}
                  />
                )}
              </Each>
            </SidebarGroup>
            <SidebarGroup title="个人设置" collapsible expandLabel="展开分组" collapseLabel="收起分组" testID="demo-settings-group">
              <SidebarItem testID="demo-nav-profile" icon="user" label="信息设置" selected={current() === 'profile'} onPress={() => current.set('profile')} />
              <SidebarItem testID="demo-nav-notify" icon="bell" label="通知设置" selected={current() === 'notify'} onPress={() => current.set('notify')} />
            </SidebarGroup>
            <View class="flex-1" />
            {/* 账号菜单按侧栏贴窗口左下定位，画廊里会从窗口左下角长出来 */}
            <SidebarAccount
              testID="demo-account"
              menuTestID="demo-account-menu"
              closeTestID="demo-account-close"
              accessibilityLabel="账号操作"
              tooltip="林嘉怡"
              avatar={() => <Avatar name="林嘉怡" self size={24} badge={<PresenceDot ring kind={offline() ? 'offline' : 'online'} label={offline() ? '离线' : '在线'} />} />}
              name="林嘉怡"
              status={offline() ? '连接已断开，正在重连…' : ['在线', '01:24:08']}
              statusTone={offline() ? 'warning' : 'muted'}
              collapsed={false}
             
              width={SIDEBAR_WIDTH}
              open={account()}
              onPress={() => account.set(true)}
              onClose={() => account.set(false)}
              items={[
                { label: '在线', presence: 'online', checked: !offline(), onSelect: () => offline.set(false) },
                { label: '挂起', presence: 'offline', checked: offline(), onSelect: () => offline.set(true) },
                { type: 'separator' },
                { label: '退出登录', icon: 'logout', destructive: true, onSelect: () => {} },
              ]}
            />
          </Sidebar>
        </View>
        <View class="gap-3">
          <View class="flex-row items-center gap-2">
            <Text testID="demo-nav-current" class="text-small text-muted-foreground">{`current=${current()}`}</Text>
          </View>
          <View class="flex-row items-center gap-2">
            <Button size="md" variant="primary">主按钮</Button>
            <Button size="md" variant="secondary">次按钮</Button>
            <Button size="md" variant="outline">描边</Button>
            <Button size="md" variant="ghost">幽灵</Button>
            <Button size="md" variant="accent" trailingIcon="chevron-right">全部</Button>
            <Button size="md" variant="destructive">删除</Button>
          </View>
          <View class="flex-row items-center gap-2">
            <Text class="text-small text-muted-foreground">搜索</Text>
            <Kbd testID="demo-kbd">⌘K</Kbd>
            <PresenceDot kind="online" label="在线" />
          </View>
        </View>
      </View>
    </Section>
  )
}
