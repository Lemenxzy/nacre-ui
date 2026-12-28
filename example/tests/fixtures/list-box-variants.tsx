import { View, mount } from 'nsh'
import { ListBox, ListRow, SearchField } from 'nacre-ui'

// 左边：侧栏里搜索框在上、列表在下；右边：自己画框的列表
mount(() => (
  <View class="flex-1 bg-background p-4 flex-row items-start gap-4">
    <View class="w-60">
      <View class="px-1.5">
        <SearchField testID="search" value="" onChange={() => {}} />
      </View>
      <ListBox>
        <ListRow testID="rail-row" title="香港专线" onPress={() => {}} />
      </ListBox>
    </View>
    <ListBox testID="framed" variant="framed" class="w-60">
      <ListRow testID="framed-row" title="香港专线" onPress={() => {}} />
    </ListBox>
  </View>
))
