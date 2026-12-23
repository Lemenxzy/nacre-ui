import { Text, View, mount, signal } from 'nsh'
import { Button, TouchPageSheet } from 'nacre-ui'
import type { TouchSheetPage } from 'nacre-ui'

// 弹层里推入下一页：iOS 是系统导航栈（系统返回钮、右滑返回），android 是组件库 PaneStack 与返回钮
const open = signal(false)
const pages = signal<TouchSheetPage[]>([])
const detail: TouchSheetPage = {
  key: 'detail',
  title: '详情',
  testID: 'page-detail',
  surfaceClass: 'bg-grouped',
  render: () => <Text testID="detail-body">第二页</Text>,
}
mount(() => (
  <View class="p-4 gap-3 flex-1 bg-background">
    <Button testID="open-sheet" onPress={() => { pages.set([]); open.set(true) }}>open</Button>
    <TouchPageSheet
      testID="pages-sheet"
      open={open()}
      onOpenChange={(next) => open.set(next)}
      title="资料"
      rootHeader={false}
      detents={['large']}
      detent="large"
      pages={pages()}
      onPop={() => pages.set(pages().slice(0, -1))}
      back={{ label: '返回', testID: 'page-back' }}
    >
      <View class="p-4">
        <Button testID="push-detail" onPress={() => pages.set([detail])}>push</Button>
      </View>
    </TouchPageSheet>
  </View>
))
