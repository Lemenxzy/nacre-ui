import { Text, View, signal } from 'nsh'
import { Avatar, Badge, Button, Divider, EmptyState, ICONS, Icon, IconButton, Pill, PresenceDot, SearchField, Segmented, Tag, toast } from 'nacre-ui'
import type { IconName } from 'nacre-ui'
import { tx } from '../../docs/i18n'
import { StateEcho } from './StateEcho'

export function ControlsSection() {
  const refreshed = signal(false)
  const tab = signal<'current' | 'pending' | 'closed'>('current')
  const presses = signal(0)
  const pinned = signal(false)
  const keyword = signal('')
  const committed = signal('')
  const names = Object.keys(ICONS) as IconName[]
  return (
    <View class="gap-4">
      <View class="flex-row items-center gap-2">
        <Button size="md" variant="primary" testID="btn-primary" onPress={() => presses.update((n) => n + 1)}>{tx('主按钮', 'Primary', 'プライマリ', '主按鈕')}</Button>
        <Button size="md" variant="secondary">{tx('次按钮', 'Secondary', 'セカンダリ', '次按鈕')}</Button>
        <Button size="md" variant="plain">{tx('普通', 'Plain', '標準', '普通')}</Button>
        <Button size="md" tone="destructive">{tx('删除', 'Delete', '削除', '刪除')}</Button>
        <Button variant="primary" size="sm" disabled testID="btn-disabled" onPress={() => presses.update((n) => n + 100)}>
          {tx('禁用', 'Disabled', '無効', '停用')}
        </Button>
        <StateEcho testID="presses" value={`presses=${presses()}`} />
      </View>
      <Divider />
      <View class="flex-row items-center gap-3">
        <Badge count={3} testID="badge-3" />
        <Badge count={128} testID="badge-128" />
        <Badge count={0} testID="badge-0" />
        <Pill kind="online" label={tx('在线', 'Online', 'オンライン', '在線')} />
        <Pill kind="break" label={tx('小休', 'On break', '休憩中', '小休')} />
        <Pill kind="offline" label={tx('离线', 'Offline', 'オフライン', '離線')} />
        <Tag variant="status" tone="info" label={tx('排队中', 'In queue', '待機中', '排隊中')} />
        <PresenceDot kind="online" accessibilityLabel={tx('在线', 'Online', 'オンライン', '在線')} />
        <Avatar name="陈智源" />
        <Avatar name="林嘉怡" self size={36} badge={<PresenceDot variant="overlay" kind="online" accessibilityLabel={tx('在线', 'Online', 'オンライン', '在線')} />} />
        <IconButton icon="sidebar-right" label={tx('收起右侧面板', 'Collapse right panel', '右パネルを閉じる', '收起右側面板')} testID="icon-btn" pressed={pinned()} onPress={() => pinned.update((v) => !v)} />
        <IconButton icon="more" label={tx('更多', 'More', 'その他', '更多')} />
      </View>
      <Divider />
      {/* 图标全集换行排：一行排不下时原来超出窗口右缘被裁 */}
      <View class="flex-row flex-wrap items-center gap-3">
        <Each of={names}>{(name) => <Icon name={name()} size={18} color="muted-foreground" />}</Each>
        <Icon name="send" size={18} color="primary" />
      </View>
      <Divider />
      <View class="flex-row items-center gap-3">
        <Segmented size="md"
          testID="segmented"
          value={tab()} onChange={(value) => tab.set(value)}
          options={[
            { value: 'current', label: tx('当前会话', 'Current chats', '対応中', '目前會話') },
            { value: 'pending', label: tx('待处理', 'Pending', '保留中', '待處理') },
            { value: 'closed', label: tx('已关闭', 'Closed', '終了', '已關閉') },
          ]}
        />
        <StateEcho testID="tab" value={`tab=${tab()}`} />
        <Button size="md" testID="toast-btn" onPress={() => toast.show({ tone: 'success', message: `${tx('已保存', 'Saved', '保存しました', '已儲存')} ${Date.now() % 1000}` })}>
          {tx('提示', 'Notify', '通知', '提示')}
        </Button>
        <Button size="md" testID="toast-error" onPress={() => toast.show({ tone: 'destructive', message: tx('网络异常，请稍后重试', 'Network error. Try again shortly.', 'ネットワークエラーです。しばらくしてから再試行してください。', '網絡異常，請稍後重試'), action: { label: tx('重试', 'Retry', '再試行', '重試'), onPress: () => presses.update((n) => n + 1) } })}>
          {tx('错误', 'Error', 'エラー', '錯誤')}
        </Button>
        <Button size="md"
          testID="toast-request-error"
          onPress={() =>
            toast.show({ tone: 'destructive', message: tx('请求失败', 'Request failed', 'リクエストに失敗しました', '請求失敗'), description: tx('服务暂时不可用，请稍后重试；多次失败请联系管理员。', 'Service temporarily unavailable. Try again shortly. If it keeps failing, contact your administrator.', '現在サービスを利用できません。しばらくしてから再試行し、解決しない場合は管理者に連絡してください。', '服務暫時無法使用，請稍後重試。若持續失敗，請聯絡管理員。'), duration: 10000, key: 'request-error' })
          }
        >
          {tx('请求错误', 'Request error', 'リクエストエラー', '請求錯誤')}
        </Button>
      </View>
      <View class="flex-row items-center gap-3">
        <SearchField testID="search" class="w-[220px]" value={keyword()} onChange={(value) => keyword.set(value)} onCommit={(value) => committed.set(value)} placeholder={tx('搜索会话', 'Search chats', '会話を検索', '搜尋會話')} />
        <SearchField class="w-[220px]" value="陈智源" onChange={() => {}} />
        <StateEcho testID="committed" value={`committed=${committed()}`} />
      </View>
      <View class="h-[160px] flex-row">
        <EmptyState icon="chat" title={tx('暂无会话', 'No chats yet', '会話はまだありません', '暫無會話')} description={refreshed() ? tx('已刷新，暂无新会话', 'Up to date. No new chats.', '更新しました。新しい会話はありません。', '已重新整理，暫無新會話') : tx('新的会话接入后会出现在这里', 'New chats will appear here.', '新しい会話はここに表示されます。', '新的會話接入後會出現在這裡')} action={<Button testID="overview-refresh" size="sm" onPress={() => refreshed.set(true)}>{tx('刷新', 'Refresh', '更新', '重新整理')}</Button>} />
      </View>
    </View>
  )
}
