import { Text, View, keymap, mount, reduceMotion, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Chevron, Collapse, Digits, IconSwap } from 'nacre-ui'

mount(() => {
  const open = signal(false)
  const value = signal(0)
  let opener: ViewRef | undefined
  keymap.bind('k', () => open.update((was) => !was))
  return (
    <View class="flex-1 bg-background p-4 gap-3">
      <View class="flex-row gap-2 items-center">
        <Button testID="show" viewRef={(ref) => { opener = ref }} onPress={() => open.set(true)}>展开</Button>
        <Button testID="hide" onPress={() => open.set(false)}>收起</Button>
        <Digits testID="count" value={open() ? '20' : '19'} />
        <IconSwap testID="swap" name={open() ? 'check' : 'copy'} size={20} accessibilityLabel={open() ? '完成' : '复制'} />
        <Chevron expanded={open()} />
        <Text testID="preference" class="text-body text-foreground">{reduceMotion() ? '减少动态效果' : '正常动效'}</Text>
      </View>
      <Collapse testID="region" open={open()} returnFocus={() => opener}>
        <View class="h-24 bg-card">
          <Button testID="inside" onPress={() => value.update((count) => count + 1)}>正文按钮</Button>
        </View>
      </Collapse>
      <Text testID="below" class="text-body text-foreground">{`点击 ${value()}`}</Text>
    </View>
  )
})
