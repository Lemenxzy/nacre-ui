import { Text, View, host, mount, signal, untracked } from 'nsh'
import { SeparatedText, TEXT_SIZE } from 'nacre-ui'
import type { SeparatedPart } from 'nacre-ui'
import { FIT_ELEMENT, FIT_ROWS, FIT_WIDTHS, HUG_WIDTHS, TIGHT_ROWS, TIGHT_WIDTHS } from './separator-dot-widths'

/**
 * 一次摆一种段（宿主消息 `show`，全摆上真窗口里放不下），按每个宽度各排一行；`add` 让所有的框一起变宽、变窄。每段另外单独摆一次，量它自己多宽。
 * `hug` 是父级按内容宽排（`items-start`），这行字的宽就是最长的一行；`tight` 用窄的那几组宽度
 */
type Show = { id: string; hug?: boolean; tight?: boolean; add?: number }
const shown = signal<Show>({ id: '' })
const add = signal(0)
host.on('show', (data) => {
  add.set((data as Show).add ?? 0)
  shown.set(data as Show)
})
host.on('add', (data) => add.set((data as { by: number }).by))

const TEXT = `${TEXT_SIZE.small} text-foreground`
const element = (word: string) => <Text class="text-muted-foreground">{word}</Text>
const rows: [string, readonly string[], () => readonly SeparatedPart[]][] = [
  ...Object.entries({ ...FIT_ROWS, digits: TIGHT_ROWS.digits }).map(([id, parts]) => [id, parts, () => parts] as [string, readonly string[], () => readonly SeparatedPart[]]),
  ['element', FIT_ELEMENT, () => [element(FIT_ELEMENT[0]), FIT_ELEMENT[1], FIT_ELEMENT[2]]],
  ['elements', FIT_ELEMENT, () => FIT_ELEMENT.map(element)],
]

mount(() => (
  <View class="flex-1 gap-3 bg-background p-4">
    <Each of={rows.filter(([id]) => id === shown().id)}>
      {(row) => {
        const [id, words, parts] = row()
        const { hug, tight } = untracked(shown)
        const body = ['account', 'punctuation', 'kana', 'mixed'].includes(id)
        const text = body ? `${TEXT_SIZE.body} text-foreground` : TEXT
        const widths = body ? HUG_WIDTHS : tight ? TIGHT_WIDTHS[id as keyof typeof TIGHT_WIDTHS] : FIT_WIDTHS
        return (
          <>
            <View class="flex-row gap-2">
              {words.map((word, i) => <Text testID={`${id}-part-${i}`} class={text}>{word}</Text>)}
            </View>
            <View class="flex-row flex-wrap gap-2">
              {widths.map((width) => (
                <View class={hug ? 'items-start' : ''} style={{ width: width + add() }}>
                  <SeparatedText testID={`${id}-${width}`} class={text} accessibilityLabel={words.join('，')} parts={parts()} />
                </View>
              ))}
            </View>
          </>
        )
      }}
    </Each>
  </View>
))
