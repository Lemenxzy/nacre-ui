import { Text, View, mount, platform } from 'nsh'
import { TextField } from 'nacre-ui'

// 聚焦时框外面有没有光晕：框四周留出空底，看得到画在外面的一圈
mount(() => (
  <View class="flex-1 bg-background p-6 gap-6">
    <TextField testID="single" size="md" value="" accessibilityLabel="客户姓名" />
    <TextField testID="multi" size="md" multiline rows={2} value="" accessibilityLabel="会话小记" />
    <TextField testID="filled" variant="filled" size="md" multiline rows={1} value="" accessibilityLabel="问 AI" />
    <TextField testID="invalid" size="md" multiline rows={2} invalid value="" accessibilityLabel="处理结果" />
    <TextField testID="filled-invalid" variant="filled" size="md" multiline rows={1} invalid value="" accessibilityLabel="改写要求" />
    <TextField testID="filled-off" variant="filled" size="md" multiline rows={1} disabled value="" accessibilityLabel="补充说明" />
    <TextField testID="off" size="md" multiline rows={1} disabled value="" accessibilityLabel="推荐人" />
    <Text testID="os" class="text-foreground">{platform.os}</Text>
  </View>
))
