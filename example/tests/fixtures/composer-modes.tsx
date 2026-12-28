import { View, mount, signal } from 'nsh'
import { Field } from 'nacre-ui'
import { ComposerFrame } from 'nacre-ui/chat'

// 输入外框：新旧两种排法、只读、出错、没给名字的，各摆一个
mount(() => {
  const text = signal('明天上午十点前答复')
  const chips = [{ id: 'q', text: '那中签率大概多少？' }]
  return (
    <View class="flex-1 gap-3 p-6 bg-background">
      <ComposerFrame testID="vertical-new" orientation="vertical" accessibilityLabel="消息" leading={<View testID="new-leading" class="w-4 h-4" />} footer={<View testID="new-footer" class="w-4 h-4" />} />
      <ComposerFrame testID="vertical-old" stacked accessibilityLabel="消息" leading={<View testID="old-leading" class="w-4 h-4" />} footer={<View testID="old-footer" class="w-4 h-4" />} />
      <ComposerFrame testID="vertical-both" orientation="horizontal" stacked accessibilityLabel="消息" leading={<View testID="both-leading" class="w-4 h-4" />} footer={<View testID="both-footer" class="w-4 h-4" />} />
      <ComposerFrame testID="locked" readOnly accessibilityLabel="消息" value={text()} onChange={(value) => text.set(value)} chips={chips} onRemoveChip={() => {}} onSend={() => text.set('')} />
      <ComposerFrame testID="locked-empty" readOnly accessibilityLabel="消息" value="" placeholder="输入消息" onSend={() => {}} />
      <Field label="回复内容" error="超出 6 个字，删短后再发">
        <ComposerFrame testID="wrong" invalid value={text()} onChange={(value) => text.set(value)} />
      </Field>
      <ComposerFrame testID="unnamed" placeholder="问点什么" value="" onChange={() => {}} />
    </View>
  )
})
