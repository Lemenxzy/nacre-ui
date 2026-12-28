import { Text, View, mount, signal } from 'nsh'
import { Button, Card } from 'nacre-ui'

const on = signal(false)

mount(() => (
  <View class="flex-1 p-4 gap-3 items-start bg-background">
    <Card testID="card" size="sm" selected={on()}><Text>通话录音</Text></Card>
    <Button testID="pick" onPress={() => on.set(true)}>定位</Button>
  </View>
))
