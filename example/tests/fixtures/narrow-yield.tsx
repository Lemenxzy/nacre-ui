import { Text, View, host, mount, signal } from 'nsh'
import { DonutChart, PaneHeader, TEXT_SIZE, TextField } from 'nacre-ui'
import { CallPanelHeader } from 'nacre-ui/call'

/** 放不下的时候谁让：标题切换、来电表头、输入框的占位；还有环形图圆心自己给的内容 */
const PLACEHOLDER = '请输入姓名、昵称、分组'
const source = signal('long')
const typed = signal('')
const hint = signal(PLACEHOLDER)
host.on('hint', (value) => hint.set(value as string))
const width = signal(400)
host.on('width', (value) => width.set(value as number))

mount(() => (
  <View class="flex-1 bg-background p-4 gap-4">
    <View class="w-55 border border-border">
      <PaneHeader
        testID="switch"
        size="panel"
        titleSelect={{
          testID: 'switch-title',
          accessibilityLabel: '数据来源',
          value: source(),
          options: [{ value: 'long', label: '机构客户的在线留言和工单' }, { value: 'short', label: '电话' }],
          onChange: source.set,
        }}
        detail="24"
      />
    </View>
    <View class="w-64 border border-border">
      <CallPanelHeader testID="call" title="Incoming call" meta="Hong Kong new accounts and deposits hotline" />
    </View>
    <View class="flex-row">
      <Text testID="natural" class={`shrink-0 ${TEXT_SIZE.body}`}>{PLACEHOLDER}</Text>
    </View>
    <View style={{ width: width() }}>
      <TextField testID="fit" accessibilityLabel="客户" value={typed()} placeholder={hint()} onChange={typed.set} />
    </View>
    <View class="items-start">
      {/* 给了 active 才是能指的那种环，圆心多包一层 */}
      <DonutChart testID="donut" accessibilityLabel="渠道分布" active={null} segments={[{ key: 'a', label: '应用', value: 62 }, { key: 'b', label: '网页', value: 38 }]}>
        <Text testID="donut-value" class="text-metric leading-6 font-semibold text-foreground tabular-nums">100</Text>
        <Text testID="donut-label" class={`${TEXT_SIZE.caption} text-muted-foreground`}>会话</Text>
      </DonutChart>
    </View>
  </View>
))
