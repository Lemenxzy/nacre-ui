import { Text, View, createMotion } from 'nsh'
import { uiText } from '../text'
import { Icon } from './Icon'
import { MOTION } from './motion'
import { LOOP_STYLE } from './motionTokens'
import { Skeleton, delayed } from './Skeleton'
import { SkeletonRows } from './SkeletonRows'
import { TEXT_SIZE, TOUCH } from './textSize'

/** detail：标签 + 值的字段行（表单、详情）；list：两行字的列表项；cards：等高的卡片块 */
export type PanelLoadingShape = 'detail' | 'list' | 'cards'

export type PanelLoadingProps = {
  /** 桌面骨架的形态，选最接近真实内容的一种，缺省 detail；触控端不看它 */
  shape?: PanelLoadingShape
  /** 几行或几块，缺省 detail 4、list 与 cards 3 */
  count?: number
  /** 读屏名，缺省为当前语言的「加载中…」；桌面不显示成文字，触控端是 loader 旁的小字 */
  label?: string
  /** 根节点的测试标识；骨架是 `<testID>-skeleton`，每行 `<testID>-skeleton-row-<序号>` */
  testID?: string
  /** 补充布局类。 */
  class?: string
}

const VALUE_WIDTH = ['w-3/5', 'w-2/5', 'w-1/2', 'w-1/3']

/**
 * 右栏分区、详情面板首次加载的骨架：形状贴近内容，数据到了原位换掉，不画转圈和「加载中…」。
 * 挂上 300ms 内透明，接口很快返回就不闪；脉动只在允许动效时播。
 * 触控端仍是 16 的 loader 加一行次要色小字，水平居中，同样 300ms 后淡入。
 */
export function PanelLoading(props: PanelLoadingProps) {
  const shown = delayed(() => true)
  if (TOUCH)
    return (
      <View testID={props.testID} accessible accessibilityLabel={props.label || uiText('ui.panel_loading.label')} accessibilityState={{ busy: true }} class={`items-center justify-center px-4 py-6 ${props.class ?? ''}`}>
        <If when={shown()}>
          <FadeIn label={props.label} />
        </If>
      </View>
    )
  const shape = () => props.shape ?? 'detail'
  const count = () => Math.max(0, props.count ?? (shape() === 'detail' ? 4 : 3))
  const skeletonID = () => (props.testID ? `${props.testID}-skeleton` : undefined)
  const rowID = (i: number) => (props.testID ? `${props.testID}-skeleton-row-${i}` : undefined)
  return (
    <View testID={props.testID} accessible accessibilityLabel={props.label || uiText('ui.panel_loading.label')} accessibilityState={{ busy: true }} class={`px-4 py-4 ${props.class ?? ''}`}>
      <If
        when={shape() === 'detail'}
        else={<SkeletonRows testID={skeletonID()} delayed variant={shape() === 'cards' ? 'block' : 'media'} leadingShape="none" count={count()} />}
      >
        <View testID={skeletonID()} class="gap-3" classList={{ 'motion-safe:animate-pulse': shown(), 'opacity-0': !shown() }} style={LOOP_STYLE}>
          <Each of={Array.from({ length: count() }, (_, i) => i)} key={(i) => i}>
            {(i) => (
              <View testID={rowID(i())} class="flex-row items-center gap-3">
                <Skeleton pulse={false} class="h-3 w-16" />
                <Skeleton pulse={false} class={`h-3 ${VALUE_WIDTH[i() % VALUE_WIDTH.length]}`} />
              </View>
            )}
          </Each>
        </View>
      </If>
    </View>
  )
}

function FadeIn(props: { label?: string }) {
  const motion = createMotion({ enter: MOTION.fadeIn })
  return (
    <View style={motion.style} class="min-h-5 flex-row items-center gap-1.5">
      <Icon name="loader" size={16} color="text-tertiary" />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{props.label || uiText('ui.panel_loading.label')}</Text>
    </View>
  )
}
