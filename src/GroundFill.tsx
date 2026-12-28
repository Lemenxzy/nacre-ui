import { View } from 'nsh'
import type { ViewStyle } from 'nsh'
import { StateLayerContext, SurfaceToneContext, useSurfaceFill } from './cardSurface'

/**
 * 垫在小圆点下面的一块实心圆，和它压着的底一模一样，读成从头像、图标上抠出一圈（组件标准 5.6）。
 * 底是所在的面；行悬停、按下、选中时再叠行的那一层
 */
export function GroundFill(props: { testID?: string; class?: string; style?: ViewStyle }) {
  const ground = useSurfaceFill()
  const here = SurfaceToneContext()
  const around = StateLayerContext()
  // 行里弹出的浮层是另一块面，行的状态不带过去
  const layer = around?.surface === here ? around : undefined
  return (
    <View testID={props.testID} class={`absolute rounded-full ${props.class ?? ''}`} style={{ ...props.style, ...ground() }}>
      <If when={layer}>
        {(row) => <View testID={props.testID ? `${props.testID}-state` : undefined} class={`absolute inset-0 rounded-full ${row().class}`} classList={row().classList()} />}
      </If>
    </View>
  )
}
