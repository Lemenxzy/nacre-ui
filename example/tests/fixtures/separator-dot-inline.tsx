import { View, mount } from 'nsh'
import { SeparatedText } from 'nacre-ui'

// 同行取样，两个圆点留出数字和汉字各自的边界。888 没有小写字母的下伸部。
const parts = ['888', '中文', '888']

mount(() => (
  <View testID="page" class="flex-1 p-4 gap-4 bg-background">
    <SeparatedText testID="size-12" class="text-small text-foreground" parts={parts} />
    <SeparatedText testID="size-13" class="text-body text-foreground" parts={parts} />
    <SeparatedText testID="size-16" class="text-title text-foreground" parts={parts} />
  </View>
))
