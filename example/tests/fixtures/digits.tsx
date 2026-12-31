import { Text, View, mount, signal } from 'nsh'
import { Activity, Button, Digits, TEXT_SIZE } from 'nacre-ui'

const value = signal('1,286')
/** 数字外面还有别的字的 */
const mixed = signal('第 9 页')
const shown = signal(true)
const set = (next: string) => () => value.set(next)

mount(() => (
  <View class="flex-1 p-4 gap-4 bg-background">
    <View class="flex-row gap-2">
      <Button testID="next" onPress={set('1,287')}>加一</Button>
      <Button testID="carry" onPress={set('1,300')}>进位</Button>
      <Button testID="longer" onPress={set('10,000')}>多一位</Button>
      <Button testID="back" onPress={set('1,286')}>回去</Button>
    </View>
    <View class="flex-row items-center self-start">
      <Digits testID="count" value={value()} textClass={`${TEXT_SIZE.body} text-foreground`} />
      <Text testID="after" class="text-body text-foreground">条</Text>
    </View>
    <View class="flex-row flex-wrap gap-2">
      {(['第 10 页', '3 / 9', '3 / 10', '99', '99+', '1.5', '1.25', '19', '20', '1', '1.2', '3', '-2', '-3', '1,234', '1,235', '3-12', '3-13'] as const).map((text) => <Button testID={`to-${text}`} onPress={() => mixed.set(text)}>{text}</Button>)}
      <Button testID="hide" onPress={() => shown.update((v) => !v)}>切走</Button>
    </View>
    <View class="h-6">
      <Activity active={shown()}><Digits class="self-start" testID="mixed" value={mixed()} textClass={`${TEXT_SIZE.body} text-foreground`} /></Activity>
    </View>
  </View>
))
