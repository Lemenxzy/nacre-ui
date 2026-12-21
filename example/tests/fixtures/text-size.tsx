import { Text, View, mount } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'

// 单行文字的高就是行高：small 与 smallLoose 各一行，按端比
mount(() => (
  <View class="flex-1 items-start gap-4 p-4 bg-background">
    <Text testID="small" class={`${TEXT_SIZE.small} text-foreground`}>小号正文</Text>
    <Text testID="small-loose" class={`${TEXT_SIZE.smallLoose} text-foreground`}>小号多行正文</Text>
    <Text testID="small-loose-wrap" class={`w-[96px] ${TEXT_SIZE.smallLoose} text-foreground`}>客户已补交住址证明与身份证明，资料齐全后转二线复核，复核通过即可开户交易</Text>
  </View>
))
