import '../../gallery/enableTouchPreview'
import { View, mount, setTheme } from 'nsh'
import type { Theme } from 'nsh'
import { SearchField, TextField, touchStructureTokens } from 'nacre-ui'
import theme from 'nacre-ui/theme.json'

setTheme({ cssVars: { ...theme.cssVars, theme: { ...theme.cssVars.theme, ...touchStructureTokens() } } } as Theme)

// 手机四档搜索框，旁边摆同档输入框作对照
mount(() => (
  <View class="flex-1 gap-3 p-4 bg-background">
    {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
      <View class="flex-row gap-3">
        <SearchField class="flex-1" testID={`search-${size}`} accessibilityLabel={`搜索 ${size}`} size={size} value="林" onChange={() => {}} />
        <TextField class="flex-1" testID={`text-${size}`} accessibilityLabel={`输入 ${size}`} size={size} value="林" />
      </View>
    ))}
  </View>
))
