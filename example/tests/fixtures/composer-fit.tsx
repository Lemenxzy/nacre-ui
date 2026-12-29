import { Text, View, host, mount, signal } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'
import { ComposerFrame } from 'nacre-ui/chat'

// 外框的宽和占位字由测试定；natural 是占位字单独排开的宽，exact 是测试给的那句（probe）排出来的真宽，不取整
const hint = signal('输入回复，按回车发送，按住 Shift 再按回车换行')
const width = signal(560)
const probe = signal('')
const exact = signal(0)
host.on('width', (value) => width.set(value as number))
host.on('hint', (value) => hint.set(value as string))
host.on('probe', (value) => probe.set(value as string))

mount(() => (
  <View class="flex-1 bg-background p-4 gap-3">
    <View class="flex-row">
      <Text testID="natural" class={`shrink-0 ${TEXT_SIZE.body}`}>{hint()}</Text>
    </View>
    <View class="flex-row">
      <Text class={`shrink-0 ${TEXT_SIZE.body}`} onTextLayout={(e) => exact.set(e.lines[0]?.bounds.size.width ?? 0)}>{probe()}</Text>
    </View>
    <Text testID="exact" class={TEXT_SIZE.small}>{exact()}</Text>
    <View style={{ width: width() }}>
      <ComposerFrame testID="fit" accessibilityLabel="消息" placeholder={hint()} value="" onChange={() => {}} onSend={() => {}} />
    </View>
  </View>
))
