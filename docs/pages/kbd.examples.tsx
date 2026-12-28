import { Text, View, signal } from 'nsh'
import { Kbd, SearchField, TEXT_SIZE } from 'nacre-ui'
import { tx } from '../i18n'

export function KbdUsage() {
  return <Kbd>⌘K</Kbd>
}

export function KbdKeys() {
  return (
    <View class="flex-row items-center gap-2">
      <Kbd>⌘K</Kbd>
      <Kbd>⇧⌘E</Kbd>
      <Kbd>⌃⌘S</Kbd>
      <Kbd>Esc</Kbd>
      <Kbd>Return</Kbd>
    </View>
  )
}

export function KbdInline() {
  return (
    <View class="gap-2">
      <View class="flex-row items-center gap-1.5">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('按', 'Press', 'ショートカット', '按')}</Text>
        <Kbd>⌘K</Kbd>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('搜索会话', 'to search chats', 'で会話を検索', '搜尋會話')}</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('按', 'Press', 'ショートカット', '按')}</Text>
        <Kbd>Esc</Kbd>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('关闭预览', 'to close the preview', 'でプレビューを閉じる', '關閉預覽')}</Text>
      </View>
    </View>
  )
}

export function KbdLong() {
  return (
    <View class="w-60 max-w-full gap-2">
      <View class="flex-row items-center justify-between gap-2">
        <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground`}>{tx('全部标成已读', 'Mark all as read', 'すべて既読にする', '全部標成已讀')}</Text>
        <Kbd>⌃⌥⇧⌘ Return</Kbd>
      </View>
      <View class="flex-row items-center justify-between gap-2">
        <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground`}>{tx('下一个会话', 'Next chat', '次のチャット', '下一個會話')}</Text>
        <Kbd>Page Down</Kbd>
      </View>
    </View>
  )
}

export function KbdBare() {
  const query = signal('')
  return (
    <View class="w-60 max-w-full">
      <SearchField
        variant="filled"
        value={query()}
        onChange={(v) => query.set(v)}
        placeholder={tx('搜索会话', 'Search chats', '会話を検索', '搜尋會話')}
        accessibilityLabel={tx('搜索会话', 'Search chats', '会話を検索', '搜尋會話')}
        trailing={<If when={!query()}><Kbd variant="plain">⌘K</Kbd></If>}
      />
    </View>
  )
}

export function KbdSurfaces() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <View class="h-7 px-3 rounded-lg bg-primary flex-row items-center gap-2">
        <Text class={`${TEXT_SIZE.small} font-medium text-primary-foreground`}>{tx('发送', 'Send', '送信', '傳送')}</Text>
        <Kbd surface="inverse">⌘↩</Kbd>
      </View>
      <View class="h-9 pl-3 pr-1.5 rounded-lg bg-fill-subtle flex-row items-center gap-6">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('跳到任意页面', 'Go to any page', '任意のページへ移動', '跳到任意頁面')}</Text>
        <Kbd surface="raised">⌘K</Kbd>
      </View>
      <View class="h-7 pl-3 pr-2 rounded-full bg-fill-subtle flex-row items-center gap-6">
        <Text class={`${TEXT_SIZE.small} text-text-secondary`}>{tx('搜索或执行操作', 'Search or run a command', '検索または操作を実行', '搜尋或執行操作')}</Text>
        <Kbd surface="chrome">⌘K</Kbd>
      </View>
    </View>
  )
}
