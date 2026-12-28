import { TimeField as NativeTimeField } from 'nsh/base'
import { FIELD_BOX } from './surface'
import { TEXT_SIZE } from './textSize'
import { usePressBlock } from './pressArea'

export type TimeFieldProps = {
  /** 24 小时制 HH:mm */
  value: string
  onChange: (value: string) => void
  accessibilityLabel: string
  disabled?: boolean
  testID?: string
}

/** 按小时和分钟分段编辑；焦点环包住整框，当前编辑段用淡底和内描边。 */
export function TimeField(props: TimeFieldProps) {
  const block = usePressBlock(() => props.disabled === true)
  return (
    <NativeTimeField
      ref={block}
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      value={props.value}
      disabled={props.disabled}
      onChange={(event) => props.onChange(event.value)}
      class={`flex-row items-center h-(--control-h-sm) px-(--field-inset-sm) disabled:opacity-40 ${FIELD_BOX}`}
      segmentClass={`${TEXT_SIZE.small} tabular-nums text-foreground rounded-(--r-detail-sm) px-px focus:bg-menu-current`}
      separatorClass={`${TEXT_SIZE.small} text-muted-foreground`}
    />
  )
}
