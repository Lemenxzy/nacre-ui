import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'

export function Section(props: { title: string; testID?: string; children?: JSX.Element }) {
  return (
    <View testID={props.testID} class="gap-3">
      <Text class={`${TEXT_SIZE.small} font-medium text-muted-foreground`}>{props.title}</Text>
      {props.children}
    </View>
  )
}
