import { View, mount } from 'nsh'
import { Button, FormActions } from 'nacre-ui'

// 参照：没给 loading 的提交按钮应当和同文案的普通按钮一样宽
mount(() => (
  <View class="flex-1 gap-3 p-4 bg-background">
    <FormActions submitTestID="plain-save" onSubmit={() => {}} />
    <FormActions submitTestID="keyed-save" submitTooltip="⌘↵" onSubmit={() => {}} />
    <View class="flex-row justify-end"><Button testID="plain-ref" variant="primary">保存</Button></View>
  </View>
))
