import { Text, View, cleanup, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, EmptyState, IconButton, LoadMore, PanelLoading, RetryRow, TEXT_SIZE, TOUCH } from 'nacre-ui'
import type { EmptyArt } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

export function EmptyStateUsage() {
  const refreshed = signal(false)
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
      <EmptyState
        icon="chat"
        art="no-data"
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
  const conditions = [tx('渠道：网页', 'Channel: Web', 'チャネル：Web', '渠道：網頁'), tx('状态：未解决', 'Status: Unresolved', 'ステータス：未解決', '狀態：未解決')]
  const filters = signal(conditions)
  let filter: ViewRef | undefined
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
      <View class="flex-row px-3 pt-3">
        <Button size="xs" variant="outline" icon="filter" testID="empty-filter" viewRef={(node) => (filter = node)} onPress={() => filters.set(conditions)}>
          {tx('筛选', 'Filter', '絞り込み', '篩選')}
        </Button>
      </View>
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
            <Button size="sm" variant="outline" testID="empty-filter-clear" onPress={() => filters.set([])}>
              {tx('清空筛选', 'Clear filters', '絞り込みをクリア', '清空篩選')}
            </Button>
          ) : undefined
        }
        returnFocus={() => filter}
      />
    </View>
  )
}

export function EmptyStateError() {
  const loaded = signal(false)
  let again: ViewRef | undefined
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
      <If when={!loaded()} else={
        <View class="p-3 flex-row items-center gap-2">
          <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('客户资料已载入', 'Customer profile loaded', '顧客情報を読み込みました', '客戶資料已載入')}</Text>
          <Button size="xs" variant="outline" testID="empty-error-reset" viewRef={(node) => (again = node)} onPress={() => loaded.set(false)}>
            {tx('再显示', 'Show again', '再表示', '再顯示')}
          </Button>
        </View>
      }>
        <EmptyState
          icon="warning"
          art="error"
          title={tx('加载失败', 'Failed to load', '読み込みに失敗しました', '載入失敗')}
          description={tx('网络异常，客户资料没有加载出来', 'Network error: the customer profile didn’t load', 'ネットワークエラーのため、顧客情報を読み込めませんでした', '網絡異常，客戶資料沒有載入出來')}
          action={
            <Button size="sm" variant="outline" icon="refresh" testID="empty-error-retry" onPress={() => loaded.set(true)}>
              {tx('重试', 'Retry', '再試行', '重試')}
            </Button>
          }
          returnFocus={() => again}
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
      <If when={status() !== 'ready'} else={<Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('列表已更新', 'List updated', '一覧を更新しました', '清單已更新')}</Text>}>
        <RetryRow
          testID="demo-retry-row"
          loading={status() === 'loading'}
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
  const load = () => {
    loading.set(true)
    timer = setTimeout(() => loading.set(false), 1500)
  }
  const tickets = [
    { title: tx('出金三天还没到账', 'Withdrawal not received', '出金が届いていません', '出金三天還沒到賬'), note: tx('T1224，处理中', 'T1224, in progress', 'T1224、対応中', 'T1224，處理中') },
    { title: tx('修改绑定手机号', 'Change phone number', '電話番号の変更', '修改綁定手機號'), note: tx('T1219，已完结', 'T1219, closed', 'T1219、完了', 'T1219，已完結') },
    { title: tx('开通美股期权', 'Enable US options', '米国株オプションの開設', '開通美股期權'), note: tx('T1207，已完结', 'T1207, closed', 'T1207、完了', 'T1207，已完結') },
  ]
  return (
    <View class="w-65 max-w-full gap-2">
      <Button testID="demo-panel-reload" size="sm" class="self-start" onPress={load}>{tx('首次加载', 'First load', '初回の読み込み', '首次載入')}</Button>
      <View class="rounded-lg border border-border">
        <If
          when={loading()}
          else={
            <View testID="demo-panel-loaded" class="p-4 gap-2">
              <Each of={tickets} key={(ticket) => ticket.note}>
                {(ticket) => (
                  <View>
                    <Text class={`${TEXT_SIZE.body} text-foreground`}>{ticket().title}</Text>
                    <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{ticket().note}</Text>
                  </View>
                )}
              </Each>
            </View>
          }
        >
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
  const page = (art: EmptyArt, title: string) => (
    <View class={`${TOUCH ? 'w-full' : 'w-72 max-w-full rounded-lg border border-border'} min-h-50`}>
      <EmptyState testID={`demo-art-${art}`} art={art} title={title} />
    </View>
  )
  return (
    <View class="w-full flex-row flex-wrap gap-3">
      {page('pick-chat', tx('选一个会话开始', 'Pick a chat to start', 'チャットを選んでください', '選擇一個會話開始'))}
      {page('no-chats', tx('暂无会话', 'No chats', 'チャットはありません', '暫無會話'))}
      {page('no-data', tx('暂无记录', 'No records', '記録はありません', '暫無記錄'))}
      {page('no-results', tx('找不到匹配的客户', 'No matching customers', '一致する顧客はいません', '找不到相符的客戶'))}
      {page('error', tx('加载失败', 'Failed to load', '読み込みに失敗しました', '載入失敗'))}
      {page('no-access', tx('没有查看权限', 'No access', '閲覧権限がありません', '沒有查看權限'))}
      {page('not-found', tx('页面不存在', 'This page doesn’t exist', 'ページがありません', '頁面不存在'))}
      <View class={TOUCH ? 'w-full' : 'w-72 max-w-full rounded-lg border border-border self-start'}>
        <EmptyState testID="demo-art-off" size="sm" icon="chat" title={tx('暂无会话', 'No chats', 'チャットはありません', '暫無會話')} />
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
        {(i) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{`${tx('记录', 'Record', '記録', '記錄')} ${i() + 1}`}</Text>}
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
        <View class="h-1.5 w-11.5 rounded-full bg-muted-foreground/30" />
        <View class="h-1.5 w-7.5 rounded-full bg-muted-foreground/30" />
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

/** 状态总表：空态的两种大小和一行字，列表末尾的重试、加载更多 */
export function EmptyStateTable() {
  const noop = () => {}
  const title = () => tx('暂无会话', 'No chats', 'チャットはありません', '暫無會話')
  const longTitle = () => tx('没有符合当前渠道、状态和时间条件的会话记录', 'No chat records match the current channel, status and time filters', '現在のチャネル、ステータス、期間に一致するチャット記録はありません', '沒有符合目前渠道、狀態和時間條件的會話記錄')
  const note = () => tx('新的会话接入后会出现在这里', 'New chats will appear here', '新しいチャットはここに表示されます', '新的會話接入後會出現在這裡')
  const longNote = () => tx('换一个时间范围，或者把渠道改成全部，再看看有没有要找的会话', 'Try another time range, or set the channel to All, and look again', '期間を変えるか、チャネルを「すべて」にして、もう一度確認してください', '換一個時間範圍，或者把渠道改成全部，再看看有沒有要找的會話')
  const clear = () => <Button size="sm" variant="outline" onPress={noop}>{tx('清空筛选', 'Clear filters', '絞り込みをクリア', '清空篩選')}</Button>
  const box = (content: JSX.Element, height = 200) => <View class="w-full rounded-lg border border-border" style={{ minHeight: height }}>{content}</View>
  const reason = () => tx('网络断开，已经重试 3 次，下一次在 30 秒后', 'Offline. Retried 3 times, next try in 30 seconds', '接続が切れました。3 回再試行し、次は 30 秒後です', '網絡斷開，已經重試 3 次，下一次在 30 秒後')
  const more = () => tx('加载更多（还有 1,234 条）', 'Load more (1,234 left)', 'さらに読み込む（残り 1,234 件）', '載入更多（還有 1,234 條）')
  const wide = (content: JSX.Element) => <View class="w-full">{content}</View>
  return (
    <View class="gap-6">
      <StateGrid
        testID="empty-state-table"
        labelWidth={72}
        cellWidth={260}
        columns={[tx('只有标题', 'Title only', 'タイトルのみ', '只有標題'), tx('平常', 'Default', '通常', '平常'), tx('很长', 'Long', '長い', '很長')]}
        rows={[
          { label: 'md', cells: [() => box(<EmptyState art="no-data" title={title()} />, 352), () => box(<EmptyState art="no-data" title={title()} description={note()} />, 352), () => box(<EmptyState art="no-results" title={longTitle()} description={longNote()} action={clear()} />, 352)] },
          { label: 'sm', cells: [() => box(<EmptyState size="sm" icon="chat" title={title()} />), () => box(<EmptyState size="sm" icon="chat" title={title()} description={note()} />), () => box(<EmptyState size="sm" icon="filter" title={longTitle()} description={longNote()} action={clear()} />)] },
          { label: 'inline', cells: [() => <EmptyState variant="inline" title={title()} />, () => <View />, () => <EmptyState variant="inline" title={longTitle()} />] },
        ]}
      />
      <StateGrid
        testID="load-more-table"
        labelWidth={72}
        cellWidth={260}
        columns={[tx('平常', 'Default', '通常', '平常'), tx('进行中', 'Loading', '処理中', '進行中'), tx('很长', 'Long', '長い', '很長')]}
        rows={[
          { label: 'RetryRow', cells: [() => wide(<RetryRow onRetry={noop} />), () => wide(<RetryRow loading onRetry={noop} />), () => wide(<RetryRow message={reason()} onRetry={noop} />)] },
          { label: 'LoadMore', cells: [() => wide(<LoadMore onLoad={noop} />), () => wide(<LoadMore loading onLoad={noop} />), () => wide(<LoadMore label={more()} onLoad={noop} />)] },
          { label: 'failed', cells: [() => wide(<LoadMore failed onLoad={noop} />), () => wide(<LoadMore failed loading onLoad={noop} />), () => wide(<LoadMore failed message={reason()} onLoad={noop} />)] },
        ]}
      />
    </View>
  )
}
