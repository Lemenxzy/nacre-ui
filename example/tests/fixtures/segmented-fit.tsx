import { Text, View, mount, signal } from 'nsh'
import { Button, Segmented } from 'nacre-ui'

/** 选项很长、所在的宽可以变：放不下时整条换成下拉，宽够了再换回来 */
const width = signal(420)
const value = signal('a')
const page = signal('a')
const count = signal(12)
/** 看板的趋势图：换一组指标，分段整组换名字，外面一直放得下 */
const SHORT = [{ value: 'first', label: '满意度' }, { value: 'second', label: '差评量' }]
const LONG = [{ value: 'first', label: 'AI 自助解决率' }, { value: 'second', label: '有效 AI 会话量' }]
const metrics = signal(SHORT)
const metric = signal('first')
let focusMetric = () => {}
let focusPlain = () => {}
const off = signal(false)
/** 三项都换成短名字，窄的那一档也放得下 */
const brief = signal(false)
const options = () => brief() ? [{ value: 'a', label: '甲' }, { value: 'b', label: '乙' }, { value: 'c', label: '丙' }] : [
  { value: 'a', label: '在线客服会话' },
  { value: 'b', label: '电话与留言', count: String(count()) },
  { value: 'c', label: '邮件和工单' },
]

mount(() => (
  <View class="flex-1 p-4 gap-3 bg-background">
    <View class="flex-row flex-wrap gap-2">
      <Button testID="wide" onPress={() => width.set(420)}>wide</Button>
      <Button testID="narrow" onPress={() => width.set(130)}>narrow</Button>
      {/* 三个名称排开，真窗口要 242，无头要 192 */}
      <Button testID="middle" onPress={() => width.set(260)}>middle</Button>
      <Button testID="tiny" onPress={() => width.set(60)}>tiny</Button>
      {/* 晚一点才变宽窄：先按这颗，再把焦点放回控件上 */}
      <Button testID="narrow-soon" onPress={() => setTimeout(() => width.set(130), 300)}>narrow soon</Button>
      <Button testID="wide-soon" onPress={() => setTimeout(() => width.set(420), 300)}>wide soon</Button>
      <Button testID="soon" onPress={() => setTimeout(() => count.set(13), 600)}>soon</Button>
      <Button testID="soon-many" onPress={() => setTimeout(() => count.set(1200), 600)}>soon 1200</Button>
      <Button testID="soon-none" onPress={() => setTimeout(() => brief.set(true), 600)}>soon short</Button>
      <Button testID="focus-plain" onPress={() => focusPlain()}>focus plain</Button>
      <Button testID="off" onPress={() => off.set(true)}>off</Button>
      <Button testID="focus-metric" onPress={() => focusMetric()}>focus</Button>
      <Button testID="rename" onPress={() => setTimeout(() => metrics.set(metrics() === SHORT ? LONG : SHORT), 300)}>rename</Button>
    </View>
    <View class="gap-3" style={{ width: width() }}>
      <View class="flex-row"><Segmented testID="plain" accessibilityLabel="来源" options={options()} value={value()} onChange={value.set} disabled={off()} focusRef={(focus) => { focusPlain = focus }} /></View>
      <Segmented testID="filled" fill accessibilityLabel="来源" options={options()} value={value()} onChange={value.set} />
      <Segmented testID="pages" tabs accessibilityLabel="分区" options={options()} value={page()} onChange={page.set} />
    </View>
    <View class="w-105 flex-row justify-end">
      <Segmented testID="metric" size="xs" accessibilityLabel="指标" options={metrics()} value={metric()} onChange={metric.set}
        focusRef={(focus) => { focusMetric = focus }} />
    </View>
    <Text testID="value">{value()}</Text>
  </View>
))
