import { Text } from 'nsh'
import { Checkbox } from 'nsh/base'
import { choiceHeight, controlGap, controlPadding } from './controlMetrics'
import { touchSlopForHeight } from './style'
import { Icon } from './Icon'
import { FOCUS_RING, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { usePressBlock } from './pressArea'

export type ChoiceChipProps = {
  /** 芯片上的字，也是读屏名 */
  label: string
  checked: boolean
  /** 拿到点击后应有的新值（!checked），与 CheckBox / CheckRow 一致 */
  onChange: (checked: boolean) => void
  disabled?: boolean
  /** xs 24（表单里的一组原因、标签）/ sm 28（默认） */
  size?: 'xs' | 'sm'
  testID?: string
}

/**
 * 可勾选的圆角芯片：一组可多选的短选项（反馈原因、兴趣标签），读作 checkbox。
 * 未选用描边与加号，选中用淡底与勾。两种标记等宽，切换时相邻选项保持原位。
 * 按下不缩放（ADR 0020：选择类控件只变底色）。一组单选用 Segmented 或 RadioRow，筛选条件用 FilterChip。
 * 套 nsh/base `Checkbox`（ADR 0026）：角色、勾选读屏、空格与回车切换由原语负责，标记放 `indicator`，文字放 children
 */
export function ChoiceChip(props: ChoiceChipProps) {
  const block = usePressBlock(() => props.disabled === true)
  const size = () => props.size ?? 'sm'
  return (
    <Checkbox
      ref={block}
      testID={props.testID}
      accessibilityLabel={props.label}
      checked={props.checked}
      disabled={props.disabled}
      onChange={(e) => props.onChange(e.checked)}
      style={{ height: choiceHeight(size()), gap: controlGap(size(), 4), paddingHorizontal: controlPadding(size(), TOUCH ? (size() === 'xs' ? 12 : 14) : undefined) }}
      hitSlop={TOUCH ? touchSlopForHeight(choiceHeight(size())) : undefined}
      class={`rounded-(--r-pill) ${TOUCH ? 'min-w-11' : ''} border flex-row items-center justify-center ${TRANSITION.color} disabled:opacity-40 ${FOCUS_RING} ${POINTER}`}
      classList={{
        // 手机上选中的芯片描边换点缀色：只靠淡底在阳光下分不清选没选（Material filter chip、Ionic 同）
        'bg-selection active:bg-selected-tint': props.checked,
        'border-selection-indicator': props.checked && TOUCH,
        'border-border hover:border-selection-indicator': props.checked && !TOUCH,
        'border-border hover:bg-hover-tint active:bg-selected-tint': !props.checked,
      }}
      indicator={<Icon name={props.checked ? 'check' : 'plus'} size={12} color={props.checked ? 'selection-indicator' : 'muted-foreground'} />}
    >
      <Text
        class={`${size() === 'xs' || TOUCH ? TEXT_SIZE.small : TEXT_SIZE.body} truncate`}
        classList={{ 'text-foreground': props.checked, 'text-text-secondary': !props.checked }}
      >
        {props.label}
      </Text>
    </Checkbox>
  )
}
