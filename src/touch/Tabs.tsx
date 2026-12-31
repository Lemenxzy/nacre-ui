import { Tab, Tabs as TabList } from 'nsh/base'
import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { ScrollArea } from '../ScrollArea'
import type { UnderlineTabsProps } from '../Tabs'
import { FOCUS_OUTLINE_INSET } from '../motion'
import { TRANSITION } from '../motionTokens'
import { TEXT_SIZE } from '../textSize'
import { TextTabBadge, spokenTab } from '../tabBadge'
import { hairline } from './list'
import { present, slot } from '../slot'
import { usePressBlock } from '../pressArea'

/**
 * 手机端的下划线页签（antd-mobile Tabs、Vant Tabs、Material tabs 的共同做法）：
 * - 栏高 44，项左右内边距 12、点击区占满栏高；放不下时整条横向滚动，不收进「更多」菜单（手机上二级菜单多一步，还看不到有哪些分区）
 * - 当前项前景色，其余次要色；指示条 3pt 圆头、品牌色，随原生 Tabs 滑过去；栏底一条发丝分隔线，指示条压在它上面
 * - 按下只给淡底，不缩放；字重不变（选中态靠颜色和指示条，component-standard §3）
 * 桌面实现见 `../Tabs.tsx`，入口只在那里分流一次。
 */
export function TouchTabs<T extends string>(props: UnderlineTabsProps<T>) {
  const trailing = slot(() => props.trailing)
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  const text = () => (props.size === 'md' ? TEXT_SIZE.body : TEXT_SIZE.small)
  return (
    <View testID={id('bar')} class={`min-h-11 h-(--control-h-md) flex-row items-stretch ${props.class ?? ''}`}>
      <View class="absolute inset-x-0 bottom-0 bg-separator" style={{ height: hairline(), pointerEvents: 'none' }} />
      {/* 放不下时横向滚动，两端按滚动位置渐隐（ScrollArea fade），提示后面还有项；不画滚动条。内容撑满栏高，指示线才落在底线上 */}
      <ScrollArea horizontal fade scrollbar={false} class="flex-1 min-w-0" contentClass="h-full flex-row">
        <TabList orientation="horizontal" testID={props.testID} accessibilityLabel={props.accessibilityLabel}
          // scale-allow: 3pt 页签指示线
          class="h-full min-w-full flex-row items-stretch" indicatorClass="bottom-0 h-[3px] mx-3 rounded-(--r-pill) bg-brand-strong">
          <Each of={props.items} key={(item) => item.value}>
            {(item) => {
              const selected = () => props.value === item().value
              const block = usePressBlock(() => item().disabled === true)
              return (
                <Tab
                  ref={block}
                  testID={id(item().value)}
                  selected={selected()}
                  disabled={item().disabled}
                  accessibilityLabel={spokenTab(item())}
                  onPress={() => {
                    if (!selected()) props.onChange(item().value)
                  }}
                  class={`grow shrink-0 min-w-11 px-(--field-px-md) flex-row items-center justify-center gap-1 disabled:opacity-40 ${TRANSITION.color} ${FOCUS_OUTLINE_INSET}`}
                  classList={{ 'active:bg-selected-tint': !selected() && item().disabled !== true }}
                >
                  {/* 文字颜色直接换，不过渡：Text 颜色过渡的第一帧要 5–36ms（FINDINGS 142） */}
                  <Text class={`${text()} font-medium`}
                    classList={{ 'text-foreground': selected(), 'text-muted-foreground': !selected() }}>
                    {item().label}
                  </Text>
                  <If when={item().count}>{(count) => <Text class={`${TEXT_SIZE.caption} tabular-nums text-muted-foreground`}>{count()}</Text>}</If>
                  <TextTabBadge badge={item().badge} testID={id(`${item().value}-badge`)} />
                </Tab>
              )
            }}
          </Each>
        </TabList>
      </ScrollArea>
      <If when={present(trailing())}>
        <View class="shrink-0 pl-2 flex-row items-center gap-2">{trailing() as JSX.Element}</View>
      </If>
    </View>
  )
}
