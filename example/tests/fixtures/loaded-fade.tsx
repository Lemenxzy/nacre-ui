import { Text, View, cleanup, host, mount, signal } from 'nsh'
import type { MotionSpec } from 'nsh'
import { LOOP_STYLE } from '../../../src/motionTokens'
import { Activity, Button, ChartFrame, ChoiceList, Combobox, MOTION, StatStrip } from 'nacre-ui'

const state = signal<'ready' | 'loading' | 'refresh' | 'empty'>('ready')
const loading = () => state() === 'loading' || state() === 'refresh'
const ready = () => state() === 'ready' || state() === 'refresh'
const options = () => ready() ? [{ label: '林嘉怡', value: 'lin' }] : []
const count = signal('12')
const value = () => ready() ? count() : undefined
const picked = signal<string[]>([])
const active = signal(true)

// 每次只放一个组件。开始淡入时记下这次读到的配方，照常交给动画播放
function watchFade() {
  const plays = signal<MotionSpec[]>([])
  const original = Object.getOwnPropertyDescriptor(MOTION, 'fadeIn')!
  Object.defineProperty(MOTION, 'fadeIn', {
    get() {
      const spec: MotionSpec = original.get!.call(MOTION)
      plays.update((list) => [...list, spec])
      return spec
    },
  })
  cleanup(() => Object.defineProperty(MOTION, 'fadeIn', original))
  return plays
}

function Example() {
  switch (host.params.kind) {
    case 'list':
      return <ChoiceList testID="list" height={92} options={options()} loading={loading()} value={picked()} onChange={(v) => picked.set(v)} placeholder="搜索" emptyText="无匹配" />
    case 'combo':
      return <Combobox testID="combo" searchable={false} minWidth={240} options={options()} loading={loading()} value={[]} onChange={(v) => picked.set(v)} onDone={() => {}} />
    case 'tile':
      return <StatStrip fill items={[{ testID: 'tile', label: '接待量', value: value(), note: '人' }, { testID: 'other', label: '在线', value: '8' }]} />
    case 'inline':
      return <StatStrip variant="inline" items={[{ testID: 'inline', label: '排队', value: value(), note: '人' }]} />
    case 'chart':
      return (
        <ChartFrame testID="frame" class="h-24" state={ready() ? 'ready' : loading() ? 'loading' : 'empty'}>
          <View testID="chart" accessible role="image" accessibilityLabel={`接待量 ${count()}`} class="flex-1 bg-muted" />
        </ChartFrame>
      )
  }
}

mount(() => {
  const plays = watchFade()
  // 这页的选择列表只有一处循环，挂上灰条时会读帧率
  const loop = signal(false)
  if (host.params.kind === 'list') {
    const original = Object.getOwnPropertyDescriptor(LOOP_STYLE, 'animationFrameRate')!
    Object.defineProperty(LOOP_STYLE, 'animationFrameRate', {
      get() {
        loop.set(true)
        return original.value
      },
    })
    cleanup(() => Object.defineProperty(LOOP_STYLE, 'animationFrameRate', original))
  }
  return (
    <View class="flex-1 p-4 gap-3 bg-background">
      <View class="flex-row gap-2">
        <Button testID="load" onPress={() => state.set('loading')}>从头加载</Button>
        <Button testID="done" onPress={() => state.set('ready')}>取到了</Button>
        <Button testID="refresh" onPress={() => state.set('refresh')}>后台刷新</Button>
        <Button testID="update" onPress={() => { count.set('23'); state.set('ready') }}>更新数字</Button>
        <Button testID="empty" onPress={() => state.set('empty')}>没有结果</Button>
        <Button testID="toggle" onPress={() => active.update((v) => !v)}>切换页面</Button>
      </View>
      <Activity active={active()}><Example /></Activity>
      <Text testID="picked" class="text-body text-foreground">{picked()[0] ?? '未选'}</Text>
      <Text testID="loop">{String(loop())}</Text>
      <Text testID="plays">{String(plays().length)}</Text>
      <Text testID="recipe">{JSON.stringify(plays().at(-1) ?? null)}</Text>
    </View>
  )
})
