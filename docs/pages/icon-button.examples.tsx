import { Text, View, signal, token } from 'nsh'
import { AiMark, IconButton, TEXT_SIZE } from 'nacre-ui'
import type { ColorToken } from 'nacre-ui'
import { tx } from '../i18n'

export function IconButtonUsage() {
  const copied = signal(false)
  return (
    <View class="flex-row items-center gap-2">
      <IconButton icon="copy" label={tx('复制', 'Copy', 'コピー', '複製')} onPress={() => copied.set(true)} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{copied() ? tx('已复制到剪贴板', 'Copied to clipboard', 'クリップボードにコピーしました', '已複製到剪貼簿') : tx('点图标复制消息', 'Click the icon to copy the message', 'アイコンをクリックしてメッセージをコピー', '點圖示複製訊息')}</Text>
    </View>
  )
}

export function IconButtonVariants() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <IconButton icon="copy" label={tx('复制', 'Copy', 'コピー', '複製')} />
      <IconButton icon="more" label={tx('更多', 'More', 'その他', '更多')} />
      <IconButton icon="send" label={tx('发送', 'Send', '送信', '發送')} variant="primary" />
      <IconButton icon="plus" label={tx('添加', 'Add', '追加', '新增')} variant="secondary" round />
    </View>
  )
}

export function IconButtonStates() {
  const open = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <IconButton icon="sidebar-right" label={tx('收起右侧面板', 'Hide right panel', '右パネルを閉じる', '收起右側面板')} pressed={open()} expanded={open()} onPress={() => open.update((v) => !v)} />
      <IconButton icon="download" label={tx('下载', 'Download', 'ダウンロード', '下載')} disabled />
      <IconButton icon="refresh" label={tx('刷新', 'Refresh', '更新', '重新整理')} loading />
      <IconButton icon="refresh" label={tx('重新生成', 'Regenerate', '再生成', '重新生成')} loading loadingIcon={(state) => <AiMark state="write" size={state.size} color={state.color} />} />
      <IconButton icon="export" label={tx('导出记录', 'Export records', '記録をエクスポート', '匯出記錄')} dot />
    </View>
  )
}

export function IconButtonSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <IconButton size="xs" icon="download" label={tx('下载', 'Download', 'ダウンロード', '下載')} />
      <IconButton size="sm" icon="download" label={tx('下载', 'Download', 'ダウンロード', '下載')} />
      <IconButton size="md" icon="download" label={tx('下载', 'Download', 'ダウンロード', '下載')} />
      <IconButton size="lg" icon="download" label={tx('下载', 'Download', 'ダウンロード', '下載')} />
    </View>
  )
}

export function IconButtonSurfaces() {
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <View class="flex-row items-center gap-1 h-7 pl-2.5 pr-1 rounded-md bg-primary">
        <Text class={`${TEXT_SIZE.small} text-primary-foreground`}>{tx('记得邀请客户评价', 'Remember to invite a rating', '評価の依頼をお忘れなく', '記得邀請客戶評價')}</Text>
        <IconButton surface="inverse" size="xs" icon="close" label={tx('关闭', 'Close', '閉じる', '關閉')} />
      </View>
      <View class="w-16 h-16 rounded-lg bg-secondary overflow-hidden">
        <View class="absolute inset-0 bg-primary/40" />
        <IconButton surface="media" size="2xs" icon="close" label={tx('移除图片', 'Remove image', '画像を削除', '移除圖片')} class="absolute top-1 right-1" />
      </View>
    </View>
  )
}

export function IconButtonShortcut() {
  return (
    <View class="flex-row items-center gap-2">
      <IconButton icon="search" label={tx('搜索会话', 'Search chats', 'チャットを検索', '搜尋會話')} shortcut="⌘K" />
      <IconButton icon="sidebar-left" label={tx('收起侧栏', 'Hide sidebar', 'サイドバーを閉じる', '收起側欄')} shortcut="⌃⌘S" />
    </View>
  )
}

export function IconButtonCustomIcon() {
  const open = signal(false)
  const glyph = (state: { size: number; color: ColorToken }) => (
    <View class="gap-px" style={{ width: state.size, height: state.size }}>
      <Each of={[0, 1, 2]}>
        {() => (
          <View class="flex-1 flex-row gap-px">
            <Each of={[0, 1, 2]}>{() => <View class="flex-1 rounded-full" style={{ backgroundColor: token(state.color) }} />}</Each>
          </View>
        )}
      </Each>
    </View>
  )
  return (
    <View class="flex-row items-center gap-4">
      <IconButton icon={glyph} label={tx('拨号盘', 'Keypad', 'キーパッド', '撥號盤')} pressed={open()} expanded={open()} onPress={() => open.update((v) => !v)} />
      <View class="flex-row items-center gap-1 h-7 pl-2.5 pr-1 rounded-md bg-primary">
        <Text class={`${TEXT_SIZE.small} text-primary-foreground`}>{tx('拨号盘', 'Keypad', 'キーパッド', '撥號盤')}</Text>
        <IconButton surface="inverse" size="xs" icon={glyph} label={tx('拨号盘', 'Keypad', 'キーパッド', '撥號盤')} />
      </View>
    </View>
  )
}
