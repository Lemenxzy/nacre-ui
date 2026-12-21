import { Text, View, signal } from 'nsh'
import { Avatar, Badge, IconButton, PresenceDot, SIDEBAR_WIDTH, Sidebar, SidebarAccount, SidebarGroup, SidebarItem, TEXT_SIZE, animateLayout } from 'nacre-ui'
import { tx } from '../i18n'

const pages = () => [
  { key: 'dashboard', icon: 'dashboard', label: tx('工作看板', 'Dashboard', 'ダッシュボード', '工作看板') },
  { key: 'chat', icon: 'chat', label: tx('会话', 'Chat', '会話', '會話') },
  { key: 'history', icon: 'history', label: tx('会话记录', 'Chat history', '会話記録', '會話記錄') },
] as const

export function SidebarUsage() {
  const current = signal('chat')
  return (
    <View class="h-60 rounded-xl border border-border overflow-hidden">
      <Sidebar>
        <SidebarGroup title={tx('工作台', 'Workbench', 'ワークベンチ', '工作台')}>
          {pages().map((page) => (
            <SidebarItem
              icon={page.icon}
              label={page.label}
              selected={current() === page.key}
              trailing={page.key === 'chat' ? <Badge count={3} /> : undefined}
              onPress={() => current.set(page.key)}
            />
          ))}
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}

export function SidebarRail() {
  const current = signal('chat')
  return (
    <View class="h-60 flex-row rounded-xl border border-border overflow-hidden bg-sidebar">
      <Sidebar rail>
        <SidebarGroup collapsed>
          {pages().map((page) => (
            <SidebarItem
              testID={`demo-rail-${page.key}`}
              icon={page.icon}
              label={page.label}
              collapsed
              selected={current() === page.key}
              trailing={page.key === 'chat' ? <Badge testID="demo-rail-badge" count={3} label={tx('3 条未读', '3 unread', '未読 3 件', '3 條未讀')} /> : undefined}
              onPress={() => current.set(page.key)}
            />
          ))}
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}

export function SidebarGroups() {
  const current = signal('profile')
  const settingsOpen = signal(true)
  return (
    <View class="h-70 rounded-xl border border-border overflow-hidden">
      <Sidebar>
        <SidebarGroup title={tx('工作台', 'Workbench', 'ワークベンチ', '工作台')}>
          <SidebarItem icon="chat" label={tx('会话', 'Chat', '会話', '會話')} selected={current() === 'chat'} onPress={() => current.set('chat')} />
        </SidebarGroup>
        <SidebarGroup
          title={tx('个人设置', 'Personal settings', '個人設定', '個人設定')}
          collapsible
          open={settingsOpen()}
          onOpenChange={(open) => settingsOpen.set(open)}
          expandLabel={tx('展开个人设置', 'Expand personal settings', '個人設定を展開', '展開個人設定')}
          collapseLabel={tx('收起个人设置', 'Collapse personal settings', '個人設定を折りたたむ', '收起個人設定')}
        >
          <SidebarItem icon="user" label={tx('信息设置', 'Profile', 'プロフィール設定', '信息設置')} selected={current() === 'profile'} onPress={() => current.set('profile')} />
          <SidebarItem icon="bell" label={tx('通知设置', 'Notifications', '通知設定', '通知設定')} selected={current() === 'notify'} onPress={() => current.set('notify')} />
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}

export function SidebarCollapsible() {
  const current = signal('profile')
  const collapsed = signal(false)
  const label = () => (collapsed() ? tx('展开导航', 'Expand sidebar', 'サイドバーを展開', '展開導航') : tx('收起导航', 'Collapse sidebar', 'サイドバーを折りたたむ', '收起導航'))
  return (
    <View class="h-70 flex-row rounded-xl border border-border overflow-hidden">
      <Sidebar
        testID="demo-collapsible"
        collapsed={collapsed()}
        header={
          <View class="h-12 px-2 flex-row items-center">
            <IconButton
              testID="demo-collapsible-toggle"
              icon="sidebar-left"
              label={label()}
              expanded={!collapsed()}
              onPress={() => {
                animateLayout('spatial')
                collapsed.set(!collapsed())
              }}
            />
          </View>
        }
      >
        <SidebarGroup title={tx('账号', 'Account', 'アカウント', '帳號')} collapsed={collapsed()}>
          <SidebarItem testID="demo-collapsible-profile" icon="user" label={tx('个人资料', 'Profile', 'プロフィール', '個人資料')} collapsed={collapsed()} selected={current() === 'profile'} onPress={() => current.set('profile')} />
        </SidebarGroup>
        <SidebarGroup title={tx('通知', 'Notifications', '通知', '通知')} collapsed={collapsed()}>
          <SidebarItem testID="demo-collapsible-system" icon="bell" label={tx('系统通知', 'System notifications', 'システム通知', '系統通知')} collapsed={collapsed()} selected={current() === 'system'} onPress={() => current.set('system')} />
          <SidebarItem testID="demo-collapsible-sound" icon="volume" label={tx('声音提醒', 'Sounds', 'サウンド', '聲音提醒')} collapsed={collapsed()} selected={current() === 'sound'} onPress={() => current.set('sound')} />
        </SidebarGroup>
      </Sidebar>
      <View class="w-px bg-border" />
      <View class="flex-1" />
    </View>
  )
}

export function SidebarAccountMenu() {
  const open = signal(false)
  const away = signal(false)
  return (
    <View class="h-40 rounded-xl border border-border overflow-hidden">
      <Sidebar>
        <View class="flex-1" />
        {/* 账号菜单按侧栏贴窗口左下定位：放在应用侧栏的最底部 */}
        <SidebarAccount
          testID="demo-account"
          menuTestID="demo-account-menu"
          closeTestID="demo-account-close"
          accessibilityLabel={tx('账号操作', 'Account actions', 'アカウント操作', '賬號操作')}
          tooltip={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')}
          avatar={() => <Avatar name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} self size={24} badge={<PresenceDot ring kind={away() ? 'offline' : 'online'} label={away() ? tx('挂起', 'Suspended', '一時停止', '掛起') : tx('在线', 'Online', 'オンライン', '在線')} />} />}
          name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')}
          status={away() ? [tx('挂起', 'Suspended', '一時停止', '掛起'), tx('不接新会话', 'Not taking new chats', '新規会話を受け付けない', '不接新會話')] : [tx('在线', 'Online', 'オンライン', '在線'), '01:24:08']}
          collapsed={false}
          width={SIDEBAR_WIDTH}
          open={open()}
          onPress={() => open.set(true)}
          onClose={() => open.set(false)}
          items={[
            { label: tx('在线', 'Online', 'オンライン', '在線'), presence: 'online', checked: !away(), onSelect: () => away.set(false) },
            { label: tx('挂起', 'Suspended', '一時停止', '掛起'), presence: 'offline', checked: away(), onSelect: () => away.set(true) },
            { type: 'separator' },
            { label: tx('退出登录', 'Sign out', 'ログアウト', '登出'), icon: 'logout', destructive: true, onSelect: () => {} },
          ]}
        />
      </Sidebar>
    </View>
  )
}

export function SidebarResultLabel() {
  return (
    <Sidebar testID="sidebar-result">
      <SidebarGroup>
        <SidebarItem testID="sidebar-result-nickname" icon="user" label={tx('昵称', 'Nickname', 'ニックネーム', '暱稱')} accessibilityLabel={tx('昵称，个人资料', 'Nickname, Profile', 'ニックネーム、プロフィール', '暱稱，個人資料')} trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('个人资料', 'Profile', 'プロフィール', '個人資料')}</Text>} selected={false} onPress={() => {}} />
      </SidebarGroup>
    </Sidebar>
  )
}
