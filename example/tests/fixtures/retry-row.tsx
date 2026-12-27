import { Text, View, mount, signal } from 'nsh'
import { Button, IconButton, RetryRow } from 'nacre-ui'

/** 只有次要操作、不能重试的失败行；按「能重试」后给它 onRetry */
const copied = signal(0)
const retried = signal(0)
const can = signal(false)
mount(() => (
  <View class="w-90 gap-3 bg-background p-4">
    <RetryRow testID="row" message="没有权限" onRetry={can() ? () => retried.set(retried() + 1) : undefined} actions={<IconButton testID="copy" size="xs" icon="copy" label="复制" onPress={() => copied.set(copied() + 1)} />} />
    <Text>{`复制 ${copied()} 次，重试 ${retried()} 次`}</Text>
    <Button testID="can" onPress={() => can.set(true)}>能重试</Button>
  </View>
))
