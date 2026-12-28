import { View } from 'nsh'

/**
 * 表格底栏的顶线。底栏上移 1pt，最后一行贴底时它的下边线正好在这条线下面；线是半透明的，叠两条会深一倍，
 * 所以先垫一层表格的底再画，只剩这一条。放在底栏里第一个，底栏用 `-mt-px pt-px`。
 */
export function FooterLine() {
  return (
    <View accessible={false} class="absolute top-0 left-0 right-0 h-px bg-background">
      <View class="h-px bg-border" />
    </View>
  )
}
