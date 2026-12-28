import { Text, View, computed, effect, signal, untracked } from 'nsh'
import { COMBOBOX_SEARCH_THRESHOLD } from '../Combobox'
import type { ComboboxOption, ComboboxProps } from '../Combobox'
import { ChosenRow, chosenInView } from '../chosenRow'
import { menuMatches } from '../fieldMenu'
import { LOOP_STYLE } from '../motionTokens'
import { createRemoteSearch } from '../remoteSearch'
import { uiText } from '../../text'
import { Skeleton } from '../Skeleton'
import { TEXT_SIZE } from '../textSize'
import { TOUCH_ROW_MIN_H, TouchGroup, TouchRow } from './list'
import { TouchSearchField } from './SearchField'
import { TouchSheet } from './Sheet'
import { ToneDot } from '../Tag'

export type TouchComboboxSheetProps = ComboboxProps & {
  /** 面板开着没有，由调用方保管；在 `onDone` 里改成 false */
  open: boolean
  /** 面板标题：字段名 */
  title: string
  /** 某一项的读屏名，要比看得见的字多念一点时给；不给就念选项文字 */
  spokenLabel?: (value: string) => string | undefined
}

const GROUP_TITLE_H = 26
const GROUP_GAP = 16
const PAD_TOP = 4
const PAD_BOTTOM = 12
const NOTE_H = 36
/** 骨架每行文字条的宽，长短不一，看得出是一列名字 */
const SKELETON = ['w-32', 'w-44', 'w-28', 'w-40', 'w-36']

/** 相邻同组的选项归一块（与桌面 Combobox 的组标题同一规则） */
function groupOf(options: Iterable<ComboboxOption>): { title: string; options: ComboboxOption[] }[] {
  const out: { title: string; options: ComboboxOption[] }[] = []
  for (const option of options) {
    const last = out[out.length - 1]
    if (last && last.title === (option.group ?? '')) last.options.push(option)
    else out.push({ title: option.group ?? '', options: [option] })
  }
  return out
}

/**
 * 触控端的单选 / 多选：桌面 Combobox 的同一份 props，长成底部选择面板。
 * 单选点一行即交并关闭；多选逐行打勾，底部「清空 / 确认」，确认才提交，关闭放弃草稿。选项多于 10 个出搜索。
 * 异步模式（`onSearch`）同桌面：总出搜索框、不在本地过滤，配 `loading`、提示行 `status` 与自定义行 `renderOption`。
 * 列表平铺在面板上（不套圆角卡片），文字、分隔线与标题栏、搜索框对齐。
 * 面板和屏幕同宽，多选都是点确认才交：宽度类的属性、`suffix`、`live` 只对桌面有用。
 */
export function TouchComboboxSheet(props: TouchComboboxSheetProps) {
  const query = signal('')
  const draft = signal<string[]>([...props.value])
  const chosen = chosenInView()
  // 每次打开从当前值重来
  effect(() => {
    if (!props.open) return
    untracked(() => {
      query.set('')
      draft.set([...props.value])
      chosen.arm(props.value.length > 0)
    })
  })
  const remote = () => !!props.onSearch
  const answers = createRemoteSearch(props)
  const searchable = () => remote() || (props.searchable ?? props.options.length > COMBOBOX_SEARCH_THRESHOLD)
  const groups = computed(() => groupOf(remote() ? props.options : menuMatches(props.options, query())))
  const empty = () => groups().length === 0
  /** 选项还没回来：先画几行骨架。已经有选项时留着，只在搜索框里转圈 */
  const waiting = () => empty() && props.loading === true
  /** 能点的提示（「搜索失败，点这里重试」）排成第一行 */
  const actionRow = () => (props.status?.action ? props.status : undefined)
  /** 不能点的提示：有选项时是列表顶上的一行小字，没有选项时替掉「暂无选项」 */
  const note = () => (props.status && !props.status.action && !empty() ? props.status : undefined)
  const height = () => {
    const top = actionRow() ? TOUCH_ROW_MIN_H : note() ? NOTE_H : 0
    if (waiting()) return top + PAD_TOP + PAD_BOTTOM + SKELETON.length * TOUCH_ROW_MIN_H
    if (empty()) return top + 96
    const g = groups()
    const rows = g.reduce((n, group) => n + group.options.length, 0)
    const titles = g.filter((group) => group.title).length
    return top + PAD_TOP + PAD_BOTTOM + rows * TOUCH_ROW_MIN_H + titles * GROUP_TITLE_H + (g.length - 1) * GROUP_GAP
  }
  const checked = (value: string) => (props.multiple ? draft() : props.value).includes(value)
  const finish = (values: string[]) => {
    if (props.onChange(values) === false) return
    props.onDone('select')
  }
  const press = (value: string) => {
    if (!props.multiple) return finish([value])
    const current = untracked(draft)
    draft.set(current.includes(value) ? current.filter((v) => v !== value) : [...current, value])
  }
  return (
    <TouchSheet
      testID={props.testID}
      open={props.open}
      onClose={() => props.onDone('cancel')}
      title={props.title}
      left={{ label: uiText('ui.common.cancel'), testID: `${props.testID}-cancel`, onPress: () => props.onDone('cancel') }}
      right={props.multiple ? { label: uiText('ui.select.apply_count', { value: draft().length }), testID: `${props.testID}-apply`, primary: true, onPress: () => finish(untracked(draft)) } : undefined}
      footer={props.multiple ? { label: uiText('ui.common.clear'), testID: `${props.testID}-clear`, disabled: draft().length === 0, onPress: () => draft.set([]) } : undefined}
      top={
        searchable() ? (
          <TouchSearchField
            testID={`${props.testID}-search`}
            placeholder={props.searchPlaceholder ?? uiText('ui.select.search_placeholder')}
            loading={props.loading}
            value={query()}
            onChange={(v) => {
              query.set(v)
              answers.search(v)
            }}
          />
        ) : undefined
      }
      contentHeight={height()}
    >
      <If when={actionRow()}>
        {(status) => (
          <TouchGroup variant="plain">
            <TouchRow testID={status().testID} label={status().text} disabled={props.loading === true} onPress={() => status().action?.()} />
          </TouchGroup>
        )}
      </If>
      <If when={note()}>
        {(status) => (
          <Text testID={status().testID} accessibilityLiveRegion="polite" class={`h-9 px-4 leading-9 truncate ${TEXT_SIZE.small} text-muted-foreground`}>
            {status().text}
          </Text>
        )}
      </If>
      <If
        when={!empty()}
        else={
          <If
            when={waiting()}
            else={
              <View class="h-24 px-4 items-center justify-center">
                <Text testID={actionRow() ? undefined : props.status?.testID} accessibilityLiveRegion="polite" class={`${TEXT_SIZE.body} text-center text-muted-foreground`}>
                  {(!actionRow() && props.status?.text) || uiText('ui.select.no_options')}
                </Text>
              </View>
            }
          >
            <View testID={`${props.testID}-skeleton`} class="pt-1 pb-3 motion-safe:animate-pulse" style={LOOP_STYLE} accessible accessibilityLabel={props.title} accessibilityState={{ busy: true }}>
              {SKELETON.map((width) => (
                <View class="px-4 justify-center" style={{ height: TOUCH_ROW_MIN_H }}>
                  <Skeleton pulse={false} class={`h-4 ${width}`} />
                </View>
              ))}
            </View>
          </If>
        }
      >
        <ChosenRow.Provider value={chosen.offer}>
          <View class="pt-1 pb-3 gap-4">
            <Each of={groups()} key={(group) => group.title}>
              {(group) => (
                <TouchGroup variant="plain" title={group().title || undefined}>
                  <Each of={group().options} key={(option) => option.value}>
                    {(option) => (
                      <TouchRow
                        testID={`${props.testID}-option-${option().value}`}
                        label={option().label}
                        // 自定义行替换行首、文字和行尾附加，单选的勾照常在行尾、多选的方框照常在左边；手机上没有悬停和方向键的当前行
                        content={props.renderOption?.(option(), { current: () => false })}
                        accessibilityLabel={props.spokenLabel?.(option().value) ?? (props.renderOption ? option().label : undefined)}
                        leading={props.renderOption ? undefined : props.leading ? props.leading(option().value) : option().tone ? <ToneDot tone={option().tone!} /> : undefined}
                        trailing={props.renderOption ? undefined : props.trailing?.(option().value)}
                        checked={checked(option().value)}
                        checkRole={props.multiple ? 'checkbox' : 'radio'}
                        disabled={option().disabled || answers.stale()}
                        onPress={() => press(option().value)}
                      />
                    )}
                  </Each>
                </TouchGroup>
              )}
            </Each>
          </View>
        </ChosenRow.Provider>
      </If>
    </TouchSheet>
  )
}
