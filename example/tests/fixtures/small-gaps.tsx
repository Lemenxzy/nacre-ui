import { Plot, Sankey } from 'nsh/base/plot'
import { Text, View, effect, host, mount, signal } from 'nsh'
import type { InputRef, ViewRef } from 'nsh'
import { Button, Dialog, TEXT_SIZE, TextField, Timeline, chartClass } from 'nacre-ui'
import type { ChartPart, ChartSeries, ChartTone, FieldSelection } from 'nacre-ui'

/** 建了几份、现在活着几份 */
const made = signal<Record<string, number>>({})
const alive = signal<Record<string, number>>({})
const bump = (of: typeof made, name: string, by: number) => of.update((all) => ({ ...all, [name]: (all[name] ?? 0) + by }))

function Probe(props: { name: string }) {
  bump(made, props.name, 1)
  effect(() => {
    bump(alive, props.name, 1)
    return () => bump(alive, props.name, -1)
  })
  return <Text class={`${TEXT_SIZE.small} text-foreground`}>{props.name}</Text>
}

/** 对话框的标题行、正文、按钮行各放一个探针；正文里两段用函数写的内容各自更新 */
function Dialogs() {
  const params = host.params as { alert?: boolean }
  const open = signal(false)
  const more = signal(false)
  return (
    <>
      <Button testID="open" onPress={() => open.set(true)}>打开</Button>
      <Text testID="made">{JSON.stringify(made())}</Text>
      <Text testID="alive">{JSON.stringify(alive())}</Text>
      <Dialog
        testID="dialog"
        open={open()}
        onClose={() => open.set(false)}
        title="导入"
        role={params.alert ? 'alertdialog' : 'dialog'}
        header={params.alert ? undefined : <Probe name="header" />}
        footer={<Probe name="footer" />}
      >
        <Probe name="body" />
        {() => (more() ? <Probe name="more" /> : null)}
        {() => <Probe name="steady" />}
        <Button testID="more" onPress={() => more.set(!more())}>更多</Button>
      </Dialog>
    </>
  )
}

const steps = ['a', 'b', 'c'].map((id, i) => ({ id, testID: id, time: `10:0${i}`, content: `第 ${i + 1} 条` }))

/** 左边一个 Timeline 三项，右边一行一个 Timeline：两边的圆点、连线、行高应当一样 */
function Timelines() {
  const params = host.params as { size?: 'sm' | 'md'; start?: boolean }
  const common = () => ({ size: params.size, timePlacement: params.start ? ('start' as const) : ('top' as const), timeWidth: 40 })
  return (
    <View class="flex-row gap-6">
      <View class="w-50"><Timeline {...common()} items={steps} /></View>
      <View class="w-50">
        <Each of={steps} key={(step) => step.id}>
          {(step, index) => <Timeline {...common()} continues={index() < steps.length - 1} items={[{ ...step(), testID: `row-${step().id}` }]} />}
        </Each>
      </View>
      <View class="w-50"><Timeline {...common()} continues collapseAfter={2} items={steps.map((step) => ({ ...step, testID: `fold-${step.id}` }))} testID="fold" /></View>
    </View>
  )
}

/** 记住光标，点按钮把变量插到离开时的位置 */
function Selection() {
  const params = host.params as { multiline?: boolean }
  const value = signal('你好客户')
  const log = signal<string[]>([])
  const focused = signal(false)
  let node: InputRef | undefined
  let button: ViewRef | undefined
  let last: FieldSelection | undefined
  const insert = () => {
    const at = last ?? { start: value().length, end: value().length }
    node?.focus()
    node?.setSelection(at.start, at.end)
    node?.insertText('{name}')
  }
  return (
    <View class="gap-3">
      <TextField
        testID="field"
        accessibilityLabel="主题"
        multiline={params.multiline}
        value={value()}
        onChange={(next) => value.set(next)}
        inputRef={(ref) => (node = ref)}
        onFocus={() => focused.set(true)}
        onBlur={() => focused.set(false)}
        onSelectionChange={(at) => {
          last = at
          log.set([...log(), `${at.start}-${at.end}`])
        }}
      />
      <Button testID="insert" viewRef={(ref) => (button = ref)} onPress={insert}>插入变量</Button>
      <Button testID="away" onPress={() => button?.focus()}>焦点给插入变量</Button>
      <Button testID="park" onPress={() => node?.setSelection(2, 2)}>没焦点时挪光标</Button>
      <Button testID="focus" onPress={() => node?.focus()}>回到输入框</Button>
      <Button testID="reset" onPress={() => value.set('外面改的一句很长的话')}>外面改值</Button>
      <Text>{focused() ? '正在输入' : '已离开'}</Text>
      <Text testID="log">{log().at(-1) ?? '-'}</Text>
      <Button testID="select" onPress={() => {
        node?.focus()
        node?.setSelection(1, 3)
      }}>选中两个字</Button>
    </View>
  )
}

/** 五种语义色、五种系列色，各有实色和淡一档 */
const TONES = [
  ...(['brand', 'neutral', 'success', 'warning', 'destructive'] satisfies ChartTone[]).flatMap((tone) => [tone, { tone, soft: true }]),
  ...([1, 2, 3, 4, 5] satisfies ChartSeries[]).flatMap((series) => [{ series }, { series, soft: true }]),
]
const PARTS: ChartPart[] = ['fill', 'link', 'line']

/** 每种颜色画一个节点和一条带子；class 写在下面的隐藏文字里给用例看 */
function Tones() {
  const rows = [...TONES, ...TONES].map((tone, i) => ({ tone, key: `${tone}-${i}` }))
  return (
    <View class="gap-2">
      <Text testID="classes">{JSON.stringify(TONES.map((tone) => PARTS.map((part) => chartClass(tone, part))))}</Text>
      <Plot testID="plot" data={rows} class="w-90 bg-card" style={{ height: 420 }} accessibilityLabel="去向">
        <Sankey<(typeof rows)[number]>
          links={TONES.map((_, i) => ({ source: i, target: i + TONES.length, value: 1 }))}
          iterations={0}
          nodeWidth={20}
          nodePadding={8}
          nodeClass={(row) => chartClass(row.tone)}
          linkClass={(link) => chartClass(TONES[link.source], 'link')}
        />
      </Plot>
    </View>
  )
}

mount(() => {
  const params = host.params as { show: 'dialog' | 'timeline' | 'selection' | 'tones' }
  return (
    <View class="flex-1 bg-background p-4 gap-3">
      {params.show === 'dialog' ? <Dialogs /> : params.show === 'timeline' ? <Timelines /> : params.show === 'selection' ? <Selection /> : <Tones />}
    </View>
  )
})
