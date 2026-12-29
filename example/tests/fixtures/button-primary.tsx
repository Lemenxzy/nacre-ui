import { Button, CheckBox, IconButton } from 'nacre-ui'
import { View, mount, setTheme } from 'nsh'
import theme from 'nacre-ui/theme.json'
import whale from '../../../theme/whale.json'

setTheme({
  cssVars: {
    ...theme.cssVars,
    light: { ...theme.cssVars.light, ...whale.cssVars.light },
    dark: { ...theme.cssVars.dark, ...whale.cssVars.dark },
  },
})

mount(() => (
  <View class="p-6 gap-3 items-start">
    <Button testID="save" variant="primary" onPress={() => {}}>Save</Button>
    <IconButton testID="send" icon="send" variant="primary" label="Send" onPress={() => {}} />
    <CheckBox testID="agree" accessibilityLabel="Agree" checked onChange={() => {}} />
  </View>
))
