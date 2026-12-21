import { Text, View } from 'nsh'
import { Icon, Kbd, TEXT_SIZE } from 'nacre-ui'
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

export function KbdBare() {
  return (
    <View class="w-60 max-w-full h-7 flex-row items-center gap-1.5 px-2 rounded-md bg-fill-subtle">
      <Icon name="search" size={14} color="muted-foreground" />
      <Text class={`flex-1 ${TEXT_SIZE.small} text-muted-foreground`}>{tx('搜索会话', 'Search chats', '会話を検索', '搜尋會話')}</Text>
      <Kbd bare>⌘K</Kbd>
    </View>
  )
}
