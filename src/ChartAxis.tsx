import { Text, View, computed, signal, untracked } from 'nsh'
import { axisLabels, chartTextWidth } from './chartKit'
import { TEXT_SIZE } from './textSize'

/**
 * 横轴标签，折线图和柱图共用：写哪几格、写在哪由 axisLabels 定，这里只量宽和画。
 * 不写的那几格透明占位，换数据、拖窗口时量到的宽不变
 */
export function AxisLabels(props: { labels: readonly string[]; width: number; center: (i: number) => number; current?: number; testID?: string; reading?: string }) {
  // 先按字宽估，排出来后用量到的宽（当前格是半粗，比估的宽一点）
  const measured = signal<Record<number, number>>({})
  const size = (i: number) => measured()[i] ?? Math.ceil(chartTextWidth(props.labels[i] ?? ''))
  const layout = computed(() => axisLabels({ count: props.labels.length, width: props.width, center: props.center, size, current: props.current }))
  return (
    <View testID={props.testID ? `${props.testID}-labels` : undefined} class="h-4 relative">
      <If when={props.reading !== undefined}>
        <Text testID={props.testID && `${props.testID}-readout`} class={`${TEXT_SIZE.caption} text-foreground text-center tabular-nums truncate`}>{props.reading}</Text>
      </If>
      <Each of={props.reading === undefined ? props.labels : []} key={(_, i) => String(i)}>
        {(text, index) => (
          <View
            testID={props.testID ? `${props.testID}-label-${index()}` : undefined}
            class="absolute top-0"
            style={{ left: layout().left(index()), opacity: layout().shown.has(index()) ? 1 : 0 }}
            onLayout={(e) => {
              const w = Math.ceil(e.bounds.size.width)
              if (w > 0 && untracked(measured)[index()] !== w) measured.update((all) => ({ ...all, [index()]: w }))
            }}
          >
            <Text
              class={`${TEXT_SIZE.caption} tabular-nums`}
              classList={{ 'font-semibold text-foreground': props.current === index(), 'text-muted-foreground': props.current !== index() }}
              style={{ numberOfLines: 1 }}
            >
              {text()}
            </Text>
          </View>
        )}
      </Each>
    </View>
  )
}
