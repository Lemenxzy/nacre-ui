import { Text, View, computed, signal } from 'nsh'
import { Card, ColumnChart, SectionHeader, Segmented, SelectMenu, SelectTrigger, TEXT_SIZE, SeparatedText, joinText } from 'nacre-ui'
import { tx } from '../i18n'

export function SegmentedUsage() {
  const range = signal<'today' | 'week' | 'month'>('today')
  return (
    <Segmented
      accessibilityLabel={tx('时间段', 'Time range', '期間', '時間段')}
      value={range()}
      onChange={(value) => range.set(value)}
      options={[
        { value: 'today', label: tx('今日', 'Today', '今日', '今日') },
        { value: 'week', label: tx('本周', 'This week', '今週', '本週') },
        { value: 'month', label: tx('本月', 'This month', '今月', '本月') },
      ]}
    />
  )
}

const sessionTabs = () => [
  { value: 'current' as const, label: tx('当前会话', 'Current chats', '対応中の会話', '當前會話') },
  { value: 'pending' as const, label: tx('待处理', 'Pending', '未処理', '待處理'), count: '3' },
  { value: 'closed' as const, label: tx('已关闭', 'Closed', '終了済み', '已關閉') },
]

export function SegmentedCounts() {
  const tab = signal<'current' | 'pending' | 'closed'>('current')
  return <Segmented accessibilityLabel={tx('会话', 'Chats', '会話', '會話')} value={tab()} onChange={(value) => tab.set(value)} options={sessionTabs()} />
}

export function SegmentedSizes() {
  const tab = signal<'current' | 'pending' | 'closed'>('pending')
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md'] as const).map((size) => (
        <Segmented size={size} accessibilityLabel={`${tx('会话', 'Chats', '会話', '會話')} ${size}`} value={tab()} onChange={(value) => tab.set(value)} options={sessionTabs()} />
      ))}
    </View>
  )
}

export function SegmentedDisabled() {
  return (
    <Segmented
      disabled
      accessibilityLabel={tx('时间段（无权限）', 'Time range (no permission)', '期間（権限なし）', '時間段（無權限）')}
      value="today"
      onChange={() => {}}
      options={[
        { value: 'today', label: tx('今日', 'Today', '今日', '今日') },
        { value: 'week', label: tx('本周', 'This week', '今週', '本週') },
      ]}
    />
  )
}

/** 铺满所在宽：列表栏顶的筛选，和上面的搜索框同宽；230 宽的栏里四段也不截断 */
export function SegmentedFill() {
  const filter = signal('all')
  return (
    <View class="w-57.5 max-w-full">
      <Segmented
        fill
        testID="seg-fill"
        accessibilityLabel={tx('会话筛选', 'Filter chats', '会話の絞り込み', '會話篩選')}
        value={filter()}
        onChange={(v) => filter.set(v)}
        options={[
          { value: 'all', label: tx('全部', 'All', 'すべて', '全部') },
          { value: 'on', label: tx('在线', 'Active', '対応中', '在線') },
          { value: 'todo', label: tx('待办', 'To-do', 'やること', '待辦') },
          { value: 'closed', label: tx('已关闭', 'Closed', '終了', '已關閉') },
        ]}
      />
    </View>
  )
}

const volume = {
  today: {
    labels: ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
    chat: [7, 5, 2, 4, 17, 31, 12, 20, 42, 32, 23, 13],
    email: [3, 1, 1, 1, 5, 7, 8, 10, 6, 5, 4, 2],
  },
  week: {
    labels: ['22', '23', '24', '25', '26', '27', '28'],
    chat: [265, 192, 310, 246, 328, 153, 208], email: [42, 86, 68, 55, 91, 30, 53],
  },
  month: {
    labels: ['1–7', '8–14', '15–21', '22–28'],
    chat: [1284, 1830, 1406, 1702], email: [380, 215, 493, 425],
  },
}

const reportChannels = () => [
  { value: 'all', label: tx('全部渠道', 'All channels', '全チャネル', '所有渠道') },
  { value: 'chat', label: tx('在线聊天', 'Chat', 'チャット', '即時聊天') },
  { value: 'email', label: tx('邮件', 'Email', 'メール', '電郵') },
]

export function TrafficReport() {
  const range = signal<keyof typeof volume>('today')
  const compact = signal(false)
  const channel = signal('all')
  const active = signal<number | null>(null)
  const channels = reportChannels()
  const filter = tx('渠道', 'Channel', 'チャネル', '渠道')
  const unit = () => range() === 'today' ? '' : tx('日', '', '日', '日')
  const data = computed(() => {
    const series = volume[range()]
    return series.labels.map((label, i) => ({
      key: range() + label, label: label + unit(),
      value: (channel() === 'email' ? 0 : series.chat[i]) + (channel() === 'chat' ? 0 : series.email[i]),
    }))
  })
  const total = () => data().reduce((sum, point) => sum + point.value, 0)
  const peak = () => data().reduce((a, b) => a.value > b.value ? a : b)
  const point = () => data()[active() ?? -1] ?? peak()
  return (
    <Card variant="tile" class="w-96 max-w-full" onLayout={e => compact.set(e.bounds.size.width < 320)}>
      <SectionHeader title={tx('会话量', 'Chats', '会話数', '對話量')}
        action={<SelectMenu testID="report-channel" accessibilityLabel={filter}
          options={channels} value={channel()} onChange={channel.set} searchable={false}
          trigger={<SelectTrigger accessibilityLabel={filter}
            value={channels.find(o => o.value === channel())?.label} />} />} />
      <Segmented fill value={range()} onChange={value => { active.set(null); range.set(value) }}
        accessibilityLabel={tx('时间段', 'Time range', '期間', '時間段')}
        options={[
          { value: 'today', label: compact() ? tx('日', 'Day', '日', '日') : tx('今日', 'Today', '今日', '今日') },
          { value: 'week', label: compact() ? tx('周', 'Week', '週', '週') : tx('本周', 'This week', '今週', '本週') },
          { value: 'month', label: compact() ? tx('月', 'Month', '月', '月') : tx('本月', 'This month', '今月', '本月') },
        ]} />
      <View class="flex-row items-center justify-between">
        <Text class={`${TEXT_SIZE.heading} font-semibold text-foreground tabular-nums`}>{total()}</Text>
        <SeparatedText class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={[`${active() === null ? tx('峰值 ', 'Peak ', 'ピーク ', '峰值 ') : ''}${point().label}`, point().value]} />
      </View>
      <ColumnChart testID="report-chart" class="h-40" data={data()} onActiveChange={active.set}
        describe={d => joinText([d.label, d.value])}
        accessibilityLabel={tx('会话趋势', 'Chat trend', '会話の推移', '對話趨勢')} />
    </Card>
  )
}
