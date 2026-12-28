import { Text, View, mount, signal } from 'nsh'
import { Button, EMPTY_VALUE, StatCard, StatStrip } from 'nacre-ui'

// 指标卡和统计横条的状态：加载完成、换选中项、点不了、有没有图标、空值
const value = signal<string | undefined>(undefined)
const picked = signal('a')
const did = signal('')

mount(() => (
  <View class="flex-1 p-4 gap-4 bg-plane">
    <Button testID="load" onPress={() => value.set('1,284')}>数据到了</Button>
    <View class="flex-row items-start gap-3">
      <StatCard testID="load-tile" title="接待量" value={value()} />
      <StatCard testID="load-tray" variant="tray" title="接待量" value={value()} extra={[{ testID: 'load-extra', label: '人工接待', value: '932' }]} />
      <StatStrip testID="load-strip" items={[{ testID: 'load-figure', label: '接待量', value: value() }]} />
    </View>
    <View class="flex-row gap-3">
      <StatCard testID="pick-a" title="接待量" value="1,284" delta={{ label: '较昨日 +5.0%', trend: 'up' }} extra={[{ label: '人工接待', value: '932' }, { label: '机器人接待', value: EMPTY_VALUE }]} selected={picked() === 'a'} onPress={() => picked.set('a')} />
      <StatCard testID="pick-b" icon="headset" title="在线坐席" value="42" selected={picked() === 'b'} onPress={() => picked.set('b')} />
      <StatCard testID="pick-off" title="满意度" value={EMPTY_VALUE} muted note="没有权限" selected={false} disabled onPress={() => did.set('点了禁用的卡')} />
    </View>
    <View class="flex-row gap-3">
      <StatCard testID="flat-tile" title="接待量" value="1,284" delta={{ label: '较昨日 --', market: true }} />
      <StatCard testID="flat-tray" variant="tray" title="接待量" value="1,284" delta={{ label: '较昨日 --', change: '--', caption: '较昨日', market: true }} />
      <StatCard testID="up-tray" variant="tray" title="接待量" value="1,284" delta={{ label: '较昨日 +5.0%', change: '+5.0%', caption: '较昨日', trend: 'up', market: true }} />
    </View>
    <StatStrip
      testID="strip"
      items={[
        { testID: 'strip-zero', label: '待处理留言', value: '0', onPress: () => did.set('打开留言') },
        { testID: 'strip-empty', label: '待办会话', value: EMPTY_VALUE, muted: true, onPress: () => did.set('打开待办') },
        { testID: 'strip-off', label: '进行中会话', value: '3', note: '共 28', disabled: true, onPress: () => did.set('点了禁用的格子') },
      ]}
    />
    <Text testID="did">{did() || '没动作'}</Text>
  </View>
))
