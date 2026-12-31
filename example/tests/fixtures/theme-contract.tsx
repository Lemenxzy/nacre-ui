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
  function customize(legacy: boolean) {
    const strip = (colors: typeof theme.cssVars.light) => {
      const next = { ...colors, 'destructive-text': '#991234' }
      for (const name of Object.keys(next)) {
        if (legacy ? name.startsWith('danger-action') : name === 'danger-action-deep') Reflect.deleteProperty(next, name)
      }
      return next
    }
    setTheme({ cssVars: { ...theme.cssVars, light: strip(theme.cssVars.light), dark: strip(theme.cssVars.dark) } })
    check()
  }
  check()
  return <View>
    <Button testID="legacy" onPress={() => customize(true)}>Legacy</Button>
    <Button testID="partial" onPress={() => customize(false)}>Partial</Button>
    <Button testID="danger" tone="destructive" onPress={() => {}}>Delete</Button>
    <Button testID="remove" onPress={removeTile}>Remove tile</Button>
    <Button testID="check" onPress={check}>Check</Button>
    <Text>{result()}</Text>
  </View>
})
