import { Text, View, computed, effect, signal, token, untracked } from 'nsh'
import type { Tokens } from 'nsh'
import type { InputRef } from 'nsh'
import { controlHeight, fieldPadding } from '../controlMetrics'
import { touchSlopForHeight } from '../style'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { SearchField } from '../SearchField'
import { SelectMenu } from '../SelectMenu'
import { FOCUS_RING, POINTER } from '../motion'
import { uiText } from '../../text'
import type { FilterField, FilterValues } from './types'
import { TRANSITION } from '../motionTokens'
import { TEXT_SIZE, TOUCH } from '../textSize'

const digitsOnly = (text: string) => text.replace(/[^\d]/g, '')

export type KeywordSearchProps = {
  /** 文本类字段（text / int） */
  fields: FilterField[]
  /** 选中的字段 key，空时取第一个；由调用方持久化 */
  field: string
  onField: (key: string) => void
  values: FilterValues
  /** 回车、清空时：文本字段只保留选中的那一个 */
  onSearch: (values: FilterValues) => void
  inputRef?: (node: InputRef) => void
  /** 侧栏把字段选择收进搜索框尾部。指定字段显示短提示，其余字段读出名称。 */
  compact?: { searchField: string; placeholder: string }
}

/** 文本字段合成一个搜索框，左侧切换搜哪个字段；回车、清空时查询（同网页版） */
/** 字段名离字段段左沿：field-px（结构 token，sm–lg 13，同菜单文字离浮层左沿） */
const fieldPx = () => Number.parseFloat(String(token('field-px-sm' as keyof Tokens))) || 13
/** 搜索框 sm 档的左内边距：描边是真 border，取 field-inset（field-px − 1） */
const fieldInset = () => Number.parseFloat(String(token('field-inset-sm' as keyof Tokens))) || 12

export function KeywordSearch(props: KeywordSearchProps) {
  let input: InputRef | null = null
  const field = computed(() => props.fields.find((f) => f.key === props.field) ?? props.fields[0])
  const draft = signal('')
  // 手机的收起式筛选栏允许折行。切换器占 72pt 以内用 192pt，较宽时用 240pt，
  // 搜索图标、输入区和清空按钮共留约 120pt。比整行还窄的屏幕仍可收缩。
  const wideField = signal(false)
  const touchWidth = () => props.fields.length < 2 ? 'flex-1 min-w-0'
    : wideField() ? 'grow shrink min-w-0 w-60' : 'grow shrink min-w-0 w-48'
  // 已提交的关键词变了就同步进输入框：换字段之外，「清空筛选」、套用常用筛选也会从外面改它。
  // 经 computed 只在这一个值变化时触发，改别的筛选项不会冲掉正在输入、还没回车的内容
  const committed = computed(() => {
    const key = field()?.key
    return key ? (props.values[key] ?? '') : ''
  })
  effect(() => draft.set(committed()))
  const commit = (value: string) => {
    const key = untracked(field)?.key
    if (!key) return
    const current = untracked(() => props.values)
    const textKeys = props.fields.map((f) => f.key)
    if (value === (current[key] ?? '') && textKeys.every((k) => k === key || !current[k])) return
    const next = { ...current }
    for (const k of textKeys) delete next[k]
    if (value) next[key] = value
    props.onSearch(next)
  }
  const placeholder = () => {
    const current = field()
    if (!current) return uiText('ui.common.search')
    if (props.compact) return current.key === props.compact.searchField ? props.compact.placeholder : current.label
    if (current.placeholder) return current.placeholder
    return props.fields.length > 1 ? uiText('ui.keyword_search.placeholder') : uiText('ui.keyword_search.field_placeholder', { value: current.label })
  }

  const options = () => props.fields.map((f) => ({ value: f.key, label: f.label }))
  const select = (key: string) => {
    props.onField(key)
    input?.focus()
  }
  return (
    <SearchField
      testID="filter-search"
      class={props.compact ? 'flex-1 min-w-0' : TOUCH ? touchWidth() : `shrink max-w-full min-w-40 ${props.fields.length > 1 ? 'w-85' : 'w-55'}`}
      accessibilityLabel={props.compact ? placeholder() : undefined}
      inputRef={(node) => {
        input = node
        props.inputRef?.(node)
      }}
      value={draft()}
      // 手机窄屏放不下「输入后按回车搜索…」这类长占位，用短的「搜索」（字段名在左侧切换器上）
      placeholder={TOUCH ? uiText('ui.common.search') : placeholder()}
      onChange={(value) => draft.set(field()?.type === 'int' ? digitsOnly(value) : value)}
      onCommit={commit}
      trailing={
        <If when={props.compact && props.fields.length > 1}>
          <SelectMenu
            testID="filter-search-field-select"
            accessibilityLabel={uiText('ui.keyword_search.field')}
            options={options()}
            value={field()?.key ?? ''}
            onChange={select}
            trigger={
              <IconButton testID="filter-search-field" icon="chevron-down" size="xs" class="-mr-1.5"
                label={`${uiText('ui.keyword_search.field')} ${field()?.label ?? ''}`} />
            }
          />
        </If>
      }
      leading={
        <If when={!props.compact && props.fields.length > 1}>
          {/* 搜哪个字段：与其他单选下拉同一个 SelectMenu（原来是系统菜单，样式不统一、在指针处弹出） */}
          <SelectMenu
            testID="filter-search-field-select"
            accessibilityLabel={uiText('ui.keyword_search.field')}
            options={options()}
            value={field()?.key ?? ''}
            onChange={select}
            trigger={
              <View
                role="button"
                testID="filter-search-field"
                onLayout={TOUCH ? (e) => wideField.set(e.bounds.size.width > 72) : undefined}
                accessibilityLabel={field()?.label}
                // 对齐（设计四原则）：这一段从搜索框的内缘开始（负外边距抵消搜索框的左内边距 field-inset），字段名再离段左缘 field-px——
                // 弹层贴着这一段的左缘弹出，选项文字离弹层左缘也是 13（边 1 + 行区内缩 4 + 行内边距 8），所以字段名与展开后的选项文字在同一条竖线上；
                // 字号与选项同为正文 13。分隔线和按下底色不压到搜索框的边框
                hitSlop={TOUCH ? touchSlopForHeight(controlHeight('sm') - 2) : undefined}
                style={{ marginLeft: TOUCH ? -fieldPadding('sm', 8) : -fieldInset(), paddingLeft: fieldPx() }}
                class={`${TRANSITION.color} flex-row items-center gap-1 self-stretch pr-1.5 mr-0.5 rounded-l-(--r-detail-sm) border-r border-border hover:bg-hover-tint active:bg-selected-tint ${FOCUS_RING} ${POINTER}`}
              >
                {/* 宽度按最长的字段名占住（macOS 弹出按钮的做法）：切换字段时这一段不变宽变窄，右边的输入框不跟着动。
                    其余字段名排在同一列里、高 0 不可见，只撑宽度 */}
                <View class={TOUCH ? 'max-w-20' : 'max-w-24'}>
                  <Text class={`truncate ${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.body} text-text-secondary`}>{field()?.label ?? ''}</Text>
                  {props.fields.map((f) => (
                    <Text accessibilityElementsHidden class={`h-0 opacity-0 overflow-hidden truncate ${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.body}`}>{f.label}</Text>
                  ))}
                </View>
                <Icon name="chevron-down" size={12} color="muted-foreground" />
              </View>
            }
          />
        </If>
      }
    />
  )
}
