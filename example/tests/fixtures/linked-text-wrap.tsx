import { Text, View, mount, signal } from 'nsh'
import { LinkStop } from '../../../src/linkStop'

// 同一段话排两遍：a 里链接是普通文字片段，b 里带停靠点。40 种宽度，记下每行的字，测试里比
const TEXTS = [
  ['开户要带的资料（', '开户资料清单', '），来之前先看一遍，还有疑问可以打电话。'],
  ['开户资料见', 'example.com/help/account-opening-documents', '，还有疑问可以看常见问题。'],
  ['Read the list (', 'Account Opening Documents', '), then call us before Friday.'],
  ['ご不明な点は「', 'よくある質問', '」をご覧ください。'],
  ['更多见《', '服务协议', '》，签之前请看完。'],
] as const
const WIDTHS = Array.from({ length: 40 }, (_, i) => 60 + i * 9)
const lines: Record<string, string[]> = {}
const count = signal(0)

const Paragraph = (props: { text: number; width: number; stop: boolean }) => {
  const [before, link, after] = TEXTS[props.text]!
  const key = `${props.text}/${props.width}/${props.stop ? 'b' : 'a'}`
  return (
    <Text
      class="text-body text-foreground"
      style={{ width: props.width }}
      onTextLayout={(e) => {
        lines[key] = e.lines.map((line) => line.text.replace(/[\uFFFC\u2060]/g, ''))
        count.set(Object.keys(lines).length)
      }}
    >
      {before}
      <Text class="underline">
        {link}
        {props.stop ? <LinkStop label={link} onPress={() => {}} onFocus={() => {}} /> : null}
      </Text>
      {after}
    </Text>
  )
}

mount(() => (
  <View class="flex-1 bg-background">
    <Text testID="lines">{count() === TEXTS.length * WIDTHS.length * 2 ? JSON.stringify(lines) : ''}</Text>
    <View class="flex-row flex-wrap gap-1">
      {TEXTS.flatMap((_, text) => WIDTHS.flatMap((width) => [<Paragraph text={text} width={width} stop={false} />, <Paragraph text={text} width={width} stop />]))}
    </View>
  </View>
))
