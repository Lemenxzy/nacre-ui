import { View } from 'nsh'
import type { JSX } from 'nsh'
import { FIELD_BOX_BASE, FIELD_HALO, FIELD_HALO_INVALID } from './surface'

export type FieldBoxProps = {
  /** 出错：红边；同时由外层 Field 的 error 给出文字 */
  invalid?: boolean
  class?: string
  testID?: string
  children?: JSX.Element
}

/** 字段框：给不是 TextField 的输入内容（富文本编辑器加工具行）套上与输入框同一套边、底与聚焦光晕 */
export function FieldBox(props: FieldBoxProps) {
  return (
    <View
      testID={props.testID}
      class={`${FIELD_BOX_BASE} ${props.class ?? ''}`}
      classList={{ [`border-destructive ${FIELD_HALO_INVALID}`]: props.invalid === true, [`border-input focus-within:border-ring ${FIELD_HALO}`]: props.invalid !== true }}
    >
      {props.children}
    </View>
  )
}
