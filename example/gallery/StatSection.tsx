import { View, signal } from 'nsh'
import { EMPTY_VALUE, StatCard } from 'nacre-ui'
import { Section } from './Section'

export function StatSection() {
  // 可点、可选中的指标卡（看板里点卡切换趋势图指标）：基线要覆盖悬停、按下的淡底、键盘焦点环、选中
  const picked = signal('')
  return (
    <Section title="指标卡 StatCard（放在 plane 上）" testID="gallery-stat">
      <View class="flex-row flex-wrap gap-3 p-(--space-section) rounded-xl border border-border bg-plane">
        <StatCard
          testID="stat-main"
          title="接待量"
          help="今日已接入的会话数"
          value="1,284"
          delta={{ label: '较昨日 +5.0%', trend: 'up', tone: 'success' }}
          extra={[
            { label: '人工接待', value: '932', help: '转人工后由坐席接待', testID: 'stat-main-manual' },
            { label: '机器人接待', value: '352' },
          ]}
        />
        <StatCard
          testID="stat-duration"
          title="平均响应时长"
          value="38s"
          delta={{ label: '较昨日 +12.0%', trend: 'up', tone: 'destructive' }}
          extra={[{ label: '首次响应', value: '21s' }]}
          onPress={() => picked.set(picked() === 'duration' ? '' : 'duration')}
          selected={picked() === 'duration'}
        />
        <StatCard testID="stat-muted" title="一次解决率" value={EMPTY_VALUE} muted note="当前条件下不可用" />
        <StatCard testID="stat-loading" title="满意度" />
      </View>
    </Section>
  )
}
