import { Text, View, host, mount, signal } from 'nsh'
import { Card, Segmented, TEXT_SIZE } from 'nacre-ui'
import type { SegmentedOption } from 'nacre-ui'

type Lang = 'zh' | 'en' | 'ja'

/** 分段控件的单项禁用、标错、图标和放不下先去计数。`fill` 铺满，`tabs` 走页签语义，`marked` 让状态那一组里一段标错、一段禁用，`narrow` 是「收窄」以后的宽 */
mount(() => {
  const params = host.params as { fill?: boolean; tabs?: boolean; marked?: boolean; narrow?: number }
  const lang = signal<Lang>('zh')
  const log = signal<string[]>([])
  const width = signal(420)
  const closed = signal('3')
  const wrong = signal(true)
  /** 「共 20」重新排了几次 */
  const placed = signal(0)
  const status = signal<'open' | 'pending' | 'closed'>('open')
  const langs = (): SegmentedOption<Lang>[] => [
    { value: 'zh', label: '中文', error: wrong() },
    { value: 'en', label: 'English', disabled: true, disabledReason: '这篇文章没有英文版' },
    { value: 'ja', label: '日本語', icon: 'star' },
  ]
  return (
    <View class="flex-1 bg-background p-4 gap-4">
      <Text testID="log" class={`${TEXT_SIZE.small} text-foreground`}>{log().join(' ') || '-'}</Text>
      <View class="flex-row gap-3">
        <Text testID="fix" class={`${TEXT_SIZE.small} text-foreground`} onPress={() => wrong.set(false)}>改好中文</Text>
        <Text testID="grow" class={`${TEXT_SIZE.small} text-foreground`} onPress={() => closed.set('128')}>变成 128</Text>
        <Text testID="less" class={`${TEXT_SIZE.small} text-foreground`} onPress={() => closed.set('7')}>变成 7</Text>
        <Text testID="narrow" class={`${TEXT_SIZE.small} text-foreground`} onPress={() => width.set(params.narrow ?? 420)}>收窄</Text>
        <Text testID="wide" class={`${TEXT_SIZE.small} text-foreground`} onPress={() => width.set(420)}>放宽</Text>
        <Text testID="wide-soon" class={`${TEXT_SIZE.small} text-foreground`} onPress={() => setTimeout(() => { placed.set(0); width.set(420) }, 400)}>稍后放宽</Text>
        <Text testID="tiny" class={`${TEXT_SIZE.small} text-foreground`} onPress={() => width.set(150)}>更窄</Text>
      </View>
      <Segmented testID="lang" tabs={params.tabs} accessibilityLabel="语言" options={langs()} value={lang()} onChange={(value) => { lang.set(value); log.set([...log(), value]) }} />
      <Card testID="card" size="sm" accessibilityLabel="整张卡" onPress={() => log.set([...log(), 'card'])}>
        <Segmented testID="inner" accessibilityLabel="卡片里的语言" options={langs()} value={lang()} onChange={(value) => { lang.set(value); log.set([...log(), value]) }} />
      </Card>
      <View testID="box" class="flex-row items-center gap-2" style={{ width: width() }}>
        <Segmented
          testID="status"
          dropCounts
          fill={params.fill}
          accessibilityLabel="状态"
          options={[{ value: 'open', label: '处理中', count: '12' }, { value: 'pending', label: '待客户回复', count: '5', error: params.marked }, { value: 'closed', label: '已关闭', count: closed(), disabled: params.marked, disabledReason: '还有没处理完的' }]}
          value={status()}
          onChange={(value) => status.set(value)}
        />
        <Text testID="after" class={`shrink-0 ${TEXT_SIZE.small} text-foreground`} onLayout={() => placed.set(placed() + 1)}>共 20</Text>
      </View>
      <Text testID="placed" class={`${TEXT_SIZE.small} text-foreground`}>{placed()}</Text>
    </View>
  )
})
