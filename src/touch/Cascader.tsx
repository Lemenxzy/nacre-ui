import { Text, View, computed, effect, signal, untracked } from 'nsh'
import type { CascaderProps } from '../Cascader'
import { ChosenRow, chosenInView } from '../chosenRow'
import { labelled } from '../colon'
import { Icon } from '../Icon'
import { labelsAt, leavesOf, levelAt } from '../cascaderTree'
import { SelectTrigger } from '../SelectTrigger'
import { uiText } from '../../text'
import { TEXT_SIZE } from '../textSize'
import { TOUCH_ROW_MIN_H, TouchGroup, TouchRow } from './list'
import { TouchSearchField } from './SearchField'
import { TouchSheet, TouchTrigger } from './Sheet'

const SEARCH_LIMIT = 50

export type TouchCascaderSheetProps = CascaderProps & {
  /** 面板开着没有，由调用方保管；每次打开停在已选项所在的那一级 */
  open: boolean
  /** 选好、清空、点取消或往下滑时调用，在这里把 `open` 改成 false */
  onClose: () => void
}

/**
 * 触控端的逐级下钻选择面板（受控 open）：桌面 Cascader 的同一份 props，长成底部面板里的导航栈。
 * 标题是当前所在的那一级（根是字段名）；下钻后左上「‹ 返回」回上一级，根上是「取消」；
 * 有子级的行右侧 ›，叶子行点了即选中关闭；已选路径上的行打勾，有子级的勾排在 › 前面。顶部搜索三语命中叶子，结果显示整条路径。
 * 可清除时右上「清空」。
 * 入口由调用方自己画，所以只管入口的 `variant`、`placeholder`、`invalid`、`disabled` 在这里不起作用。
 */
export function TouchCascaderSheet(props: TouchCascaderSheetProps) {
  const draft = signal<string[]>([])
  const query = signal('')
  const chosen = chosenInView()
  const keyword = computed(() => query().trim().toLowerCase())
  const results = computed(() => {
    const q = keyword()
    if (!q) return []
    return leavesOf(props.tree)
      .filter((leaf) => leaf.texts.some((text) => text.toLowerCase().includes(q)))
      .slice(0, SEARCH_LIMIT)
  })
  const level = computed(() => levelAt(props.tree, draft()))
  const crumbs = computed(() => labelsAt(props.tree, draft()))
  const onPath = computed(() => {
    const d = draft()
    return d.every((v, i) => props.value[i] === v) ? props.value[d.length] : undefined
  })
  const rows = computed(() =>
    keyword()
      ? results().map((leaf) => ({ id: leaf.path.join('\n'), label: leaf.labels[leaf.labels.length - 1]!, description: leaf.labels.slice(0, -1).join(' / '), parent: false, checked: leaf.path.join('\n') === props.value.join('\n') }))
      : level().map((node) => ({ id: node.value, label: node.label, description: '', parent: node.children.length > 0, checked: node.value === onPath() })),
  )

  // 每次打开停在已选叶子所在的那一级、清空搜索
  effect(() => {
    if (!props.open) return
    untracked(() => {
      const path = props.value
      draft.set(path.length > 0 ? path.slice(0, -1) : [])
      query.set('')
      chosen.arm(path.length > 0)
    })
  })
  const choose = (path: string[]) => {
    props.onChange(path)
    props.onClose()
  }
  const press = (id: string) => {
    if (untracked(keyword)) {
      const hit = untracked(results).find((leaf) => leaf.path.join('\n') === id)
      if (hit) choose(hit.path)
      return
    }
    const node = untracked(level).find((n) => n.value === id)
    if (!node) return
    if (node.children.length) draft.set([...untracked(draft), node.value])
    else choose([...untracked(draft), node.value])
  }
  const atRoot = () => draft().length === 0 || keyword() !== ''
  const title = () => (atRoot() ? props.label : crumbs()[crumbs().length - 1] ?? props.label)
  const clearable = () => props.clearable === true && props.value.length > 0

  return (
    <TouchSheet
      testID={`${props.testID}-sheet`}
      open={props.open}
      onClose={props.onClose}
      title={title()}
      left={
        atRoot()
          ? { label: uiText('ui.common.cancel'), testID: `${props.testID}-cancel`, onPress: props.onClose }
          : { label: uiText('ui.common.back'), testID: `${props.testID}-back`, back: true, onPress: () => draft.set(untracked(draft).slice(0, -1)) }
      }
      right={
        clearable()
          ? {
              label: uiText('ui.common.clear'),
              testID: `${props.testID}-clear`,
              onPress: () => choose([]),
            }
          : undefined
      }
      top={
        <TouchSearchField
          testID={`${props.testID}-search`}
          placeholder={props.searchPlaceholder ?? uiText('ui.select.search_placeholder')}
          value={query()}
          onChange={(v) => query.set(v)}
        />
      }
      contentHeight={Math.max(96, rows().length * TOUCH_ROW_MIN_H + 16)}
    >
      <If
        when={rows().length > 0}
        else={
          <View class="h-24 items-center justify-center">
            <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{keyword() ? uiText('ui.select.no_options') : props.emptyText ?? uiText('ui.select.no_options')}</Text>
          </View>
        }
      >
        <ChosenRow.Provider value={chosen.offer}>
          <View class="pt-1 pb-3">
            <TouchGroup variant="plain">
              <Each of={rows()} key={(row) => row.id}>
                {(row) => (
                  <TouchRow
                    testID={`${props.testID}-option-${row().id.split('\n').join('-')}`}
                    label={row().label}
                    description={row().description}
                    chevron={row().parent}
                    checked={row().parent ? undefined : row().checked}
                    // 有子级的行点了是进下一级，不是选中，不用 checked（读屏会报成单选项）；勾和叶子行的一样大
                    trailing={row().parent && row().checked ? <View testID={`${props.testID}-path`} class="w-5.5 h-5.5 items-center justify-center"><Icon name="check" size={20} color="brand-text" /></View> : undefined}
                    onPress={() => press(row().id)}
                  />
                )}
              </Each>
            </TouchGroup>
          </View>
        </ChosenRow.Provider>
      </If>
    </TouchSheet>
  )
}

/** 触控端的级联选择：桌面同款选择框触发，按下弹 TouchCascaderSheet */
export function TouchCascader(props: CascaderProps) {
  const open = signal(false)
  // ghost 没有底，看不出留了多宽：和桌面一样按内容收窄
  const block = () => props.variant !== 'ghost'
  const selectedLabels = computed(() => labelsAt(props.tree, props.value))
  return (
    <View class="flex-row" classList={{ 'self-stretch': block() }}>
      <TouchTrigger block={block()} disabled={props.disabled} expanded={open()} onPress={() => open.set(true)} accessibilityLabel={labelled(props.label, selectedLabels().join(' / ') || props.placeholder)}>
        <SelectTrigger
          testID={props.testID}
          variant={props.variant ?? 'field'}
          block={block()}
          value={selectedLabels().length ? selectedLabels().join(' / ') : null}
          placeholder={props.placeholder ?? props.label}
          accessibilityLabel={props.label}
          expanded={open()}
          invalid={props.invalid}
          disabled={props.disabled}
        />
      </TouchTrigger>
      <TouchCascaderSheet
        testID={props.testID}
        label={props.label}
        tree={props.tree}
        value={props.value}
        onChange={props.onChange}
        searchPlaceholder={props.searchPlaceholder}
        emptyText={props.emptyText}
        clearable={props.clearable}
        open={open()}
        onClose={() => open.set(false)}
      />
    </View>
  )
}
