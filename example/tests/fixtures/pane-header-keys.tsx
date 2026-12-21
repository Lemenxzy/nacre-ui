import { Text, View, mount, signal } from 'nsh'
import { Badge, Button, PaneHeader } from 'nacre-ui'

// PaneHeader 的键盘顺序与 detail 换类型：返回 → 动作 → 关闭，detail 在元素与文字间切换
mount(() => {
  const last = signal('')
  const asText = signal(false)
  return (
    <View class="flex-1 p-4 gap-4 bg-background">
      <View class="w-[420px] border border-border">
        <PaneHeader
          testID="keys"
          size="panel"
          title="客诉工单"
          detail={asText() ? 'CS-0042' : <Badge count={3} />}
          back={{ label: '返回 通话详情', onPress: () => last.set('back') }}
          actions={<Button testID="keys-action" size="sm" variant="secondary" onPress={() => last.set('action')}>刷新</Button>}
          close={{ label: '关闭', shortcut: 'Esc', onPress: () => last.set('close') }}
        />
      </View>
      <Text testID="last">{last()}</Text>
      <Button testID="swap" size="sm" variant="ghost" onPress={() => asText.set(!asText())}>切换</Button>
    </View>
  )
})
