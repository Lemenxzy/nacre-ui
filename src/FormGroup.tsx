import { Text, View, cleanup, effect, signal, untracked } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Card, SectionHeader } from './Card'
import { Field, FieldDetails } from './Field'
import { DURATION, TRANSITION } from './motionTokens'
import { HIGHLIGHT_TINT_CLASS } from './surface'
import { present, slot } from './slot'
import { TEXT_SIZE } from './textSize'

export type FormGroupProps = {
  /** 测试用的标识，挂在整组上；卡是 `${testID}-card` */
  testID?: string
  /** 卡上面的小标题，写这一组管的事（「通知」） */
  title?: string
  /** 卡下面的一句说明，说整组都适用的事（「改了即生效」）；只说一行的写在那一行的 description */
  hint?: string
  /** 一行一个 `FormRow`，行间的细线自动画，末行没有 */
  children?: JSX.Element
}

export type FormRowProps = {
  /** 测试用的标识，挂在整行上；行下的线是 `${testID}-line`，高亮层是 `${testID}-highlight` */
  testID?: string
  /** 左边的标签（设置项的名字）。行尾控件的读屏名写同一句，TextField 自动读它 */
  label?: string
  /** 标签下面的灰字说明；有 error 时让给 error */
  description?: string
  /** 控件左边的只读值（「agent@example.com」），也可以单独用 */
  detail?: string
  /** 行尾的控件：开关、选择框、输入框、按钮。放两个以上时自己包一行，间距 12 */
  trailing?: JSX.Element
  /** 占满整行的内容（预览卡、色点），画在标签和说明下面；给了它，detail、trailing、error 不显示 */
  content?: JSX.Element
  /** 只有 content、没有 label 时必须给：这块内容的读屏名 */
  accessibilityLabel?: string
  /** 错误文字，换掉 description 的位置；行尾的输入框、选择框没写 `invalid` 时跟着描红边 */
  error?: string | null
  /** 错误文字的 testID */
  errorTestID?: string
  /** 必填：标签前一个红星 */
  required?: boolean
  /** 叠一层高亮底，用来指给人看「就是这一项」（从别处跳过来时）；何时去掉由调用方定 */
  highlighted?: boolean
  /** 拿到这一行的视图，用来滚动到它 */
  viewRef?: (node: ViewRef) => void
}

/** 设置页的一组：平面卡，卡上可带标题、卡下可带说明，里面一行一个 `FormRow`。手机用 `TouchGroup` */
export function FormGroup(props: FormGroupProps) {
  return (
    <View testID={props.testID} class="gap-1.5">
      <If when={props.title}>{(title) => <SectionHeader title={title()} />}</If>
      <Card testID={props.testID ? `${props.testID}-card` : undefined} flush class="overflow-hidden">
        {/* 每行都在下沿画线；组底往里收一根线高、由卡裁掉，末行后面跟着不渲染的兄弟时也不会多一根线（同 TouchGroup，touch/list.tsx:44-48） */}
        {/* 裁在没有描边的内层：直接让卡裁，线会压在卡的描边上，深色下底边变亮 */}
        <View class="overflow-hidden">
          <View class="-mb-px">{props.children}</View>
        </View>
      </Card>
      <If when={props.hint}>{(hint) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{hint()}</Text>}</If>
    </View>
  )
}

/** 设置页的一行：标签和说明在左，控件贴右；放不下时控件换到标签下面。要整行宽的内容用 content */
export function FormRow(props: FormRowProps) {
  // 行尾和整行内容在下面这一层里建：先把标签、说明、错误交出去，里面的 TextField 才读得到名字
  return (
    <FieldDetails.Provider value={props}>
      <FormRowBody {...props} />
    </FieldDetails.Provider>
  )
}

function FormRowBody(props: FormRowProps) {
  const content = slot(() => props.content)
  const trailing = slot(() => props.trailing)
  const hasContent = () => present(content())
  const shown = signal(false)
  const lit = signal(false)
  effect(() => {
    const on = !!props.highlighted
    untracked(() => {
      if (on) {
        shown.set(true)
        queueMicrotask(() => lit.set(true))
        return
      }
      lit.set(false)
      // 等底色按 TRANSITION.color 淡完再卸载
      const timer = setTimeout(() => shown.set(false), DURATION.quick)
      cleanup(() => clearTimeout(timer))
    })
  })
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined)
  return (
    <View
      testID={props.testID}
      ref={(node) => props.viewRef?.(node)}
      role={hasContent() && !props.label ? 'group' : undefined}
      accessibilityLabel={hasContent() && !props.label ? props.accessibilityLabel : undefined}
      class="relative px-(--space-panel)"
      classList={{ 'py-2 min-h-12 justify-center': !hasContent(), 'py-3 gap-3': hasContent() }}
    >
      <If when={shown()}>
        <View testID={id('highlight')} class={`absolute inset-0 ${TRANSITION.color}`} classList={{ [HIGHLIGHT_TINT_CLASS]: lit() }} style={{ pointerEvents: 'none' }} />
      </If>
      <If
        when={hasContent()}
        else={
          <Field orientation="horizontal" labelWidth="flex" labelWeight="normal" label={props.label} description={props.description} error={props.error} errorTestID={props.errorTestID} required={props.required}>
            <View class="flex-row items-center gap-3">
              <If when={props.detail}>{(detail) => <Text class={`${TEXT_SIZE.body} text-muted-foreground text-right tabular-nums`}>{detail()}</Text>}</If>
              <If when={present(trailing())}>{trailing() as JSX.Element}</If>
            </View>
          </Field>
        }
      >
        <If when={props.label}>
          {(label) => (
            <View class="gap-0.5">
              <Text class={`${TEXT_SIZE.body} text-foreground`}>{label()}</Text>
              <If when={props.description}>{(text) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{text()}</Text>}</If>
            </View>
          )}
        </If>
        {content() as JSX.Element}
      </If>
      <View testID={id('line')} accessibilityElementsHidden class="absolute bottom-0 left-(--space-panel) right-(--space-panel) h-px bg-border" style={{ pointerEvents: 'none' }} />
    </View>
  )
}
