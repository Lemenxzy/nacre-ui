import { Text, View, signal } from 'nsh'
import { RadioGroup as BaseRadioGroup } from 'nsh/base'
import { fullText } from './fullText'
import { PreviewCard } from './PreviewCard'
import { joinText } from '../text'
import { TEXT_SIZE } from './textSize'

export type LanguageOption<T extends string> = {
  /** 选中时交给 onChange 的值，一般是语言代码（`zh-HK`） */
  value: T
  /** 这门语言自己的写法（「日本語」）：卡上的名字，也是读屏名 */
  label: string
  /** 当前界面语言下的译名（「日语」），名字下面的灰字。和名字一样时不用给，名字会在下面那块里上下居中 */
  description?: string
  /** 名字行右端的淡色字形（简、繁、Aa、あ） */
  glyph: string
  /** 预览里一来一回两条气泡，用这门语言的真实句子 */
  sample: { incoming: string; outgoing: string }
}

export type LanguagePickerProps<T extends string> = {
  /** 可选的语言，按显示顺序。放得下就横排，每张至少 128 宽；放不下排成两列 */
  options: readonly LanguageOption<T>[]
  /** 选中的语言，由调用方保管 */
  value: T
  /** 选中另一张卡时调用；换界面语言由调用方做 */
  onChange: (value: T) => void
  /** 整组的读屏名（「界面语言」） */
  accessibilityLabel: string
  /** 整组不能选：降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边 */
  disabled?: boolean
  /** 布局类（宽、外边距），默认撑满 */
  class?: string
  /** 测试用的标识，挂在组上；每张卡是 `${testID}-${value}` */
  testID?: string
}

const CARD_MIN = 128
const GAP = 12

/** 缩小的会话窗口，压在一块底上：两条气泡写这门语言的真实句子 */
function Preview<T extends string>(props: { option: LanguageOption<T> }) {
  return (
    <View class="flex-1 px-2 pt-2 bg-secondary-hover">
      <View class="flex-1 px-1.5 pb-1.5 justify-end gap-1 rounded-t-md bg-background">
        <View class="self-start max-w-full rounded-md px-1.5 bg-bubble-other">
          <Text class={`${TEXT_SIZE.caption} text-foreground truncate`}>{props.option.sample.incoming}</Text>
        </View>
        <View class="self-end max-w-full rounded-md px-1.5 bg-bubble-self">
          <Text class={`${TEXT_SIZE.caption} text-bubble-self-foreground truncate`}>{props.option.sample.outgoing}</Text>
        </View>
      </View>
    </View>
  )
}

/**
 * 界面语言单选（同 ThemePicker 的预览卡）：上半是缩小的会话窗口，两条气泡写这门语言的真实句子；下面是自称（行尾一个淡色字形）与当前语言下的译名。
 * 宽度放得下就横排，放不下排成两列。是一组单选：方向键在卡间走、Tab 只停一次
 */
export function LanguagePicker<T extends string>(props: LanguagePickerProps<T>) {
  const width = signal(0)
  const columns = () => {
    const count = props.options.length
    return width() > 0 && width() < count * CARD_MIN + (count - 1) * GAP ? Math.min(2, count) : count
  }
  const rows = () => {
    const out: LanguageOption<T>[][] = []
    for (let i = 0; i < props.options.length; i += columns()) out.push(props.options.slice(i, i + columns()))
    return out
  }
  // 有一张写了译名，下面那块就都按两行高：排成两列时上下两排也一样高
  const described = () => props.options.some((option) => !!option.description)
  return (
    <View class={props.class ?? 'w-full'} onLayout={(e) => width.set(e.bounds.size.width)}>
      <BaseRadioGroup testID={props.testID} accessibilityLabel={props.accessibilityLabel} class="gap-3">
        <Each of={rows()} key={(row) => row.map((option) => option.value).join()}>
          {(row) => (
            <View class="flex-row gap-3">
              <Each of={row()} key={(option) => option.value}>
                {(option) => {
                  const name = fullText(() => option().label)
                  const note = fullText(() => option().description)
                  /** 哪一行放不下就给哪一行，两行都放不下一起给 */
                  const hint = () => (name.truncated() && note.truncated() ? name.tip(() => joinText([option().label, option().description ?? ''])) : name.tip() ?? note.tip())
                  return (
                    <PreviewCard
                      testID={props.testID ? `${props.testID}-${option().value}` : undefined}
                      label={option().label}
                      tooltip={hint()}
                      checked={props.value === option().value}
                      disabled={props.disabled}
                      onPick={() => props.onChange(option().value)}
                      previewHeight={72}
                      preview={<Preview option={option()} />}
                    >
                      <View class="px-1 pb-1">
                        <View class="justify-center" classList={{ 'min-h-8': described() }}>
                          <View class="flex-row items-baseline gap-2">
                            <Text class={`flex-1 min-w-0 ${TEXT_SIZE.small} font-medium text-foreground truncate`} onTextLayout={name.onTextLayout}>{option().label}</Text>
                            <Text class={`${TEXT_SIZE.small} font-semibold text-muted-foreground`}>{option().glyph}</Text>
                          </View>
                          <If when={option().description}>
                            <Text class={`${TEXT_SIZE.caption} text-muted-foreground truncate`} onTextLayout={note.onTextLayout}>{option().description}</Text>
                          </If>
                        </View>
                      </View>
                    </PreviewCard>
                  )
                }}
              </Each>
            </View>
          )}
        </Each>
      </BaseRadioGroup>
    </View>
  )
}
