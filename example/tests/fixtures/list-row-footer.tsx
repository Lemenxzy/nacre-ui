import { Text, View, mount } from 'nsh'
import { IconButton, ListRow, TEXT_SIZE } from 'nacre-ui'

// 底部信息折成两行：行尾操作对着最后一行，不停在两行中间
mount(() => (
  <View class="flex-1 p-4 bg-background">
    <ListRow
      testID="folded"
      onPress={() => {}}
      actions={<IconButton testID="folded-delete" size="xs" icon="trash" label="删除 出金多久到账" />}
      content={<Text class={`${TEXT_SIZE.body} text-foreground`}>出金多久到账</Text>}
      footer={
        <View class="flex-1 gap-1">
          <View class="h-5 justify-center"><Text class={`${TEXT_SIZE.small} text-muted-foreground`}>出入金</Text></View>
          <View testID="folded-last" class="h-5 justify-center"><Text class={`${TEXT_SIZE.small} text-muted-foreground`}>等客户补资料</Text></View>
        </View>
      }
    />
  </View>
))
