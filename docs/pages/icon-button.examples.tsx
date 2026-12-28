import { Text, View, signal, token } from 'nsh'
import { AiMark, IconButton, TEXT_SIZE, joinText } from 'nacre-ui'
import type { ColorToken } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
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
  const starred = signal(true)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <IconButton icon="sidebar-right" label={open() ? tx('收起右侧面板', 'Hide right panel', '右パネルを閉じる', '收起右側面板') : tx('展开右侧面板', 'Show right panel', '右パネルを開く', '展開右側面板')} pressed={open()} expanded={open()} onPress={() => open.update((v) => !v)} />
      <IconButton icon="star" pressedIcon="star-filled" label={starred() ? tx('取消收藏', 'Remove from favorites', 'お気に入りから外す', '取消收藏') : tx('收藏', 'Add to favorites', 'お気に入りに追加', '收藏')} pressed={starred()} onPress={() => starred.update((v) => !v)} />
      <IconButton icon="download" label={tx('下载', 'Download', 'ダウンロード', '下載')} tooltip={tx('文件已过期，不能下载', 'The file has expired and can’t be downloaded', 'ファイルの期限が切れたためダウンロードできません', '檔案已過期，不能下載')} disabled />
      <IconButton icon="refresh" label={tx('刷新', 'Refresh', '更新', '重新整理')} loading />
      <IconButton icon="refresh" label={tx('重新生成', 'Regenerate', '再生成', '重新生成')} loading loadingIcon={(state) => <AiMark state="write" size={state.size} color={state.color} />} />
      <IconButton icon="export" label={tx('导出记录', 'Export records', '記録をエクスポート', '匯出記錄')} dot />
    </View>
  )
}

export function IconButtonSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Each of={['2xs', 'xs', 'sm', 'md', 'lg'] as const}>
        {(size) => <IconButton size={size()} icon="download" label={joinText([tx('下载', 'Download', 'ダウンロード', '下載'), size()])} />}
      </Each>
    </View>
  )
}

/** 反色、媒体按钮下面垫的那块底，圆角和按钮同心：按钮圆角 6、8、10，往外让出 4、6、4 */
const GROUND = { '2xs': 'p-1 -mx-1 rounded-lg', xs: 'p-1.5 -mx-1.5 rounded-xl', sm: 'p-1 -mx-1 rounded-xl', md: 'p-1 -mx-1 rounded-xl', lg: 'p-1 -mx-1 rounded-xl' }

export function IconButtonTable() {
  const name = tx('下载', 'Download', 'ダウンロード', '下載')
  const looks = [
    { label: 'ghost', props: {} },
    { label: 'surface="chrome"', props: { surface: 'chrome' as const } },
    { label: 'surface="inverse"', ground: 'bg-primary', props: { surface: 'inverse' as const } },
    { label: 'surface="media"', ground: 'bg-chart-1', props: { surface: 'media' as const } },
    { label: 'primary', props: { variant: 'primary' as const } },
    { label: 'secondary', props: { variant: 'secondary' as const } },
    { label: 'float', props: { variant: 'float' as const } },
    { label: 'primary round', props: { variant: 'primary' as const, round: true } },
  ]
  const states = [
    { label: tx('平常', 'Rest', '通常', '平常'), props: {} },
    { label: tx('按下态', 'Pressed', '押した状態', '按下態'), props: { pressed: true } },
    { label: tx('带提示点', 'With a dot', '点付き', '帶提示點'), props: { dot: true } },
    { label: tx('加载', 'Loading', '読み込み中', '載入'), props: { loading: true } },
    { label: tx('禁用', 'Disabled', '無効', '停用'), props: { disabled: true } },
    { label: tx('加载又禁用', 'Loading and disabled', '読み込み中かつ無効', '載入又停用'), props: { loading: true, disabled: true } },
  ]
  return (
    <View class="gap-6">
      <Each of={['2xs', 'xs', 'sm', 'md', 'lg'] as const}>
        {(size) => (
          <StateGrid labelWidth={136} cellWidth={88} columns={[size(), ...states.slice(1).map((state) => state.label)]}
            rows={looks.map((look) => ({
              label: look.label,
              cells: states.map((state) => () => <View class={look.ground ? `${GROUND[size()]} ${look.ground}` : ''}><IconButton size={size()} icon="download" label={joinText([name, look.label, size(), state.label])} {...look.props} {...state.props} /></View>),
            }))} />
        )}
      </Each>
    </View>
  )
}

export function IconButtonSurfaces() {
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <View class="flex-row items-center gap-1 p-0.5 pl-2.5 rounded-lg bg-primary">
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
      <View class="flex-row items-center gap-1 p-0.5 pl-2.5 rounded-lg bg-primary">
        <Text class={`${TEXT_SIZE.small} text-primary-foreground`}>{tx('通话中', 'On a call', '通話中', '通話中')}</Text>
        <IconButton surface="inverse" size="xs" icon={glyph} label={tx('通话中的拨号盘', 'In-call keypad', '通話中のキーパッド', '通話中的撥號盤')} />
      </View>
    </View>
  )
}
