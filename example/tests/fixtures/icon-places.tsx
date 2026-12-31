import { Text, View, cleanup, host, mount, signal } from 'nsh'
import { Button, ChoiceChip, CopyText, IconButton, MOTION, QueryTable, RevealableValue, SPRING, SelectTrigger, SortMenu, StatusIcon, TRANSITION, ToolbarButton } from 'nacre-ui'
import type { QuerySort } from 'nacre-ui'
import { icons, watch } from './watch-icons'

const on = signal(false)
const toggle = () => on.update((v) => !v)
const sort = signal<QuerySort | null>(null)
const columns = [{ key: 'count', title: '次数', sortable: true, width: 160 }]

// 无窗口量不到缩放和转角，记下这次交互用了几次配方
const plays = signal(0)
function countRecipe(recipes: object, key: string) {
  const original = Object.getOwnPropertyDescriptor(recipes, key)!
  Object.defineProperty(recipes, key, {
    get() {
      plays.update((n) => n + 1)
      return original.get ? original.get.call(recipes) : original.value
    },
  })
  cleanup(() => Object.defineProperty(recipes, key, original))
}

function Example() {
  switch (host.params.place) {
    case 'chip':
      watch('plus', 'check')
      return <ChoiceChip testID="chip" label="待办" checked={on()} onChange={on.set} />
    case 'sort':
      watch('chevron-up', 'chevron-down', 'chevrons-up-down')
      sort.set({ key: 'count', direction: 'descending' })
      return <SortMenu testID="sort" variant="icon" sort={sort()} columns={columns} onChange={sort.set} />
    case 'table':
      watch('chevron-up', 'chevron-down', 'chevrons-up-down')
      return <QueryTable testID="table" columns={columns} rows={[{ count: '3' }]} sort={sort()} onSortChange={sort.set} />
    case 'eye':
      watch('eye', 'eye-off')
      return <RevealableValue testID="phone" masked={!on()} value={on() ? '1234' : '1**4'} onChange={toggle} />
    case 'indicator':
      watch('eye', 'eye-off')
      return <View class="gap-3 items-start">
        <RevealableValue variant="indicator" testID="phone" masked={!on()} value={on() ? '1234' : '1**4'} />
        <Button testID="change" onPress={toggle}>切换明文</Button>
      </View>
    case 'status':
      watch('info-filled', 'circle-check-filled')
      return <View class="gap-3 items-start">
        <StatusIcon testID="status" tone={on() ? 'success' : 'info'} label={on() ? '已完成' : '处理中'} />
        <Button testID="change" onPress={toggle}>切换状态</Button>
      </View>
    case 'panel':
      watch('chevron-down', 'chevron-up')
      countRecipe(SPRING, 'crispFast')
      return <View class="gap-3 items-start">
        <SelectTrigger testID="panel" opens="panel" value="日期" expanded={on()} />
        <Button testID="change" onPress={toggle}>开合</Button>
      </View>
    case 'toolbar':
      watch('star', 'star-filled')
      return <ToolbarButton testID="toolbar" icon="star" pressedIcon="star-filled" pressed={on()} label="收藏" onPress={toggle} />
    case 'ask':
      watch('ai-chat', 'ai-chat-filled')
      countRecipe(MOTION, 'toggle')
      return <IconButton testID="ask" icon={on() ? 'ai-chat-filled' : 'ai-chat'} pressed={on()} label="提问" onPress={toggle} />
    case 'same':
      countRecipe(MOTION, 'toggle')
      return <IconButton testID="same" icon="star" pressedIcon="star" pressed={on()} label="收藏" onPress={toggle} />
    case 'chrome':
      countRecipe(TRANSITION, 'state')
      return <IconButton testID="chrome" surface="chrome" icon="star" label={on() ? '取消收藏' : '收藏'} onPress={toggle} />
    case 'star':
      watch('star', 'star-filled')
      return <IconButton testID="star" icon="star" pressedIcon="star-filled" pressed={on()} label="收藏" onPress={toggle} />
    case 'loading':
      watch('refresh', 'loader')
      return <View class="gap-3 items-start">
        <IconButton testID="refresh" icon="refresh" loading={on()} label="刷新" onPress={toggle} />
        <Button testID="change" onPress={toggle}>刷新完了</Button>
      </View>
    default:
      watch('copy', 'check')
      return <CopyText testID="copy" value="A123"><Text class="text-body text-foreground">A123</Text></CopyText>
  }
}

mount(() => (
  <View class="flex-1 p-4 gap-3 bg-background" classList={{ 'items-start': host.params.place !== 'table' }}>
    <Text testID="icons">{icons().join(' ')}</Text>
    <Example />
    <Text testID="plays">{String(plays())}</Text>
  </View>
))
