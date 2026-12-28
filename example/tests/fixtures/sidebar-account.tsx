import { Text, View, mount, signal } from 'nsh'
import { Avatar, Button, Sidebar, SidebarAccount } from 'nacre-ui'
import type { SidebarVariant } from 'nacre-ui'

/** 侧栏放在窗口中间：菜单要从账号这一行长出来，不能按窗口的左下角算 */
const variant = signal<SidebarVariant>('default')
const open = signal(false)
const away = signal(false)

mount(() => (
  <View class="flex-1 bg-background">
    <View class="absolute left-4 top-4 flex-row gap-2">
      <Button testID="as-default" onPress={() => variant.set('default')}>default</Button>
      <Button testID="as-collapsed" onPress={() => variant.set('collapsed')}>collapsed</Button>
      <Button testID="as-rail" onPress={() => variant.set('rail')}>rail</Button>
    </View>
    <View class="absolute left-40 top-20 h-70">
      <Each of={[variant()]} key={(kind) => kind}>{(kind) => <Sidebar variant={kind()}>
        <View class="flex-1" />
        <View classList={{ 'items-center': variant() === 'rail' }}>
          <SidebarAccount
            testID="account"
            menuTestID="account-menu"
            closeTestID="account-close"
            accessibilityLabel="林嘉怡，账号操作"
            avatar={(inMenu) => <Avatar name="林嘉怡" self size={!inMenu && variant() === 'rail' ? 28 : 24} testID={inMenu ? 'menu-avatar' : 'row-avatar'} />}
            name="林嘉怡"
            status={away() ? '挂起' : '在线'}
            open={open()}
            onPress={() => open.set(true)}
            onClose={() => open.set(false)}
            items={[
              { label: '在线', presence: 'online', checked: !away(), onSelect: () => away.set(false) },
              { label: '挂起', presence: 'offline', checked: away(), onSelect: () => away.set(true) },
            ]}
          />
        </View>
      </Sidebar>}</Each>
    </View>
    <Text testID="status" class="absolute right-4 top-4">{away() ? 'away' : 'online'}</Text>
  </View>
))
