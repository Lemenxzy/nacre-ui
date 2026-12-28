import { View, mount } from 'nsh'
import { Sparkline, StatCard, StatCardGroup } from 'nacre-ui'

// 一排托盘式指标卡：第一张两项副指标、后两张三项。宽的一排横排，窄的一排（放不下最长标签）整排竖排
const cards = (prefix: string) => (
  <>
    <StatCard variant="tray" testID={`${prefix}-a`} title="接入会话量" value="128"
      delta={prefix === 'joined' || prefix === 'tight' ? { label: '较昨日 +28.0%', trend: 'up', market: true, change: '+28.0%', caption: '较昨日' } : undefined}
      viz={<Sparkline testID={`${prefix}-spark`} values={[3, 8, 5, 12, 9]} accessibilityLabel="走势" />}
      extra={[
      { testID: `${prefix}-a1`, label: '转接量', value: '6' },
      { testID: `${prefix}-a2`, label: '总消息量', value: '1,234' },
    ]} />
    <StatCard variant="tray" testID={`${prefix}-b`} title="平均首次响应时间" value="42s" extra={[
      { testID: `${prefix}-b1`, label: '平均响应时间', value: '1m 15s' },
      { testID: `${prefix}-b2`, label: '平均会话时长', value: '12m 05s' },
      { testID: `${prefix}-b3`, label: '平均人工接待时长', value: '1h 02m', help: '说明' },
    ]} />
  </>
)

mount(() => (
  <View class="flex-1 p-4 gap-6 bg-background">
    <View style={{ width: 960 }}><StatCardGroup testID="wide">{cards('wide')}</StatCardGroup></View>
    <View style={{ width: 420 }}><StatCardGroup testID="narrow">{cards('narrow')}</StatCardGroup></View>
    <View style={{ width: 960 }}><StatCardGroup testID="joined" variant="joined">{cards('joined')}</StatCardGroup></View>
    {/* 每格 180：数字 + 环比 + 迷你图放不下，迷你图不画 */}
    <View style={{ width: 360 }}><StatCardGroup testID="tight" variant="joined">{cards('tight')}</StatCardGroup></View>
  </View>
))
