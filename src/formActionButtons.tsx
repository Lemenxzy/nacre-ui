import type { JSX } from 'nsh'
import { Button } from './Button'
import type { ButtonProps } from './Button'
import type { FormActionsProps } from './FormActions'
import { TOUCH } from './textSize'
import { uiText } from '../text'

// FormActions 桌面与手机共用的两颗按钮（库内部用，不对外导出）

/** 进行中：busy 是 loading 的旧名 */
const working = (props: FormActionsProps) => (props.loading ?? props.busy) === true

/** 取消：桌面是白底描边（outline），手机是灰底（secondary）。提交中照常能点，等不到结果时退得出来；只看调用方说不说不可点 */
export function cancelButton(props: FormActionsProps, size: () => 'sm' | 'md'): JSX.Element {
  return (
    <Button
      testID={props.cancelTestID}
      size={size()}
      variant={TOUCH ? 'secondary' : 'outline'}
      disabled={props.cancelDisabled === true}
      onPress={() => props.onCancel?.()}
    >
      {props.cancelLabel ?? uiText('ui.common.cancel')}
    </Button>
  )
}

/**
 * 提交按钮：调用方给了 loading 才交给 Button（Button 只在收到 loading 时预留转圈的位置，从不转圈的「保存」不该变宽）。
 * 进行中不设 disabled，也不换外观：只是图标换成转圈、忽略按下，焦点留在原处
 */
export function submitButton(props: FormActionsProps, size: () => 'sm' | 'md'): JSX.Element {
  const danger = () => props.tone === 'destructive' || props.destructive === true
  const quiet = () => props.quietWhenDisabled === true && props.submitDisabled === true && !working(props)
  const button = {
    get testID() { return props.submitTestID },
    get size() { return size() },
    get tooltip() { return props.submitTooltip },
    get variant() { return danger() || quiet() ? 'secondary' : 'primary' },
    get tone() { return danger() ? 'destructive' : undefined },
    get disabled() { return props.submitDisabled === true },
    onPress: () => props.onSubmit(),
    get children() { return props.submitLabel ?? uiText('ui.common.save') },
  }
  if ('loading' in props || 'busy' in props) Object.defineProperty(button, 'loading', { enumerable: true, get: () => working(props) })
  return Button(button as ButtonProps)
}
