import { Text, View, mount, signal } from 'nsh'
import { Activity, Button, IconSwap } from 'nacre-ui'
import type { ColorToken, IconName } from 'nacre-ui'

const name = signal<IconName | undefined>('copy')
const color = signal<ColorToken>('muted-foreground')
const late = signal(false)
const shown = signal(true)
const to = (next: IconName | undefined, tint: ColorToken = 'muted-foreground') => () => { name.set(next); color.set(tint) }

mount(() => (
  <View class="flex-1 p-4 gap-4 bg-background">
    <View class="flex-row gap-2">
      <Button testID="check" onPress={to('check', 'success-text')}>勾</Button>
      <Button testID="copy" onPress={to('copy')}>复制</Button>
      <Button testID="star" onPress={to('star')}>空心</Button>
      <Button testID="star-filled" onPress={to('star-filled')}>实心</Button>
      <Button testID="loader" onPress={to('loader')}>转圈</Button>
      <Button testID="none" onPress={to(undefined)}>空着</Button>
      <Button testID="blink" onPress={() => { name.set(undefined); name.set('check') }}>先空再勾</Button>
      <Button testID="tint" onPress={() => color.set('foreground')}>只换颜色</Button>
      <Button testID="late" onPress={() => late.set(true)}>挂一枚</Button>
      <Button testID="hide" onPress={() => shown.update((v) => !v)}>切走</Button>
    </View>
    <View testID="row" class="flex-row items-center gap-2 self-start">
      <IconSwap testID="swap" name={name()} size={16} color={color()} />
      <Text testID="after" class="text-body text-foreground">后面的字</Text>
      <If when={late()}><IconSwap testID="late-swap" appear name="loader" size={16} /></If>
    </View>
    <View class="h-6">
      <Activity active={shown()}><IconSwap testID="paged" name={name()} size={16} accessibilityLabel="状态" /></Activity>
    </View>
  </View>
))
