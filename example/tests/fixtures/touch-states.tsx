import '../../gallery/enableTouchPreview'
import { Text, View, mount, setTheme, signal } from 'nsh'
import type { Theme } from 'nsh'
import { SelectTrigger, TouchSearchField, TouchTrigger, touchStructureTokens } from 'nacre-ui'
import theme from 'nacre-ui/theme.json'

setTheme({ cssVars: { ...theme.cssVars, theme: { ...theme.cssVars.theme, ...touchStructureTokens() } } } as Theme)

// 手机上的触发器外壳和搜索框：三种长相、禁用、新旧属性名，搜索框的各种状态
const pressed = signal(0)
const count = () => pressed.update((n) => n + 1)
const keyword = signal('林嘉怡')
mount(() => (
  <View class="flex-1 gap-5 p-4 bg-background">
    {(['field', 'filled', 'ghost'] as const).map((variant) => (
      <View class="flex-row">
        <TouchTrigger testID={`shell-${variant}`} accessibilityLabel={`语言：${variant}`} onPress={count}>
          <SelectTrigger testID={`face-${variant}`} variant={variant} value="简体中文" />
        </TouchTrigger>
      </View>
    ))}
    <View class="flex-row">
      <TouchTrigger testID="shell-off" disabled accessibilityLabel="语言：简体中文" onPress={count}><SelectTrigger testID="face-off" value="简体中文" /></TouchTrigger>
    </View>
    <View class="flex-row">
      <TouchTrigger testID="shell-both-off" disabled accessibilityLabel="语言：简体中文" onPress={count}><SelectTrigger testID="face-both-off" disabled value="简体中文" /></TouchTrigger>
    </View>
    <View class="flex-row">
      <TouchTrigger testID="shell-old" label="语言：旧名" onPress={count}><SelectTrigger value="旧名" /></TouchTrigger>
      <TouchTrigger testID="shell-both" label="旧名" accessibilityLabel="语言：新名" onPress={count}><SelectTrigger value="新名" /></TouchTrigger>
    </View>
    <Text>{`按了 ${pressed()} 次`}</Text>
    <TouchSearchField testID="search" placeholder="搜索会话" value={keyword()} onChange={keyword.set} />
    <TouchSearchField testID="search-named" accessibilityLabel="搜索客户" placeholder="姓名或手机号" loading value={keyword()} onChange={keyword.set} />
    <TouchSearchField testID="search-off" disabled value="林嘉怡" onChange={keyword.set} />
    <TouchSearchField testID="search-locked" readOnly value="林嘉怡" onChange={keyword.set} />
    <TouchSearchField testID="search-blank" readOnly placeholder="搜索会话" value="" onChange={keyword.set} />
    <TouchSearchField testID="search-bad" invalid value="林" onChange={keyword.set} />
  </View>
))
