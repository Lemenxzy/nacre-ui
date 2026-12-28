import { Text, View } from 'nsh'
import { LINK_POINTER } from './motion'

/**
 * 段落里链接的键盘停靠点（FINDINGS 351）：看不见、几乎不占宽，Tab 的先后、回车和读屏都由系统管。
 * 要跟在字后面，放在前面会把前一个括号留在行尾；隐藏的 U+2060 不让它和链接断开。
 */
export function LinkStop(props: { label: string; onPress: () => void; onFocus: (on: boolean) => void }) {
  return (
    <>
      <Text class="invisible">{'\u2060'}</Text>
      <View role="link" accessibilityLabel={props.label} focusable class={LINK_POINTER} style={{ width: 0.01, height: 1 }} onPress={() => props.onPress()} onFocus={() => props.onFocus(true)} onBlur={() => props.onFocus(false)} />
    </>
  )
}
