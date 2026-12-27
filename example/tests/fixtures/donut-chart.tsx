import { Scroll, Text, View, computed, host, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, ChartLegend, DonutChart, chartPalette, createSeriesColors } from 'nacre-ui'
import type { DonutSegment } from 'nacre-ui'

/** 环形图：和清单联动、环外标签、段多改清单、窄卡、自选颜色。按钮定时 1 秒后换数据，测换数据途中点到的是什么 */
const NAMES = ['网页', '电话', '邮件', '应用内', '微信', '门店', '合作方', '其他渠道']
const seed = (n: number, turn = 0): DonutSegment[] =>
  Array.from({ length: n }, (_, i) => ({ key: `c${i}`, label: NAMES[i] ?? `分类 ${i + 1}`, value: Math.round(640 / (i + 1.6 + ((turn * (i + 3)) % 4))) }))

const turn = signal(0)
const active = signal<string | null>(null)
const opened = signal('无')
const told = signal('无')
const open = (key: string) => opened.set(key)

const DATA: Record<string, [string, number][]> = {
  even: [['a', 50], ['b', 50]],
  seventy: [['a', 70], ['b', 30]],
  swap: [['b', 30], ['a', 70]],
  drop: [['b', 30]],
  speck: [['a', 1], ['b', 999]],
  gone: [['a', 0], ['b', 999]],
  odd: [['constructor', 3], ['toString', 2], ['__proto__', 1]],
}
const small = signal<DonutSegment[]>([])
const load = (name: string) => small.set(DATA[name].map(([key, value]) => ({ key, value, label: key === 'a' ? '甲' : key === 'b' ? '乙' : key })))
load('even')

const linked = computed((): DonutSegment[] => seed(6, turn()))
const colorOf = createSeriesColors(linked)

function Card(props: { title: string; width: number; height?: number; children: JSX.Element }) {
  return (
    <View class="rounded-lg border border-border bg-card px-4 py-3 gap-3" style={{ width: props.width, height: props.height ?? 280 }}>
      <Text class="text-body-lg font-medium text-card-foreground">{props.title}</Text>
      {props.children}
    </View>
  )
}

/** 指针落点：盖在环上（不挡指针），测试把指针移到它上面。turn 是 0–1 圈，从 12 点顺时针 */
function Spot(props: { id: string; turn: number; band: number; right?: number }) {
  return (
    <View class="absolute inset-0 items-center justify-center" style={{ right: props.right ?? 0, pointerEvents: 'none' }}>
      <View testID={props.id} class="relative w-px h-px" style={{ left: Math.sin(props.turn * Math.PI * 2) * props.band, top: -Math.cos(props.turn * Math.PI * 2) * props.band }} />
    </View>
  )
}

mount(() => (
  <View class="flex-1 bg-background">
    <View class="flex-row gap-2 px-4 pt-3 items-center">
      <Button testID="shuffle" size="sm" variant="outline" onPress={() => turn.set(turn() + 1)}>换一组数据</Button>
      <Each of={Object.keys(DATA)}>{(name) => <Button testID={`to-${name()}`} size="sm" variant="ghost" onPress={() => (host.params.now ? load(name()) : setTimeout(() => load(name()), 1000))}>{name()}</Button>}</Each>
      <Text class="text-caption text-foreground">{`打开了 ${opened()}`}</Text>
      <Text class="text-caption text-foreground">{`报过 ${told()}`}</Text>
      <Text class="text-caption text-foreground">{`数据 ${small().map((s) => `${s.key}${s.value}`).join(' ')}`}</Text>
    </View>
    <Scroll class="flex-1" testID="page">
      <View class="flex-row flex-wrap gap-4 p-4 items-start">
        <Card title="和旁边的清单联动" width={560}>
          <View class="flex-1 flex-row items-center gap-6">
            <View>
              <DonutChart
                testID="linked"
                size={168}
                thickness={26}
                segments={linked().map((s) => ({ ...s, color: colorOf(s.key) }))}
                active={active()}
                onActiveChange={(key) => {
                  active.set(key)
                  told.set(key ?? '空')
                }}
                onOpen={open}
                unit="个"
                accessibilityLabel="不满意分类"
              />
              <Spot id="linked-first" turn={0.1} band={70} />
              <Spot id="linked-hole" turn={0.1} band={20} />
            </View>
            <ChartLegend testID="linked-list" class="flex-1 h-full" active={active()} onActiveChange={active.set} onOpen={open} items={linked().map((s) => ({ key: s.key, label: s.label, color: colorOf(s.key), value: `${s.value} 个`, testID: `linked-row-${s.key}` }))} />
          </View>
        </Card>
        <Card title="名称写在环外" width={560}>
          <DonutChart testID="outside" labels="auto" segments={seed(8, turn())} unit="个" onOpen={open} accessibilityLabel="会话来源" />
        </Card>
        <Card title="24 类：改用清单" width={560}>
          <DonutChart testID="many" labels="auto" segments={seed(24, turn())} unit="个" onOpen={open} accessibilityLabel="24 类" />
          <Spot id="many-last" turn={0.995} band={85} right={236} />
        </Card>
        <Card title="自选颜色，其余自动" width={270}>
          <DonutChart testID="chosen" labels="list" segments={seed(4, turn()).map((s) => (s.key === 'c2' ? { ...s, color: '#16a34a' } : s))} accessibilityLabel="自选颜色" />
        </Card>
        <Card title="选的正好是默认色的第一个" width={270}>
          <DonutChart testID="clash" labels="list" segments={seed(4, turn()).map((s) => (s.key === 'c2' ? { ...s, color: chartPalette()[0] } : s))} accessibilityLabel="和默认色一样" />
        </Card>
        <Card title="窄卡" width={230} height={340}>
          <DonutChart testID="narrow" labels="auto" segments={seed(7, turn())} unit="个" accessibilityLabel="窄卡" />
        </Card>
        <Card title="换数据途中" width={270}>
          <DonutChart testID="small" labels="auto" segments={small()} onOpen={open} onActiveChange={(key) => told.set(key ?? '空')} accessibilityLabel="两类" />
          <Spot id="small-spot" turn={0.2} band={44} />
        </Card>
        <Card title="全是 0" width={270}>
          <DonutChart testID="zero" labels="auto" segments={seed(3).map((s) => ({ ...s, value: 0 }))} unit="个" accessibilityLabel="全是 0" />
        </Card>
        <Card title="只读的小环，几段都没给颜色" width={270}>
          <View class="flex-1 items-center justify-center">
            <DonutChart testID="still" segments={seed(3, turn())} accessibilityLabel="只读" />
          </View>
        </Card>
      </View>
    </Scroll>
  </View>
))
