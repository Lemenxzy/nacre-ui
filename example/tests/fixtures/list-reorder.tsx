import { View, host, mount, setTheme } from 'nsh'
import type { Theme } from 'nsh'
import { TOUCH, touchStructureTokens } from 'nacre-ui'
import theme from 'nacre-ui/theme.json'
import { ListReorder } from '../../../docs/pages/list.examples'

// 文档「列表」页的拖动排序示例，单独打开。手机上换成手机的控件高度，密度由 `density` 给
mount(() => {
  if (TOUCH) {
    const size = touchStructureTokens({ radius: 'default', density: host.params.density === 'compact' ? 'compact' : 'default' })
    setTheme({ cssVars: { ...theme.cssVars, theme: { ...theme.cssVars.theme, ...size } } } as Theme)
  }
  return <View class="flex-1 bg-background p-6"><ListReorder /></View>
})
