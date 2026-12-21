import { Text, View, signal } from 'nsh'
import { LanguagePicker, RadioGroup, RadioMark, RadioRow, SwatchPicker, TEXT_SIZE, ThemePicker, TOUCH } from 'nacre-ui'
import type { ThemeChoice } from 'nacre-ui'
import { tx } from '../i18n'

export function RadioUsage() {
  const notify = signal<'yes' | 'no'>('yes')
  return (
    <RadioGroup direction="row" accessibilityLabel={tx('是否通知客户', 'Notify the customer', '顧客に通知するか', '是否通知客戶')}>
      <RadioRow variant="inline" label={tx('是', 'Yes', 'はい', '是')} checked={notify() === 'yes'} onSelect={() => notify.set('yes')} />
      <RadioRow variant="inline" label={tx('否', 'No', 'いいえ', '否')} checked={notify() === 'no'} onSelect={() => notify.set('no')} />
    </RadioGroup>
  )
}

export function RadioRows() {
  const mode = signal<'auto' | 'agent' | 'leader'>('agent')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-65 max-w-full rounded-lg border border-border p-1'}`}>
      <RadioGroup accessibilityLabel={tx('分配方式', 'Assignment method', '割り当て方法', '分配方式')}>
        <RadioRow label={tx('自动分配', 'Auto-assign', '自動割り当て', '自動分配')} checked={mode() === 'auto'} onSelect={() => mode.set('auto')} />
        <RadioRow label={tx('指定坐席', 'Specific agent', 'エージェントを指定', '指定坐席')} checked={mode() === 'agent'} onSelect={() => mode.set('agent')} />
        <RadioRow label={tx('转给主管（无权限）', 'Transfer to supervisor (no permission)', 'スーパーバイザーに転送（権限なし）', '轉給主管（無權限）')} checked={mode() === 'leader'} onSelect={() => mode.set('leader')} disabled />
      </RadioGroup>
    </View>
  )
}

export function RadioWithDescription() {
  const reply = signal<'now' | 'queue'>('now')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-75 max-w-full'}`}>
      <RadioGroup accessibilityLabel={tx('新会话接入', 'New chat intake', '新規会話の受付', '新會話接入')}>
        <RadioRow label={tx('立即接入', 'Accept now', 'すぐに受付', '立即接入')} checked={reply() === 'now'} onSelect={() => reply.set('now')} selectedTint>
          <Text class={`${TOUCH ? TEXT_SIZE.body : TEXT_SIZE.small} text-foreground`}>{tx('立即接入', 'Accept now', 'すぐに受付', '立即接入')}</Text>
          <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.caption} text-muted-foreground`}>{tx('有空闲坐席时直接分配', 'Assign directly when an agent is free', '空いているエージェントがいれば直接割り当て', '有空閒坐席時直接分配')}</Text>
        </RadioRow>
        <RadioRow label={tx('进入排队', 'Queue', 'キューに入れる', '進入排隊')} checked={reply() === 'queue'} onSelect={() => reply.set('queue')} selectedTint>
          <Text class={`${TOUCH ? TEXT_SIZE.body : TEXT_SIZE.small} text-foreground`}>{tx('进入排队', 'Queue', 'キューに入れる', '進入排隊')}</Text>
          <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.caption} text-muted-foreground`}>{tx('按优先级排队，超时转留言', 'Queue by priority; turn into a message on timeout', '優先度順に待機し、タイムアウトしたら伝言に切り替え', '按優先級排隊，逾時轉留言')}</Text>
        </RadioRow>
      </RadioGroup>
    </View>
  )
}

export function RadioMarkOnly() {
  return (
    <View class="flex-row items-center gap-3">
      <RadioMark checked />
      <RadioMark checked={false} />
    </View>
  )
}

export function ThemePickerExample() {
  const value = signal<ThemeChoice>('system')
  return (
    <View class="w-140 max-w-full">
      <ThemePicker
        testID="demo-theme"
        accessibilityLabel={tx('外观', 'Appearance', '外観', '外觀')}
        labels={{ light: tx('浅色', 'Light', 'ライト', '淺色'), dark: tx('深色', 'Dark', 'ダーク', '深色'), system: tx('跟随系统', 'System', 'システム', '跟隨系統') }}
        value={value()}
        onChange={(next) => value.set(next)}
      />
    </View>
  )
}

export function LanguagePickerExample() {
  const value = signal<'zh-CN' | 'zh-HK' | 'en' | 'ja-JP'>('zh-CN')
  return (
    <LanguagePicker
      testID="demo-language"
      accessibilityLabel={tx('界面语言', 'Interface language', '表示言語', '介面語言')}
      options={[
        { value: 'zh-CN', label: '简体中文', description: tx('', 'Simplified Chinese', '簡体字中国語', ''), glyph: '简', sample: { incoming: '你好，在吗？', outgoing: '在的，请讲' } },
        { value: 'zh-HK', label: '繁體中文', description: tx('', 'Traditional Chinese', '繁体字中国語', ''), glyph: '繁', sample: { incoming: '你好，在嗎？', outgoing: '在的，請講' } },
        { value: 'en', label: 'English', description: tx('英语', '', '英語', '英語'), glyph: 'Aa', sample: { incoming: 'Hi there', outgoing: 'Sure thing' } },
        { value: 'ja-JP', label: '日本語', description: tx('日语', 'Japanese', '', '日語'), glyph: 'あ', sample: { incoming: 'こんにちは', outgoing: '承知しました' } },
      ]}
      value={value()}
      onChange={(next) => value.set(next)}
    />
  )
}

export function SwatchPickerExample() {
  const value = signal<'teal' | 'violet' | 'ink'>('violet')
  return (
    <SwatchPicker
      testID="demo-swatch"
      accessibilityLabel={tx('主题色', 'Accent color', 'アクセントカラー', '主題色')}
      options={[
        { value: 'teal', label: tx('青', 'Teal', 'ティール', '青'), color: '#00a3a3' },
        { value: 'violet', label: tx('紫', 'Violet', 'バイオレット', '紫'), color: '#6e56cf' },
        { value: 'ink', label: tx('墨', 'Ink', '墨', '墨'), color: '#18181b' },
      ]}
      value={value()}
      onChange={(next) => value.set(next)}
    />
  )
}
