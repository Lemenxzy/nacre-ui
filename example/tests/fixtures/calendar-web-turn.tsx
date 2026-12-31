import { Text, View, cleanup, mount, platform, signal } from 'nsh'
import { Button, SkinnedCalendar } from 'nacre-ui'

// nsh test --target web 的同源测试页里，夹具运行在单独的子框架，日期实际画在宿主页上。
type Cell = {
  parentElement: Cell
  dispatchEvent(event: unknown): void
  getAttribute(name: string): string
  getBoundingClientRect(): { x: number; y: number }
  getAnimations(): { transitionProperty?: string; currentTime: number | null; playState: string }[]
  querySelector(selector: string): Cell | null
}
type HostWindow = {
  PointerEvent: new (type: string, init: object) => unknown
  requestAnimationFrame(cb: () => void): number
  cancelAnimationFrame(id: number): void
  document: { querySelector(selector: string): Cell | null }
  getComputedStyle(element: Cell): { opacity: string }
}

// 从当月 15 日首次画出开始逐帧量，过渡结束后交给断言。不能只等终点，旧版一开始就在终点。
function sample() {
  const dom = (globalThis as unknown as { parent: HostWindow }).parent
  // 用按钮中心发一对指针事件，不依赖测试进程和浏览器之间往返的耗时。
  const interrupt = (forward: boolean) => {
    const button = dom.document.querySelector(forward ? '[aria-label="下一页日历"]' : '[aria-label="上一页日历"]')!
    const { x, y } = button.getBoundingClientRect()
    for (const type of ['pointerdown', 'pointerup']) {
      button.dispatchEvent(new dom.PointerEvent(type, { bubbles: true, pointerId: 1, pointerType: 'mouse', button: 0, buttons: type === 'pointerdown' ? 1 : 0, clientX: x + 14, clientY: y + 14 }))
    }
  }
  let current: string | undefined
  let samples: number[][] | undefined
  const step = () => {
    const calendar = dom.document.querySelector('[data-testid="month"]')
    const day = calendar?.querySelector('[aria-label$="-15"]')
    if (calendar && day) {
      const month = day.getAttribute('aria-label').slice(6, 7)
      if (month !== current) {
        current = month
        samples = []
      }
      if (samples) {
        const row = day.parentElement
        const x = row.getBoundingClientRect().x - calendar.getBoundingClientRect().x
        const opacity = Number(dom.getComputedStyle(row).opacity)
        samples.push([x, opacity])
        if (armed && x > 0 && x < 8 && opacity < 1) {
          // 让浏览器告诉我们旧位移仍在播，尾段连翻不能按发送指令后的墙钟猜。
          const active = row.getAnimations().find((a) => a.transitionProperty === 'transform' && a.playState === 'running')
          const at = active?.currentTime
          if (at != null && at >= (armed === 'early' ? 0 : 165) && at < 200) {
            interruptedAt = at
            const forward = armed === 'next'
            armed = undefined
            interrupt(forward)
          }
        }
        if (samples.length >= 3 && !row.getAnimations().length && x === 0 && opacity === 1) {
          trace.set(JSON.stringify({ month, samples, interruptedAt }))
          samples = undefined
        }
      }
    }
    frame = dom.requestAnimationFrame(step)
  }
  let frame = dom.requestAnimationFrame(step)
  cleanup(() => dom.cancelAnimationFrame(frame))
}

let armed: 'early' | 'next' | 'back' | undefined
let interruptedAt: number | undefined
function arm(turn: typeof armed) {
  armed = turn
  interruptedAt = undefined
  trace.set('')
}
const trace = signal('')
const value = signal('2026-03-15')
const changes = signal(0)
mount(() => {
  if (platform.os === 'web') sample()
  return (
    <View class="flex-1 p-4 items-start bg-background">
      <SkinnedCalendar testID="month" value={value()} onChange={(next) => { value.set(String(next)); changes.update((n) => n + 1) }} />
      <View class="flex-row">
        <Button testID="reverse" onPress={() => arm('early')}>途中折返</Button>
        <Button testID="next" onPress={() => arm('next')}>尾段继续</Button>
        <Button testID="back" onPress={() => arm('back')}>尾段折返</Button>
      </View>
      <Text testID="os">{platform.os}</Text>
      <Text testID="selection">{value()} {changes()}</Text>
      <Text testID="trace">{trace()}</Text>
    </View>
  )
})
