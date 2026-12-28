import { Text, View, mount, signal } from 'nsh'
import { Badge, Button, Icon, Sidebar, SidebarGroup, SidebarItem, animateLayout } from 'nacre-ui'

/** 二级导航：全是文字行、有分组标题、行尾有数量和外链标记；两种收起都在这一页 */
mount(() => {
  const current = signal('members')
  const collapsed = signal(false)
  const as = signal<'collapsed' | 'hidden'>('hidden')
  const groupOpen = signal(true)
  const other = signal(0)
  return (
    <View class="flex-1 flex-row bg-background">
      <Sidebar testID="nav" width={180} variant={collapsed() ? as() : 'default'}>
        <SidebarGroup
          testID="group"
          title="团队"
          collapsible
          open={groupOpen()}
          onOpenChange={(open) => groupOpen.set(open)}
          expandLabel="展开团队"
          collapseLabel="收起团队"
        >
          <SidebarItem testID="members" label="成员" selected={current() === 'members'} onPress={() => current.set('members')} />
          <SidebarItem
            testID="roles"
            label="角色与权限"
            accessibilityLabel="角色与权限，12"
            trailing={<Badge testID="roles-count" variant="plain" tone="neutral" count={12} />}
            selected={current() === 'roles'}
            onPress={() => current.set('roles')}
          />
        </SidebarGroup>
        <SidebarGroup title="其他">
          <SidebarItem
            testID="audit"
            label="审计记录"
            shortLabel="审计"
            accessibilityLabel="审计记录，在网页中打开"
            trailing={<View testID="audit-external"><Icon name="external-link" size={12} color="muted-foreground" /></View>}
            selected={current() === 'audit'}
            onPress={() => current.set('audit')}
          />
          <SidebarItem testID="home" icon="dashboard" label="概览" selected={current() === 'home'} onPress={() => current.set('home')} />
        </SidebarGroup>
      </Sidebar>
      <View class="flex-1 p-4 gap-2 items-start">
        <Button testID="before" onPress={() => other.set(other() + 1)}>栏外第一个</Button>
        <Button testID="toggle" onPress={() => { animateLayout('spatial'); collapsed.set(!collapsed()) }}>开合</Button>
        <Button testID="as-icons" onPress={() => as.set('collapsed')}>收成图标</Button>
        <Button testID="after" onPress={() => other.set(other() + 1)}>栏外最后一个</Button>
        <Text testID="log" class="text-foreground">{`current ${current()} group ${groupOpen() ? 'open' : 'closed'} other ${other()}`}</Text>
      </View>
    </View>
  )
})
