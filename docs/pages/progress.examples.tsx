import { Text, View, signal } from 'nsh'
import { Button, Progress, RatioBar, SegmentBar, TEXT_SIZE } from 'nacre-ui'
import { tx } from '../i18n'

export function RatioReading() {
  const label = tx('剩余额度', 'Remaining credit', '残り利用枠', '剩餘額度')
  const validity = tx('有效期', 'Validity', '有効期間', '有效期')
  return (
    <View class="w-50 gap-3">
      <View class="gap-2">
        <Text class={`${TEXT_SIZE.small} text-foreground`}>{`${label} 25%`}</Text>
        <RatioBar testID="ratio-reading" label={label} size="sm" tone="warning" ratio={0.25} />
      </View>
      <View class="gap-2">
        <Text class={`${TEXT_SIZE.small} text-foreground`}>{`${validity} 80%`}</Text>
        <RatioBar testID="ratio-reading-success" label={validity} size="sm" tone="success" ratio={0.8} />
      </View>
    </View>
  )
}

export function ProgressUsage() {
  const done = signal(3)
  const total = 8
  return (
    <View class="w-70 max-w-full gap-2">
      <Text testID="progress-usage-text" class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>
        {tx('正在检测第 {n} / {total} 项', 'Checking item {n} of {total}', '{total} 項目中 {n} 項目を確認中', '正在檢測第 {n} / {total} 項')
          .replace('{n}', String(Math.min(done() + 1, total)))
          .replace('{total}', String(total))}
      </Text>
      <Progress testID="progress-usage" value={done()} max={total} label={tx('环境自检', 'Environment self-check', '環境セルフチェック', '環境自檢')} />
      <View class="flex-row gap-2">
        <Button testID="progress-usage-next" size="xs" onPress={() => done.update((n) => Math.min(n + 1, total))}>
          {tx('下一项', 'Next item', '次の項目', '下一項')}
        </Button>
        <Button size="xs" variant="ghost" onPress={() => done.set(0)}>
          {tx('重新开始', 'Restart', '最初から', '重新開始')}
        </Button>
      </View>
    </View>
  )
}

export function ProgressSizes() {
  return (
    <View class="w-70 max-w-full gap-4">
      <Progress value={40} label={tx('导入', 'Import', 'インポート', '匯入')} />
      <Progress testID="progress-md" size="md" value={72} label={tx('上传附件', 'Uploading attachment', '添付ファイルをアップロード中', '上傳附件')} />
    </View>
  )
}

export function ProgressIndeterminate() {
  return (
    <View class="w-70 max-w-full gap-2">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('正在排队，等待服务端处理…', 'Queued, waiting for the server…', 'キューで待機中、サーバーの処理を待っています…', '正在排隊，等待服務端處理…')}</Text>
      <Progress testID="progress-indeterminate" indeterminate value={0} label={tx('导出会话记录', 'Exporting chat records', 'チャット記録をエクスポート中', '匯出會話記錄')} />
    </View>
  )
}

/** 分段条：一个总量由哪几块组成（今日时长 = 在线 + 小休，挂起另计） */
export function SegmentComposition() {
  return (
    <View class="w-72">
      <SegmentBar
        label={tx('今日时长', 'Time today', '本日の時間', '今日時長')}
        segments={[
          { label: tx('在线', 'Online', 'オンライン', '在線'), tone: 'brand', value: 290, text: '4h 50m' },
          { label: tx('小休', 'Break', '休憩', '小休'), tone: 'brand-soft', value: 22, text: '22m' },
          { label: tx('挂起', 'Away', '保留', '掛起'), tone: 'muted', value: 15, text: '15m' },
        ]}
      />
    </View>
  )
}
