import { Text } from 'nsh'
import { fullText } from './fullText'

/** 库里共用的一行文字：放不下出省略号，悬停看全文（组件标准 6.6）。字号、颜色、占位由用的地方给，字号要写 */
export function ClippedText(props: { text: string; class: string; numeric?: boolean; testID?: string }) {
  const full = fullText(() => props.text)
  return (
    <Text testID={props.testID} class={`truncate ${props.class}`} classList={{ 'tabular-nums': props.numeric === true }} tooltip={full.tip()} onTextLayout={full.onTextLayout}>
      {props.text}
    </Text>
  )
}
