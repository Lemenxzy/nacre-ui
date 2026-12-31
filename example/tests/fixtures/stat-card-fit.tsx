import { View, host, mount, signal } from 'nsh'
import { OverlayScope, Sparkline, StatCard, StatCardGroup } from 'nacre-ui'

/** 大数字在窄卡片里用哪一档。一张单放、一排平放、一排上下两截的；`first` 关掉时，平放那一排里数字最长的 `a` 撤走 */
const width = signal(900)
const value = signal('12,345,678')
const quiet = signal('42')
const first = signal(true)
host.on('width', (e) => width.set(Number(e)))
host.on('value', (e) => value.set(String(e)))
host.on('quiet', (e) => quiet.set(String(e)))
host.on('first', (e) => first.set(Boolean(e)))
const delta = { label: '较昨日 +5.0%', change: '+5.0%', caption: '较昨日', trend: 'up', tone: 'success' } as const
const line = [3, 5, 4, 6, 8, 7, 9]

mount(() => (
  <OverlayScope main>
    <View class="flex-1 bg-plane p-4 gap-4 items-start">
      <View class="flex-row gap-4 items-start">
        <View class="flex-row" style={{ width: width() / 3 }}><StatCard testID="one" title="接待量" value={value()} delta={delta} /></View>
        <StatCard testID="short" title="接待量" value="1,234.6 万" fullValue="12,345,678" />
      </View>
      <StatCardGroup testID="row" class="self-start" >
        <View class="flex-row gap-4" style={{ width: width() }}>
          <If when={first()}><StatCard testID="a" title="接待量" value={value()} delta={delta} /></If>
          <StatCard testID="b" title="在线坐席" value={quiet()} />
          <StatCard testID="c" title="满意度" />
        </View>
      </StatCardGroup>
      <StatCardGroup testID="tray" class="self-start">
        <View class="flex-row gap-4" style={{ width: width() }}>
          <StatCard testID="ta" variant="tray" title="接待量" value={value()} delta={delta} viz={<Sparkline testID="spark" values={line} accessibilityLabel="走势" />} />
          <StatCard testID="tb" variant="tray" title="在线坐席" value={quiet()} delta={delta} viz={<Sparkline testID="spark-b" values={line} accessibilityLabel="走势" />} />
        </View>
      </StatCardGroup>
    </View>
  </OverlayScope>
))
