import { Text, View, signal } from 'nsh'
import { Button, Sparkline, StatCard, StatCardGroup, StatStrip, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { tx } from '../i18n'

export function StatCardUsage() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title={tx('接待量', 'Chats handled', '対応件数', '接待量')} value="1,284" delta={{ label: tx('较昨日 +5.0%', '+5.0% vs. yesterday', '前日比 +5.0%', '較昨日 +5.0%'), trend: 'up', tone: 'good' }} />
      <StatCard title={tx('平均响应时长', 'Avg. response time', '平均応答時間', '平均響應時長')} value="38s" delta={{ label: tx('较昨日 +12.0%', '+12.0% vs. yesterday', '前日比 +12.0%', '較昨日 +12.0%'), trend: 'up', tone: 'bad' }} />
    </View>
  )
}

export function StatCardDetail() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard
        title={tx('接待量', 'Chats handled', '対応件数', '接待量')}
        help={tx('今日已接入的会话数', 'Chats accepted today', '本日受け付けたチャット数', '今日已接入的會話數')}
        value="1,284"
        delta={{ label: tx('较昨日 +5.0%', '+5.0% vs. yesterday', '前日比 +5.0%', '較昨日 +5.0%'), trend: 'up', tone: 'good' }}
        extra={[
          { label: tx('人工接待', 'Handled by agents', 'エージェント対応', '人工接待'), value: '932', help: tx('转人工后由坐席接待', 'Handled by an agent after transfer to a human', '有人対応に切り替えた後、エージェントが対応', '轉人工後由坐席接待') },
          { label: tx('机器人接待', 'Handled by bot', 'ボット対応', '機器人接待'), value: '352' },
        ]}
      />
      <StatCard
        title={tx('平均排队时长', 'Avg. queue time', '平均待ち時間', '平均排隊時長')}
        value="1m 12s"
        delta={{ label: tx('较昨日 -8.0%', '-8.0% vs. yesterday', '前日比 -8.0%', '較昨日 -8.0%'), trend: 'down', tone: 'good' }}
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
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title={tx('接待量', 'Chats handled', '対応件数', '接待量')} value="1,284" selected={metric() === 'sessions'} onPress={() => metric.set('sessions')} />
      <StatCard title={tx('平均响应时长', 'Avg. response time', '平均応答時間', '平均響應時長')} value="38s" selected={metric() === 'response'} onPress={() => metric.set('response')} />
      <StatCard title={tx('满意度', 'Satisfaction', '満足度', '滿意度')} value="96.2%" selected={metric() === 'csat'} onPress={() => metric.set('csat')} />
    </View>
  )
}

export function StatCardStates() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title={tx('一次解决率', 'First contact resolution', '一次解決率', '一次解決率')} value="– –" muted note={tx('当前条件下不可用', 'Unavailable under current filters', '現在の条件では利用できません', '當前條件下不可用')} />
      <StatCard title={tx('满意度', 'Satisfaction', '満足度', '滿意度')} />
      <StatCard icon="headset" title={tx('在线坐席', 'Online agents', 'オンラインのエージェント', '在線坐席')} value="42" delta={{ label: tx('较昨日 +3', '+3 vs. yesterday', '前日比 +3', '較昨日 +3'), trend: 'up' }} />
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
          { label: tx('挂起', 'Suspended', '保留', '掛起'), value: '0s', muted: true },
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
        items={cells.map((cell) => ({ label: cell.label, value: cell.value, muted: cell.value === '0', onPress: () => opened.set(cell.label), testID: `strip-press-${cell.key}` }))}
      />
      <Text testID="strip-press-opened" class={`${TEXT_SIZE.small} text-muted-foreground`}>{opened() ? `${tx('打开了：', 'Opened: ', '開いた：', '打開了：')}${opened()}` : ' '}</Text>
    </View>
  )
}

/** 行内一行：默认 13 号、按小号控件留行高；size="small" 是 12 号、行高随字，放进卡片标题行 */
export function StatStripInline() {
  return (
    <View class="gap-3">
      <StatStrip
        testID="strip-inline-body"
        variant="inline"
        items={[
          { label: tx('首次在线', 'First online', '初回オンライン', '首次在線'), value: '09:02' },
          { label: tx('挂起', 'Suspended', '保留', '掛起'), value: '–', muted: true },
        ]}
      />
      <View class="flex-row items-center justify-between gap-3 w-80 max-w-full">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('今日工作时长', 'Working today', '本日の稼働時間', '今日工作時長')}</Text>
        <StatStrip testID="strip-inline-small" variant="inline" size="small" items={[{ label: tx('首次上线', 'First online', '初回オンライン', '首次上線'), value: '08:12', testID: 'strip-small-first' }]} />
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
        delta={{ label: '+28.0%', trend: 'up', tone: 'good' }}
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
        delta={{ label: '-6.0%', trend: 'down', tone: 'good' }}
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
    <StatCardGroup joined>
      <StatCard
        variant="tray"
        title={tx('接待量', 'Chats handled', '対応件数', '接待量')}
        value="128"
        delta={{ label: '+28.0%', trend: 'up', tone: 'rise' }}
        extra={[
          { label: tx('在线', 'Online', 'オンライン', '在線'), value: '96' },
          { label: tx('呼叫', 'Calls', '通話', '呼叫'), value: '32' },
        ]}
      />
      <StatCard
        variant="tray"
        title={tx('平均响应时长', 'Avg. response time', '平均応答時間', '平均響應時長')}
        value="38s"
        delta={{ label: '-6.0%', trend: 'down', tone: 'fall' }}
        extra={[
          { label: tx('首响', 'First reply', '初回応答', '首響'), value: '21s' },
          { label: tx('超时', 'Overdue', '超過', '超時'), value: '3' },
        ]}
      />
    </StatCardGroup>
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
