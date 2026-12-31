import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { cancelButton, submitButton } from './formActionButtons'
import { controlGap } from './controlMetrics'
import { fullText } from './fullText'
import { present, slot } from './slot'
import { TEXT_SIZE, TOUCH } from './textSize'
import { TouchFormActions } from './touch/FormActions'

export type FormActionsProps = {
  /** 提交：保存、创建、转接、应用……写在这里，按钮文案用 submitLabel */
  onSubmit: () => void
  /** 提交按钮文案，默认「保存」 */
  submitLabel?: string
  /** 提交按钮的测试标识 */
  submitTestID?: string
  /** 提交按钮的悬停提示：按键（「⌘↵」），或禁用的原因。按钮上的字不用再写。手机没有悬停，不显示 */
  submitTooltip?: string
  /** 提交中：提交按钮转圈、忽略按下，焦点留在原处。取消照常能点，按下走 onCancel，由调用方停下这次提交；停不下来的给 cancelDisabled */
  loading?: boolean
  /** 只禁提交（必填没填、没有改动）；取消仍可点 */
  submitDisabled?: boolean
  /** @deprecated 用 loading */
  busy?: boolean
  /** 提交不可点时用 secondary 外观、可点时才是主色（嵌在输入框底栏里的表单：空着或没改动时不抢眼） */
  quietWhenDisabled?: boolean
  /** 提交是删除、驳回这类不可逆动作：浅红底红字 */
  tone?: 'destructive'
  /** @deprecated 用 tone="destructive" */
  destructive?: boolean
  /** 不给就没有取消（新建表单常驻在页面里，没什么可取消） */
  onCancel?: () => void
  /** 取消按钮文案，默认「取消」 */
  cancelLabel?: string
  /** 取消按钮的测试标识 */
  cancelTestID?: string
  /** 只禁取消：没有改动时取消无意义；或者提交发出去就停不下来，放开会让人以为取消成功了 */
  cancelDisabled?: boolean
  /** 按钮左边的一句提示：「有未保存的修改」。空间不够先截断它，按钮不动 */
  hint?: string
  /** 按钮左边：出错提示、「重新生成」这类次要动作；按钮始终靠右 */
  leading?: JSX.Element
  /** 默认 sm（右栏、浮层里的内联表单）；整页设置用 md。手机端给了就用，不给是 md */
  size?: 'sm' | 'md'
  /** 布局类（外边距、宽） */
  class?: string
  /** 测试用的标识，挂在整行上 */
  testID?: string
}

/** 按钮左边的提示文字；出现时读屏会读出来，截断时悬停看全文 */
export function FormActionsHint(props: { actions: Pick<FormActionsProps, 'hint' | 'testID'> }) {
  const full = fullText(() => props.actions.hint)
  return (
    <If when={props.actions.hint}>
      {(hint) => (
        <Text
          testID={props.actions.testID ? `${props.actions.testID}-hint` : undefined}
          accessibilityLiveRegion="polite"
          class={`min-w-0 shrink truncate ${TEXT_SIZE.small} text-muted-foreground`}
          onTextLayout={full.onTextLayout}
          tooltip={full.tip()}
        >
          {hint()}
        </Text>
      )}
    </If>
  )
}

/**
 * 表单底部的「取消 + 提交」按钮行：靠右，取消在左、提交在右，取消一律 secondary。
 * 对话框的按钮行由 Dialog 的 footer 排，这里只给内联表单（右栏、浮层、设置页）用；手机端竖排、主操作在上，与对话框一致（touch/FormActions）
 */
export function FormActions(props: FormActionsProps) {
  if (TOUCH) return TouchFormActions(props)
  const leading = slot(() => props.leading)
  const size = () => props.size ?? 'sm'
  const spacing = () => ({ gap: controlGap(size(), 8) })
  return (
    <View testID={props.testID} class={`flex-row items-center justify-end ${props.class ?? ''}`} style={spacing()}>
      <If when={present(leading()) || !!props.hint}>
        <View class="flex-1 min-w-0 flex-row items-center" style={spacing()}>
          <FormActionsHint actions={props} />
          {leading() as JSX.Element}
        </View>
      </If>
      <View class="flex-row items-center" style={spacing()}>
        <If when={props.onCancel}>{cancelButton(props, size)}</If>
        {submitButton(props, size)}
      </View>
    </View>
  )
}
