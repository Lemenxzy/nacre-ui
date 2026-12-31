import { View } from 'nsh'
import type { JSX } from 'nsh'
import { Radio } from 'nsh/base'
import { CHOICE_ROW } from './choiceStates'
import { themedRadius } from './controlMetrics'
import { Icon } from './Icon'
import { FOCUS_OUTLINE, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { usePressBlock } from './pressArea'

/**
 * 预览卡单选里的一张，ThemePicker、SkinPicker、LanguagePicker 共用：上面一块缩小的预览，下面是名字。
 * 平常 1pt 边，悬停整张铺浅底，按下再深一档；选中时边换主色、预览右上角打勾。预览只有底色，边由卡来画。
 * 卡的圆角 14，边 1 加内边距 6，预览的圆角正好 7
 */
export function PreviewCard(props: { testID?: string; label: string; checked: boolean; disabled?: boolean; onPick: () => void; tooltip?: JSX.Element; previewHeight: number; preview: JSX.Element; children?: JSX.Element }) {
  const block = usePressBlock(() => props.disabled === true)
  return (
    <Radio
      ref={block}
      testID={props.testID}
      accessibilityLabel={props.label}
      tooltip={props.tooltip}
      checked={props.checked}
      disabled={props.disabled}
      onChange={() => props.onPick()}
      class={`flex-1 min-w-0 p-1.5 gap-2 border ${CHOICE_ROW} ${TRANSITION.color} disabled:opacity-40 ${FOCUS_OUTLINE} ${POINTER}`}
      classList={{ 'border-primary': props.checked, 'border-border': !props.checked }}
      style={{ borderRadius: themedRadius(14) }}
    >
      <View class="overflow-hidden" style={{ height: props.previewHeight, borderRadius: themedRadius(7) }}>{props.preview}</View>
      {props.children}
      <If when={props.checked}>
        {/* 勾压在预览上，预览可能是另一套深浅：外面垫一圈 2pt 卡片色，和预览分得开 */}
        <View class="absolute top-2 right-2 w-5 h-5 rounded-full items-center justify-center bg-card">
          <View class="w-4 h-4 rounded-full items-center justify-center bg-primary">
            <Icon name="check" size={12} color="primary-foreground" />
          </View>
        </View>
      </If>
    </Radio>
  )
}
