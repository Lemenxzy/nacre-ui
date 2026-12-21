import { Text, View, mount, signal } from 'nsh'
import { Button, Combobox, FilterChip } from 'nacre-ui'
import type { FilterField, FilterRenderProps } from 'nacre-ui'
import { FilterCapsule } from '../../../src/filters/FilterPicker'

const STATUSES = [
  { value: 'resolved', label: '已解决', tone: 'success' as const },
  { value: 'unresolved', label: '未解决', tone: 'destructive' as const },
  { value: 'pending', label: '待跟进' },
]
/** 很长的状态名：值文字要在点列之后收缩、出省略号，不能伸进箭头那一栏 */
const LONG_STATUSES = [
  { value: 'long', label: '已经转交给二线专家团队继续跟进处理并等待客户补充材料后再回访确认', tone: 'warning' as const },
  { value: 'short', label: '已解决', tone: 'success' as const },
]
/** 18 个全角字（估宽 216）：芯片 / 胶囊的值限宽 220，扣掉点列 14 后放不下，要出全文提示 */
const MID_LABEL = '转交二线专家团队跟进等待客户补充材料'
const MID_STATUSES = [
  { value: 'mid', label: MID_LABEL, tone: 'warning' as const },
  // 无色的一项：列表带色，值前面留同宽的空点位，同样扣 14
  { value: 'midPlain', label: `${MID_LABEL.slice(0, 17)}了` },
  { value: 'short', label: '已解决', tone: 'success' as const },
]
const CHANNELS = [
  { value: 'app', label: 'App' },
  { value: 'web', label: '网页' },
]
/** 只有「是 / 否」的短选项（会话记录的「是否有效会话」）：菜单按触发器与选项定宽，不撑到固定下限 */
const YES_NO = [
  { value: 'true', label: '是' },
  { value: 'false', label: '否' },
]
const TEAMS = [
  { value: 'cs', label: '客服中心' },
  { value: 'cs-hk', label: '香港团队', parent: 'cs' },
  { value: 'aml', label: '反洗钱组' },
  // 名称长：树收窄后截断，悬停看全文
  { value: 'apac', label: '亚太区跨境业务客户服务与合规支持中心' },
]
/** 分类树（知识库分类的写法）：根 0 层、子级 1 层，行首占位 16 × 层数 − 间距 8 */
const CATEGORIES = [
  { value: 'root', label: '开户', depth: 0 },
  { value: 'child', label: '资料补充', depth: 1 },
  { value: 'other', label: '入金', depth: 0 },
]

function CategoryMenu(props: FilterRenderProps) {
  return (
    <Combobox
      testID="custom-options"
      options={CATEGORIES.map((o) => ({ value: o.value, label: o.label }))}
      value={props.value ? [props.value] : []}
      onChange={(values) => props.setValue(values[0])}
      onDone={props.close}
      minWidth={props.width}
      leading={(value) => {
        const level = CATEGORIES.find((o) => o.value === value)?.depth ?? 0
        return level > 0 ? <View testID={`custom-indent-${value}`} style={{ width: level * 16 - 8 }} /> : undefined
      }}
    />
  )
}

/** 带头像的宽行（选客户的写法）：menuWidth 360，行由调用方画 */
function WideMenu(props: FilterRenderProps) {
  return (
    <Combobox
      testID="wide-options"
      options={CHANNELS}
      value={props.value ? [props.value] : []}
      onChange={(values) => props.setValue(values[0])}
      onDone={props.close}
      minWidth={props.width ?? 360}
      renderOption={(option) => (
        <View testID={`wide-row-${option.value}`} class="flex-1 h-8 flex-row items-center gap-2">
          <View class="w-6 h-6" />
          <Text testID={`wide-name-${option.value}`}>{option.label}</Text>
        </View>
      )}
    />
  )
}

/** 选项异步拉取的自定义编辑器（呼入号码的写法）：字段不带 options，编辑器自己画选项 */
function AsyncMenu(props: FilterRenderProps) {
  return (
    <Combobox
      testID={`async-options-${props.field.key}`}
      multiple
      live
      options={[{ value: 'n1', label: '香港热线（+852 2300 1234）' }]}
      value={props.value ? props.value.split(',') : []}
      onChange={(values) => props.setValue(values.join(',') || undefined)}
      onDone={props.close}
      minWidth={props.width}
    />
  )
}

/** 固定出搜索行的自定义编辑器（知识库分类的写法）：选项短、英文搜索提示长，字段声明 searchable / searchPlaceholder */
function SearchMenu(props: FilterRenderProps) {
  return (
    <Combobox
      testID="search-options"
      options={CHANNELS}
      value={props.value ? [props.value] : []}
      onChange={(values) => props.setValue(values[0])}
      onDone={props.close}
      searchable={props.field.searchable}
      searchPlaceholder={props.field.searchPlaceholder}
      minWidth={props.width}
    />
  )
}
const SEARCH_HINT = 'Search category names'

/** 父组件直接打开的芯片（受控 open，不经点触发器）：「外部打开」钮 */
const treeOpen = signal(false)

function Chip(props: { testID: string; field: FilterField; initial: string; size?: 'xs' | 'sm'; open?: typeof treeOpen }) {
  const value = signal(props.initial)
  const open = props.open ?? signal(false)
  return (
    <FilterChip
      testID={props.testID}
      size={props.size}
      field={props.field}
      value={value()}
      open={open()}
      onOpenChange={(next) => open.set(next)}
      onChange={(next) => value.set(next ?? '')}
      onRemove={() => value.set('')}
    />
  )
}

function Capsule(props: { field: FilterField; initial: string }) {
  const value = signal(props.initial)
  const open = signal(false)
  return (
    <FilterCapsule
      field={props.field}
      value={value()}
      open={open()}
      onOpenChange={(next) => open.set(next)}
      onChange={(next) => value.set(next ?? '')}
      onRemove={() => value.set('')}
    />
  )
}

/**
 * 筛选芯片 / 条件胶囊的菜单对齐夹具（dropdown-alignment.test.tsx）：每行一个触发器、左对齐；最后一行把宽菜单的芯片推到窗口右缘
 */
mount(() => (
  <View class="flex-1 p-4 gap-3 items-start">
    <Chip testID="empty" field={{ key: 'channel', label: '渠道', type: 'select', options: CHANNELS }} initial="" />
    <Chip testID="tone" field={{ key: 'status', label: '状态', type: 'select', options: STATUSES }} initial="unresolved" />
    <Chip testID="plain" field={{ key: 'plainStatus', label: '状态', type: 'select', options: STATUSES }} initial="pending" />
    <Chip testID="long" field={{ key: 'longStatus', label: '状态', type: 'select', options: LONG_STATUSES }} initial="long" />
    <Capsule field={{ key: 'capLong', label: '状态', type: 'select', options: LONG_STATUSES }} initial="long" />
    <View class="flex-row gap-3">
      <Chip testID="mid" field={{ key: 'midStatus', label: '状态', type: 'select', options: MID_STATUSES }} initial="mid" />
      <Capsule field={{ key: 'capMid', label: '状态', type: 'select', options: MID_STATUSES }} initial="midPlain" />
    </View>
    {/* 外层向右多出 8：窗口收到胶囊右沿 + 8 时，胶囊右沿正好在浮层的窗口边距上（不被夹具的 p-4 先挤窄） */}
    <View class="-mr-2">
      {/* 值写全（「已解决与待跟进」）：胶囊比选项读得全要的宽更宽，贴着边距时左沿对齐、与胶囊同宽。
          测试把窗口收到它右沿 + 8 */}
      <Capsule
        field={{ key: 'capMulti', label: '状态', type: 'multi', options: STATUSES, summary: (v) => v.split(',').map((x) => STATUSES.find((o) => o.value === x)?.label ?? x).join('与') }}
        initial="resolved,pending"
      />
    </View>
    <Chip testID="xs" size="xs" field={{ key: 'xsStatus', label: '状态', type: 'multi', options: STATUSES }} initial="resolved,pending" />
    <View class="flex-row items-center gap-3">
      <Chip testID="tree" field={{ key: 'team', label: '所属团队', type: 'tree', options: TEAMS }} initial="cs-hk" open={treeOpen} />
      <Button testID="open-tree" size="sm" onPress={() => treeOpen.set(true)}>外部打开</Button>
      {/* 默认 stretch 的列：芯片外层被撑到 240，能点的芯片面仍按内容宽，浮层按芯片面定宽 */}
      <View testID="stretch-column" class="w-60">
        <Chip testID="stretch" field={{ key: 'stretchStatus', label: '渠道', type: 'select', options: CHANNELS }} initial="" />
      </View>
    </View>
    <View class="flex-row gap-3">
      <Chip testID="yn" field={{ key: 'ynValid', label: '是否有效会话', type: 'select', options: YES_NO }} initial="true" />
      <Capsule field={{ key: 'capYn', label: '是否有效会话', type: 'select', options: YES_NO }} initial="true" />
    </View>
    <View class="flex-row gap-3">
      <Chip testID="async" field={{ key: 'asyncNumbers', label: '号码', type: 'multi', surface: 'menu', render: (p) => <AsyncMenu {...p} /> }} initial="" />
      <Capsule field={{ key: 'capAsync', label: '号码', type: 'multi', surface: 'menu', render: (p) => <AsyncMenu {...p} /> }} initial="n1" />
      <Chip
        testID="search"
        field={{ key: 'searchCategory', label: 'Category', type: 'select', options: CHANNELS, surface: 'menu', searchable: true, searchPlaceholder: SEARCH_HINT, render: (p) => <SearchMenu {...p} /> }}
        initial=""
      />
    </View>
    <Chip
      testID="custom"
      field={{ key: 'category', label: '分类', type: 'select', options: CATEGORIES, surface: 'menu', render: (p) => <CategoryMenu {...p} /> }}
      initial="root"
    />
    <Chip
      testID="later"
      field={{ key: 'laterCategory', label: '分类', type: 'select', options: CATEGORIES, surface: 'menu', render: (p) => <CategoryMenu {...p} /> }}
      initial=""
    />
    <Capsule field={{ key: 'capStatus', label: '状态', type: 'select', options: STATUSES }} initial="unresolved" />
    <Capsule field={{ key: 'capMember', label: '客户编号或姓名', type: 'text', surface: 'menu', menuWidth: 360, summary: () => '王小明', render: (p) => <WideMenu {...p} /> }} initial="app" />
    {/* 字段名短（「客户」）：行从菜单左边排，头像离浮层左沿 13 */}
    <Capsule field={{ key: 'capMemberShort', label: '客户', type: 'text', surface: 'menu', menuWidth: 360, summary: () => '王小明', render: (p) => <WideMenu {...p} /> }} initial="app" />
    <View class="self-stretch flex-row justify-end">
      <Chip
        testID="edge"
        field={{ key: 'edgeMember', label: '客户', type: 'text', chip: true, surface: 'menu', menuWidth: 360, summary: () => '王小明', render: (p) => <WideMenu {...p} /> }}
        initial="app"
      />
    </View>
  </View>
))
