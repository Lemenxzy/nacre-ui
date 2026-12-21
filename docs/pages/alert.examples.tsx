import { Text, View, signal } from 'nsh'
import { Alert, Button, Card, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { tx } from '../i18n'

export function AlertUsage() {
  return (
    <View class="w-105 max-w-full">
      <Alert tone="warning" testID="alert-usage">
        {tx('未匹配到客户档案，可手动关联客户', 'No customer profile matched. You can link a customer manually.', '顧客プロフィールが見つかりません。手動で顧客を関連付けられます', '未匹配到客戶檔案，可手動關聯客戶')}
      </Alert>
    </View>
  )
}

export function AlertTones() {
  return (
    <View class="w-105 max-w-full gap-2">
      <Alert testID="alert-neutral">{tx('结束会话后客户会收到满意度邀请', 'The customer gets a satisfaction survey when the chat ends', 'チャット終了後、顧客に満足度調査が届きます', '結束會話後客戶會收到滿意度邀請')}</Alert>
      <Alert tone="info" testID="alert-info">{tx('未识别客户，小记不会进入客户服务记录', 'Customer not identified; notes won’t be added to their service history', '顧客が特定できないため、メモはサービス履歴に残りません', '未識別客戶，小記不會進入客戶服務記錄')}</Alert>
      <Alert tone="success" testID="alert-success">{tx('已邀请客户评价', 'Rating invitation sent', '評価の依頼を送信しました', '已邀請客戶評價')}</Alert>
      <Alert tone="warning" testID="alert-warning">{tx('结果过多，只显示前 50 条，请补充条件', 'Too many results; showing the first 50. Narrow your search.', '結果が多すぎるため、先頭 50 件のみ表示しています', '結果過多，只顯示前 50 條，請補充條件')}</Alert>
      <Alert tone="destructive" testID="alert-destructive">{tx('数据加载失败', 'Failed to load data', 'データの読み込みに失敗しました', '數據載入失敗')}</Alert>
    </View>
  )
}

export function AlertRetry() {
  const failed = signal(true)
  const attempts = signal(0)
  return (
    <View class="w-105 max-w-full gap-2">
      <If
        when={failed()}
        else={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('已重新加载', 'Reloaded', '再読み込みしました', '已重新載入')}</Text>}
      >
        <Alert
          tone="destructive"
          testID="alert-retry"
          actions={
            <Button
              size="sm"
              variant="outline"
              testID="alert-retry-button"
              onPress={() => {
                attempts.update((n) => n + 1)
                failed.set(false)
              }}
            >
              {tx('重新加载', 'Reload', '再読み込み', '重新載入')}
            </Button>
          }
        >
          {tx('看板数据加载失败，请稍后重试', 'Failed to load the dashboard. Try again later.', 'ダッシュボードの読み込みに失敗しました', '看板數據載入失敗，請稍後重試')}
        </Alert>
      </If>
      <Text testID="alert-retry-count" class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`${tx('重试次数：', 'Retries: ', '再試行回数：', '重試次數：')}${attempts()}`}</Text>
    </View>
  )
}

export function AlertTitled() {
  return (
    <View class={TOUCH ? 'w-full' : 'w-75 max-w-full'}>
      <Alert
        tone="destructive"
        testID="alert-titled"
        title={tx('智能回答失败', 'AI answer failed', 'AI 回答に失敗しました', '智能回答失敗')}
        actions={
          <Button size="sm" variant="outline">
            {tx('重试', 'Retry', '再試行', '重試')}
          </Button>
        }
      >
        {tx('模型服务超时，可以重试一次', 'The model service timed out. You can try again.', 'モデルサービスがタイムアウトしました。再試行できます', '模型服務逾時，可以重試一次')}
      </Alert>
    </View>
  )
}

export function AlertCompact() {
  const open = signal(true)
  return (
    <View class={TOUCH ? 'w-full gap-2' : 'w-75 max-w-full gap-2'}>
      <If
        when={open()}
        else={
          <Button size="xs" variant="outline" testID="alert-compact-reset" onPress={() => open.set(true)}>
            {tx('再显示', 'Show again', '再表示', '再顯示')}
          </Button>
        }
      >
        <Alert tone="warning" size="sm" testID="alert-compact" announce="off" dismissible onDismiss={() => open.set(false)}>
          {tx('陈智源也在处理这张工单', 'Chen Zhiyuan is also handling this ticket', 'Chen Zhiyuan もこのチケットを担当しています', '陳智源也在處理這張工單')}
        </Alert>
      </If>
      <Alert tone="info" size="sm" testID="alert-compact-info">
        {tx('AI 已根据会话内容生成草稿，请核对后提交', 'AI drafted this from the chat. Review before submitting.', 'AI がチャット内容から下書きを作成しました。確認してから提出してください', 'AI 已根據會話內容生成草稿，請核對後提交')}
      </Alert>
    </View>
  )
}

export function AlertInverse() {
  return (
    <Card size="xs" surface="inverse">
      <Alert testID="alert-inverse" size="xs" tone="warning" surface="inverse">
        {tx('暂时无法接听来电', 'Incoming calls are unavailable', '着信を受けられません', '暫時無法接聽來電')}
      </Alert>
    </Card>
  )
}

export function AlertInline() {
  return (
    <View class={TOUCH ? 'w-full' : 'w-[420px] max-w-full'}>
      <Alert
        testID="alert-inline"
        announce="off"
        variant="inline"
        actions={
          <Button size="sm" variant="outline" testID="alert-inline-button">
            {tx('上线', 'Go online', 'オンラインにする', '上線')}
          </Button>
        }
      >
        {tx('已挂起，不会分配新会话', 'Suspended — no new chats', '一時停止中。新しい会話は割り当てられません', '已掛起，不會分配新會話')}
      </Alert>
    </View>
  )
}
