import { View, Text, host, mount, platform, signal } from 'nsh'
import { Button, StatCard } from 'nacre-ui'
import type { StatDelta } from 'nacre-ui'

const delta = signal<StatDelta | undefined>({ label: '上涨 5%', trend: 'up' })
host.on('change', (next) => delta.set(next ? next as StatDelta : undefined))

type NodeBox = {
  querySelector(selector: string): NodeBox | null
  getAttribute(key: string): string | null
  getBoundingClientRect(): { x: number; y: number; width: number; height: number }
  textContent: string
}
type WebWindow = {
  document: { querySelector(selector: string): NodeBox | null; querySelectorAll(selector: string): ArrayLike<NodeBox> }
  requestAnimationFrame(cb: () => void): number
}
const up: StatDelta = { label: '上涨 5%', trend: 'up' }
const down: StatDelta = { label: '下跌 5%', trend: 'down' }
const trace = signal('')
// 网页不支持暂停时钟。在同源测试页每次绘制前取样，两帧后反向，不等读屏名称。
function play() {
  const web = (globalThis as unknown as { parent: WebWindow }).parent
  const doc = web.document
  const byId = (id: string) => doc.querySelector(`[data-testid="${id}"]`)
  const picture = (id: string) => byId(id)?.querySelector('img')?.getAttribute('src')
  const first = picture('tile-trending-up')
  const read = (id: string) => {
    const arrow = (way: string) => Array.from(doc.querySelectorAll(`[data-testid="${id}-trending-${way}"]`), (node) => node.getBoundingClientRect().width)
    const positions = ['', '-value', '-trend', '-delta'].map((key) => {
      const rect = byId(id + key)?.getBoundingClientRect()
      return rect && [rect.x, rect.y, rect.width, rect.height]
    })
    const source = picture(id + '-trending-up') ?? picture(id + '-trending-down')
    const image = !source || !first ? undefined : source === first ? 'up' : 'down'
    return { image, up: arrow('up'), down: arrow('down'), label: byId(id)?.getAttribute('aria-label'), text: byId(id + '-delta')?.textContent, positions }
  }
  const shots: ReturnType<typeof read>[][] = []
  const start = Date.now()
  const step = () => {
    shots.push(['tile', 'tray', 'icon'].map(read))
    const i = shots.length
    if (i === 1 || i === 5 || i === 7) delta.set(down)
    if (i === 3) delta.set(up)
    if (i < 8 || Date.now() - start < 400) web.requestAnimationFrame(step)
    else trace.set(JSON.stringify(shots))
  }
  web.requestAnimationFrame(step)
}

mount(() => (
  <View class="flex-1 p-4 gap-4 bg-background">
    <View class="flex-row gap-3">
      <StatCard testID="tile" title="数量" value="50" delta={delta()} onPress={() => {}} />
      <StatCard testID="tray" variant="tray" title="数量" value="50" delta={delta()} onPress={() => {}} />
      <StatCard testID="icon" icon="clock" title="数量" value="50" delta={delta()} onPress={() => {}} />
    </View>
    <If when={platform.os === 'web'}>
      <View class="flex-row gap-2">
        <Button testID="play" onPress={play}>连续切换</Button>
        <Button testID="flat" onPress={() => delta.set({ label: '持平' })}>持平</Button>
        <Button testID="clear" onPress={() => delta.set(undefined)}>清空</Button>
        <Button testID="restore" onPress={() => delta.set(up)}>恢复</Button>
      </View>
      <Text testID="trace" class="truncate">{trace()}</Text>
    </If>
  </View>
))
