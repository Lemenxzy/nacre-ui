import { View, mount } from 'nsh'
import { Button, TooltipLabel } from 'nacre-ui'

mount(() => (
  <View class="flex-1 flex-row items-center justify-center gap-4 bg-background">
    <TooltipLabel testID="sync-label" label="已同步" tooltip="最后同步：今天 14:05" placement="top" />
    <Button variant="ghost">下一个会话</Button>
  </View>
))
