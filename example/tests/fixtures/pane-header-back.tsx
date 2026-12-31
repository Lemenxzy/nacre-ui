import { Text, View, host, mount, signal } from 'nsh'
import { OverlayScope, PaneHeader, setUiLocale } from 'nacre-ui'

/** 带字的返回钮在不同宽度下写什么。`-e` 那一行次要信息是元素，`-c` 那一行标题区是自定义的 */
const width = signal(420)
const label = signal('上一次的会话记录')
const title = signal('通话详情')
const pressed = signal(0)
host.on('width', (e) => width.set(Number(e)))
host.on('label', (e) => label.set(String(e)))
host.on('title', (e) => title.set(String(e)))
host.on('english', () => setUiLocale('en'))
const back = () => ({ label: label(), onPress: () => pressed.update((n) => n + 1) })
const close = { label: '关闭', onPress: () => {} }

mount(() => (
  <OverlayScope main>
    <View class="flex-1 bg-background p-4 gap-4 items-start">
      <View class="border border-border" style={{ width: width() }}><PaneHeader testID="t" title={title()} detail="#9002" back={back()} close={close} /></View>
      <View class="border border-border" style={{ width: width() }}><PaneHeader testID="e" title={title()} detail={<Text class="text-small text-muted-foreground truncate">处理中</Text>} back={back()} close={close} /></View>
      <View class="border border-border" style={{ width: width() }}><PaneHeader testID="c" back={back()} close={close}><Text testID="c-title" class="text-body text-foreground truncate shrink min-w-0">{title()}</Text></PaneHeader></View>
      <View class="border border-border" style={{ width: width() }}><PaneHeader testID="n" title={title()} back={back()} /></View>
      <Text testID="pressed" class="text-body text-foreground">{pressed()}</Text>
    </View>
  </OverlayScope>
))
