import { Text, View, context, signal, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { touchPageValue, touchTextStyle } from './touch/page'
import { themedGap } from './controlMetrics'
import { TEXT_SIZE, TOUCH } from './textSize'
import { fullText } from './fullText'

export type FieldProps = {
  /** 可见标签；TextField 自动继承，其余控件的 accessibilityLabel 用同一句。 */
  label?: string
  /** 必填：标签前一个红星（与网页版一致） */
  required?: boolean
  /** 标签下的说明；有错误时被错误替换 */
  description?: string
  /**
   * 错误文字，写清哪里不对、怎么改；空串 / undefined 不显示。里面的输入框、搜索框、时间框和选择框没写 `invalid` 时跟着描红边，
   * 并向读屏报「无效」和这句话；一个字段里有几个控件、只错了一个时，对的那个写 `invalid={false}`
   */
  error?: string | null
  /** 紧跟标签文字之后的小标记（「AI 已填」这类，不是操作） */
  labelAccessory?: JSX.Element
  /** 标签行右侧的字段级操作（「AI 填写」、计数）；只在竖排时显示 */
  action?: JSX.Element
  /**
   * vertical（默认）：标签在上，表单与右栏
   * horizontal：标签在左定宽（默认 96）。窄到标签旁边放不下 160 宽的控件时，标签自动移到上方
   */
  orientation?: 'vertical' | 'horizontal'
  /** horizontal 时标签列宽；flex 是设置行：标签与说明占左边剩余宽度（说明、错误在标签下面），控件贴右。 */
  labelWidth?: number | 'flex'
  /** horizontal 时标签与控件首行对齐（多行控件），默认整行垂直居中 */
  alignTop?: boolean
  /** 标签字号。sm：右栏、浮层里，桌面 12；md（默认）：对话框、设置页，桌面 13 */
  size?: 'sm' | 'md'
  /** 标签字重：medium（默认）；normal 给设置行这类标签与控件并排、整页都是标签的场景 */
  labelWeight?: 'medium' | 'normal'
  /** 错误文字的 testID（容器不挂 testID：和里面控件的 testID 撞名） */
  errorTestID?: string
  /** 布局类（宽、外边距、flex） */
  class?: string
  /** 控件，只放一个。TextField、SelectTrigger 这些会自己取标签、说明、错误给读屏 */
  children?: JSX.Element
}

export const FieldDetails = context<Pick<FieldProps, 'label' | 'required' | 'error' | 'description'> | undefined>(undefined)

/** 控件出错没有：自己写了 `invalid` 就以它为准，没写时跟所在字段的 `error` */
export const fieldInvalid = (own: boolean | undefined, field: Pick<FieldProps, 'error'> | undefined): boolean => own ?? !!field?.error

/**
 * 表单字段：标签 + 控件 + 说明 / 错误，全应用的表单只用它排（component-standard.md）。
 * 竖排：标签与控件间默认桌面 6、触控 8，控件与说明间 4；横排：标签列定宽、和控件的间距默认 16，说明与错误落在控件列下方；
 * 横排 flex（设置行）：说明与错误在标签下面，控件贴右、对着左边整块居中。
 */
export function Field(props: FieldProps) {
  const sm = () => props.size === 'sm'
  const width = signal(0)
  const columnWidth = () => typeof props.labelWidth === 'number' ? props.labelWidth : 96
  const columnGap = () => themedGap(16)
  const labelGap = () => touchPageValue('m-label-gap', themedGap(TOUCH ? 8 : 6, 2))
  /** flex（设置行）横排时量到的控件宽：控件不收缩，标签只拿剩下的宽。只在横排时更新，竖排时控件铺满、量到的不是它本来的宽 */
  const controlWidth = signal(0)
  // 放不放得下横排：定宽标签列旁边至少留 160 给控件；flex 设置行要控件本来的宽 + 至少一个标签列（96），
  // 否则标签和错误被挤成一两个字一行（2026-12-16 用户：昵称、「请输入昵称」竖着断行），这时改成标签在上、控件在下。
  // 还没量到宽时，手机先按放不下排，桌面先按放得下排：桌面很窄的少，反过来每张表单都会先闪一下竖排
  const fits = () => width() === 0 ? !TOUCH : width() >= columnWidth() + columnGap() + (props.labelWidth === 'flex' ? controlWidth() : 160)
  const horizontal = () => props.orientation === 'horizontal' && fits()
  const full = fullText(() => props.label ?? '')
  const flexible = () => horizontal() && props.labelWidth === 'flex'
  const labelRow = () => (
    <If when={props.label}>
      {(label) => (
        <View class="flex-row items-center gap-2">
          <View class="flex-1 min-w-0 flex-row items-center gap-0.5">
            <If when={props.required}>
              <Text class="text-destructive-text" classList={{ [TEXT_SIZE.caption]: sm(), [TEXT_SIZE.small]: !sm() }}>
                *
              </Text>
            </If>
            <Text
              class="shrink min-w-0"
              tooltip={full.tip()}
              onTextLayout={full.onTextLayout}
              style={touchTextStyle(sm() ? 'group' : 'row')}
              classList={{
                'font-medium': props.labelWeight !== 'normal',
                truncate: !TOUCH && !flexible(),
                [`${TEXT_SIZE.caption} text-muted-foreground`]: sm(),
                // 竖排与桌面设置行都用前景色。同一个类名只写一次，避免后面的条件覆盖竖排。
                [`${TEXT_SIZE.body} text-foreground`]: !sm() && (!horizontal() || (flexible() && !TOUCH)),
                [`${TEXT_SIZE.body} text-muted-foreground`]: !sm() && horizontal() && (TOUCH || !flexible()),
              }}
            >
              {label()}
            </Text>
            {props.labelAccessory}
          </View>
          <If when={!horizontal()}>{props.action}</If>
        </View>
      )}
    </If>
  )
  const help = () => (
    <If
      when={props.error}
      else={
        <If when={props.description}>
          {(text) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{text()}</Text>}
        </If>
      }
    >
      {(error) => (
        <Text accessibilityLiveRegion="polite" testID={props.errorTestID} class={`${TEXT_SIZE.small} text-destructive-text`}>
          {error()}
        </Text>
      )}
    </If>
  )
  return (
    <If
      when={props.orientation === 'horizontal'}
      else={
        <View class={props.class} style={{ gap: labelGap() }}>
          {labelRow()}
          <View class="gap-1">
            <FieldDetails.Provider value={props}>{props.children}</FieldDetails.Provider>
            {help()}
          </View>
        </View>
      }
    >
      {/* 标签只和控件本身对齐（不和下方的说明 / 错误一起居中）：标签 + 控件一行，说明在下一行、落在控件列 */}
      <View class={`gap-1 ${props.class ?? ''}`} onLayout={(e) => width.set(e.bounds.size.width)}>
        <View style={{ gap: horizontal() ? columnGap() : themedGap(8, 2) }} classList={{ 'flex-row': horizontal(), 'items-start': horizontal() && props.alignTop === true, 'items-center': horizontal() && props.alignTop !== true }}>
          <View classList={{ 'shrink-0': horizontal() && !flexible(), 'flex-1 min-w-0': flexible(), 'pt-1.5': horizontal() && props.alignTop === true }}
            style={horizontal() && !flexible() ? { width: columnWidth() } : undefined}>
            {labelRow()}
            {/* flex（设置行）：说明 / 错误跟在标签下面、留在左列，控件对着标签与说明整块居中 */}
            <If when={flexible() && (props.error || props.description)}>
              <View class="pt-0.5">{help()}</View>
            </If>
          </View>
          <View classList={{ 'min-w-0': !flexible(), 'flex-1': horizontal() && !flexible(), 'shrink-0': flexible() }}
            onLayout={props.labelWidth === 'flex' ? (e) => {
              // 竖排时控件铺满整行，刚切到横排的那一次回报的还是那个宽，不算；和整行差一点、比整行还宽的都要算，不然标签被挤没
              const w = e.bounds.size.width
              if (flexible() && Math.abs(w - untracked(width)) > 0.5) controlWidth.set(w)
            } : undefined}>
            <FieldDetails.Provider value={props}>{props.children}</FieldDetails.Provider>
          </View>
        </View>
        <If when={!flexible() && (props.error || props.description)}>
          <View class="flex-row" style={{ gap: columnGap() }}>
            <If when={horizontal() && !flexible()}><View class="shrink-0" style={{ width: columnWidth() }} /></If>
            <View class="flex-1 min-w-0">{help()}</View>
          </View>
        </If>
      </View>
    </If>
  )
}
