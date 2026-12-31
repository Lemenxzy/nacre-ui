import { View, mount, signal } from 'nsh'
import { Icon, PaneHeader, SelectMenu, SelectTrigger } from 'nacre-ui'

/** 带图标、定宽 96（fitTrigger={false}）的触发器贴着窗口右缘：内容要的宽放不下，浮层改成右沿对齐 */
const LANGS = [
  { value: 'zh', label: '简体中文（中国大陆）' },
  { value: 'en', label: 'English (United States)' },
]
/** 整行字段（block）带前缀、选项很长（登录页租户选择的写法）：浮层与字段同宽，长选项截断，勾离浮层右沿 21 */
const TENANTS = [
  { value: 'lb', label: 'Acme 证券香港有限公司客户服务中心' },
  { value: 'sg', label: 'Acme 新加坡' },
]

function LanguageMenu() {
  const options = [{ value: 'all', label: 'All languages' }, { value: 'en', label: 'English' }]
  const language = signal('en')
  return (
    <SelectMenu
      testID="languages" accessibilityLabel="Language" options={options}
      value={language()} onChange={language.set} searchable={false}
      trigger={<SelectTrigger variant="filled" size="sm" textSize="small" value={options.find(o => o.value === language())?.label} />}
    />
  )
}

mount(() => (
  <View class="flex-1 bg-background p-4 gap-6">
    <View class="flex-row justify-end">
      <SelectMenu
        testID="edge-select"
        accessibilityLabel="语言"
        options={LANGS}
        value="zh"
        fitTrigger={false}
        onChange={() => {}}
        trigger={<SelectTrigger testID="edge-field" class="w-24" leading={<Icon name="globe" size={14} color="muted-foreground" />} value="简体中文（中国大陆）" valueTestID="edge-value" />}
      />
    </View>
    <View class="w-72">
      <SelectMenu
        testID="tenant-select"
        accessibilityLabel="企业"
        options={TENANTS}
        value="lb"
        block
        onChange={() => {}}
        trigger={<SelectTrigger testID="tenant-field" size="lg" block class="flex-1" prefix="企业：" value="Acme 证券香港有限公司客户服务中心" valueTestID="tenant-value" />}
      />
    </View>
    <PaneHeader size="panel" title="Knowledge base" actions={<LanguageMenu />} />
  </View>
))
