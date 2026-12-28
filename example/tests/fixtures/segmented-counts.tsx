import { Text, View, host, mount, signal } from 'nsh'
import { Segmented, TEXT_SIZE } from 'nacre-ui'
import type { SegmentedOption, SegmentedProps } from 'nacre-ui'

type Row = { size: 'sm' | 'md'; counts: string[] }
type Params = Pick<SegmentedProps<string>, 'size' | 'fill' | 'tabs' | 'dropCounts'> & { labels: string[]; counts: string[][]; width: number; off?: number; rows?: Row[] }

/** 每一行左边是普通的，右边给了 dropCounts，地方都富余 */
function Compare(props: { labels: string[]; rows: Row[] }) {
  return (
    <View class="flex-1 bg-background p-4 gap-4">
      <Each of={props.rows} key={(_, i) => i}>
        {(row, i) => (
          <View class="flex-row">
            <Each of={['plain', 'drop']} key={(id) => id}>
              {(id) => (
                <View class="flex-row" style={{ width: 800 }}>
                  <Segmented testID={`${id()}-${i()}`} size={row().size} dropCounts={id() === 'drop'} options={props.labels.map((label, n) => ({ value: String(n), label, count: row().counts[n] }))} value="0" onChange={() => {}} />
                </View>
              )}
            </Each>
          </View>
        )}
      </Each>
    </View>
  )
}

/** 一组带计数的分段，后面跟一段字。`counts` 是先后几组数，按 next 换下一组；`off` 是禁用的那一段 */
mount(() => {
  const params = host.params as unknown as Params
  const step = signal(0)
  const width = signal(params.width)
  const value = signal('0')
  let focus: (() => void) | undefined
  if (params.rows) return <Compare labels={params.labels} rows={params.rows} />
  const options = (): SegmentedOption<string>[] => params.labels.map((label, i) => ({ value: String(i), label, count: params.counts[step()]?.[i], disabled: i === params.off }))
  return (
    <View class="flex-1 bg-background p-4 gap-4">
      <View class="flex-row gap-3">
        <Text testID="next" class={`${TEXT_SIZE.small} text-foreground`} onPress={() => step.set(step() + 1)}>换数</Text>
        <Text testID="focus" class={`${TEXT_SIZE.small} text-foreground`} onPress={() => focus?.()}>交焦点</Text>
        <Text testID="tighter" class={`${TEXT_SIZE.small} text-foreground`} onPress={() => width.set(width() - 1)}>窄 1</Text>
        <Text testID="value" class={`${TEXT_SIZE.small} text-foreground`}>{`当前 ${value()}`}</Text>
      </View>
      <View testID="box" class="flex-row items-center gap-2" style={{ width: width() }}>
        <Segmented testID="s" size={params.size} fill={params.fill} tabs={params.tabs} dropCounts={params.dropCounts} accessibilityLabel="状态" focusRef={(run) => (focus = run)} options={options()} value={value()} onChange={(next) => value.set(next)} />
      </View>
    </View>
  )
})
