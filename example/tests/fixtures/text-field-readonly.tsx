import { View, mount } from 'nsh'
import { TextField } from 'nacre-ui'

function ReadOnlyFixture() {
  return (
    <View class="flex-1 gap-3 bg-background p-3">
      <TextField testID="note" accessibilityLabel="备注" placeholder="请输入备注" value="" multiline readOnly />
    </View>
  )
}

mount(ReadOnlyFixture)
