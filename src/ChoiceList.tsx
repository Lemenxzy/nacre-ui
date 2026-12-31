import { Text, View, cleanup, computed, signal, token } from 'nsh'
import { TEXT_SIZE, TOUCH } from './textSize'
import type { InputRef, ViewRef } from 'nsh'
import { Avatar } from './Avatar'
import { CheckMark } from './Checkbox'
import { CheckRow } from './Choice'
import { controlRadius, themedGap, tileRadius } from './controlMetrics'
import { EmptyState } from './EmptyState'
import { FieldDetails, fieldInvalid } from './Field'
import { LIST_BOX_FRAMED_INSET, LIST_BOX_FRAMED_PADDING } from './listBoxInset'
import { ListBox, ListRow } from './ListRow'
import { useLoadedFade } from './loadedFade'
import { ScrollArea } from './ScrollArea'
import { SearchField } from './SearchField'
import { delayed } from './Skeleton'
import { SkeletonRows } from './SkeletonRows'
import { Tag } from './Tag'
import { uiText } from '../text'

export type ChoiceListOption = {
  /** 交给 onChange 的值，整张表里不重复 */
  value: string
  /** 看得见的名字，搜索按它过滤 */
  label: string
  /** 名字下面的一行小字（分组、说明）；tags 模式不显示 */
  description?: string
  /** 头像地址。空串显示姓名头像，省略则不占头像位置；tags 模式不显示 */
  avatar?: string
  /** 头像按人取色的种子（Avatar colorSeed，如坐席 `agent:<id>`）；不给是中性色 */
  colorSeed?: string
  /** 不能选，已选的也不能移除 */
  disabled?: boolean
}

export type ChoiceListProps = {
  /** 候选，按给的顺序排 */
  options: readonly ChoiceListOption[]
  /** 已选的值，由调用方保管；单选也用数组，最多一个 */
  value: readonly string[]
  /** 点一项、移除一个标签时调用，拿到新的整组值 */
  onChange: (value: string[]) => void
  /**
   * single：点一行就换成它。multiple：逐行增减，左边有勾选框。tags：每行一个勾选框，已选的在下面排成能移除的标签
   * @default 'single'
   */
  mode?: 'single' | 'multiple' | 'tags'
  /** 已选、但不在 options 里的值叫什么（离职的坐席），键是 value；都没有时显示 value */
  fallbackNames?: Readonly<Record<string, string>>
  /** 搜索框里的灰字，写搜什么（「搜索坐席」） */
  placeholder: string
  /** 搜索框的读屏名。不给时读外面 `Field` 的标签，都没有就是「搜索」（placeholder 不算名字） */
  accessibilityLabel?: string
  /** 一项都没有、搜不到时显示的一句话 */
  emptyText: string
  /** 候选还没取回来：画几行灰条，读屏报忙；已经有候选时照常显示 */
  loading?: boolean
  /**
   * 旧名，改用 `loading`；给了非空的字就当成正在加载，只念给读屏听。两个都给时以 loading 为准。
   * @deprecated 用 `loading`
   */
  loadingText?: string
  /** 不能选的行在行尾写的原因（「已在列表」），两三个字；tags 模式不显示 */
  disabledText?: string
  /** 搜索框和列表之间的一行小字（「全部坐席」） */
  heading?: string
  /** 没选对：外框换红色。怎么改写在外面 `Field` 的 error 里；不传时跟着那个字段，有 error 就红 */
  invalid?: boolean
  /**
   * 列表的高（pt），不算搜索框和标签
   * @default 220
   */
  height?: number
  /** 最多列几项，多的靠搜索找；不给就全列 */
  limit?: number
  /** 布局类（宽、外边距、flex） */
  class?: string
  /** 测试用的标识，挂在最外层；带描边的那层是 `${testID}-frame`，搜索框是 `${testID}-search`，行是 `${testID}-item-值`，tags 模式是 `${testID}-option-值`、`${testID}-tag-值`，灰条是 `${testID}-loading` */
  testID?: string
}

/** ListBox 的行间距 */
const ROW_GAP = 2

/** 一直摊开的搜索选择列表，放在表单、对话框里选人、选组。搜索只过滤候选，每次选择直接交给调用方。收成一行的用 Combobox */
export function ChoiceList(props: ChoiceListProps) {
  const keyword = signal('')
  const field = FieldDetails()
  const invalid = () => fieldInvalid(props.invalid, field)
  const tags = () => props.mode === 'tags'
  const several = () => props.mode === 'multiple'
  const visible = computed(() => {
    const query = keyword().trim().toLowerCase()
    const matches = query ? props.options.filter((item) => item.label.toLowerCase().includes(query)) : props.options
    return props.limit === undefined ? matches : matches.slice(0, Math.max(0, props.limit))
  })
  const id = (suffix: string) => props.testID ? `${props.testID}-${suffix}` : undefined
  const label = (key: string) => props.options.find((o) => o.value === key)?.label ?? props.fallbackNames?.[key] ?? key
  const selected = (key: string) => props.value.includes(key)
  /** 行尾写着不能选的原因 */
  const barred = (item: ChoiceListOption) => !!item.disabled && !!props.disabledText
  const toggle = (item: ChoiceListOption) => {
    if (item.disabled) return
    if (!several() && !tags()) return props.onChange([item.value])
    props.onChange(selected(item.value) ? props.value.filter((key) => key !== item.value) : [...props.value, item.value])
  }
  /** 搜索框和外框同心：外圆角 14、框 10，离外缘 4，边占 1 */
  const pad = () => Math.max(3, tileRadius() - controlRadius('sm') - 1)
  /** 放大镜离外框内侧多远。勾选框、标签和它同一条左缘；框比放大镜大、和字隔得也开，选项字比搜索字靠右，不往回收 */
  const lead = () => pad() + (TOUCH ? 13 : Number(token('field-inset-sm')) + 1)
  const waiting = computed(() => visible().length === 0 && (props.loading ?? !!props.loadingText))
  const shown = delayed(waiting)
  const fade = useLoadedFade(shown, () => visible().length > 0)
  /** 一行多高，灰条照着画，名单到了不跳 */
  const rowHeight = () => (TOUCH ? 44 : 36)
  const height = () => props.height ?? 220
  /** 灰条放得下几行画几行 */
  const bars = () => Math.max(1, Math.floor((height() - 2 * (LIST_BOX_FRAMED_INSET + 1) + ROW_GAP) / (rowHeight() + ROW_GAP)))
  const face = (item: () => ChoiceListOption) => item().avatar === undefined ? undefined : <Avatar name={item().label} src={item().avatar || undefined} colorSeed={item().colorSeed} size={22} />
  let search: InputRef | undefined
  const buttons = new Map<string, ViewRef>()
  const remove = (key: string) => {
    const index = props.value.indexOf(key)
    const rest = props.value.filter((item) => item !== key)
    const candidates = [...rest.slice(index), ...rest.slice(0, index).reverse()]
    const next = candidates.find((value) => buttons.has(value) && !props.options.some((o) => o.value === value && o.disabled))
    props.onChange(rest)
    const target = (next && buttons.get(next)) || search
    target?.focus()
  }
  return (
    <View testID={props.testID} class={`${tags() ? 'border' : ''} ${props.class ?? ''}`} style={{ gap: tags() ? 0 : themedGap(8), borderRadius: tags() ? tileRadius() : undefined }} classList={{
      'border-border': tags() && !invalid(),
      'border-destructive': tags() && invalid(),
    }}>
      <View style={{ padding: tags() ? pad() : 0 }}>
        {/* 选错了是整块的事，红边画在外框上；搜索框没填错，不跟着外面的字段标红、读屏也不念「无效」 */}
        <SearchField testID={id('search')} inputRef={(node) => (search = node)} value={keyword()} invalid={false}
          accessibilityLabel={props.accessibilityLabel} placeholder={props.placeholder} onChange={(next) => keyword.set(next)} />
      </View>
      <If when={props.heading}>
        {(heading) => <Text class={`${TEXT_SIZE.caption} text-muted-foreground`} style={{ paddingHorizontal: tags() ? lead() : 4 }}>{heading()}</Text>}
      </If>
      {/* 框画在滚动区外面：上下两端淡出时，边不跟着淡掉 */}
      <View testID={id('frame')} class={tags() ? undefined : 'border'} classList={{
        'border-destructive': !tags() && invalid(),
        'border-border': !tags() && !invalid(),
      }} style={{ height: height(), borderRadius: tags() ? undefined : tileRadius() }}>
        <ScrollArea fade class="grow shrink min-h-0" style={fade}>
          <If when={visible().length > 0} else={
            <If when={waiting()} else={<EmptyState size="sm" testID={id('empty')} title={props.emptyText} />}>
              <View testID={id('loading')} class={LIST_BOX_FRAMED_PADDING} classList={{ 'opacity-0': !shown() }} accessible accessibilityLabel={props.loadingText || uiText('ui.panel_loading.label')} accessibilityState={{ busy: true }}>
                {/* 先占好行高和行间距。和内容淡入共用一次等待，短请求不用跑脉动 */}
                <If when={shown()} else={<View style={{ height: bars() * (rowHeight() + ROW_GAP) - ROW_GAP }} />}>
                  <SkeletonRows variant="block" count={bars()} height={rowHeight()} gap={ROW_GAP} />
                </If>
              </View>
            </If>
          }>
            {/* 框画在滚动区外面了，这里只取带框的内缩 */}
            <ListBox class={LIST_BOX_FRAMED_PADDING}>
              <Each of={visible()} key={(item) => item.value}>
                {(item) => (
                  <If when={tags()} else={
                    // 桌面单行定高：带不带头像都是 36。手机不定死，字放大时要撑得开
                    <ListRow testID={id(`item-${item().value}`)} title={item().label} subtitle={item().description}
                      height={TOUCH || item().description ? undefined : rowHeight()}
                      selected={selected(item().value)} disabled={item().disabled} onPress={() => toggle(item())}
                      leading={several() ? (
                        <View class="flex-row items-center gap-2">
                          <CheckMark testID={id(`box-${item().value}`)} checked={selected(item().value)} />
                          {face(item)}
                        </View>
                      ) : face(item)}
                      trailingWidth={44}
                      trailing={barred(item()) ? <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{props.disabledText}</Text> : undefined}
                      checked={several() || barred(item()) ? undefined : selected(item().value)}
                    />
                  }>
                    <View class="min-h-9 justify-center" style={{ paddingHorizontal: lead() - LIST_BOX_FRAMED_INSET }}>
                      <CheckRow testID={id(`option-${item().value}`)} checked={selected(item().value)} disabled={item().disabled}
                        label={item().label} onChange={() => toggle(item())} />
                    </View>
                  </If>
                )}
              </Each>
            </ListBox>
          </If>
        </ScrollArea>
      </View>
      <If when={tags() && props.value.length > 0}>
        {/* 标签平时没有底，看得见的边就是字：桌面标签左边那 6 只在悬停时铺底，往左收回；手机的标签自己已经收了 */}
        <View class="flex-row flex-wrap py-2 border-t border-border" style={{ gap: themedGap(4, 2), paddingHorizontal: lead() - (TOUCH ? 0 : 6) }}>
          <Each of={[...props.value]} key={(key) => key}>
            {(key) => {
              const value = key()
              cleanup(() => buttons.delete(value))
              return <Tag testID={id(`tag-${value}`)} label={label(value)}
                removeLabel={uiText('ui.tag.remove', { label: label(value) })}
                onRemove={props.options.some((o) => o.value === value && o.disabled) ? undefined : () => remove(value)}
                removeRef={(node) => buttons.set(value, node)} />
            }}
          </Each>
        </View>
      </If>
    </View>
  )
}
