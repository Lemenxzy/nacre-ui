import { Text, View, cleanup, effect, keymap, signal, token, untracked } from 'nsh'
import { TimeField as NativeTimeField } from 'nsh/base'
import { joinText, uiText } from '../text'
import { useActive } from './Activity'
import { labelled } from './colon'
import { CONTROL_RADIUS } from './controlMetrics'
import { FieldDetails, fieldInvalid } from './Field'
import { warnUnnamed } from './fieldName'
import { fieldText } from './fieldText'
import { FIELD_BOX_BASE_SHAPE, FIELD_HALO, FIELD_HALO_INVALID, FIELD_IDLE_BORDER, FIELD_PLACEHOLDER } from './surface'
import { TextField } from './TextField'
import { usePressBlock } from './pressArea'

export type TimeFieldProps = {
  /** 时间，24 小时制 HH:mm，由调用方保管。空串是还没填，显示「--:--」 */
  value: string
  /** 改了小时或分钟时调用，拿到 HH:mm；只填了一段时另一段是 00 */
  onChange: (value: string) => void
  /** 读屏名（「开始时间」）。放在 `Field` 里时读它的标签，可以不给；两样都没有时开发环境会在控制台提醒 */
  accessibilityLabel?: string
  /** 现在还不能填：整个框降到 40%，不进 Tab 顺序。原因写在旁边 */
  disabled?: boolean
  /** 只读，和 TextField 一样：没有描边和底，字不变淡，能选中、能复制；没填的写「未填写」 */
  readOnly?: boolean
  /** 填错了（结束早于开始）：描边换红色。怎么改写在外面 `Field` 的 error 里；不写时跟着那条 error */
  invalid?: boolean
  /**
   * 高 24 / 28 / 32 / 36，字 12 / 13 / 14 / 14，和 TextField 同一套；同一行里用同一档
   * @default 'sm'
   */
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** 框的宽度、外边距等；不给宽时撑满所在的列，常用 `w-24` */
  class?: string
  /** 测试用的标识，挂在外框上 */
  testID?: string
}

/** 按小时和分钟分段编辑；焦点环包住整框，当前编辑段用淡底和内描边。 */
export function TimeField(props: TimeFieldProps) {
  const block = usePressBlock(() => props.disabled === true)
  const field = FieldDetails()
  const invalid = () => fieldInvalid(props.invalid, field)
  const label = () => props.accessibilityLabel ?? field?.label
  warnUnnamed('TimeField', label, untracked(() => props.testID))
  const size = () => props.size ?? 'sm'
  const text = () => `${fieldText(size())} tabular-nums`
  const focused = signal(false)
  const active = useActive()

  // 没填时原生从 00:00 起编，它只在时间变了才报：敲的数字是 0 就收不到，00 点永远填不进去。这时自己记一笔，键照样交给它。
  // 绑定跟着焦点走，不跟着值走：在处理函数里拆掉绑定，这个键就到不了原生
  effect(() => {
    if (!focused() || !active()) return
    cleanup(keymap.bind('0', () => { if (props.value === '') props.onChange('00:00') }, { when: 'always', passThrough: true }))
  })

  const edge = () => {
    if (props.disabled) return invalid() ? 'border-destructive' : FIELD_IDLE_BORDER
    return invalid() ? `border-destructive ${FIELD_HALO_INVALID}` : `${FIELD_IDLE_BORDER} focus-within:border-ring ${FIELD_HALO}`
  }
  return (
    <If
      when={props.readOnly && !props.disabled}
      else={
        <NativeTimeField
          ref={block}
          testID={props.testID}
          accessibilityLabel={joinText([
            props.value ? label() : labelled(label(), uiText('ui.field.not_filled')),
            field?.required ? uiText('ui.field.required') : '',
            field?.error || field?.description,
          ])}
          accessibilityState={{ invalid: invalid(), disabled: !!props.disabled }}
          value={props.value || '00:00'}
          disabled={props.disabled}
          onChange={(event) => props.onChange(event.value)}
          onFocusIn={() => focused.set(true)}
          onFocusOut={() => focused.set(false)}
          class={`flex-row items-center disabled:opacity-40 ${FIELD_BOX_BASE_SHAPE} ${edge()} ${CONTROL_RADIUS[size()]} ${props.class ?? ''}`}
          classList={{
            'h-(--control-h-xs)': size() === 'xs',
            'h-(--control-h-sm)': size() === 'sm',
            'h-(--control-h-md)': size() === 'md',
            'h-(--control-h-lg)': size() === 'lg',
          }}
          // 每段左右各留 1 给编辑时的淡底，外框左边少 1，数字离框边和 TextField 的字一样是 13
          style={{ paddingLeft: Number(token(`field-inset-${size()}`)) - 1, paddingRight: Number(token(`field-inset-${size()}`)) }}
          segmentClass="rounded-(--r-detail-sm) px-px focus:bg-menu-current"
          separatorClass={`${text()} text-muted-foreground`}
          renderSegment={(segment) => (
            // 没填时数字留着占位、只是看不见，填上以后冒号和分钟不挪位置
            <View class="items-center justify-center">
              <Text class={`${text()} text-foreground`} classList={{ 'opacity-0': props.value === '' }}>{segment.label}</Text>
              <If when={props.value === ''}>
                <Text class={`absolute ${text()} ${FIELD_PLACEHOLDER}`}>--</Text>
              </If>
            </View>
          )}
        />
      }
    >
      <TextField testID={props.testID} accessibilityLabel={props.accessibilityLabel} class={props.class} size={size()} readOnly invalid={props.invalid} value={props.value} />
    </If>
  )
}
