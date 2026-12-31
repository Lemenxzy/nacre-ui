import { Text, View, effect, mount, setTheme, signal } from 'nsh'
import { Button, ConfirmPopover } from 'nacre-ui'
import base from '../../../theme.json'
import { SKINS } from '../color'

// 行尾、批量操作的「删除」在六套皮肤里各是什么颜色：换皮肤由测试按按钮，深浅由测试切
const names = Object.keys(SKINS)
const at = signal(0)

mount(() => {
  effect(() => {
    const { light, dark } = SKINS[names[at()]]
    setTheme({ cssVars: { theme: base.cssVars.theme, light, dark } } as Parameters<typeof setTheme>[0])
  })
  return (
    <View class="flex-1 p-4 gap-4 items-start bg-background">
      <Text testID="skin">{names[at()]}</Text>
      <View class="flex-row gap-2">
        <ConfirmPopover
          testID="confirm"
          trigger={(state) => <Button testID="trigger" labelTestID="trigger-label" size="xs" variant="destructive" viewRef={state.ref} pressed={state.open()}>删除</Button>}
          title="确认删除？"
          confirmLabel="删除"
          cancelLabel="取消"
          onConfirm={() => {}}
        />
        <Button testID="next" onPress={() => at.set((at() + 1) % names.length)}>next</Button>
      </View>
      {(['xs', 'sm'] as const).map((size) => (
        <View class="flex-row gap-2">
          <Button testID={size} labelTestID={`${size}-label`} size={size} variant="ghost" tone="destructive" onPress={() => {}}>删除</Button>
          <Button testID={`${size}-open`} size={size} variant="ghost" tone="destructive" pressed onPress={() => {}}>删除</Button>
          <Button testID={`${size}-flat`} size={size} tone="destructive" onPress={() => {}}>删除</Button>
          <Button testID={`${size}-flat-open`} size={size} tone="destructive" pressed onPress={() => {}}>删除</Button>
        </View>
      ))}
      <Button testID="off" size="xs" variant="ghost" tone="destructive" disabled onPress={() => {}}>删除</Button>
      <Button testID="busy" size="xs" variant="ghost" tone="destructive" loading onPress={() => {}}>删除</Button>
    </View>
  )
})
