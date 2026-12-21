import { Button, assertTheme } from 'nacre-ui'
import { Text, View, mount, setTheme, signal } from 'nsh'
import theme from 'nacre-ui/theme.json'

mount(() => {
  const result = signal('')
  function check() {
    try {
      assertTheme()
      result.set('complete')
    } catch (error) {
      result.set(String(error))
    }
  }
  function removeTile() {
    const light = { ...theme.cssVars.light }
    const dark = { ...theme.cssVars.dark }
    Reflect.deleteProperty(light, 'tile-top')
    Reflect.deleteProperty(dark, 'tile-top')
    setTheme({ cssVars: { ...theme.cssVars, light, dark } })
    check()
  }
  check()
  return <View><Button testID="remove" onPress={removeTile}>Remove tile</Button><Button testID="check" onPress={check}>Check</Button><Text>{result()}</Text></View>
})
