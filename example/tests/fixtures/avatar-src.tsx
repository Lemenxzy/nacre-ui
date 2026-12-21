import { View, Text, mount, signal } from 'nsh'
import { Avatar } from 'nacre-ui'

const src = signal('https://example.com/old.png')
const failed = signal('')
mount(() => (
  <View class="p-4 gap-2 flex-1 bg-background">
    <Avatar testID="av" name="大黄" src={src()} size={28} self onImageError={(url) => failed.set(url)} />
    <Text testID="failed">{failed() ? `failed ${failed()}` : 'ok'}</Text>
    <View testID="swap" role="button" onPress={() => src.set('https://example.com/new.png')}><Text>swap</Text></View>
  </View>
))
