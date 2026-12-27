import { View } from 'nsh'
import type { JSX } from 'nsh'
import { cancelButton, submitButton } from '../formActionButtons'
import { controlGap, controlHitSlop } from '../controlMetrics'
import { FormActionsHint } from '../FormActions'
import type { FormActionsProps } from '../FormActions'
import { present, slot } from '../slot'

/** 手机的表单按钮行：竖排、主操作在上、按钮撑满，与对话框一致；尺寸默认 md，调用方给了就用 */
export function TouchFormActions(props: FormActionsProps) {
  const leading = slot(() => props.leading)
  const size = () => props.size ?? 'md'
  // 上下叠放的按钮之间给两边的扩展命中区都留足空间。
  const gap = () => Math.max(controlGap(size(), 8), 2 * (controlHitSlop(size())?.top ?? 0))
  return (
    <View testID={props.testID} class={`flex-col items-stretch ${props.class ?? ''}`} style={{ gap: gap() }}>
      <If when={present(leading()) || !!props.hint}>
        <View class="flex-row items-center" style={{ gap: controlGap(size(), 8) }}>
          <FormActionsHint actions={props} />
          {leading() as JSX.Element}
        </View>
      </If>
      <View class="flex-col-reverse items-stretch" style={{ gap: gap() }}>
        <If when={props.onCancel}>{cancelButton(props, size)}</If>
        {submitButton(props, size)}
      </View>
    </View>
  )
}
