import { Text, View, mount, signal } from 'nsh'
import { Field, FixedTextField, SearchField, SelectTrigger, TextField, TimeField } from 'nacre-ui'

// 输入类控件：没给名字的、放在 Field 里的，搜索框的只读、出错、禁用，时间没填的，各摆一个
const time = signal('')
const word = signal('林嘉怡')
const commits = signal(0)
const wrong = signal(false)

mount(() => (
  <View class="flex-1 gap-3 p-6 bg-background">
    <TextField testID="text-unnamed" placeholder="客户姓名" />
    <FixedTextField testID="fixed-unnamed" fixedText="转人工" placeholder="在前后写" />
    <FixedTextField testID="fixed-readonly" fixedText="转人工" accessibilityLabel="只读" readOnly placeholder="在前后写" />
    <Field label="提醒时间" error="要晚于 09:00" required>
      <TimeField testID="time" class="w-24" value={time()} onChange={time.set} />
    </Field>
    <TextField testID="beside" accessibilityLabel="旁边的输入框" size="sm" value="09" />
    <TimeField testID="time-old" accessibilityLabel="值班时间" size="md" readOnly value="09:30" onChange={() => {}} />
    <Text testID="time-value">{time() || '没填'}</Text>
    <Text testID="time-reset" onPress={() => time.set('')}>清空时间</Text>
    <Field label="客户姓名" error="至少输入 2 个字">
      <SearchField testID="search-invalid" invalid value={word()} onChange={(value) => word.set(value)} />
    </Field>
    <SearchField testID="search-readonly" readOnly value={word()} onChange={(value) => word.set(value)} onCommit={() => commits.update((n) => n + 1)} />
    <SearchField testID="search-disabled" disabled value={word()} onChange={(value) => word.set(value)} />
    <Text testID="search-commits">{`提交 ${commits()} 次`}</Text>
    {(['xs', 'sm', 'md', 'lg'] as const).map((size) => <SearchField testID={`search-${size}`} accessibilityLabel={size} size={size} value="林" onChange={() => {}} />)}
    <SelectTrigger testID="pick" accessibilityLabel="接待客服" value="林嘉怡" invalid={wrong()} />
    <Text testID="pick-toggle" onPress={() => wrong.update((on) => !on)}>换出错</Text>
  </View>
))
