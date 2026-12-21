import { View, mount, setTheme } from 'nsh'
import type { Theme } from 'nsh'
import { FormGroup, FormRow, Switch, TextField, touchStructureTokens } from 'nacre-ui'
import theme from 'nacre-ui/theme.json'

mount(() => {
  setTheme({ cssVars: { ...theme.cssVars, theme: { ...theme.cssVars.theme, ...touchStructureTokens() } } } as Theme)
  return (
    <View class="flex-1 p-4">
      <FormGroup>
        <FormRow testID="row-switch" label="声音提醒" trailing={<Switch testID="switch" accessibilityLabel="声音提醒" checked onChange={() => {}} />} />
        <FormRow testID="row-wide" label="昵称" error="请输入昵称" errorTestID="row-wide-error" trailing={<View class="w-64"><TextField size="md" testID="nickname" value="" invalid onChange={() => {}} /></View>} />
      </FormGroup>
    </View>
  )
})
