import { View, signal } from 'nsh'
import { TouchNavigationBar, TouchTabBar, TouchTabBarAction } from 'nacre-ui'
import { tx } from '../i18n'

export function TouchNavigationUsage() {
  const tabs = () => [
    { value: 'chats', label: tx('会话', 'Chats', '会話', '會話'), icon: 'chat' as const, testID: 'touch-example-chats' },
    { value: 'me', label: tx('我的', 'Me', 'マイページ', '我的'), icon: 'user' as const, testID: 'touch-example-me' },
  ]
  const page = signal('chats')
  const searching = signal(false)
  const searchLabel = () => tx('搜索', 'Search', '検索', '搜尋')
  return <View class="mx-4 h-55 rounded-xl overflow-hidden bg-plane">
    <TouchNavigationBar testID="touch-example-title" title={searching() ? searchLabel() : tabs().find((t) => t.value === page())!.label} />
    <TouchTabBar testID="demo-touch-tabs" tabs={tabs()} value={page()} onChange={(v) => { searching.set(false); page.set(v) }} />
    <TouchTabBarAction testID="touch-example-search" icon="search" label={searchLabel()} onPress={() => searching.set(true)} />
  </View>
}
