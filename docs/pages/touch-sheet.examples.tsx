import { signal, View } from 'nsh'
import { Button, SelectTrigger, TextField, TouchGroup, TouchPageSheet, TouchRow, TouchSearchField, TouchSheet, TouchTrigger } from 'nacre-ui'
import { tx } from '../i18n'

export function TouchSheetSearch() {
  const open = signal(false)
  const query = signal('')
  const value = signal('')
  const title = () => tx('语言', 'Language', '言語', '語言')
  const languages = ['English', '日本語', '简体中文']
  return <View>
    <TouchTrigger label={value() ? `${title()}${tx('：', ': ', '：', '：')}${value()}` : title()} expanded={open()} onPress={() => { query.set(''); open.set(true) }}>
      <SelectTrigger accessibilityLabel={title()} placeholder={title()} value={value()} expanded={open()} />
    </TouchTrigger>
    <TouchSheet testID="demo-touch-sheet" open={open()} title={title()} contentHeight={176} onClose={() => open.set(false)}
      top={<TouchSearchField value={query()} onChange={(v) => query.set(v)} />}>
      <TouchGroup><Each of={languages.filter((name) => name.toLowerCase().includes(query().trim().toLowerCase()))} key={(name) => name}>
        {(name) => <TouchRow label={name()} checked={name() === value()} onPress={() => { value.set(name()); open.set(false) }} />}
      </Each></TouchGroup>
    </TouchSheet>
  </View>
}

export function TouchPageSheetForm() {
  const open = signal(false)
  const note = signal('')
  const saved = signal('')
  return <View class="gap-2">
    <Button onPress={() => { note.set(saved()); open.set(true) }}>{tx('写备注', 'Add note', 'メモを書く', '寫備註')}</Button>
    <TouchPageSheet testID="demo-touch-page-sheet" open={open()} onOpenChange={(next) => open.set(next)} title={tx('备注', 'Note', 'メモ', '備註')}
      left={{ label: tx('取消', 'Cancel', 'キャンセル', '取消'), onPress: () => open.set(false) }}
      right={{ label: tx('完成', 'Done', '完了', '完成'), primary: true, disabled: note().trim() === '', onPress: () => { saved.set(note()); open.set(false) } }}>
      <View class="pt-2 px-4">
        <TextField multiline size="lg" height={96} autoFocus accessibilityLabel={tx('备注', 'Note', 'メモ', '備註')} value={note()} onChange={(v) => note.set(v)} />
      </View>
    </TouchPageSheet>
  </View>
}
