import { Text, View, effect, mount, setTheme, signal } from 'nsh'
import { Button, Tag } from 'nacre-ui'
import base from '../../../theme.json'
import { SKINS } from '../color'

// 灰底标签在六套皮肤里各是什么颜色：换皮肤由测试按按钮，深浅由测试切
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
      <Button testID="next" onPress={() => at.set((at() + 1) % names.length)}>next</Button>
      <Tag testID="read" variant="soft" tone="neutral" label="访客" />
      <Tag testID="press" variant="soft" tone="neutral" label="已定位" onPress={() => {}} />
    </View>
  )
})
