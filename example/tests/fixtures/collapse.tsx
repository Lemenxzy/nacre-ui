import { Text, View, host, keymap, mount, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Collapse, Disclosure, DisclosureContent, whenActive } from 'nacre-ui'
import type { DisclosureProps, DisclosureSize } from 'nacre-ui'

const a = signal(false), b = signal(true), c = signal(false), d = signal(false), e = signal(false)
let made = 0
const Late = () => {
  made += 1
  return <Text testID="late" class="text-body text-foreground">{`第 ${made} 次挂上`}</Text>
}
const hits = signal(0)
/** 内容里绑在应用上的键，表格、播放器都这样绑 */
const Keyed = () => {
  whenActive(() => keymap.bind('j', () => hits.update((n) => n + 1)))
  return <Button testID="owned-inside" onPress={() => hits.update((n) => n + 100)}>里面的按钮</Button>
}
// 不碰指针就把它收起：真窗口里点一下别处，焦点先被点走了
keymap.bind('k', () => a.update((x) => !x))
keymap.bind('l', () => b.update((x) => !x))
let apart: ViewRef | undefined
/** 外面再包一层：没给内容时，传进去的就是空的 */
const Wrapped = (props: { open: boolean; onPress: () => void; children?: DisclosureProps['children'] }) => <Disclosure testID="hollow" title="包了一层" expanded={props.open} onPress={props.onPress}>{props.children}</Disclosure>
const sizes: (DisclosureSize | undefined)[] = [undefined, 'xs', 'sm', 'md', 'lg']

/** 每种尺寸 × 箭头两头 × 有没有前置图标：内容和标题文字左边对齐 */
const Sizes = () => (
  <View class="flex-1 flex-row flex-wrap gap-2 bg-background">
    {sizes.flatMap((size) => (['start', 'end'] as const).flatMap((chevron) => [false, true].map((leading) => (
      <Disclosure class="w-40" title={`标题${size ?? ''}${chevron}${leading}`} size={size} chevron={chevron} leading={leading ? <View class="w-3.5 h-3.5" /> : undefined} expanded onPress={() => {}}>
        <Text class="text-body text-foreground">{`内容${size ?? ''}${chevron}${leading}`}</Text>
      </Disclosure>
    ))))}
  </View>
)

const Page = () => (
  <View class="flex-1 p-4 bg-background">
    <Disclosure testID="owned" title="内容写在里面" expanded={a()} onPress={() => a.update((x) => !x)}>
      <View testID="owned-body" class="h-20"><Late /><Keyed /></View>
    </Disclosure>
    {/* 一块黑的，真窗口里认它画在哪 */}
    <View testID="below" class="h-4 bg-foreground" />
    <Disclosure testID="apart" title="内容接在下面" expanded={b()} onPress={() => b.update((x) => !x)} viewRef={(node) => { apart = node }} />
    <DisclosureContent open={b()} returnFocus={() => apart} class="pt-1"><View testID="apart-body" class="h-10"><Button testID="inside">里面的按钮</Button></View></DisclosureContent>
    <Disclosure testID="plain" title="自己接 If" expanded={c()} onPress={() => c.update((x) => !x)} />
    <If when={c()}><DisclosureContent><Text testID="plain-body" class="text-body text-foreground">直接出现</Text></DisclosureContent></If>
    <Collapse testID="alone" open={d()}><View testID="alone-body" class="h-6" /></Collapse>
    <Button testID="toggle-alone" onPress={() => d.update((x) => !x)}>单独一块</Button>
    <View testID="wrapped"><Wrapped open={e()} onPress={() => e.update((x) => !x)} /></View>
    <Text testID="hits" class="text-body text-foreground">{String(hits())}</Text>
  </View>
)

mount(() => (host.params.kind === 'sizes' ? <Sizes /> : <Page />))
