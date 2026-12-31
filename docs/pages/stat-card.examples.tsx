import { Text, View, signal } from 'nsh'
import { Button, EMPTY_VALUE, Sparkline, StatCard, StatCardGroup, StatStrip, TEXT_SIZE, TOUCH } from 'nacre-ui'
import type { StatCardProps, StatDelta, StatFigure, StatStripProps } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

export function StatCardUsage() {
  return (
    <View testID="stat-card-usage" class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <StatCard title={tx('接待量', 'Chats handled', '対応件数', '接待量')} value="1,284" delta={{ label: tx('较昨日 +5.0%', '+5.0% vs. yesterday', '前日比 +5.0%', '較昨日 +5.0%'), trend: 'up', tone: 'success' }} />
      <StatCard title={tx('平均响应时长', 'Avg. response time', '平均応答時間', '平均響應時長')} value="38s" delta={{ label: tx('较昨日 +12.0%', '+12.0% vs. yesterday', '前日比 +12.0%', '較昨日 +12.0%'), trend: 'up', tone: 'destructive' }} />
    </View>
  )
}

export function StatCardDetail() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <StatCard
        title={tx('接待量', 'Chats handled', '対応件数', '接待量')}
        help={tx('今日已接入的会话数', 'Chats accepted today', '本日受け付けたチャット数', '今日已接入的會話數')}
        value="1,284"
        delta={{ label: tx('较昨日 +5.0%', '+5.0% vs. yesterday', '前日比 +5.0%', '較昨日 +5.0%'), trend: 'up', tone: 'success' }}
        extra={[
          { label: tx('人工接待', 'Handled by agents', 'エージェント対応', '人工接待'), value: '932', help: tx('转人工后由坐席接待', 'Handled by an agent after transfer to a human', '有人対応に切り替えた後、エージェントが対応', '轉人工後由坐席接待') },
          { label: tx('机器人接待', 'Handled by bot', 'ボット対応', '機器人接待'), value: '352' },
        ]}
      />
      <StatCard
        title={tx('平均排队时长', 'Avg. queue time', '平均待ち時間', '平均排隊時長')}
        value="1m 12s"
        delta={{ label: tx('较昨日 -8.0%', '-8.0% vs. yesterday', '前日比 -8.0%', '較昨日 -8.0%'), trend: 'down', tone: 'success' }}
        extra={[
          { label: tx('最长排队', 'Longest wait', '最長待ち時間', '最長排隊'), value: '6m 40s' },
          { label: tx('放弃排队', 'Abandoned', '待ち放棄', '放棄排隊'), value: '17' },
        ]}
      />
    </View>
  )
}

export function StatCardSelectable() {
  const metric = signal('sessions')
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <StatCard title={tx('接待量', 'Chats handled', '対応件数', '接待量')} value="1,284" selected={metric() === 'sessions'} onPress={() => metric.set('sessions')} />
      <StatCard title={tx('平均响应时长', 'Avg. response time', '平均応答時間', '平均響應時長')} value="38s" selected={metric() === 'response'} onPress={() => metric.set('response')} />
      <StatCard title={tx('满意度', 'Satisfaction', '満足度', '滿意度')} value="96.2%" selected={metric() === 'csat'} onPress={() => metric.set('csat')} />
    </View>
  )
}

/** 状态总表：一列一种卡，一行一种状态。只能看的两种没有选中和禁用 */
export function StatCardTable() {
  const title = tx('接待量', 'Chats handled', '対応件数', '接待量')
  const delta: StatDelta = { label: tx('较昨日 +5.0%', '+5.0% vs. yesterday', '前日比 +5.0%', '較昨日 +5.0%'), change: '+5.0%', caption: tx('较昨日', 'vs. yesterday', '前日比', '較昨日'), trend: 'up', tone: 'success' }
  const extra = [
    { label: tx('人工接待', 'By agents', 'エージェント', '人工接待'), value: '932' },
    { label: tx('机器人接待', 'By bot', 'ボット', '機器人接待'), value: '352' },
  ]
  const states: { label: string; press?: boolean; props: Partial<StatCardProps> }[] = [
    { label: tx('平常', 'Default', '通常', '平常'), props: { value: '1,284', delta, extra } },
    { label: tx('要注意', 'Needs attention', '要注意', '要注意'), props: { value: '1,284', delta, extra, attention: tx('超过上限 1,000', 'Over the limit of 1,000', '上限の 1,000 を超過', '超過上限 1,000') } },
    { label: tx('没有可比', 'No baseline', '比較なし', '沒有可比'), props: { value: '1,284', delta: { label: `${delta.caption} ${EMPTY_VALUE}`, change: EMPTY_VALUE, caption: delta.caption }, extra } },
    { label: tx('选中', 'Selected', '選択中', '選中'), press: true, props: { value: '1,284', delta, extra, selected: true } },
    { label: tx('禁用', 'Disabled', '無効', '禁用'), press: true, props: { value: '1,284', delta, extra, disabled: true, note: tx('没有查看权限', 'No permission to view', '閲覧権限がありません', '沒有查看權限') } },
    { label: tx('空值', 'Empty', '値なし', '空值'), props: { value: EMPTY_VALUE, muted: true, extra: extra.map((item) => ({ ...item, value: EMPTY_VALUE })), note: tx('当前条件下不可用', 'Unavailable under current filters', '現在の条件では利用できません', '當前條件下不可用') } },
    { label: tx('加载', 'Loading', '読み込み中', '載入'), props: { extra } },
    {
      label: tx('很长', 'Long', '長い', '很長'),
      props: {
        title: tx('使用移动端香港站转接到人工客服的会话接入总量', 'Chats accepted from the Hong Kong mobile site after transfer to an agent', '香港モバイルサイトから有人対応に切り替えて受け付けたチャット総数', '使用流動端香港站轉接到人工客服的會話接入總量'),
        value: '12,345,678,900',
        delta: { ...delta, label: tx('较上一个完整自然月 +1,234.5%', '+1,234.5% vs. the last full month', '前の完全な月との比較 +1,234.5%', '較上一個完整自然月 +1,234.5%'), change: '+1,234.5%', caption: tx('较上一个完整自然月', 'vs. the last full month', '前の完全な月との比較', '較上一個完整自然月') },
        extra: [{ label: tx('转接后由人工继续接待', 'Handled by an agent after the transfer', '切り替え後にエージェントが対応', '轉接後由人工繼續接待'), value: '9,876,543' }, extra[1]!],
      },
    },
  ]
  const looks: { press?: boolean; props: Partial<StatCardProps> }[] = [{ props: {} }, { press: true, props: { onPress: () => {}, selected: false } }, { props: { variant: 'tray' } }]
  return (
    <View class="self-start p-(--space-section) rounded-xl border border-border bg-plane">
      <StateGrid
        testID="stat-card-table"
        labelWidth={64}
        cellWidth={208}
        columns={[tx('只能看', 'Read-only', '閲覧のみ', '只能看'), tx('能点', 'Pressable', '押せる', '能點'), 'variant="tray"']}
        rows={states.map((state) => ({
          label: state.label,
          cells: looks.map((look) => () => (state.press && !look.press ? <View /> : <View class="flex-row w-full"><StatCard title={title} {...look.props} {...state.props} /></View>)),
        }))}
      />
    </View>
  )
}

export function StatCardStates() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <StatCard title={tx('一次解决率', 'First contact resolution', '一次解決率', '一次解決率')} value={EMPTY_VALUE} muted note={tx('当前条件下不可用', 'Unavailable under current filters', '現在の条件では利用できません', '當前條件下不可用')} />
      <StatCard title={tx('满意度', 'Satisfaction', '満足度', '滿意度')} />
      <StatCard icon="headset" title={tx('在线坐席', 'Online agents', 'オンラインのエージェント', '在線坐席')} value="42" delta={{ label: tx('较昨日 +3', '+3 vs. yesterday', '前日比 +3', '較昨日 +3'), trend: 'up' }} />
    </View>
  )
}

export function StatCardLongValue() {
  const messages = tx('累计消息数', 'Messages to date', '累計メッセージ数', '累計訊息數')
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <View class="gap-3" classList={{ 'w-96': !TOUCH }}>
        <StatCardGroup class={TOUCH ? 'flex-wrap' : undefined}>
          <StatCard testID="stat-long-total" title={messages} value="123,456,789" />
          <StatCard testID="stat-long-chats" title={tx('接待量', 'Chats handled', '対応件数', '接待量')} value="1,284" />
        </StatCardGroup>
        <StatCardGroup class={TOUCH ? 'flex-wrap' : undefined}>
          <StatCard testID="stat-long-abbreviated" title={messages} value={tx('1.23 亿', '123.5M', '1.23億', '1.23 億')} fullValue="123,456,789" />
          <StatCard testID="stat-long-count" title={tx('接待量', 'Chats handled', '対応件数', '接待量')} value="1,284" />
        </StatCardGroup>
      </View>
    </View>
  )
}

export function StatStripUsage() {
  return (
    <View class="w-140 max-w-full">
      <StatStrip
        testID="strip-usage"
        accessibilityLabel={tx('今天', 'Today', '今日', '今天')}
        items={[
          { label: tx('首次在线', 'First online', '初回オンライン', '首次在線'), value: '09:02', testID: 'strip-first' },
          { label: tx('工作时长', 'Working', '稼働時間', '工作時長'), value: '5h 12m', help: tx('今天在线且可接待的时长', 'Time online and available today', '今日オンラインで対応可能だった時間', '今天在線且可接待的時長') },
          { label: tx('小休', 'On break', '休憩', '小休'), value: '22m', note: '7%' },
          { label: tx('挂起', 'Suspended', '保留', '掛起'), value: '0s' },
        ]}
        trailing={<Button size="sm" variant="secondary">{tx('去回复', 'Reply', '返信する', '去回覆')}</Button>}
      />
    </View>
  )
}

/** 可点、平分整行：每格去处理那个数（看板「手上的事」），格子平分整行 */
export function StatStripPressable() {
  const opened = signal('')
  const cells = [
    { key: 'chatting', label: tx('进行中会话', 'Active chats', '対応中の会話', '進行中會話'), value: '3' },
    { key: 'pending', label: tx('待办会话', 'To-do chats', '保留中の会話', '待辦會話'), value: '2' },
    { key: 'comments', label: tx('待处理留言', 'Pending comments', '未処理の伝言', '待處理留言'), value: '0' },
  ]
  return (
    <View class="gap-2">
      <StatStrip
        testID="strip-press"
        fill
        accessibilityLabel={tx('手上的事', 'On my plate', '手元の対応', '手上的事')}
        items={cells.map((cell) => ({ label: cell.label, value: cell.value, onPress: () => opened.set(cell.label), testID: `strip-press-${cell.key}` }))}
      />
      <Text testID="strip-press-opened" class={`${TEXT_SIZE.small} text-muted-foreground`}>{opened() ? `${tx('打开了：', 'Opened: ', '開いた：', '打開了：')}${opened()}` : ' '}</Text>
    </View>
  )
}

/** 行内一行：默认 13 号、按小号控件留行高；size="xs" 是 12 号、行高随字，放进卡片标题行 */
export function StatStripInline() {
  return (
    <View class="gap-3">
      <StatStrip
        testID="strip-inline-body"
        variant="inline"
        items={[
          { label: tx('首次在线', 'First online', '初回オンライン', '首次在線'), value: '09:02' },
          { label: tx('挂起', 'Suspended', '保留', '掛起'), value: EMPTY_VALUE, muted: true },
        ]}
      />
      <View class="flex-row items-center justify-between gap-3 w-80 max-w-full">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('今日工作时长', 'Working today', '本日の稼働時間', '今日工作時長')}</Text>
        <StatStrip testID="strip-inline-small" variant="inline" size="xs" items={[{ label: tx('首次上线', 'First online', '初回オンライン', '首次上線'), value: '08:12', testID: 'strip-small-first' }]} />
      </View>
    </View>
  )
}

/** 一排托盘式指标卡：等高等宽；副指标项数不同时排法统一（都放得下横排，有一张放不下全部竖排） */
export function StatCardTrayGroup() {
  return (
    <StatCardGroup>
      <StatCard
        variant="tray"
        title={tx('接待量', 'Chats handled', '対応件数', '接待量')}
        value="128"
        delta={{ label: '+28.0%', trend: 'up', tone: 'success' }}
        viz={<Sparkline class="w-16 h-8 mb-1" values={[4, 9, 7, 15, 12, 18]} min={0} accessibilityLabel={tx('接待量走势', 'Chats handled trend', '対応件数の推移', '接待量走勢')} />}
        extra={[
          { label: tx('在线', 'Online', 'オンライン', '在線'), value: '96' },
          { label: tx('呼叫', 'Calls', '通話', '呼叫'), value: '32' },
        ]}
      />
      <StatCard
        variant="tray"
        title={tx('平均响应时长', 'Avg. response time', '平均応答時間', '平均響應時長')}
        value="38s"
        delta={{ label: '-6.0%', trend: 'down', tone: 'success' }}
        extra={[
          { label: tx('首响', 'First reply', '初回応答', '首響'), value: '21s' },
          { label: tx('最长', 'Longest', '最長', '最長'), value: '4m' },
          { label: tx('超时', 'Overdue', '超過', '超時'), value: '3' },
        ]}
      />
    </StatCardGroup>
  )
}

/** 拼接式指标条：一排卡合成一个平面板，格间发丝竖线，副指标在贯穿的横线下 */
export function StatCardJoinedGroup() {
  return (
    <StatCardGroup variant="joined">
      <StatCard
        variant="tray"
        title={tx('接待量', 'Chats handled', '対応件数', '接待量')}
        value="128"
        delta={{ label: '+28.0%', trend: 'up', market: true }}
        extra={[
          { label: tx('在线', 'Online', 'オンライン', '在線'), value: '96' },
          { label: tx('呼叫', 'Calls', '通話', '呼叫'), value: '32' },
        ]}
      />
      <StatCard
        variant="tray"
        title={tx('平均响应时长', 'Avg. response time', '平均応答時間', '平均響應時長')}
        value="38s"
        delta={{ label: '-6.0%', trend: 'down', market: true }}
        extra={[
          { label: tx('首响', 'First reply', '初回応答', '首響'), value: '21s' },
          { label: tx('超时', 'Overdue', '超過', '超時'), value: '3' },
        ]}
      />
    </StatCardGroup>
  )
}

/** 一排里混着加载、空值、0 和很长的标题：每张仍等高，标题、大数、横线各在一条线上 */
export function StatCardGroupStates() {
  const cards = () => (
    <>
      <StatCard
        variant="tray"
        title={tx('使用移动端香港站转接到人工客服的会话接入总量', 'Chats accepted from the Hong Kong mobile site after transfer to an agent', '香港モバイルサイトから有人対応に切り替えて受け付けたチャット総数', '使用流動端香港站轉接到人工客服的會話接入總量')}
        value="12,345,678"
        delta={{ label: tx('较昨日 +5.0%', '+5.0% vs. yesterday', '前日比 +5.0%', '較昨日 +5.0%'), change: '+5.0%', caption: tx('较昨日', 'vs. yesterday', '前日比', '較昨日'), trend: 'up', tone: 'success' }}
        extra={[
          { label: tx('转接后由人工继续接待', 'Handled by an agent after the transfer', '切り替え後にエージェントが対応', '轉接後由人工繼續接待'), value: '9,876,543' },
          { label: tx('机器人接待', 'By bot', 'ボット', '機器人接待'), value: '0' },
        ]}
      />
      <StatCard
        variant="tray"
        title={tx('一次解决率', 'First contact resolution', '一次解決率', '一次解決率')}
        value={EMPTY_VALUE}
        muted
        extra={[
          { label: tx('已评价', 'Rated', '評価済み', '已評價'), value: '0' },
          { label: tx('评分', 'Score', '評点', '評分'), value: EMPTY_VALUE, note: tx('还没有人评价', 'No ratings yet', 'まだ評価がありません', '還沒有人評價') },
        ]}
      />
      <StatCard
        variant="tray"
        title={tx('平均响应时长', 'Avg. response time', '平均応答時間', '平均響應時長')}
        extra={[
          { label: tx('首响', 'First reply', '初回応答', '首響'), value: EMPTY_VALUE },
          { label: tx('超时', 'Overdue', '超過', '超時'), value: EMPTY_VALUE },
        ]}
      />
    </>
  )
  return (
    <View class="gap-4">
      <StatCardGroup>{cards()}</StatCardGroup>
      <StatCardGroup variant="joined">{cards()}</StatCardGroup>
    </View>
  )
}

/** 状态总表：一行一种摆法，一列一种状态。只有能点的格子有禁用 */
export function StatStripTable() {
  const label = tx('待办会话', 'To-do chats', '保留中の会話', '待辦會話')
  const states: { label: string; press?: boolean; item: Partial<StatFigure> }[] = [
    { label: tx('平常', 'Default', '通常', '平常'), item: { value: '12', note: tx('共 28', 'of 28', '全 28', '共 28') } },
    { label: '0', item: { value: '0' } },
    { label: tx('空值', 'Empty', '値なし', '空值'), item: { value: EMPTY_VALUE, muted: true } },
    { label: tx('加载', 'Loading', '読み込み中', '載入'), item: {} },
    { label: tx('很长', 'Long', '長い', '很長'), item: { label: tx('超过一个工作日没有回复的待办会话', 'To-do chats with no reply for over a business day', '1 営業日以上返信のない保留中の会話', '超過一個工作日沒有回覆的待辦會話'), value: '12,345,678' } },
    { label: tx('禁用', 'Disabled', '無効', '禁用'), press: true, item: { value: '12', disabled: true } },
  ]
  const looks: { label: string; press?: boolean; props: Partial<StatStripProps> }[] = [
    { label: tx('只能看', 'Read-only', '閲覧のみ', '只能看'), props: {} },
    { label: tx('能点', 'Pressable', '押せる', '能點'), press: true, props: {} },
    { label: 'inline, sm', props: { variant: 'inline' } },
    { label: 'inline, xs', props: { variant: 'inline', size: 'xs' } },
  ]
  return (
    <StateGrid
      testID="stat-strip-table"
      labelWidth={72}
      cellWidth={148}
      columns={states.map((state) => state.label)}
      rows={looks.map((look) => ({
        label: look.label,
        cells: states.map((state) => () => (state.press && !look.press ? <View /> : <StatStrip class="max-w-full" {...look.props} items={[{ label, ...state.item, onPress: look.press ? () => {} : undefined }]} />)),
      }))}
    />
  )
}

export function StatCardAttention() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard testID="stat-attention" title={tx('排队人数', 'In queue', '待機人数', '排隊人數')} value="12" attention={tx('超过上限 10 人', 'Over the limit of 10', '上限の 10 人を超過', '超過上限 10 人')} onPress={() => {}} />
      <StatCard title={tx('在线坐席', 'Online agents', 'オンラインのエージェント', '在線坐席')} value="42" onPress={() => {}} />
      <StatCard title={tx('满意度', 'Satisfaction', '満足度', '滿意度')} value="96.2%" onPress={() => {}} />
    </View>
  )
}
