import { Text, View, mount, signal } from 'nsh'
import { Button, IconButton, ToolbarButton } from 'nacre-ui'
import type { IconRender } from 'nacre-ui'

const busy = signal(false)
const late = signal(false)
const on = signal(false)
/** 应用自己画的图标：两块实色，各有名字好数 */
const block = (id: string, tint: string): IconRender => (state) => <View testID={id} class={tint} style={{ width: state.size, height: state.size }} />

/** 数画了几次的：每画一次，标识里的号加一 */
let draws = 0
const counted: IconRender = (state) => <View testID={`counted-${(draws += 1)}`} class="bg-foreground" style={{ width: state.size, height: state.size }} />

/** 图标里带字的（币种、文件类型） */
const letter = (text: string): IconRender => () => <Text class="text-caption">{text}</Text>

mount(() => (
  <View class="flex-1 p-4 gap-4 bg-background">
    <View class="flex-row gap-2">
      <Button testID="toggle" onPress={() => busy.update((v) => !v)}>切换</Button>
      <Button testID="more" onPress={() => late.set(true)}>再来一颗</Button>
      <Button testID="press" onPress={() => on.update((v) => !v)}>按下</Button>
    </View>
    <View class="flex-row items-center gap-2 self-start">
      {/* 自己的图标 → 库里的转圈；库里的图标 → 自己的转圈；两头都是自己的 */}
      <IconButton testID="a" label="重做" icon={block('a-own', 'bg-foreground')} loading={busy()} />
      <IconButton testID="b" label="重做" icon="refresh" loading={busy()} loadingIcon={block('b-busy', 'bg-foreground')} />
      <IconButton testID="c" label="重做" icon={block('c-own', 'bg-foreground')} loading={busy()} loadingIcon={block('c-busy', 'bg-foreground')} />
      <Button testID="d" icon={block('d-own', 'bg-foreground')} loading={busy()}>重做</Button>
      <Button testID="end">后面</Button>
    </View>
    {/* 没有加载态的，图标照原来直接画：上面几枚停稳时要和它们在同一处 */}
    <View class="flex-row items-center gap-2 self-start">
      <IconButton testID="plain" label="重做" icon={block('plain-own', 'bg-foreground')} />
      <Button testID="plain-lead" icon={block('plain-lead-own', 'bg-foreground')}>重做</Button>
      <If when={late()}>
        <IconButton testID="late" label="重做" icon={block('late-own', 'bg-foreground')} loading={busy()} />
      </If>
    </View>
    {/* 平常是自己画的、按下换成库里的图标：一次只画一枚 */}
    <View class="flex-row items-center gap-2 self-start">
      <IconButton testID="star" label="收藏" icon={block('star-own', 'bg-foreground')} pressedIcon="star-filled" pressed={on()} />
      <IconButton testID="star-busy" label="收藏" icon={block('star-busy-own', 'bg-foreground')} pressedIcon="star-filled" pressed={on()} loading={false} />
      <ToolbarButton testID="tool" label="收藏" icon={block('tool-own', 'bg-foreground')} pressedIcon="star-filled" pressed={on()} />
      {/* 开着时图标不换，只弹一下 */}
      <IconButton testID="bold" label="加粗" icon={block('bold-own', 'bg-foreground')} pressed={on()} />
      <IconButton testID="counted" label="计数" icon={counted} pressed={on()} disabled={late()} loading={busy()} />
      <Button testID="named" icon={letter('美元')} loading={busy()} loadingIcon={letter('转')}>换汇</Button>
    </View>
  </View>
))
