import { View, mount } from 'nsh'
import { IconButton, ListPreview, ListRow } from 'nacre-ui'

/** 收件箱的一行：行尾另有未读点，悬停时操作浮在它左边 */
mount(() => (
  <View class="flex-1 bg-background p-4">
    <View class="w-80">
      <ListRow
        testID="mail"
        onPress={() => {}}
        content={<ListPreview testID="mail-body" title="出金到账时间" time="14:32" excerpt="客户问三天前的出金什么时候到账" />}
        trailing={<View class="size-2 rounded-full bg-brand-strong" />}
        actions={<IconButton icon="inbox" size="xs" label="归档 出金到账时间" onPress={() => {}} />}
      />
    </View>
  </View>
))
