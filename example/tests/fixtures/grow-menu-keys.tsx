import { Text, View, mount, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, GrowMenu, GrowMenuFooter, GrowMenuTrigger } from 'nacre-ui'

mount(() => {
  const variant = signal<'account' | 'call' | null>(null)
  const action = signal('')
  let account: ViewRef | undefined
  let call: ViewRef | undefined
  let opener: ViewRef | undefined
  const show = (menu: 'account' | 'call') => {
    opener = menu === 'account' ? account : call
    action.set('')
    variant.set(menu)
  }
  const close = () => variant.set(null)
  const footerPress = () => {
    action.set('收起菜单')
    close()
  }
  return (
    <View class="flex-1 justify-end items-start p-6 bg-background">
      <Text class="text-foreground">{action()}</Text>
      <Button testID="account" viewRef={(node) => (account = node)} onPress={() => show('account')}>账号</Button>
      <Button testID="call" viewRef={(node) => (call = node)} onPress={() => show('call')}>通话</Button>
      <GrowMenu testID="menu" open={variant() !== null} onClose={close} returnFocus={() => opener} left={24} bottom={24} width={220}
        items={[
          { label: '第一项', onSelect: () => action.set('选择第一项') },
          { label: '不可用', disabled: true },
          { label: '展开', submenu: [{ label: '子项', onSelect: () => action.set('选择子项') }] },
          { label: '最后一项', onSelect: () => action.set('选择最后一项') },
        ]}
        footer={variant() === 'call'
          ? <GrowMenuTrigger variant="footer" testID="footer" accessibilityLabel="收起通话" onPress={footerPress}><Text testID="call-footer-label" class="text-body text-foreground">通话</Text></GrowMenuTrigger>
          : <GrowMenuFooter testID="footer" leading={<Text class="text-foreground">号</Text>} title="收起账号" onPress={footerPress} />}
      />
    </View>
  )
})
