import { Text, View, signal } from 'nsh'
import { Button, Progress, RatioBar, SegmentBar, TEXT_SIZE } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

export function RatioReading() {
  const label = tx('剩余额度', 'Remaining credit', '残り利用枠', '剩餘額度')
  const validity = tx('有效期', 'Validity', '有効期間', '有效期')
  return (
    <View class="w-50 gap-3">
      <View class="gap-2">
        <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>{`${label} 25%`}</Text>
        <RatioBar testID="ratio-reading" accessibilityLabel={label} size="sm" tone="warning" ratio={0.25} />
      </View>
      <View class="gap-2">
        <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>{`${validity} 80%`}</Text>
        <RatioBar testID="ratio-reading-success" accessibilityLabel={validity} size="sm" tone="success" ratio={0.8} />
      </View>
    </View>
  )
}

/** 每种颜色、两档粗细、空和满。名称和数值写在行头、列头上 */
export function RatioTable() {
  const rows = [
    { label: 'neutral', tone: 'neutral' as const },
    { label: 'neutral + soft', tone: 'neutral' as const, soft: true },
    { label: 'brand', tone: 'brand' as const },
    { label: 'brand + soft', tone: 'brand' as const, soft: true },
    { label: 'success', tone: 'success' as const },
    { label: 'warning', tone: 'warning' as const },
    { label: 'destructive', tone: 'destructive' as const },
    { label: 'series 1', series: 1 as const },
    { label: 'series 2', series: 2 as const },
  ]
  const cell = (row: (typeof rows)[number], size: 'sm' | 'md', ratio: number) => () => (
    <RatioBar class="w-full" accessibilityLabel={row.label} size={size} ratio={ratio} tone={row.tone} soft={row.soft} series={row.series} />
  )
  return (
    <StateGrid
      testID="ratio-table"
      columns={['sm 0%', 'sm 2%', 'sm 60%', 'md 60%', 'md 100%']}
      rows={rows.map((row) => ({ label: row.label, cells: [cell(row, 'sm', 0), cell(row, 'sm', 0.02), cell(row, 'sm', 0.6), cell(row, 'md', 0.6), cell(row, 'md', 1)] }))}
    />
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
      <Progress testID="progress-usage" value={done()} max={total} accessibilityLabel={tx('环境自检', 'Environment self-check', '環境セルフチェック', '環境自檢')} />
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
  const importing = tx('导入', 'Import', 'インポート', '匯入')
  const uploading = tx('上传附件', 'Uploading attachment', '添付ファイルをアップロード中', '上傳附件')
  return (
    <View class="w-70 max-w-full gap-4">
      <View class="gap-2">
        <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>{`${importing} 40%`}</Text>
        <Progress value={40} accessibilityLabel={importing} />
      </View>
      <View class="gap-2">
        <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>{`${uploading} 72%`}</Text>
        <Progress testID="progress-md" size="md" value={72} accessibilityLabel={uploading} />
      </View>
    </View>
  )
}

export function ProgressIndeterminate() {
  return (
    <View class="w-70 max-w-full gap-2">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('正在排队，等待服务端处理…', 'Queued, waiting for the server…', 'キューで待機中、サーバーの処理を待っています…', '正在排隊，等待服務端處理…')}</Text>
      <Progress testID="progress-indeterminate" indeterminate value={0} accessibilityLabel={tx('导出会话记录', 'Exporting chat records', 'チャット記録をエクスポート中', '匯出會話記錄')} />
    </View>
  )
}

/** 分段条：一个总量由哪几块组成（今日时长 = 在线 + 小休，挂起另计） */
export function SegmentComposition() {
  return (
    <View class="w-72">
      <SegmentBar
        testID="segment-usage"
        accessibilityLabel={tx('今日时长', 'Time today', '本日の時間', '今日時長')}
        segments={[
          { testID: 'segment-online', label: tx('在线', 'Online', 'オンライン', '在線'), tone: 'brand', value: 290, text: '4h 50m' },
          { testID: 'segment-break', label: tx('小休', 'Break', '休憩', '小休'), tone: 'brand', soft: true, value: 22, text: '22m' },
          { testID: 'segment-away', label: tx('挂起', 'Away', '保留', '掛起'), tone: 'neutral', value: 15, text: '15m' },
        ]}
      />
    </View>
  )
}

/** 合计为 0、只有一段、七段（图例换行），粗细两档 */
export function SegmentStates() {
  const topics = [
    tx('入金出金', 'Deposits and withdrawals', '入出金', '入金出金'),
    tx('开户', 'Account opening', '口座開設', '開戶'),
    tx('交易', 'Trading', '取引', '交易'),
    tx('行情', 'Quotes', '相場', '行情'),
    tx('认证', 'Verification', '本人確認', '認證'),
    tx('活动', 'Promotions', 'キャンペーン', '活動'),
    tx('其他', 'Other', 'その他', '其他'),
  ]
  const counts = [420, 260, 180, 90, 40, 12, 4]
  const groups = [
    { key: 'empty', title: tx('合计为 0', 'Nothing yet', '合計 0', '合計為 0'), values: [0, 0, 0], size: 'md' as const },
    { key: 'one', title: tx('只有一段', 'Just one', '1 つだけ', '只有一段'), values: [420], size: 'md' as const },
    { key: 'many', title: tx('七段', 'Seven segments', '7 つ', '七段'), values: counts, size: 'md' as const },
    { key: 'small', title: tx('小号', 'Small', '小さめ', '小號'), values: counts.slice(0, 3), size: 'sm' as const },
  ]
  return (
    <View class="w-72 max-w-full gap-6">
      <Each of={groups} key={(g) => g.key}>
        {(group) => (
          <View class="gap-2">
            <Text class={`${TEXT_SIZE.small} text-foreground`}>{group().title}</Text>
            <SegmentBar
              testID={`segment-${group().key}`}
              accessibilityLabel={tx('问题分类', 'By topic', '問い合わせ分類', '問題分類')}
              size={group().size}
              segments={group().values.map((value, i) => ({ testID: `segment-${group().key}-${i}`, label: topics[i], value, text: String(value), ...(i < 5 ? { series: ([1, 2, 3, 4, 5] as const)[i] } : i === 5 ? { series: 1 as const, soft: true } : { tone: 'neutral' as const }) }))}
            />
          </View>
        )}
      </Each>
    </View>
  )
}
