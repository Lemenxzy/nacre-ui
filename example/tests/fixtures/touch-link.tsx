import { Text, View, mount, signal } from 'nsh'
import { CopyButton, DescriptionItem, DescriptionList, ListBox, ListRow } from 'nacre-ui'

mount(() => {
  const opened = signal(0)
  return (
    <View class="flex-1">
      <ListBox>
        <ListRow size="md" testID="link" title="帮助中心" role="link" onPress={() => opened.update((n) => n + 1)}
          actions={<CopyButton testID="copy" value="https://example.com/help" reveal />} />
      </ListBox>
      <DescriptionList density="compact">
        <DescriptionItem label="编号" value="C001" copyValue="C001" copyTestID="copy-id" />
        <DescriptionItem label="客户" value="陈智源" testID="next-value" />
      </DescriptionList>
      <Text>{`打开 ${opened()} 次`}</Text>
    </View>
  )
})
