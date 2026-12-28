import { Text, View, mount, signal } from 'nsh'
import { Button, ChoiceChip, ColumnSettingsButton, DropdownMenu, FilterBar, KeywordSearch, LanguagePicker, ListRow, QueryTable } from 'nacre-ui'
import { ChatBubble, ChatMessage } from 'nacre-ui/chat'
import type { ColumnSettings, FilterField, FilterValues } from 'nacre-ui'

/** 每一处都放不下：停上去要看得到全文（组件标准 6.6） */
const settings = signal<ColumnSettings>({})
const values = signal<FilterValues>({})
const field = signal('nick')
const searchable: FilterField[] = [
  { key: 'nick', label: '客户在香港账户里的昵称', type: 'text' },
  { key: 'no', label: '账户号', type: 'int' },
]
const picks: FilterField[] = [
  { key: 'team', label: '处理过这条会话的全部客服小组和外包团队名称以及它们所属的区域和办公地点', type: 'multi', options: [{ value: 'a', label: '甲' }, { value: 'b', label: '乙' }] },
]
type Row = { id: string; n: string }

mount(() => (
  <View class="flex-1 bg-background p-4 gap-4 items-start">
    <View class="w-60"><ListRow title="短标题" subtitle="这条副标题很长很长，一行放不下，要停上去才看得到全文" onPress={() => {}} /></View>
    <View class="w-60"><ChatMessage side="incoming"><ChatBubble side="incoming" first last author="欧阳晓晴（机构客户服务部专属通道的值班同事）" time="09:57"><Text>好</Text></ChatBubble></ChatMessage></View>
    <View class="w-30"><ChoiceChip label="回复得又快又准确而且很有耐心" checked={false} onChange={() => {}} /></View>
    <KeywordSearch fields={searchable} field={field()} onField={(key) => field.set(key)} values={values()} onSearch={(next) => values.set(next)} />
    <View class="w-80 rounded-xl border border-border overflow-hidden">
      <QueryTable<Row> sizing="content" borderTop={false} density="compact" rows={[{ id: 'T1', n: '1' }]} rowKey={(row: Row) => row.id}
        columns={[{ key: 'id', title: '编号', width: 90 }, { key: 'n', title: '条数', width: 120 }]}
        footer={(key) => (key === 'id' ? '本页全部工单的合计时长和条数' : '1')} />
    </View>
    <View class="w-80">
      <LanguagePicker accessibilityLabel="语言" value="a" onChange={() => {}} options={[
        { value: 'a', label: 'Português (Brasil) e português europeu', glyph: 'A', sample: { incoming: 'Bom dia', outgoing: 'Obrigado' }, description: '葡萄牙语' },
        { value: 'b', label: 'Српски (ћирилица и латиница)', glyph: 'Ж', sample: { incoming: 'Добар дан', outgoing: 'Хвала' }, description: '塞尔维亚语（西里尔字母和拉丁字母两种写法）' },
      ]} />
    </View>
    <View class="flex-row gap-4">
      <ColumnSettingsButton variant="icon" value={settings()} onChange={settings.set} onReset={() => settings.set({})}
        columns={[{ key: 'a', title: '客户最近一次登录使用的设备型号和系统版本以及当时所在的城市' }, { key: 'b', title: '状态' }]} />
      <FilterBar variant="collapsed" fields={picks} values={values()} onChange={values.set} onClear={() => {}} />
      <DropdownMenu testID="menu" align="start" trigger={<Button testID="menu-trigger">更多</Button>}
        items={() => [{ type: 'heading', label: '下面这些操作会同时通知客户经理和上一位处理人，请先确认再执行' }, { label: '转给', onSelect: () => {} }]} />
    </View>
  </View>
))
