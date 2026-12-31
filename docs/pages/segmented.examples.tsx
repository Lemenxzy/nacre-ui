import { Text, View, computed, signal } from 'nsh'
import { Button, Card, ColumnChart, Field, SectionHeader, Segmented, SelectMenu, SelectTrigger, TEXT_SIZE, SeparatedText, TextField, joinText } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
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

/** 三个长名字放在 200 宽的栏里：排不下，换成下拉 */
export function SegmentedCrowded() {
  const tab = signal<'current' | 'pending' | 'closed'>('pending')
  return (
    <View class="w-50 max-w-full">
      <Segmented
        fill
        testID="seg-crowded"
        accessibilityLabel={tx('留言', 'Messages', 'メッセージ', '留言')}
        value={tab()}
        onChange={tab.set}
        options={[
          { value: 'current', label: tx('我正在跟进的', 'Following up by me', '自分が対応中', '我正在跟進的') },
          { value: 'pending', label: tx('等待分配的', 'Waiting for assignment', '割り当て待ち', '等待分配的'), count: '3' },
          { value: 'closed', label: tx('已经结束的', 'Already closed', '終了したもの', '已經結束的') },
        ]}
      />
    </View>
  )
}

export function SegmentedTable() {
  const range = () => [
    { value: 'today', label: tx('今日', 'Today', '今日', '今日') },
    { value: 'week', label: tx('本周', 'Week', '今週', '本週') },
  ]
  const counted = () => range().map((option, i) => ({ ...option, count: i ? '12' : '3' }))
  const long = () => [
    { value: 'today', label: tx('今天收到的会话', 'Chats received today', '今日受けた会話', '今天收到的會話') },
    { value: 'week', label: tx('本周收到的会话', 'Chats received this week', '今週受けた会話', '本週收到的會話') },
  ]
  const name = () => tx('时间段', 'Time range', '期間', '時間段')
  return (
    <StateGrid
      cellWidth={170}
      columns={[tx('平常', 'Default', '通常', '平常'), tx('带计数', 'With counts', '件数付き', '帶計數'), tx('铺满', 'Filled', '全幅', '鋪滿'), tx('放不下', 'Too narrow', '幅不足', '放不下'), tx('禁用', 'Disabled', '無効', '停用')]}
      rows={(['xs', 'sm', 'md'] as const).map((size) => ({
        label: size,
        cells: [
          () => <Segmented size={size} accessibilityLabel={name()} options={range()} value="today" onChange={() => {}} />,
          () => <Segmented size={size} accessibilityLabel={name()} options={counted()} value="today" onChange={() => {}} />,
          () => <View class="w-40"><Segmented size={size} fill accessibilityLabel={name()} options={range()} value="today" onChange={() => {}} /></View>,
          () => <View class="w-40"><Segmented size={size} fill accessibilityLabel={name()} options={long()} value="today" onChange={() => {}} /></View>,
          () => <Segmented size={size} disabled accessibilityLabel={name()} options={range()} value="today" onChange={() => {}} />,
        ],
      }))}
    />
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

/** 只有英文不能选：悬停看到原因 */
export function SegmentedOptionDisabled() {
  const lang = signal('zh')
  return (
    <Segmented
      testID="seg-option-disabled"
      accessibilityLabel={tx('文章语言', 'Article language', '記事の言語', '文章語言')}
      value={lang()}
      onChange={(value) => lang.set(value)}
      options={[
        { value: 'zh', label: tx('中文', 'Chinese', '中国語', '中文') },
        { value: 'en', label: tx('英文', 'English', '英語', '英文'), disabled: true, disabledReason: tx('这篇文章没有英文版', 'This article has no English version', 'この記事に英語版はありません', '這篇文章沒有英文版') },
        { value: 'ja', label: tx('日文', 'Japanese', '日本語', '日文') },
      ]}
    />
  )
}

/** 分语言填的表单：没填标题的语言标出来，切走也看得到，填上就没有了 */
export function SegmentedErrors() {
  const lang = signal<'zh' | 'en'>('zh')
  const titles = { zh: signal(tx('开户需要哪些材料', 'Documents for opening an account', '口座開設に必要な書類', '開戶需要哪些文件')), en: signal('') }
  const missing = (value: 'zh' | 'en') => titles[value]().trim() === ''
  return (
    <View class="w-72 max-w-full gap-3">
      <Segmented
        tabs
        testID="seg-errors"
        accessibilityLabel={tx('填写语言', 'Editing language', '入力する言語', '填寫語言')}
        value={lang()}
        onChange={(value) => lang.set(value)}
        options={[
          { value: 'zh', label: tx('中文', 'Chinese', '中国語', '中文'), error: missing('zh') },
          { value: 'en', label: tx('英文', 'English', '英語', '英文'), error: missing('en') },
        ]}
      />
      <Field label={tx('标题', 'Title', 'タイトル', '標題')} error={missing(lang()) ? tx('请填写标题', 'Enter a title', 'タイトルを入力してください', '請填寫標題') : undefined}>
        <TextField testID="seg-errors-title" value={titles[lang()]()} invalid={missing(lang())} onChange={(value) => titles[lang()].set(value)} />
      </Field>
    </View>
  )
}

/** 别的段里来了新内容：圆点留到切过去看；东西刚归到某一段，那一段亮一下 */
export function SegmentedSignals() {
  const tab = signal<'open' | 'waiting' | 'closed'>('waiting')
  const unseen = signal(false)
  const closed = signal(0)
  const pick = (value: 'open' | 'waiting' | 'closed') => {
    tab.set(value)
    if (value === 'open') unseen.set(false)
  }
  return (
    <View class="w-72 max-w-full gap-3">
      <Segmented
        fill
        testID="seg-signals"
        accessibilityLabel={tx('会话筛选', 'Conversation filter', '会話の絞り込み', '會話篩選')}
        value={tab()}
        onChange={pick}
        options={[
          { value: 'open', label: tx('处理中', 'Open', '対応中', '處理中'), dot: unseen() },
          { value: 'waiting', label: tx('待办', 'To do', 'ToDo', '待辦') },
          { value: 'closed', label: tx('已关闭', 'Closed', '終了', '已關閉'), flash: closed() },
        ]}
      />
      <View class="flex-row gap-2">
        <Button size="sm" variant="outline" testID="seg-signals-arrive" onPress={() => unseen.set(tab() !== 'open')}>{tx('来一条', 'New one', '新着', '來一條')}</Button>
        <Button size="sm" variant="outline" testID="seg-signals-close" onPress={() => closed.update((n) => n + 1)}>{tx('关一条', 'Close one', '終了する', '關一條')}</Button>
      </View>
    </View>
  )
}

/** 同一组筛选放在宽、窄两栏：窄的那栏先去掉计数，名称还是完整的 */
export function SegmentedDropCounts() {
  const status = signal('open')
  const options = [
    { value: 'open', label: tx('处理中', 'Open', '対応中', '處理中'), count: '12' },
    { value: 'waiting', label: tx('待回复', 'Waiting', '返信待ち', '待回覆'), count: '5' },
    { value: 'closed', label: tx('已关闭', 'Closed', '終了', '已關閉'), count: '128' },
  ]
  return (
    <View class="max-w-full gap-3">
      {['w-80', 'w-52'].map((width) => (
        <View class={`${width} max-w-full flex-row`}>
          <Segmented dropCounts testID={`seg-drop-${width}`} accessibilityLabel={tx('会话状态', 'Chat status', '会話の状態', '會話狀態')} value={status()} onChange={(value) => status.set(value)} options={options} />
        </View>
      ))}
    </View>
  )
}

export function SegmentedIcons() {
  const channel = signal('chat')
  return (
    <Segmented
      accessibilityLabel={tx('渠道', 'Channel', 'チャネル', '渠道')}
      value={channel()}
      onChange={(value) => channel.set(value)}
      options={[
        { value: 'chat', icon: 'chat', label: tx('聊天', 'Chat', 'チャット', '聊天') },
        { value: 'email', icon: 'mail', label: tx('邮件', 'Email', 'メール', '電郵') },
        { value: 'phone', icon: 'phone', label: tx('电话', 'Phone', '電話', '電話') },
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
      <View class="flex-row items-baseline justify-between">
        <Text class={`${TEXT_SIZE.heading} font-semibold text-foreground tabular-nums`}>{total()}</Text>
        <SeparatedText class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={[`${active() === null ? tx('峰值 ', 'Peak ', 'ピーク ', '峰值 ') : ''}${point().label}`, point().value]} />
      </View>
      <ColumnChart testID="report-chart" class="h-40" data={data()} onActiveChange={active.set}
        describe={d => joinText([d.label, d.value])}
        accessibilityLabel={tx('会话趋势', 'Chat trend', '会話の推移', '對話趨勢')} />
    </Card>
  )
}
