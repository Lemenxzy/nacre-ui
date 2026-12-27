import { Text, View, cleanup, signal } from 'nsh'
import { Button, EmptyState, IconButton, LoadMore, PanelLoading, RetryRow, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { tx } from '../i18n'

export function EmptyStateUsage() {
  const refreshed = signal(false)
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
      <EmptyState
        icon="chat"
        title={tx('暂无会话', 'No chats', 'チャットはありません', '暫無會話')}
        description={refreshed() ? tx('已刷新，暂无新会话', 'Up to date. No new chats.', '更新しました。新しい会話はありません。', '已重新整理，暫無新會話') : tx('新的会话接入后会出现在这里', 'New chats will appear here', '新しいチャットはここに表示されます', '新的會話接入後會出現在這裡')}
        action={<Button size="sm" onPress={() => refreshed.set(true)}>{tx('刷新', 'Refresh', '更新', '重新整理')}</Button>}
      />
    </View>
  )
}

export function EmptyStateSmall() {
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-65 max-w-full rounded-lg border border-border'}`}>
      <EmptyState
        size="sm"
        icon="clipboard-list"
        title={tx('暂无客诉记录', 'No cases', '苦情記録はありません', '暫無客訴記錄')}
        description={tx('客户提交的客诉会出现在这里', 'Cases submitted by customers will appear here', '顧客から提出された苦情はここに表示されます', '客戶提交的客訴會出現在這裡')}
      />
    </View>
  )
}

export function EmptyStateFiltered() {
  const filters = signal([tx('渠道：网页', 'Channel: Web', 'チャネル：Web', '渠道：網頁'), tx('状态：未解决', 'Status: Unresolved', 'ステータス：未解決', '狀態：未解決')])
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
      <EmptyState
        icon="filter"
        art="no-results"
        title={
          filters().length > 0
            ? tx('没有符合条件的会话记录', 'No chat records match the filters', '条件に一致するチャット記録はありません', '沒有符合條件的會話記錄')
            : tx('暂无会话记录', 'No chat records', 'チャット記録はありません', '暫無會話記錄')
        }
        description={
          filters().length > 0
            ? `${tx('当前筛选：', 'Current filters: ', '現在の絞り込み：', '目前篩選：')}${filters().join(tx('、', ', ', '、', '、'))}`
            : tx('结束的会话会出现在这里', 'Ended chats will appear here', '終了したチャットはここに表示されます', '結束的會話會出現在這裡')
        }
        action={
          filters().length > 0 ? (
            <Button size="sm" variant="outline" onPress={() => filters.set([])}>
              {tx('清空筛选', 'Clear filters', '絞り込みをクリア', '清空篩選')}
            </Button>
          ) : undefined
        }
      />
    </View>
  )
}

export function EmptyStateError() {
  const loaded = signal(false)
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
      <If when={!loaded()} else={<Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('客户资料已载入', 'Customer profile loaded', '顧客情報を読み込みました', '客戶資料已載入')}</Text>}>
        <EmptyState
          icon="warning"
          art="error"
          title={tx('加载失败', 'Failed to load', '読み込みに失敗しました', '載入失敗')}
          description={tx('网络异常，客户资料没有加载出来', 'Network error: the customer profile didn’t load', 'ネットワークエラーのため、顧客情報を読み込めませんでした', '網絡異常，客戶資料沒有載入出來')}
          action={
            <Button size="sm" variant="outline" icon="refresh" onPress={() => loaded.set(true)}>
              {tx('重试', 'Retry', '再試行', '重試')}
            </Button>
          }
        />
      </If>
    </View>
  )
}

export function RetryRowExample() {
  const status = signal<'failed' | 'loading' | 'ready'>('failed')
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const copied = signal(false)
  const retry = () => {
    status.set('loading')
    timer = setTimeout(() => status.set('ready'), 1000)
  }
  return (
    <View class="w-65 max-w-full">
      <If when={status() !== 'ready'} else={<Text class={TEXT_SIZE.small}>{tx('列表已更新', 'List updated', '一覧を更新しました', '清單已更新')}</Text>}>
        <RetryRow
          testID="demo-retry-row"
          busy={status() === 'loading'}
          onRetry={retry}
          actions={<IconButton testID="demo-retry-copy" size="xs" icon={copied() ? 'check' : 'copy'} label={tx('复制错误信息', 'Copy error details', 'エラー情報をコピー', '複製錯誤資訊')} onPress={() => copied.set(true)} />}
        />
      </If>
    </View>
  )
}

export function PanelLoadingExample() {
  const loading = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const reload = () => {
    loading.set(true)
    timer = setTimeout(() => loading.set(false), 1500)
  }
  return (
    <View class="w-65 max-w-full gap-2">
      <Button testID="demo-panel-reload" size="sm" onPress={reload}>{tx('重新加载', 'Reload', '再読み込み', '重新載入')}</Button>
      <View class="rounded-lg border border-border">
        <If when={loading()} else={<EmptyState size="sm" testID="demo-panel-loaded" title={tx('暂无提单', 'No tickets', 'チケットはありません', '暫無提單')} />}>
          <PanelLoading testID="demo-panel-loading" shape="list" />
        </If>
      </View>
    </View>
  )
}

export function PanelLoadingShapes() {
  return (
    <View class="w-full flex-row flex-wrap gap-3">
      <View class="w-56 rounded-lg border border-border">
        <PanelLoading testID="demo-panel-detail" />
      </View>
      <View class="w-56 rounded-lg border border-border">
        <PanelLoading testID="demo-panel-list" shape="list" />
      </View>
      <View class="w-56 rounded-lg border border-border">
        <PanelLoading testID="demo-panel-cards" shape="cards" count={2} />
      </View>
    </View>
  )
}

export function EmptyStateArt() {
  return (
    <View class="w-full flex-row flex-wrap gap-3">
      <View class="w-56 rounded-lg border border-border">
        <EmptyState testID="demo-art-no-data" size="sm" art="no-data" title={tx('暂无记录', 'No records', '記録はありません', '暫無記錄')} />
      </View>
      <View class="w-56 rounded-lg border border-border">
        <EmptyState testID="demo-art-no-results" size="sm" art="no-results" title={tx('找不到匹配的客户', 'No matching customers', '一致する顧客はいません', '找不到相符的客戶')} />
      </View>
      <View class="w-56 rounded-lg border border-border">
        <EmptyState testID="demo-art-error" size="sm" art="error" title={tx('加载失败', 'Failed to load', '読み込みに失敗しました', '載入失敗')} />
      </View>
      <View class="w-56 rounded-lg border border-border">
        <EmptyState testID="demo-art-no-access" size="sm" art="no-access" title={tx('没有查看权限', 'No access', '閲覧権限がありません', '沒有查看權限')} />
      </View>
      <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
        <EmptyState testID="demo-art-off" icon="chat" title={tx('暂无会话', 'No chats', 'チャットはありません', '暫無會話')} />
      </View>
    </View>
  )
}

export function LoadMoreExample() {
  const count = signal(3)
  const loading = signal(false)
  const failed = signal(false)
  // 第一次加载失败，重试后成功：演示三种状态
  let attempts = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const load = () => {
    loading.set(true)
    timer = setTimeout(() => {
      loading.set(false)
      attempts += 1
      if (attempts === 1) return failed.set(true)
      failed.set(false)
      count.set(count() + 3)
    }, 600)
  }
  return (
    <View class="w-65 max-w-full gap-2">
      <Each of={Array.from({ length: count() }, (_, i) => i)} key="index">
        {(i) => <Text class={TEXT_SIZE.small}>{`${tx('记录', 'Record', '記録', '記錄')} ${i() + 1}`}</Text>}
      </Each>
      <If when={count() < 9}>
        <LoadMore testID="demo-load-more" loading={loading()} failed={failed()} onLoad={load} />
      </If>
    </View>
  )
}

function Sketch() {
  return (
    <View class="flex-row items-end gap-2">
      <View class="gap-1.5 px-3 py-2 rounded-xl rounded-bl-sm bg-card border border-border">
        <View class="h-1.5 w-11.5 rounded-full bg-border" />
        <View class="h-1.5 w-7.5 rounded-full bg-border" />
      </View>
      <View class="flex-row items-center gap-1 px-3 py-3 rounded-xl rounded-br-sm bg-bubble-self">
        <View class="w-1.5 h-1.5 rounded-full bg-primary" />
        <View class="w-1.5 h-1.5 rounded-full bg-primary" />
        <View class="w-1.5 h-1.5 rounded-full bg-primary" />
      </View>
    </View>
  )
}

export function EmptyStateIllustration() {
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-55`}>
      <EmptyState
        testID="empty-illustration"
        illustration={<Sketch />}
        icon="chat"
        title={tx('选择一个会话开始', 'Pick a chat to start', 'チャットを選んで開始', '選擇一個會話開始')}
        description={tx('左侧有 3 个进行中的会话', '3 chats in progress on the left', '左側に進行中のチャットが 3 件あります', '左側有 3 個進行中的會話')}
      />
    </View>
  )
}
