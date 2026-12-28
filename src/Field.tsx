import { Text, View, context, signal, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { Icon } from './Icon'
import { touchPageValue, touchTextStyle } from './touch/page'
import { themedGap } from './controlMetrics'
import { TEXT_SIZE, TOUCH } from './textSize'

export type FieldProps = {
  /** 可见标签；TextField 自动继承，其余控件的 accessibilityLabel 用同一句。 */
  label?: string
  /** 必填：标签前一个红星（与网页版一致） */
  required?: boolean
  /** 标签下的说明；有错误时被错误替换 */
  description?: string
  /** 错误文字：警示图标 + 红字，不只靠控件的红边（HIG：不只靠颜色）；空串 / undefined 不显示 */
  error?: string | null
  /** 紧跟标签文字之后的小标记（「AI 已填」这类，不是操作） */
  labelAccessory?: JSX.Element
  /** 标签行右侧的字段级操作（「AI 填写」、计数）；只在竖排时显示 */
  action?: JSX.Element
  /**
   * vertical（默认）：标签在上，表单与右栏
   * horizontal：标签在左定宽（默认 96）。手机放不下 160pt 控件时标签移到上方
   */
  orientation?: 'vertical' | 'horizontal'
  /** horizontal 时标签列宽；flex 是设置行：标签与说明占左边剩余宽度（说明、错误在标签下面），控件贴右。 */
  labelWidth?: number | 'flex'
  /** horizontal 时标签与控件首行对齐（多行控件），默认整行垂直居中 */
  alignTop?: boolean
  /** sm：右栏、浮层里（标签 caption 12pt）；md（默认）：对话框、设置页（标签 small 12pt） */
  size?: 'sm' | 'md'
  /** 标签字重：medium（默认）；normal 给设置行这类标签与控件并排、整页都是标签的场景 */
  labelWeight?: 'medium' | 'normal'
  /** 错误文字的 testID（容器不挂 testID：和里面控件的 testID 撞名） */
  errorTestID?: string
  class?: string
  children?: JSX.Element
}

export const FieldDetails = context<Pick<FieldProps, 'label' | 'required' | 'error' | 'description'> | undefined>(undefined)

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
  // 手机横排的条件：定宽标签列放得下 160 的控件；flex 设置行要控件本来的宽 + 至少一个标签列（96），
  // 否则标签和错误被挤成一两个字一行（2026-12-16 用户：昵称、「请输入昵称」竖着断行），这时改成标签在上、控件在下
  const horizontal = () => props.orientation === 'horizontal' && (!TOUCH || (props.labelWidth === 'flex'
    ? width() > 0 && width() >= controlWidth() + columnGap() + columnWidth()
    : width() >= columnWidth() + columnGap() + 160))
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
        <View class="flex-row items-start gap-1">
          {/* 图标框与说明文字首行同高（桌面 small 16、手机 20），图标落在首行中线上 */}
          <View testID={props.errorTestID ? `${props.errorTestID}-icon` : undefined} class={`${TOUCH ? 'h-5' : 'h-4'} justify-center`}>
            <Icon name="warning" size={12} color="destructive-text" />
          </View>
          <Text accessibilityLiveRegion="polite" testID={props.errorTestID} class={`flex-1 min-w-0 ${TEXT_SIZE.small} text-destructive-text`}>
            {error()}
          </Text>
        </View>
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
      <View class={`gap-1 ${props.class ?? ''}`} onLayout={TOUCH ? (e) => width.set(e.bounds.size.width) : undefined}>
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
            onLayout={TOUCH && props.labelWidth === 'flex' ? (e) => {
              // 刚从竖排切过来的那一次回报的还是铺满整行的旧宽，不算
              const w = e.bounds.size.width
              if (flexible() && w < untracked(width) - columnGap()) controlWidth.set(w)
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
