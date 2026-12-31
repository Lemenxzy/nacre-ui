import { Text, View, mount, signal } from 'nsh'
import { Button, SeparatedText, SeparatorDot, TEXT_SIZE, textTooltip } from 'nacre-ui'

import { WRAP_WIDTHS } from './separator-dot-widths'

const GAP_CLASS = { 0: '', 1: 'gap-1', 1.5: 'gap-1.5', 2: 'gap-2' } as const

const parts = signal<(string | null | false)[]>(['张三', '', null, '2026-12-16 10:23', false, '已处理'])

mount(() => (
  <View class="flex-1 p-4 gap-4 bg-background">
    <SeparatedText testID="skip" class={`${TEXT_SIZE.small} text-muted-foreground`} parts={parts()} />
    <Button testID="drop-first" onPress={() => parts.set([null, '2026-12-16 10:23'])}>drop</Button>
    <SeparatedText testID="zero" class={`${TEXT_SIZE.small} text-muted-foreground`} parts={['共', 0]} />
    <SeparatedText testID="mixed" class={`${TEXT_SIZE.body} text-foreground`} accessibilityLabel="港股，美股" parts={[<Text class="text-muted-foreground">港股</Text>, '美股']} />
    <SeparatedText testID="lead" leading class={`${TEXT_SIZE.small} text-muted-foreground`} parts={['UID 10086']} />
    <SeparatedText testID="size-12" class="text-small text-foreground" parts={['Alpha', 'beta', '中文']} />
    <SeparatedText testID="size-13" class="text-body text-foreground" parts={['Alpha', 'beta', '中文']} />
    <SeparatedText testID="size-16" class="text-title text-foreground" parts={['Alpha', 'beta', '中文']} />
    <SeparatedText testID="size-20" textSize="heading" class="text-heading text-foreground" parts={['Alpha', 'beta', '中文']} />
    <View class="flex-row gap-4">
      <View style={{ width: 150 }}>
        <SeparatedText testID="truncate" class={`truncate ${TEXT_SIZE.body} text-foreground`} parts={['Creator Name', '2026-12-16 10:23:45', 'tail']} />
      </View>
      <View class="flex-row" style={{ width: 150 }}>
        <SeparatedText testID="hinted" class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} text-foreground`} tooltip={textTooltip('全部分组')} parts={Array.from({ length: 30 }, (_, i) => `分组${i}`)} />
      </View>
      {([0, 1, 1.5, 2] as const).map((gap) => (
        <View class={`flex-row items-center ${GAP_CLASS[gap]}`}>
          <Text testID={`row-${gap}-a`} class={`${TEXT_SIZE.caption} text-muted-foreground`}>已处理</Text>
          <SeparatorDot testID={`row-${gap}-dot`} textSize="caption" rowGap={gap} />
          <Text testID={`row-${gap}-b`} class={`${TEXT_SIZE.caption} text-muted-foreground`}>10:23</Text>
        </View>
      ))}
    </View>
    <View class="flex-row flex-wrap gap-2">
      {WRAP_WIDTHS.map((width) => (
        <View style={{ width }}>
          <SeparatedText testID={`wrap-${width}`} class={`${TEXT_SIZE.body} text-foreground`} parts={['会话详情', '#9002', '昵称很长很长很长的客户', '中文']} />
        </View>
      ))}
    </View>
    <Text testID="inline" class={`${TEXT_SIZE.body} text-foreground`}>
      前<SeparatorDot testID="inline-dot" />后
    </Text>
  </View>
))
