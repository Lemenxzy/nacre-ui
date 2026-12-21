import { Text, View, mount, setTheme } from 'nsh'
import type { Theme } from 'nsh'
import { Button, Card, TOUCH_PAGE_TOKENS, TouchGroup, TouchRow, touchStructureTokens } from 'nacre-ui'
import theme from 'nacre-ui/theme.json'

function apply(page: Record<string, string>) {
  const vars = { ...theme.cssVars.theme, ...touchStructureTokens(), ...page }
  setTheme({ cssVars: { ...theme.cssVars, theme: vars } } as Theme)
}

mount(() => {
  apply({})
  return <View class="flex-1 gap-4">
    <TouchGroup title="概览">
      <TouchRow testID="volume" label="接待量" description="今日" />
      <TouchRow label="已解决" />
    </TouchGroup>
    <Card testID="tile" variant="tile"><Text>指标</Text></Card>
    <Button testID="page" onPress={() => apply(TOUCH_PAGE_TOKENS)}>应用数据页主题</Button>
    <Button testID="adjust" onPress={() => apply({ ...TOUCH_PAGE_TOKENS,
      'm-page-inset': '24px', 'm-card-inset': '12px', 'm-row-inset-y': '16px', 'm-tile-shadow': '0px',
    })}>调整</Button>
    <Button testID="restore" onPress={() => apply({})}>恢复</Button>
  </View>
})
