import { Text, View, keymap, mount, platform, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Collapse } from 'nacre-ui'

type Node = {
  parentElement: Node | null
  getBoundingClientRect(): { x: number; y: number; width: number; height: number }
  contains(other: Node | null): boolean
}
type Page = {
  getComputedStyle(node: Node): { opacity: string }
  requestAnimationFrame(callback: () => void): void
  document: { querySelector(selector: string): Node; elementFromPoint(x: number, y: number): Node | null; activeElement: Node | null }
}

// 只在同源网页测试页使用。取焦点抵达后的第一帧，不能等动画结束了再量。
mount(() => {
  const frame = signal('')
  const count = signal(0)
  const open = signal(false)
  let opener: ViewRef | undefined
  let bottom: ViewRef | undefined
  const show = () => {
    open.set(true)
    requestAnimationFrame(() => bottom?.focus())
  }
  const sample = () => {
    const page = (globalThis as unknown as { parent: Page }).parent
    page.requestAnimationFrame(() => {
      const doc = page.document
      const action = doc.querySelector('[data-testid="bottom"]')
      const rect = action.getBoundingClientRect()
      const visible = action.contains(doc.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))
      let opaque = true
      for (let node: Node | null = action; node; node = node.parentElement) {
        if (page.getComputedStyle(node).opacity !== '1') opaque = false
      }
      frame.set(opaque && visible && action.contains(doc.activeElement) ? '可见' : '被裁切或失焦')
    })
  }
  keymap.bind('k', () => open.set(false))
  return (
    <View class="flex-1 p-4 bg-background">
      <Button testID="toggle" viewRef={(ref) => { opener = ref }} onPress={show}>展开</Button>
      <Collapse open={open()} returnFocus={() => opener}>
        <View onFocusIn={sample}>
          <View class="h-56" />
          <Button testID="bottom" viewRef={(ref) => { bottom = ref }} onPress={() => count.update((n) => n + 1)}>文末操作</Button>
        </View>
      </Collapse>
      <Button onPress={() => count.update((n) => n + 10)}>下方操作</Button>
      <Text testID="os">{platform.os}</Text>
      <Text testID="frame">{frame()}</Text>
      <Text testID="count">{String(count())}</Text>
    </View>
  )
})
