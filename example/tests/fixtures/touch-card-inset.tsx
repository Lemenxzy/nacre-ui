// 手机分组：组内边距（m-card-inset）调成 24 时，外层画线的行（touchSeparator + touchCell / separatorByParent）与自画线的行对齐
import '../../gallery/enableTouchPreview'
import { Text, View, mount, setTheme } from 'nsh'
import type { Theme } from 'nsh'
import theme from '../../../theme.json'
import { TouchGroup, TouchRow, touchCell, touchSeparator } from 'nacre-ui'

setTheme({ cssVars: { ...theme.cssVars, theme: { ...(theme.cssVars as any).theme, 'm-card-inset': '24px' } } } as Theme)

mount(() => (
  <View class="flex-1 bg-plane pt-4">
    <TouchGroup>
      <TouchRow testID="row-self" label="自画线的行" />
      <View class={touchSeparator()}>
        <TouchRow testID="row-outer" label="外层画线的行" separatorByParent />
      </View>
      <View class={touchSeparator()}>
        <View testID="cell" class={`${touchCell()} py-3`}><Text testID="cell-text">外层画线的自定义格子</Text></View>
      </View>
      <TouchRow testID="row-last" label="末行" />
    </TouchGroup>
  </View>
))
