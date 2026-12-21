import { View, mount, setTheme, signal } from 'nsh'
import type { Theme } from 'nsh'
import { FilterChip, KeywordSearch, SelectMenu, SelectTrigger, TextField } from 'nacre-ui'
import theme from 'nacre-ui/theme.json'
import { FilterCapsule } from '../../../src/filters/FilterPicker'
import { structureTokens } from '../../../src/style'

/**
 * 紧凑密度（控件高 −4）下的筛选芯片、条件胶囊、选择框、输入框与关键词搜索：输入类 sm–lg 的 field-px 与菜单行左右内边距都不随密度变，
 * 值与展开后的选项文字仍在同一条竖线上。先铺默认主题（颜色、状态色），再叠紧凑档的结构 token（同 app/ui/skin.ts 的 themeFor），只换整套会丢掉语义色
 */
setTheme({ cssVars: { ...theme.cssVars, theme: { ...theme.cssVars.theme, ...structureTokens({ radius: 'default', density: 'compact' }) } } } as Theme)

const KEYWORD_FIELDS = [
  { key: 'nickname', label: '客户昵称', type: 'text' as const },
  { key: 'phone', label: '手机号', type: 'text' as const },
]

const STATUSES = [
  { value: 'resolved', label: '已解决', tone: 'success' as const },
  { value: 'pending', label: '待跟进' },
]

function Chip() {
  const value = signal('resolved')
  const open = signal(false)
  return (
    <FilterChip
      testID="compact-chip"
      field={{ key: 'status', label: '状态', type: 'select', options: STATUSES }}
      value={value()}
      open={open()}
      onOpenChange={(next) => open.set(next)}
      onChange={(next) => value.set(next ?? '')}
      onRemove={() => value.set('')}
    />
  )
}

function Keyword() {
  const field = signal('nickname')
  const values = signal<Record<string, string>>({})
  return <KeywordSearch fields={KEYWORD_FIELDS} field={field()} onField={(key) => field.set(key)} values={values()} onSearch={(next) => values.set(next as Record<string, string>)} />
}

function Capsule() {
  const value = signal('resolved')
  const open = signal(false)
  return (
    <FilterCapsule
      field={{ key: 'capStatus', label: '状态', type: 'select', options: STATUSES }}
      value={value()}
      open={open()}
      onOpenChange={(next) => open.set(next)}
      onChange={(next) => value.set(next ?? '')}
      onRemove={() => value.set('')}
    />
  )
}

mount(() => (
  <View class="flex-1 p-4 gap-3 items-start">
    <Chip />
    <Capsule />
    <SelectMenu testID="compact-select" accessibilityLabel="状态" options={STATUSES} value="resolved" onChange={() => {}}
      trigger={<SelectTrigger testID="compact-select-field" value="已解决" valueTestID="compact-select-value" />} />
    <View class="w-48">
      <TextField testID="compact-text" accessibilityLabel="备注" value="已解决" onChange={() => {}} />
    </View>
    <Keyword />
  </View>
))
