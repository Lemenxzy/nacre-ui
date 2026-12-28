import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Field, TEXT_SIZE, TextField, TouchNavigationBar, TouchTabBar, TouchTabBarAction } from 'nacre-ui'
import { tx } from '../i18n'

export function TouchNavigationUsage() {
  const tabs = () => [
    { value: 'chats', label: tx('会话', 'Chats', '会話', '會話'), icon: 'chat' as const, count: 3, testID: 'touch-example-chats' },
    { value: 'me', label: tx('我的', 'Me', 'マイページ', '我的'), icon: 'user' as const, testID: 'touch-example-me' },
  ]
  const page = signal('chats')
  const searching = signal(false)
  const searchLabel = () => tx('搜索', 'Search', '検索', '搜尋')
  return (
    <View class="mx-4 h-55 rounded-xl overflow-hidden border border-border bg-plane">
      <TouchNavigationBar testID="touch-example-title" title={searching() ? searchLabel() : tabs().find((t) => t.value === page())!.label} />
      <TouchTabBar
        testID="demo-touch-tabs"
        tabs={tabs()}
        value={page()}
        onChange={(v) => { searching.set(false); page.set(v) }}
        action={{ testID: 'touch-example-search', icon: 'search', label: searchLabel(), onPress: () => searching.set(true) }}
      />
    </View>
  )
}

export function TouchNavigationDetail() {
  const saved = signal('Amy')
  const name = signal('Amy')
  const changed = () => name().trim() !== '' && name() !== saved()
  return (
    <View class="mx-4 rounded-xl overflow-hidden border border-border bg-plane">
      <TouchNavigationBar
        title={tx('编辑资料', 'Edit profile', 'プロフィールを編集', '編輯資料')}
        left={{ back: true, label: tx('返回', 'Back', '戻る', '返回'), onPress: () => name.set(saved()), testID: 'touch-profile-back' }}
        right={{ primary: true, label: tx('完成', 'Done', '完了', '完成'), disabled: !changed(), onPress: () => saved.set(name()), testID: 'touch-profile-done' }}
      />
      <Field class="mx-4 mt-2 mb-4 p-4 rounded-xl bg-card" label={tx('昵称', 'Nickname', 'ニックネーム', '暱稱')} description={`${tx('客户看到的名字：', 'Customers see: ', '顧客に表示される名前：', '客戶看到的名字：')}${saved()}`}>
        <TextField testID="touch-profile-name" class="w-full" value={name()} onChange={(value) => name.set(value)} />
      </Field>
    </View>
  )
}

export function TouchNavigationLongTitle() {
  return (
    <View class="mx-4 rounded-xl overflow-hidden border border-border bg-plane">
      <TouchNavigationBar
        testID="touch-long-title"
        title={tx('陈智源提交的港股开户补充资料与地址证明', 'Extra documents and proof of address from Chen Zhiyuan', 'Chen Zhiyuan の追加書類と住所証明', '陳智源提交的港股開戶補充資料與地址證明')}
        left={{ back: true, label: tx('返回', 'Back', '戻る', '返回'), onPress: () => {} }}
        right={{ label: tx('更多', 'More', 'その他', '更多'), onPress: () => {} }}
      />
    </View>
  )
}

export function TouchNavigationFourTabs() {
  const page = signal('chats')
  const tabs = () => [
    { value: 'chats', label: tx('会话', 'Chats', '会話', '會話'), icon: 'chat' as const, count: 128, testID: 'touch-four-chats' },
    { value: 'tickets', label: tx('工单', 'Tickets', 'チケット', '工單'), icon: 'clipboard-list' as const, count: 3, testID: 'touch-four-tickets' },
    { value: 'calls', label: tx('电话', 'Calls', '電話', '電話'), icon: 'phone' as const, disabled: true, testID: 'touch-four-calls' },
    { value: 'me', label: tx('我的', 'Me', 'マイページ', '我的'), icon: 'user' as const, testID: 'touch-four-me' },
  ]
  return (
    <View class="mx-4 h-30 rounded-xl overflow-hidden border border-border bg-plane">
      <TouchTabBar
        testID="touch-four"
        tabs={tabs()}
        value={page()}
        onChange={(v) => page.set(v)}
        action={{ testID: 'touch-four-search', icon: 'search', label: tx('搜索', 'Search', '検索', '搜尋'), onPress: () => {} }}
      />
    </View>
  )
}

export function TouchTabBarActionAlone() {
  const frame = (button: JSX.Element) => <View class="flex-1 h-30 rounded-xl overflow-hidden border border-border bg-plane">{button}</View>
  return (
    <View class="mx-4 flex-row gap-3">
      {frame(<TouchTabBarAction testID="touch-alone-search" icon="search" label={tx('搜索', 'Search', '検索', '搜尋')} onPress={() => {}} />)}
      {frame(<TouchTabBarAction testID="touch-alone-new" icon="plus" label={tx('新会话', 'New chat', '新しい会話', '新會話')} disabled onPress={() => {}} />)}
    </View>
  )
}
