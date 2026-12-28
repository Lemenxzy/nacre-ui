import { Text, View, mount, signal } from 'nsh'
import { Badge, Button, PaneHeader, SearchField, SeparatedText } from 'nacre-ui'

// detail 的几种写法：长元素不挤掉标题与关闭、数字、条件渲染；children 条件不成立时回退标题
mount(() => {
  const visible = signal(true)
  const editing = signal(false)
  return (
    <View class="flex-1 p-4 gap-3 bg-background">
      <View class="w-[320px] border border-border">
        <PaneHeader testID="long" title="客诉工单" close={{ label: '关闭', onPress: () => {} }}
          detail={<SeparatedText class="truncate text-small text-muted-foreground" parts={['CS-20261126-0042', '港股开户', '资料补充', '二线支持', '待复核']} />} />
      </View>
      <PaneHeader testID="num" title="服务小记" detail={3} />
      <PaneHeader testID="cond" title="通话详情" detail={<If when={visible()}>CS-0042</If>} />
      <PaneHeader testID="kids" title="会话">{editing() && <SearchField testID="kids-search" value="" onChange={() => {}} />}</PaneHeader>
      <View class="w-[420px]"><PaneHeader testID="badge" title="服务小记" detail={<Badge count={3} accessibilityLabel="3 条" />} /></View>
      <PaneHeader testID="twoif" title="回退标题">
        <If when={editing()}><Text>甲</Text></If>
        <If when={editing()}><Text>乙</Text></If>
      </PaneHeader>
      <View class="w-[300px]"><PaneHeader testID="noact" title="很长很长很长很长很长很长的一个标题文字" /></View>
      <View class="w-[300px]"><PaneHeader testID="condact" title="很长很长很长很长很长很长的一个标题文字" actions={<If when={editing()}><Button size="sm">新建</Button></If>} /></View>
      <Text testID="toggle" onPress={() => visible.set(!visible())}>切换</Text>
      <Text testID="edit" onPress={() => editing.set(!editing())}>编辑</Text>
    </View>
  )
})
