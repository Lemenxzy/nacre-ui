import { Text, View, mount, signal } from 'nsh'
import { Icon, TouchGroup, TouchRow, TouchSheet, TouchValueRow, touchSeparator } from 'nacre-ui'

// 手机分组行：行高、行间线、行尾箭头，和左右 16 以内的按压
const pressed = signal('')
const sheet = signal(false)

mount(() => (
  <View class="flex-1 py-4 gap-4 bg-grouped">
    <TouchGroup testID="group">
      <TouchRow testID="plain" label="会话信息" chevron onPress={() => pressed.set('plain')} />
      <TouchRow testID="value" label="通知" detail="已开启" onPress={() => pressed.set('value')} />
      <TouchRow testID="content" accessibilityLabel="备注" content={<Text testID="content-text" class="text-m-body">客户备注</Text>} onPress={() => pressed.set('content')} />
      <TouchRow testID="leading" label="小记" leading={<Icon name="pencil" size={18} />} onPress={() => pressed.set('leading')} />
      <TouchValueRow testID="field" label="状态" value="处理中" onPress={() => pressed.set('field')} />
      <View testID="wrap" class={touchSeparator()}>
        <TouchRow testID="wrapped" separatorByParent label="外层画线" onPress={() => pressed.set('wrapped')} />
      </View>
      <TouchRow testID="last" label="末行" onPress={() => sheet.set(true)} />
    </TouchGroup>
    <Text testID="pressed">{pressed()}</Text>
    <View testID="chevron" class="self-start">
      <Icon name="chevron-right" size={14} color="text-tertiary" />
    </View>
    <TouchSheet open={sheet()} onClose={() => sheet.set(false)} title="选择" contentHeight={112}>
      <TouchGroup testID="sheet-group">
        <TouchRow testID="sheet-a" label="甲" onPress={() => {}} />
        <TouchRow testID="sheet-b" label="乙" onPress={() => {}} />
      </TouchGroup>
    </TouchSheet>
  </View>
))
