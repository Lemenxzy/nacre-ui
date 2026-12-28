import { Storage, Text, View, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, DateRangeEditor, FilterBar, FilterChip, RangeEditor, SkinnedCalendar, TreeEditor } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'
import type { CalendarValue } from 'nsh/base'

/** 编辑器直接摆在页面上，前后各一个按钮（看 Tab 停几站）；storage 的 case 选摆哪一个 */
const value = signal('')
const did = signal('没动作')
const note = (text: string) => did.set(text)
const keep = (next: string | undefined) => value.set(next ?? '')

type Options = NonNullable<FilterField['options']>
const SMALL: Options = [
  { value: 'cs', label: '客服中心' },
  { value: 'hk', label: '香港团队', parent: 'cs' },
  { value: 'sg', label: '新加坡团队', parent: 'cs' },
  { value: 'risk', label: '合规部' },
  { value: 'aml', label: '反洗钱组', parent: 'risk' },
]
const LARGE: Options = [...SMALL, ...Array.from({ length: 24 }, (_, i) => ({ value: `t${i}`, label: `小组 ${i}`, parent: 'risk' }))]

function Tree(props: { options: Options }) {
  return <TreeEditor autoFocus={false} field={{ key: 'team', label: '所属团队', type: 'tree', options: props.options }} value={value()} onChange={keep} onDone={() => note('收起')} />
}

function Dates() {
  return (
    <DateRangeEditor
      testID="dates"
      withTime
      value="2026-03-05 09:00,2026-04-20 18:00"
      presets={[
        { id: 'same', label: '这一段', value: '2026-03-05 09:00,2026-04-20 18:00' },
        { id: 'march', label: '三月', value: '2026-03-01 00:00,2026-03-31 23:59' },
      ]}
      onApply={(next) => note(`日期 ${next ?? '清空'}`)}
    />
  )
}

function Bars() {
  const next = signal<FilterValues>({ issue: 'a' })
  const old = signal<FilterValues>({ issue: 'a' })
  const fields = [
    { key: 'ticket', label: '工单号', type: 'text' as const },
    { key: 'issue', label: '问题类型', type: 'multi' as const, options: [{ value: 'a', label: '入金' }, { value: 'b', label: '出金' }] },
  ]
  return (
    <View class="self-stretch gap-4">
      <View testID="bar-new"><FilterBar variant="collapsed" inset fields={fields} values={next()} onChange={next.set} loading onRefresh={() => note('新刷新')} /></View>
      <View testID="bar-old"><FilterBar mode="collapsed" inset fields={fields} values={old()} onChange={old.set} refreshing onRefresh={() => note('旧刷新')} /></View>
      <View testID="bar-idle"><FilterBar fields={fields} values={{}} onChange={() => {}} onRefresh={() => note('刷新')} /></View>
    </View>
  )
}

/** 芯片都靠着窗口右边：浮层比右边剩下的宽 */
function Edge() {
  const open = signal('')
  const fields: FilterField[] = [
    { key: 'created', label: '创建日期', type: 'dateRange' },
    { key: 'wait', label: '排队时长', type: 'intRange' },
    { key: 'name', label: '客户名', type: 'text' },
  ]
  return (
    <View class="self-stretch gap-2 items-end">
      <Each of={fields}>
        {(field) => <FilterChip field={field()} value="" open={open() === field().key} onOpenChange={(next) => open.set(next ? field().key : '')} onChange={() => {}} onRemove={() => {}} />}
      </Each>
    </View>
  )
}

/** 已经选了一天的日历，和已经选了一段的日历 */
function Picked() {
  const day = signal<CalendarValue>('2026-03-12')
  const span = signal<CalendarValue>(['2026-03-09', '2026-03-18'])
  return (
    <View class="flex-row gap-6">
      <SkinnedCalendar testID="day" value={day()} onChange={day.set} />
      <SkinnedCalendar testID="span" range value={span()} onChange={span.set} />
    </View>
  )
}

const CASES: Record<string, () => JSX.Element> = {
  picked: () => <Picked />,
  // 结束日是 4 月 2 日：3 月那张的末尾也露出这一天
  acrossMonths: () => <DateRangeEditor testID="dates" value="2026-03-25,2026-04-02" presets={[]} onApply={() => {}} />,
  edge: () => <Edge />,
  tree: () => <Tree options={SMALL} />,
  search: () => <Tree options={LARGE} />,
  range: () => <RangeEditor autoFocus={false} field={{ key: 'wait', label: '排队时长', type: 'intRange' }} value="" onChange={(next) => note(`区间 ${next ?? '清空'}`)} onDone={() => {}} />,
  rangeReversed: () => <RangeEditor autoFocus={false} field={{ key: 'wait', label: '排队时长', type: 'intRange' }} value="30,10" onChange={(next) => note(`区间 ${next ?? '清空'}`)} onDone={() => {}} />,
  dates: () => <Dates />,
  // 同一天，整点下拉；没给 isValid
  datesHour: () => <DateRangeEditor testID="dates" withTime granularity="hour" value="2026-03-12 09:00,2026-03-12 18:00" presets={[]} onApply={(next) => note(`日期 ${next ?? '清空'}`)} />,
  // 存下来的旧条件就是反的
  datesReversed: () => <DateRangeEditor testID="dates" withTime value="2026-03-12 18:00,2026-03-12 09:30" presets={[]} onApply={(next) => note(`日期 ${next ?? '清空'}`)} />,
  month: () => <SkinnedCalendar testID="month" value={null} defaultMonth="2026-03-01" onChange={() => {}} />,
  bars: () => <Bars />,
}
const which = signal('')
void Storage.getItem('case').then((v) => which.set(v ?? ''))

mount(() => (
  <View class="flex-1 gap-4 p-4 items-start bg-background">
    <Button testID="before" onPress={() => note('前')}>前</Button>
    <If when={CASES[which()]}>{(render) => <View class="self-stretch items-start">{render()()}</View>}</If>
    <Button testID="after" onPress={() => note('后')}>后</Button>
    <Text testID="value">{value() || '空'}</Text>
    <Text testID="did">{did()}</Text>
  </View>
))
