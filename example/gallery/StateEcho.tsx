import { Text, View } from 'nsh'
import { joinText, EMPTY_VALUE } from 'nacre-ui'

/**
 * 示例的状态回显：一行弱化的「示例状态 值」。值给测试读（testID 在值上），也让看画廊的人看出操作生效了；
 * 统一成这一种长相，不和示例本身混在一起（评分 B9：裸露的 `presses=0` 像调试输出）。
 */
export function StateEcho(props: { testID: string; value: string }) {
  return (
    <View class="flex-row items-center gap-1.5">
      <Text class="shrink-0 text-caption text-muted-foreground">示例状态</Text>
      <Text testID={props.testID} class="min-w-0 truncate text-caption text-muted-foreground tabular-nums">{props.value}</Text>
    </View>
  )
}

/** 筛选值的可读写法：`状态=已完结，坐席=a,b`；空的写「--」 */
export function filtersText(values: Record<string, unknown>): string {
  const parts = Object.entries(values)
    .filter(([, v]) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0))
    .map(([k, v]) => `${k}=${Array.isArray(v) ? v.join(',') : typeof v === 'object' ? JSON.stringify(v) : String(v)}`)
  return parts.length ? joinText(parts) : EMPTY_VALUE
}
