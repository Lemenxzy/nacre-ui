import { Text, View, host, mount, signal } from 'nsh'
import { Document, Paragraph, RichEditorPlugin, createRichEditor, defineExtension } from 'nsh/base'
import type { RichTransactionJSON } from 'nsh/base'
import { FixedTextField } from 'nacre-ui'
import type { FixedTextValue } from 'nacre-ui'

/**
 * 界面脚本忙的时候，按键会攒着一起到。按键和编辑器都是真的，这里只把编辑器交来的改动和截住的 ⌘Delete 扣下再放行。
 * 打进第一个字之后开始数，先照常放行 `pass` 笔，用来摆好光标。之后两种放法：
 * `hold`：攒够这么多笔，隔一会儿一次放完；
 * `lag`：第 i 笔按下时前面还剩几笔没放（JSON 数组），时钟换成计数器，结果和按得多快无关
 */
const hold = Number(host.params.hold ?? 0)
const lag: number[] | null = host.params.lag ? JSON.parse(String(host.params.lag)) : null
let pass = Number(host.params.pass ?? 0)
let arrived = 0
let tick = 1
if (lag) Date.now = () => tick++

const queue: (() => void)[] = []
const state = signal<'等第一个字' | '扣着' | '都到了'>('等第一个字')
const settle = (keep: number) => {
  while (queue.length > keep) queue.shift()!()
}

const take = (run: () => void) => {
  if (state() !== '扣着' || pass-- > 0) return run()
  queue.push(run)
  arrived += 1
  if (lag) {
    settle(lag[arrived] ?? 0)
    if (arrived === lag.length) state.set('都到了')
  } else if (arrived === hold) {
    // 脚本缓过来总在最后一个键之后
    setTimeout(() => {
      settle(0)
      state.set('都到了')
    }, 30)
  }
}

const text = defineExtension({ name: 'text', node: { group: 'inline' } })
const proto = Object.getPrototypeOf(createRichEditor({ extensions: [Document, Paragraph, text] }))
const original = Object.getOwnPropertyDescriptor(proto, 'dispatchTransaction')!
Object.defineProperty(proto, 'dispatchTransaction', {
  ...original,
  set(handler: ((tr: RichTransactionJSON) => void) | null) {
    original.set!.call(this, handler && ((made: RichTransactionJSON) => {
      const tr = lag ? { ...made, time: tick++ } : made
      take(() => handler(tr))
    }))
  },
})
const captureKeys = RichEditorPlugin.prototype.captureKeys
RichEditorPlugin.prototype.captureKeys = function (names, handler) {
  return captureKeys.call(this, names, names.includes('Meta-Delete') ? (key) => take(() => handler(key)) : handler)
}

const value = signal<FixedTextValue>({ before: String(host.params.before ?? 'ab'), after: String(host.params.after ?? 'cd') })
const changed = (next: FixedTextValue) => {
  value.set(next)
  if (state() === '等第一个字') state.set('扣着')
}

mount(() => (
  <View class="flex-1 gap-3 bg-background p-4">
    <FixedTextField testID="field" fixedText="转人工" accessibilityLabel="句子" value={value()} onChange={changed} />
    <Text testID="value">{`${value().before}|${value().after}`}</Text>
    <Text>{state()}</Text>
  </View>
))
