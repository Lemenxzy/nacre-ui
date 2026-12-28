import { View, colorScheme, token } from 'nsh'

/**
 * 凸起控件（描边按钮、凸起的选择框、浮起的键帽）的 1pt 边：绝对定位叠在控件里面的真边框，不占布局；出错时换危险色。
 * 不用 `0 0 0 1px` 的 box-shadow 画：NSH 在 macOS 上把它画成 CALayer 阴影，2x 下边缘化开成三级过渡（ADR 0118）。
 * 颜色：浅 黑 10%（同原环）；深 白 10%：边叠在控件自己的亮底上，原环的 15% 叠出来比原先看到的亮一截。控件线 `input` 在基础主题、中性深色是不透明的暗灰，压在凸起的亮底上会读成一圈暗边，不用它。
 * `radius` 传控件自己的圆角类
 */
export function RaisedEdge(props: { radius: string; invalid?: boolean; testID?: string }) {
  // scale-allow: 凸起边是半透明黑 / 白，主题里没有对应 token（见上）
  const color = () => (props.invalid ? (token('destructive') as string) : colorScheme() === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)')
  return <View testID={props.testID} accessible={false} class={`absolute inset-0 border ${props.radius}`} style={{ borderColor: color(), pointerEvents: 'none' }} />
}
