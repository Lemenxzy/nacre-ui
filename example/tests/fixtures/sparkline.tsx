import { Text, View, mount, signal } from 'nsh'
import { Button, Sparkline, StatCard, StatCardGroup } from 'nacre-ui'

const HOURS = Array.from({ length: 13 }, (_, i) => `${String(i + 8).padStart(2, '0')}:00`)
const CHATS = [12, 18, 32, 41, 36, 22, 19, 34, 47, 52, 40, 28, 21]
const WAIT = [30, 32, null, null, 38, 41, 42, 35, 33, 30, 36, 44, 39]
const few = signal(false)
const chats = () => (few() ? CHATS.slice(0, 5) : CHATS)

const Spot = (props: { id: string; left: number }) => <View testID={props.id} class="absolute w-px h-px" style={{ left: props.left, top: 16, pointerEvents: 'none' }} />

mount(() => (
  <View class="flex-1 p-4 gap-6 bg-background">
    <View class="flex-row"><Button testID="few" size="sm" onPress={() => few.set(!few())}>少几个点</Button></View>
    <View style={{ width: 860 }}>
      <StatCardGroup joined>
        <StatCard variant="tray" testID="chats" title="接入会话量" help="今天接进来的会话" value="402" delta={{ label: '较昨日 +28.0%', trend: 'up', tone: 'rise', change: '+28.0%', caption: '较昨日' }}
          viz={
            <View>
              <Sparkline testID="spark" class="w-16 h-8 mb-1" values={chats()} labels={HOURS.slice(0, chats().length)} formatValue={(v) => `${v} 个`} accessibilityLabel="接入会话量走势" />
              <Spot id="first" left={3} /><Spot id="middle" left={32} />
            </View>
          }
          extra={[{ label: '转接量', value: '6' }, { label: '总消息量', value: '1,234' }]} />
        <StatCard variant="tray" title="平均等待" value="36 秒"
          viz={<Sparkline testID="gap" class="w-16 h-8 mb-1" tone="warning" values={WAIT} labels={HOURS} formatValue={(v) => `${v} 秒`} accessibilityLabel="平均等待走势" />}
          extra={[{ label: '最长等待', value: '2 分 10 秒' }, { label: '排队放弃', value: '3' }]} />
        <StatCard variant="tray" title="满意度" value="96%"
          viz={<Sparkline testID="plain" class="w-16 h-8 mb-1" values={[94, 95, 95, 96, 95, 96, 96]} accessibilityLabel="满意度走势，稳定在 95% 上下" />}
          extra={[{ label: '参评', value: '128' }, { label: '不满意', value: '4' }]} />
      </StatCardGroup>
    </View>
    <View class="flex-row gap-4">
      <View style={{ width: 260 }}>
        <StatCard testID="tile" title="在线客服" value="18" viz={<Sparkline testID="tile-spark" class="w-16 h-8" readout="below" values={CHATS} labels={HOURS} formatValue={(v) => `${v} 人`} accessibilityLabel="在线客服走势" />} />
      </View>
      <View class="flex-row items-center gap-4" style={{ width: 320 }}>
        <Text class="text-foreground">会话量</Text>
        <Sparkline testID="wide" class="flex-1 h-8" values={CHATS} labels={HOURS} accessibilityLabel="会话量走势" />
        <Text class="text-foreground tabular-nums">402</Text>
      </View>
    </View>
  </View>
))
