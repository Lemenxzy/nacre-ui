import { Text, View, colorScheme } from 'nsh'
import { RadioGroup as BaseRadioGroup } from 'nsh/base'
import { fullText } from './fullText'
import { PreviewCard } from './PreviewCard'
import { TEXT_SIZE } from './textSize'

/** 一套皮肤在浅色或深色下的颜色，名字就是 token 名，直接传主题的 `cssVars.light`、`cssVars.dark` */
export type SkinCardColors = {
  /** 窗口底，不透明。不给就用 `sidebar` */
  'ground-solid'?: string
  /** 窗口底顶上的淡渐变。不给就不画 */
  'ground-wash'?: string
  /** 侧栏底，`ground-solid` 没给时当窗口底 */
  sidebar: string
  /** 内容区的底 */
  background: string
  /** 列表和消息区之间的线 */
  border: string
  /** 会话行的名字 */
  foreground: string
  /** 图标、头像和会话行的第二行字 */
  'muted-foreground': string
  /** 打开着的那一行的底 */
  'row-selected': string
  /** 对方的气泡 */
  'bubble-other': string
  /** 自己的气泡 */
  'bubble-self': string
  /** 未读点和发送按钮 */
  primary: string
}

export type SkinOption<T extends string> = {
  /** 选中时交给 onChange 的值 */
  value: T
  /** 皮肤的名字，也是读屏名 */
  label: string
  /** 名字前色点的颜色，写 `#rrggbb`：要画出没在用的那几套，所以收原始色值 */
  swatch: string
  /** 这套皮肤浅、深两套颜色，预览按当前的深浅取一套 */
  colors: { light: SkinCardColors; dark: SkinCardColors }
}

export type SkinPickerProps<T extends string> = {
  /** 可选的皮肤，按显示顺序，一行三张 */
  options: readonly SkinOption<T>[]
  /** 选中的皮肤，由调用方保管 */
  value: T
  /** 选中另一张卡时调用；换皮肤、存下来都由调用方做 */
  onChange: (value: T) => void
  /** 整组的读屏名（「主题色」） */
  accessibilityLabel: string
  /** 整组不能选：降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边 */
  disabled?: boolean
  /** 布局类（宽、外边距） */
  class?: string
  /** 测试用的标识，挂在组上；每张卡是 `${testID}-${value}`，卡里的色点再加 `-swatch` */
  testID?: string
}

const COLUMNS = 3

/** 缩小的会话页：左边图标栏，中间三行会话、第二行选中，右边一来一回两条气泡和发送按钮 */
function MiniChat(props: { colors: SkinCardColors }) {
  const c = (name: keyof SkinCardColors) => props.colors[name]
  const Row = (row: { selected?: boolean; unread?: boolean }) => (
    <View class="flex-row items-center gap-1 p-0.75 rounded-sm" style={{ backgroundColor: row.selected ? c('row-selected') : undefined }}>
      <View class="w-2.25 h-2.25 rounded-full opacity-30" style={{ backgroundColor: c('muted-foreground') }} />
      <View class="flex-1 gap-0.5">
        <View class="h-0.5 w-3/4 rounded-full opacity-70" style={{ backgroundColor: c('foreground') }} />
        <View class="h-0.5 w-full rounded-full opacity-40" style={{ backgroundColor: c('muted-foreground') }} />
      </View>
      <If when={row.unread}>
        <View class="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c('primary') }} />
      </If>
    </View>
  )
  return (
    <View class="flex-1 flex-row" style={{ backgroundColor: c('ground-solid') ?? c('sidebar') }}>
      <If when={c('ground-wash')}>
        {(wash) => <View class="absolute top-0 left-0 right-0 h-10" style={{ backgroundImage: `linear-gradient(180deg, ${wash()} 0%, transparent 100%)` }} />}
      </If>
      <View class="w-4 pt-2.5 items-center gap-1.25">
        <View class="w-1.5 h-1.5 rounded-xs opacity-80" style={{ backgroundColor: c('muted-foreground') }} />
        <View class="w-1.5 h-1.5 rounded-xs opacity-40" style={{ backgroundColor: c('muted-foreground') }} />
        <View class="w-1.5 h-1.5 rounded-xs opacity-40" style={{ backgroundColor: c('muted-foreground') }} />
      </View>
      <View class="flex-1 min-w-0 mt-2 flex-row overflow-hidden rounded-tl-md" style={{ backgroundColor: c('background') }}>
        <View class="w-2/5 px-1 py-1.5 gap-0.5 border-r" style={{ borderColor: c('border') }}>
          <Row unread />
          <Row selected />
          <Row />
        </View>
        <View class="flex-1 min-w-0 px-1.5 pt-2 pb-1.5 gap-1">
          <View class="h-2.5 w-3/5 rounded-full" style={{ backgroundColor: c('bubble-other') }} />
          <View class="h-2.5 w-1/2 self-end rounded-full" style={{ backgroundColor: c('bubble-self') }} />
          <View class="h-2.5 w-5.5 mt-auto self-end rounded-sm" style={{ backgroundColor: c('primary') }} />
        </View>
      </View>
    </View>
  )
}

/**
 * 皮肤单选：一行三张卡，和 ThemePicker 同宽同列。上半是用那套皮肤的颜色画的缩小会话页，跟着当前的深浅走；下面是色点和名字，选中的在预览右上角打勾。
 * 是一组单选：方向键在卡间按顺序走、Tab 只停一次
 */
export function SkinPicker<T extends string>(props: SkinPickerProps<T>) {
  const rows = () => Array.from({ length: Math.ceil(props.options.length / COLUMNS) }, (_, i) => props.options.slice(i * COLUMNS, (i + 1) * COLUMNS))
  return (
    <BaseRadioGroup testID={props.testID} accessibilityLabel={props.accessibilityLabel} class={`gap-3 ${props.class ?? ''}`}>
      <Each of={rows()} key={(_, i) => i}>
        {(row) => (
          <View class="flex-row gap-3">
            <Each of={[...row()]} key={(option) => option.value}>
              {(option) => {
                const name = fullText(() => option().label)
                return (
                  <PreviewCard
                    testID={props.testID ? `${props.testID}-${option().value}` : undefined}
                    label={option().label}
                    tooltip={name.tip()}
                    checked={props.value === option().value}
                    disabled={props.disabled}
                    onPick={() => props.onChange(option().value)}
                    previewHeight={72}
                    preview={<MiniChat colors={option().colors[colorScheme() === 'dark' ? 'dark' : 'light']} />}
                  >
                    <View class="flex-row items-center gap-1.5 px-1 pb-0.5">
                      <View testID={props.testID ? `${props.testID}-${option().value}-swatch` : undefined} class="w-2.5 h-2.5 rounded-full border border-foreground/10" style={{ backgroundColor: option().swatch }} />
                      <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-foreground`} onTextLayout={name.onTextLayout}>{option().label}</Text>
                    </View>
                  </PreviewCard>
                )
              }}
            </Each>
            {/* 最后一行不满三张时占住空位，卡和上面几行同宽 */}
            <Each of={Array.from({ length: COLUMNS - row().length }, (_, i) => i)} key={(i) => i}>{() => <View class="flex-1 min-w-0" />}</Each>
          </View>
        )}
      </Each>
    </BaseRadioGroup>
  )
}
