import { Text, View, host, mount, setTheme, signal } from 'nsh'
import type { Theme } from 'nsh'
import olo from 'nacre-ui/theme.json'
import { ThemePicker } from 'nacre-ui'
import amber from '../../../theme/amber.json'
import neutral from '../../../theme/neutral.json'
import ocean from '../../../theme/ocean.json'
import rose from '../../../theme/rose.json'
import whale from '../../../theme/whale.json'
import { skinColor } from '../../../src/skinPalette'

const SKINS = { neutral, olo, whale, ocean, rose, amber }
const shown = signal('neutral')
setTheme({ cssVars: neutral.cssVars } as unknown as Theme)
host.on('skin', (name) => {
  const key = String(name) as keyof typeof SKINS
  setTheme({ cssVars: SKINS[key].cssVars } as unknown as Theme)
  shown.set(key)
})

// 换皮肤，看预览取到的浅深两套颜色
mount(() => (
  <View class="flex-1 gap-3 p-6 bg-background">
    <ThemePicker testID="theme" accessibilityLabel="外观" labels={{ light: '浅色', dark: '深色', system: '跟随系统' }} value="light" onChange={() => {}} />
    <Text>{`${shown()}，浅色 ${skinColor('light', 'background').slice(0, 7)} ${skinColor('light', 'primary').slice(0, 7)}，深色 ${skinColor('dark', 'background').slice(0, 7)} ${skinColor('dark', 'primary').slice(0, 7)}`}</Text>
  </View>
))
