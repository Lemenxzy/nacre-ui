import { Text, View, mount, signal } from 'nsh'
import { Avatar, Badge, FormActions, InlineAction, MediaButton, PresenceDot, RecordDisclosure, SeparatorDot } from 'nacre-ui'

// 改过名的参数：新名、旧名各放一个，表现要一样
mount(() => {
  const submits = signal(0)
  const toggles = signal(0)
  return (
    <View class="flex-1 gap-3 p-4 bg-background">
      <View class="flex-row gap-2 items-center">
        <PresenceDot testID="presence-new" kind="online" accessibilityLabel="新旧同名" />
        <PresenceDot testID="presence-old" kind="online" label="新旧同名" />
        <Badge testID="badge-new" variant="dot" accessibilityLabel="新旧同名" />
        <Badge testID="badge-old" dot label="新旧同名" />
        <InlineAction testID="action-new" accessibilityLabel="新旧同名" onPress={() => {}}><Text>甲</Text></InlineAction>
        <InlineAction testID="action-old" label="新旧同名" onPress={() => {}}><Text>乙</Text></InlineAction>
        <Avatar testID="avatar-new" name="甲" size={24} accessibilityLabel="新旧同名" onPress={() => {}} />
        <Avatar testID="avatar-old" name="乙" size={24} label="新旧同名" onPress={() => {}} />
        <MediaButton testID="media-new" accessibilityLabel="新旧同名" width={24} height={24} onPress={() => {}}><View /></MediaButton>
        <MediaButton testID="media-old" label="新旧同名" width={24} height={24} onPress={() => {}}><View /></MediaButton>
        <SeparatorDot testID="dot-default" />
        <SeparatorDot testID="dot-new" textSize="heading" />
        <SeparatorDot testID="dot-old" size="heading" />
      </View>
      <FormActions submitTestID="form-new" loading tone="destructive" onSubmit={() => submits.update((n) => n + 1)} />
      <FormActions submitTestID="form-old" busy destructive onSubmit={() => submits.update((n) => n + 1)} />
      <Text>{`提交 ${submits()} 次`}</Text>
      <RecordDisclosure toggleTestID="record-new" title="新名" expanded loading onPress={() => toggles.update((n) => n + 1)} />
      <RecordDisclosure toggleTestID="record-old" title="旧名" expanded pending onToggle={() => toggles.update((n) => n + 1)} />
      <Text>{`展开 ${toggles()} 次`}</Text>
    </View>
  )
})
