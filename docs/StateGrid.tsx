import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'

export type StateGridRow = { label: string; cells: readonly (() => JSX.Element)[] }

/**
 * 状态总表：一行一种外观或尺寸，一列一种状态，格子和列头左对齐。只给文档页的 `states` 示例看长相用，不属于组件库。
 * 悬停、按下、焦点摆不出来：把指针放上去、按住、按 Tab 看
 */
export function StateGrid(props: { columns: readonly string[]; rows: readonly StateGridRow[]; labelWidth?: number; cellWidth?: number; testID?: string }) {
  const lead = () => ({ width: props.labelWidth ?? 104 })
  const cell = () => ({ width: props.cellWidth ?? 104 })
  return (
    <View testID={props.testID} class="gap-2">
      <View class="flex-row gap-3">
        <View style={lead()} />
        <Each of={props.columns}>{(name) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`} style={cell()}>{name()}</Text>}</Each>
      </View>
      <Each of={props.rows}>
        {(row) => (
          <View class="flex-row items-center gap-3">
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`} style={lead()}>{row().label}</Text>
            <Each of={row().cells}>{(render) => <View class="items-start" style={cell()}>{render()()}</View>}</Each>
          </View>
        )}
      </Each>
    </View>
  )
}
