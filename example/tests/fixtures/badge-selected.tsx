import { Text, View, mount, signal } from 'nsh'
import { Badge, BadgeOnSelected, Sidebar, SidebarGroup, SidebarItem, TEXT_SIZE } from 'nacre-ui'

/** 侧栏的两行各带一个计数；下面一行是应用自己画的，用 BadgeOnSelected 告诉里面的计数「这一行选中了」 */
mount(() => {
  const at = signal('chats')
  const unread = signal(12)
  return (
    <View class="flex-1 bg-background gap-4">
      <View class="w-60 h-40">
        <Sidebar>
          <SidebarGroup>
            <SidebarItem testID="row-chats" icon="chat" label="会话" selected={at() === 'chats'} onPress={() => at.set('chats')} trailing={<Badge testID="count-chats" count={unread()} accessibilityLabel={`${unread()} 条未读`} />} />
            <SidebarItem testID="row-tickets" icon="clipboard-list" label="工单" selected={at() === 'tickets'} onPress={() => at.set('tickets')} trailing={<Badge testID="count-tickets" count={3} accessibilityLabel="3 条待处理" />} />
          </SidebarGroup>
        </Sidebar>
      </View>
      <BadgeOnSelected.Provider value={() => at() === 'own'}>
        <View testID="row-own" role="button" accessibilityLabel="留言" onPress={() => at.set('own')} class="w-60 h-8 px-2 flex-row items-center justify-between rounded-lg" classList={{ 'bg-selected-tint': at() === 'own' }}>
          <Text class={`${TEXT_SIZE.body} text-foreground`}>留言</Text>
          <Badge testID="count-own" count={unread()} accessibilityLabel={`${unread()} 条留言`} />
        </View>
      </BadgeOnSelected.Provider>
      <View testID="more" role="button" accessibilityLabel="来一条" onPress={() => unread.update((n) => n + 1)}>
        <Text>来一条</Text>
      </View>
    </View>
  )
})
